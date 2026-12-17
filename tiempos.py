"""Cuándo empieza cada palabra en los audios de la voz, para resaltarla mientras se dice.

Piper no guarda los tiempos y cada vez que sintetiza una frase salen otras duraciones, así que se
sintetiza de nuevo pidiéndole cuánto dura cada fonema y se compara (DTW sobre el espectro) con el
audio que ya hay. Así no hay que rehacer los audios ni volver a descargarlos en los móviles.
"""
import json
import re
import sys
from pathlib import Path

VOZ = Path(__file__).resolve().parent.parent / "voz"
sys.path.insert(0, str(VOZ / "pylib"))
import numpy as np
import onnxruntime
import soundfile as sf
from piper import PiperVoice
from piper.config import SynthesisConfig

SALTO = 0.01  # segundos entre ventanas del espectro


def cargar(modelo):
    """La voz, con la duración de cada fonema como segunda salida (tensor Ceil). En vez de usar el paquete
    onnx, se añade al final del archivo: en protobuf, un campo repetido se une al que ya había."""
    datos = Path(modelo).read_bytes()
    tensor = re.search(rb"/[\w/.]*Ceil_output_0", datos).group()
    salida = b"\x0a" + bytes([len(tensor)]) + tensor           # ValueInfoProto.name
    grafo = b"\x62" + bytes([len(salida)]) + salida             # GraphProto.output
    datos += b"\x3a" + bytes([len(grafo)]) + grafo              # ModelProto.graph
    voz = PiperVoice.load(str(modelo))
    opciones = onnxruntime.SessionOptions()
    opciones.intra_op_num_threads = 1
    voz.session = onnxruntime.InferenceSession(datos, opciones, providers=["CPUExecutionProvider"])
    return voz


def palabras_de(voz, texto):
    """Fonemas de cada palabra. espeak junta algunas ("in the"): se reparten según lo que mide cada una suelta."""
    return [len([f for frase in voz.phonemize(p) for f in frase if f not in " .,?!ˈˌ"]) for p in texto.split()]


def sintetizar(voz, texto, velocidad):
    """(audio, muestra en la que empieza cada palabra, muestra en la que acaba la última)"""
    audio, fonemas, t = [], [], 0
    for trozo in voz.synthesize(texto, SynthesisConfig(length_scale=velocidad), include_alignments=True):
        x = t
        for a in trozo.phoneme_alignments:
            fonemas.append((a.phoneme, x, x + int(a.num_samples)))
            x += int(a.num_samples)
        fonemas.append((" ", x, x))  # entre frases
        audio.append(trozo.audio_float_array)
        t += len(trozo.audio_float_array)
    grupos, actual = [], []
    for f in fonemas:
        if f[0] == " ":
            if actual:
                grupos.append(actual)
            actual = []
        elif f[0] not in "^$_.,?!ˈˌ":
            actual.append(f)
    palabras = texto.split()
    if len(grupos) != len(palabras):  # alguna va pegada a la siguiente
        todos = [f for g in grupos for f in g]
        medidas = palabras_de(voz, texto)
        cortes = np.round(np.cumsum([0] + medidas) * len(todos) / sum(medidas)).astype(int)
        grupos = [todos[a:max(b, a + 1)] for a, b in zip(cortes, cortes[1:])]
    return np.concatenate(audio), [g[0][1] for g in grupos], grupos[-1][-1][2]


def espectro(audio, sr):
    """Logaritmo de la energía en 40 bandas mel, cada 10 ms, sin la media."""
    n, salto = 1024, int(sr * SALTO)
    audio = np.pad(audio, n // 2)
    tramos = np.lib.stride_tricks.sliding_window_view(audio, n)[::salto] * np.hanning(n)
    pot = np.abs(np.fft.rfft(tramos)) ** 2
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    bordes = np.linspace(mel(80), mel(8000), 42)
    f = mel(np.fft.rfftfreq(n, 1 / sr))
    filtros = np.maximum(0, np.minimum((f - bordes[:-2, None]) / (bordes[1:-1] - bordes[:-2])[:, None],
                                       (bordes[2:, None] - f) / (bordes[2:] - bordes[1:-1])[:, None]))
    e = np.log(pot @ filtros.T + 1e-4 * pot.max())
    return e - e.mean(axis=0)


def emparejar(a, b):
    """DTW: para cada ventana de a, la ventana de b que le corresponde."""
    d = np.sqrt(((a[:, None] - b[None]) ** 2).sum(-1))
    n, m = d.shape
    c = np.full((n + 1, m + 1), np.inf)
    c[0, 0] = 0
    coste, filas = c.tolist(), d.tolist()
    for i in range(1, n + 1):
        ant, act, f = coste[i - 1], coste[i], filas[i - 1]
        for j in range(1, m + 1):
            act[j] = f[j - 1] + min(ant[j - 1], ant[j] + f[j - 1] * 0.2, act[j - 1] + f[j - 1] * 0.2)
    i, j, pares = n, m, {}
    while i > 0 and j > 0:
        pares.setdefault(i - 1, []).append(j - 1)
        op = {(i - 1, j - 1): coste[i - 1][j - 1], (i - 1, j): coste[i - 1][j], (i, j - 1): coste[i][j - 1]}
        i, j = min(op, key=op.get)
    return [float(np.mean(pares[k])) if k in pares else 0.0 for k in range(n)]


def subir_tono(audio, tono):
    """El audio más agudo y, en la misma proporción, más corto (como una cinta acelerada). Diciéndolo antes
    más despacio, queda a la velocidad de siempre y suena a niño."""
    audio = np.pad(audio, (0, 2000))
    n = int(len(audio) / tono)
    return (np.fft.irfft(np.fft.rfft(audio)[:n // 2 + 1], n) * n / len(audio)).astype(np.float32)


def tiempos(voz, texto, audio, sr, velocidad, tono=1):
    """Segundo en que empieza cada palabra del texto en ese audio."""
    if len(texto.split()) == 1:
        return [0.0]
    otro, inicios, _ = sintetizar(voz, texto, velocidad * tono)
    if tono != 1:
        otro, inicios = subir_tono(otro, tono), [i / tono for i in inicios]
    mapa = emparejar(espectro(otro, sr), espectro(audio, sr))
    salida = [round(mapa[min(int(i / sr / SALTO), len(mapa) - 1)] * SALTO, 2) for i in inicios]
    # Tras una pregunta, justo al acabar la pausa: la app corta ahí para decir solo la pregunta
    for n, palabra in enumerate(texto.split()[:-1], 1):
        if palabra.endswith("?"):
            salida[n] = fin_pausa(audio, sr, salida[n - 1] + 0.1, salida[n])
    return salida


def fin_pausa(audio, sr, desde, hasta):
    """Segundo en que acaba la pausa más larga de las que empiezan entre desde y hasta."""
    tramo = int(sr * 2 * SALTO)
    energia = np.sqrt(np.convolve(audio ** 2, np.ones(tramo) / tramo, "same")[::tramo // 2])
    callado = energia < 0.08 * np.sqrt(np.mean(audio ** 2))
    mejor, k = (0, hasta), int(desde / SALTO)
    while k <= min(hasta / SALTO, len(callado) - 1):
        fin = k
        while fin < len(callado) and callado[fin]:
            fin += 1
        mejor = max(mejor, (fin - k, round(fin * SALTO, 2)))
        k = max(fin, k + 1)
    return mejor[1]
