#!/usr/bin/env python3
"""Prepara la versión web a partir de la carpeta ../tarjetas.

Ejecútalo cada vez que añadas o cambies imágenes en tarjetas/:
    python3 actualizar_web.py

- Copia los dibujos de cada subcarpeta (classroom/, ...) a img/<subcarpeta>/.
  Una tarjeta puede tener varios dibujos: feeling_happy.boy.png y feeling_happy.girl.png
  son la misma tarjeta ("happy") y la app enseña uno de los dos al azar.
- Copia los iconos (manos, brocha) a img/icons/ y deja la mano de "this" ya girada.
- Genera data.js con la lista de tarjetas.
- Genera la voz del robot (audio/<voz>/*.ogg) para cada palabra y cada frase de los
  demostrativos, con Piper y un efecto robótico, una vez por cada voz (femenina y
  masculina). Necesita ../voz/ (modelos y librería); si no está, la app usa la voz
  del dispositivo.
- Genera los iconos de la app (el robot) y sw.js, que guarda todo para usarlo sin internet.
"""
import hashlib
import json
import re
import shutil
import sys
from multiprocessing import Pool
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

WEB = Path(__file__).resolve().parent
TARJETAS = WEB.parent / "tarjetas"
IMG = WEB / "img"
AUDIO = WEB / "audio"
VOZ = WEB.parent / "voz"
# Voces que se pueden elegir al abrir la app (el orden es el del selector)
VOCES = {"alba": "en_GB-alba-medium.onnx", "alan": "en_GB-alan-medium.onnx"}
# La voz de los avatares (la misma para niños y niñas): la femenina, más aguda. Solo dice las respuestas
VOZ_NINO = "nino"
MODELOS = {**VOCES, VOZ_NINO: VOCES["alba"]}
TONO = {VOZ_NINO: 1.22}  # cuánto más aguda que la del modelo
# Ajustes del efecto robótico (si se cambian, se regeneran todos los audios)
# robot: False = voz limpia, más fácil de entender para un niño (el efecto queda por si se quiere volver)
AJUSTES_VOZ = {"velocidad": 1.1, "robot": False, "mezcla": 0.35, "anillo_hz": 55.0, "eco_ms": 9.0, "eco": 0.3}
SALUDO = "Hello!"  # lo dice el robot elegido en el selector
# Al acabar una etapa del modo juego, según las estrellas (igual que en app.js)
FIN_ETAPA = {"Excellent!", "Well done!", "Try again!"}
# Grammar > Numbers & plurals: "One desk", "Five desks"... (igual que en app.js)
NUMEROS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]
# Grammar de la Unit 2: cuántos tiene una persona de cada parte del cuerpo (igual que en app.js)
PARTES_CUERPO = {"eye": 2, "ear": 2, "arm": 2, "hand": 2, "leg": 2, "foot": 2,
                 "head": 1, "mouth": 1, "nose": 1, "tongue": 1, "neck": 1, "chin": 1, "cheek": 2, "elbow": 2, "knee": 2}
# Sujetos de la Unit 2: (sujeto, verbo, cuántas personas son, partes del cuerpo que tiene o None
# si todas) (igual que SUJETOS en app.js)
PARTES_ROBOT = {"eye", "ear", "mouth", "head", "arm", "hand", "leg", "foot", "elbow", "knee"}
# I y You: en How many? no sale I, y a "you" se contesta con "I"
SUJETOS = [("I", "have got", 1, None), ("You", "have got", 1, None), ("He", "has got", 1, None), ("She", "has got", 1, None), ("It", "has got", 1, PARTES_ROBOT),
           ("They", "have got", 2, None)]
# Has got / hasn't got: objetos de clase que salen (igual que en app.js)
OBJETOS_TENER = ["backpack", "chair", "computer", "desk", "glue stick", "marker", "notebook",
                 "pencil", "pencil case", "sharpener"]
# Los piratas tienen un ojo, una mano, una pierna y un pie; con knee no salen (igual que en app.js)
PIRATA = {"eye": 1, "hand": 1, "leg": 1, "foot": 1}
SIN_PIRATA = {"knee"}


def cuantas_pueden(sujeto, personas, nombre):
    """Cuántas puede tener de esa parte el sujeto: He, She y They pueden ser piratas (ver figurasDe en app.js)."""
    v = PARTES_CUERPO[nombre]
    if sujeto not in ("He", "She", "They"):
        return {v * personas}
    una = {v, v if nombre in SIN_PIRATA else PIRATA.get(nombre, v)}
    return una if personas == 1 else {a + b for a in una for b in una}


# Frases que, con el enfoque nuevo, dice el avatar (además de las del cuerpo): las rellena textos_a_decir
DICE_NINO = set()
EXTENSIONES = {".png", ".jpg", ".jpeg", ".webp"}

# El robot se dibuja con la misma función que la versión de escritorio
sys.path.insert(0, str(TARJETAS))
from tarjetas import DEMOSTRATIVOS, SOLO_PLURAL, icono_robot, plural  # noqa: E402


def quitar_fondo(archivo):
    """Vuelve transparente el blanco de alrededor del dibujo (no el de dentro)."""
    img = Image.open(archivo).convert("RGB")
    marcada = ImageOps.expand(img, 2, "white")
    ImageDraw.floodfill(marcada, (0, 0), (255, 0, 255), thresh=60)
    marcada = marcada.crop((2, 2, 2 + img.width, 2 + img.height))
    alfa = Image.new("L", img.size, 255)
    alfa.putdata([0 if p == (255, 0, 255) else 255 for p in marcada.getdata()])
    img.putalpha(alfa)
    img.save(archivo)


def bandera_reino_unido(tam):
    """Union Jack (proporciones oficiales 60x30), estirada a un cuadrado de tam x tam."""
    k = 20  # se dibuja a 1200x600 y se reduce
    azul, rojo, blanco = (1, 33, 105, 255), (200, 16, 46, 255), (255, 255, 255, 255)
    bandera = Image.new("RGBA", (60 * k, 30 * k), azul)
    d = ImageDraw.Draw(bandera)
    diagonales = [((0, 0), (60 * k, 30 * k)), ((60 * k, 0), (0, 30 * k))]
    for linea in diagonales:
        d.line(linea, fill=blanco, width=6 * k)
    # Las diagonales rojas van desplazadas: solo se ve media franja en cada triángulo
    rojas = Image.new("RGBA", bandera.size, (0, 0, 0, 0))
    for linea in diagonales:
        ImageDraw.Draw(rojas).line(linea, fill=rojo, width=4 * k)
    mascara = Image.new("L", bandera.size, 0)
    for triangulo in [[(30, 15), (60, 15), (60, 30)], [(30, 15), (30, 30), (0, 30)],
                      [(30, 15), (0, 15), (0, 0)], [(30, 15), (30, 0), (60, 0)]]:
        ImageDraw.Draw(mascara).polygon([(x * k, y * k) for x, y in triangulo], fill=255)
    bandera.paste(rojas, mask=Image.composite(rojas.getchannel("A"), mascara, mascara))
    d.rectangle((25 * k, 0, 35 * k, 30 * k), fill=blanco)   # cruz de San Jorge con borde blanco
    d.rectangle((0, 10 * k, 60 * k, 20 * k), fill=blanco)
    d.rectangle((27 * k, 0, 33 * k, 30 * k), fill=rojo)
    d.rectangle((0, 12 * k, 60 * k, 18 * k), fill=rojo)
    return bandera.resize((tam, tam), Image.LANCZOS)


def clave_audio(texto):
    """'These are the pencil cases' -> 'these_are_the_pencil_cases' (igual que en app.js)."""
    return "_".join(re.findall(r"[a-z]+", texto.lower()))


# Unit 3, presente simple (igual que APARTADOS_RUTINA en app.js)
SUJETOS_RUTINA = ["I", "You", "He", "She", "We", "They"]
TERCERA = {"He", "She"}
VERBOS_S = {"have": "has", "go": "goes", "do": "does", "watch": "watches"}
ADVERBIOS = ["always", "sometimes", "never"]


def frases_rutina(nombre, dias):
    """De una rutina ("play football"): play/plays, don't/doesn't, Do/Does...? con respuesta corta,
    On Mondays... y always/sometimes/never, con cada sujeto."""
    v, _, resto = nombre.partition(" ")
    frases = set()
    for s in SUJETOS_RUTINA:
        tercera = s in TERCERA
        forma = VERBOS_S.get(v, v + "s") if tercera else v
        frases.add(f"{s} {forma} {resto}")
        frases.add(f"{s} {'doesn\'t' if tercera else 'don\'t'} {v} {resto}")
        for d in dias:
            frases.add(f"On {d}s {s} {forma} {resto}")
        for adv in ADVERBIOS:
            frases.add(f"{s} {adv} {forma} {resto}")
        if s != "I":
            pregunta = f"{'Does' if tercera else 'Do'} {s.lower()} {nombre}?"
            # a "you" se contesta con "I" o, si son varios, con "we"
            for quien in ("I", "we") if s == "You" else (s.lower(),):
                for si in (True, False):
                    aux = ("does" if si else "doesn't") if tercera else ("do" if si else "don't")
                    respuesta = f"{'Yes,' if si else 'No,'} {quien} {aux}"
                    frases.add(respuesta)
                    frases.add(f"{pregunta} {respuesta}")
    return frases


def textos_a_decir(tarjetas):
    """Todo lo que puede decir el robot: cada palabra, cada frase de los demostrativos,
    cada "número + objeto" de Numbers & plurals y cada frase de la Unit 2."""
    textos = {t["nombre"] for t in tarjetas} | {SALUDO} | FIN_ETAPA
    for t in tarjetas:
        # Unit 2: "He has got two eyes", "They have got four eyes" y, en How many?,
        # "How many eyes has he got? He has got two eyes" (igual que frasesCuerpo en app.js)
        veces = PARTES_CUERPO.get(t["nombre"]) if t["tipo"] == "body" else None
        if veces:
            nombre = t["nombre"]
            for sujeto, verbo, personas, partes in SUJETOS:
                if partes and nombre not in partes:
                    continue
                for n in sorted(cuantas_pueden(sujeto, personas, nombre)):
                    objeto = (("an " if nombre[0] in "aeiou" else "a ") + nombre if n == 1
                              else f"{NUMEROS[n - 1]} {plural(nombre)}")
                    textos.add(f"{sujeto} {verbo} {objeto}")
                    if sujeto == "I":
                        continue
                    quien = "I" if sujeto == "You" else sujeto
                    respuesta = f"{quien} {verbo} {NUMEROS[n - 1]} {nombre if n == 1 else plural(nombre)}"
                    pregunta = f"How many {plural(nombre)} {verbo.split()[0]} {sujeto.lower()} got?"
                    textos.add(respuesta)
                    textos.add(f"{pregunta} {respuesta}")
        # To be con Feelings: "I am happy", "They are tired" y la negativa "She isn't happy"
        # (igual que SER y NO_SER en app.js)
        if t["tipo"] == "feeling":
            for sujeto, verbo, negativo in (("I", "am", "am not"), ("You", "are", "aren't"), ("He", "is", "isn't"),
                                            ("She", "is", "isn't"), ("They", "are", "aren't")):
                DICE_NINO.update({f"{sujeto} {verbo} {t['nombre']}", f"{sujeto} {negativo} {t['nombre']}"})
                textos.add(f"{sujeto} {verbo} {t['nombre']}")
                textos.add(f"{sujeto} {negativo} {t['nombre']}")
        # Has got / hasn't got: objetos de clase con cada sujeto (igual que frasesTener en app.js)
        if t["tipo"] == "classroom" and t["nombre"] in OBJETOS_TENER:
            objeto = ("an " if t["nombre"][0] in "aeiou" else "a ") + t["nombre"]
            for sujeto, verbo, _, _ in SUJETOS:
                negativo = "hasn't got" if verbo == "has got" else "haven't got"
                DICE_NINO.update({f"{sujeto} {verbo} {objeto}", f"{sujeto} {negativo} {objeto}"})
                textos.add(f"{sujeto} {verbo} {objeto}")
                textos.add(f"{sujeto} {negativo} {objeto}")
        if t["tipo"] == "body" and t["nombre"] in PARTES_CUERPO and t["nombre"] not in PARTES_ROBOT:
            DICE_NINO.add(f"It hasn't got a {t['nombre']}")
            textos.add(f"It hasn't got a {t['nombre']}")
        if t["tipo"] == "routine":
            rutina = frases_rutina(t["nombre"], [d["nombre"] for d in tarjetas if d["tipo"] == "day"])
            DICE_NINO.update(f for f in rutina if "?" not in f)  # las preguntas las hace el asistente
            textos |= rutina
        if t["tipo"] != "classroom":
            continue
        for demo, verbo, es_plural, _ in DEMOSTRATIVOS:
            if t["nombre"] in SOLO_PLURAL and not es_plural:
                continue
            textos.add(f"{demo.capitalize()} {verbo} the {plural(t['nombre']) if es_plural else t['nombre']}")
        if t["nombre"] not in SOLO_PLURAL:
            for n, numero in enumerate(NUMEROS, 1):
                textos.add(f"{numero.capitalize()} {t['nombre'] if n == 1 else plural(t['nombre'])}")
    return sorted(textos)


def efecto_robot(audio, sr, np):
    """Modulador en anillo (voz de robot clásica) + eco metálico muy corto.
    Con "robot" desactivado, solo se normaliza el volumen."""
    if not AJUSTES_VOZ["robot"]:
        return audio / (np.max(np.abs(audio)) + 1e-9) * 0.9
    t = np.arange(len(audio)) / sr
    anillo = audio * np.sin(2 * np.pi * AJUSTES_VOZ["anillo_hz"] * t)
    salida = (1 - AJUSTES_VOZ["mezcla"]) * audio + AJUSTES_VOZ["mezcla"] * anillo
    d, eco = int(sr * AJUSTES_VOZ["eco_ms"] / 1000), AJUSTES_VOZ["eco"]
    salida = salida.tolist()  # filtro peine con realimentación: suena "a lata"
    for i in range(d, len(salida)):
        salida[i] += eco * salida[i - d]
    salida = np.array(salida, dtype=np.float32)
    return salida / (np.max(np.abs(salida)) + 1e-9) * 0.9


def generar_audios(textos, nombre_voz):
    """Crea audio/<voz>/<clave>.ogg para cada texto que falte. Devuelve las claves disponibles."""
    carpeta = AUDIO / nombre_voz
    carpeta.mkdir(parents=True, exist_ok=True)
    modelo = VOZ / MODELOS[nombre_voz]
    tono = TONO.get(nombre_voz, 1)
    ajustes = {"modelo": modelo.name, **AJUSTES_VOZ, **({"tono": tono} if tono != 1 else {})}
    sello = carpeta / "ajustes.json"
    if not sello.exists() or json.loads(sello.read_text()) != ajustes:
        for viejo in carpeta.glob("*.ogg"):  # han cambiado los ajustes: se rehacen todos
            viejo.unlink()
    claves = {clave_audio(t): t for t in textos}
    faltan = [c for c in claves if not (carpeta / f"{c}.ogg").exists()]
    if faltan:
        if not modelo.exists():
            print(f"AVISO: no está {modelo}; {len(faltan)} textos usarán la voz del dispositivo")
        else:
            sys.path.insert(0, str(VOZ / "pylib"))
            import numpy as np
            import soundfile as sf
            from piper import PiperVoice
            from piper.config import SynthesisConfig
            from tiempos import subir_tono
            voz = PiperVoice.load(str(modelo))
            config = SynthesisConfig(length_scale=AJUSTES_VOZ["velocidad"] * tono)
            for c in faltan:
                trozos = list(voz.synthesize(claves[c], syn_config=config))
                audio = np.concatenate([t.audio_float_array for t in trozos]).astype(np.float32)
                if tono != 1:
                    audio = subir_tono(audio, tono)
                sr = trozos[0].sample_rate
                sf.write(carpeta / f"{c}.ogg", efecto_robot(audio, sr, np), sr, format="OGG", subtype="VORBIS")
            print(f"{nombre_voz}: {len(faltan)} audios nuevos")
    sello.write_text(json.dumps(ajustes))
    for sobrante in carpeta.glob("*.ogg"):  # textos que ya no existen
        if sobrante.stem not in claves:
            sobrante.unlink()
    return tiempos_palabras(claves, nombre_voz)


def tiempos_palabras(claves, nombre_voz):
    """{clave: [segundo en que empieza cada palabra]} de los audios que hay, para resaltarlas al decirlas.
    Se guardan en tiempos.json, con la huella de cada audio, y solo se calculan los que faltan (ver tiempos.py)."""
    carpeta = AUDIO / nombre_voz
    archivo = carpeta / "tiempos.json"
    antes = json.loads(archivo.read_text()) if archivo.exists() else {}
    huellas = {p.stem: hashlib.sha1(p.read_bytes()).hexdigest()[:10] for p in sorted(carpeta.glob("*.ogg"))}
    ahora = {c: antes[c] for c, h in huellas.items() if c in antes and antes[c][0] == h}
    faltan = [c for c in huellas if c not in ahora]
    modelo = VOZ / MODELOS[nombre_voz]
    if faltan and modelo.exists():
        with Pool(initializer=preparar_tiempos, initargs=(modelo, carpeta, claves, TONO.get(nombre_voz, 1))) as procesos:
            for c, t in procesos.imap_unordered(calcular_tiempos, faltan, chunksize=8):
                ahora[c] = [huellas[c], t]
        print(f"{nombre_voz}: tiempos de {len(faltan)} audios")
    archivo.write_text(json.dumps(dict(sorted(ahora.items())), separators=(",", ":")))
    return {c: ahora[c][1] if c in ahora else [] for c in huellas}


def preparar_tiempos(modelo, carpeta, claves, tono):
    global _tiempos
    import tiempos
    _tiempos = (tiempos, tiempos.cargar(modelo), carpeta, claves, tono)


def calcular_tiempos(clave):
    tiempos, voz, carpeta, claves, tono = _tiempos
    audio, sr = tiempos.sf.read(carpeta / f"{clave}.ogg", dtype="float32")
    return clave, tiempos.tiempos(voz, claves[clave], audio, sr, AJUSTES_VOZ["velocidad"], tono)


def main():
    if IMG.exists():
        shutil.rmtree(IMG)
    (IMG / "icons").mkdir(parents=True)

    tarjetas = []
    for carpeta in sorted(p for p in TARJETAS.iterdir()
                          if p.is_dir() and p.name != "icons" and not p.name.startswith((".", "_"))):
        for img in sorted(carpeta.iterdir()):
            if img.suffix.lower() not in EXTENSIONES or "_" not in img.stem:
                continue
            destino = IMG / carpeta.name / img.name
            destino.parent.mkdir(exist_ok=True)
            shutil.copy2(img, destino)
            tipo, nombre = img.stem.split(".", 1)[0].split("_", 1)  # lo que va tras el punto es la variante
            nombre = nombre.replace("_", " ")
            archivo = destino.relative_to(WEB).as_posix()
            ya = next((t for t in tarjetas if t["tipo"] == tipo and t["nombre"] == nombre), None)
            if ya:
                ya.setdefault("variantes", [ya["archivo"]]).append(archivo)
            else:
                tarjetas.append({"tipo": tipo, "nombre": nombre, "archivo": archivo})

    for icono in ("hand_up.png", "brush.png", "robot.png", "pirate_boy.png", "pirate_girl.png",
                  *(f"avatar_{n}{i}_{v}.png" for n in ("boy", "girl") for i in (1, 2, 3, 4)
                    for v in ("front", "side", "mi", "tu", "alla"))):
        shutil.copy2(TARJETAS / "icons" / icono, IMG / "icons" / icono)
    quitar_fondo(IMG / "icons" / "robot.png")

    # Iconos de la app: el robot delante de la bandera del Reino Unido
    for tam in (192, 512):
        fondo = bandera_reino_unido(tam)
        robot = icono_robot(False, int(tam * 0.7), como_foto=False)
        fondo.alpha_composite(robot, ((tam - robot.width) // 2, (tam - robot.height) // 2))
        fondo.save(IMG / f"app-{tam}.png")

    textos = textos_a_decir(tarjetas)
    audios = {v: generar_audios(textos, v) for v in VOCES}
    # "Does he play football? Yes, he does": el avatar dice lo de detrás de la pregunta
    dice_nino = {t.split("? ")[1] for t in textos if "? " in t}
    # Con el enfoque nuevo, las frases del cuerpo las dice el avatar: I es él (todas las partes), You el asistente
    # e It el otro asistente (las del robot); He, She y They pueden ser piratas
    partes = sorted({t["nombre"] for t in tarjetas if t["tipo"] == "body"} & set(PARTES_CUERPO))
    for sujeto, verbo, personas, solo_robot in (("I", "have got", 1, False), ("You", "have got", 1, True),
                                                ("He", "has got", 1, False), ("She", "has got", 1, False),
                                                ("It", "has got", 1, True), ("They", "have got", 2, False)):
        for nombre in partes:
            if solo_robot and nombre not in PARTES_ROBOT:
                continue
            for k in cuantas_pueden(sujeto, personas, nombre):
                dice_nino.add(f"{sujeto} {verbo} " + (("an " if nombre[0] in "aeiou" else "a ") + nombre if k == 1
                                                      else f"{NUMEROS[k - 1]} {plural(nombre)}"))
    audios[VOZ_NINO] = generar_audios(sorted(dice_nino | DICE_NINO), VOZ_NINO)

    # La versión cambia cuando cambia cualquier archivo, para que el móvil se actualice
    estaticos = ["index.html", "styles.css", "app.js", "manifest.webmanifest"]
    archivos = estaticos + sorted(p.relative_to(WEB).as_posix() for p in IMG.rglob("*") if p.is_file())
    archivos += [f"audio/{v}/{a}.ogg" for v in audios for a in audios[v]]
    resumen = hashlib.sha1(Path(__file__).read_bytes())  # incluye cómo se genera sw.js
    for a in archivos:
        resumen.update(a.encode())
        if (WEB / a).exists():
            resumen.update((WEB / a).read_bytes())
    version = resumen.hexdigest()[:10]

    (WEB / "data.js").write_text(
        "// Generado por actualizar_web.py: no editar a mano\n"
        f"window.DATOS = {json.dumps({'version': version, 'tarjetas': tarjetas}, indent=1, ensure_ascii=False)};\n"
        f"window.DATOS.audios = {json.dumps(audios, separators=(',', ':'))};\n",
        encoding="utf-8")
    archivos.append("data.js")
    # Cada archivo con la huella de su contenido: al actualizar, el móvil solo descarga los que han cambiado
    huella = lambda a: hashlib.sha1((WEB / a).read_bytes()).hexdigest()[:10]
    huellas = {"./": huella("index.html"), **{a: huella(a) for a in archivos}}

    (WEB / "sw.js").write_text(f"""// Generado por actualizar_web.py: no editar a mano
const CACHE = "ingles-{version}";
// archivo -> huella de su contenido; en la caché se guarda como "archivo?v=huella"
const ARCHIVOS = {json.dumps(huellas, indent=1)};
const EN_PARALELO = 8;
// Sin esto no se puede abrir la versión nueva; los audios se bajan después, en segundo plano
const esencial = archivo => !archivo.startsWith("audio/");

/** Guarda un archivo en la caché nueva: si no ha cambiado, lo copia de la versión anterior;
 * si no, lo baja del servidor (cache: "reload": no de la caché del navegador, que podría ser vieja). */
async function guardar(cache, [archivo, huella], soloCopiar) {{
  const clave = `${{archivo}}?v=${{huella}}`;
  if (await cache.match(clave)) return;
  let r = await caches.match(clave);
  if (!r) {{
    if (soloCopiar) return;
    r = await fetch(new Request(clave, {{cache: "reload"}}));
    if (!r.ok) throw new Error(`${{clave}}: ${{r.status}}`);
  }}
  await cache.put(clave, r);
}}

async function enParalelo(lista, tarea) {{
  const pendientes = [...lista];
  const trabajador = async () => {{
    while (pendientes.length) await tarea(pendientes.pop());
  }};
  await Promise.all(Array.from({{length: EN_PARALELO}}, trabajador));
}}

// Instalar es rápido: baja lo esencial que ha cambiado y copia lo que ya había (audios incluidos)
self.addEventListener("install", e => {{
  e.waitUntil((async () => {{
    const cache = await caches.open(CACHE);
    await enParalelo(Object.entries(ARCHIVOS), x => guardar(cache, x, !esencial(x[0])));
    await self.skipWaiting();
  }})());
}});
self.addEventListener("activate", e => {{
  e.waitUntil(caches.keys()
    .then(claves => Promise.all(claves.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
}});

// Bajar los audios que faltan de una voz (solo la del robot elegido; la app lo pide cada vez
// que se abre o se cambia de robot, así que si se corta, sigue luego)
const completando = {{}};
function completar(voz) {{
  const deEsaVoz = Object.entries(ARCHIVOS).filter(([a]) => a.startsWith(`audio/${{voz}}/`));
  completando[voz] ||= caches.open(CACHE)
    .then(cache => enParalelo(deEsaVoz, x => guardar(cache, x, false).catch(() => {{}})))
    .finally(() => {{ delete completando[voz]; }});
  return completando[voz];
}}
self.addEventListener("message", e => {{
  const voz = e.data && e.data.completar;
  if (typeof voz === "string" && /^[a-z]+$/.test(voz)) e.waitUntil(completar(voz));
}});

self.addEventListener("fetch", e => {{
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(e.request, {{ignoreSearch: true}}))
    .then(r => r || fetch(e.request)));
}});
""", encoding="utf-8")

    print(f"{len(tarjetas)} tarjetas, {sum(map(len, audios.values()))} audios, {len(archivos)} archivos, versión {version}")


if __name__ == "__main__":
    main()
