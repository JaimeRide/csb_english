"use strict";
/* Inglés para peques: Vocabulary y Grammar > Demonstratives, cada uno con modo estudiar
 * (libro) y modo prueba (bandera de cuadros).
 *
 * Las tarjetas vienen de data.js (generado por actualizar_web.py). El prefijo del
 * archivo es su tipo (color_, classroom_...) y lo que va detrás, la palabra.
 * Teclado (para PC): Espacio/Intro/flechas/1-2-3/L, como en la versión de escritorio.
 */

const EJERCICIOS_DESCANSO = 20;  // ejercicios hasta que el robot se sobrecarga y pide descanso
const EJERCICIOS_DESCANSO_JUEGO = 30;  // en el modo juego (Game), algo más: 3 etapas de 10
// Nombre y orden de los tipos conocidos; los demás van al final tal cual
const NOMBRES_TIPO = {color: "Colours", classroom: "Classroom", animal: "Animals",
                      number: "Numbers", body: "Body", feeling: "Feelings", routine: "Routines", day: "Days",
                      action: "Actions", food: "Food"};
const SOLO_PLURAL = new Set(["scissors"]);  // nombres sin singular
const PLURALES_IRREGULARES = {foot: "feet", tooth: "teeth"};  // igual que en tarjetas.py
// Demostrativos: [palabra, verbo, plural, cerca]
const DEMOSTRATIVOS = [["this", "is", false, true], ["these", "are", true, true],
                       ["that", "is", false, false], ["those", "are", true, false]];
// Niveles de Demonstratives: qué pasos de la frase hay que elegir (0 demostrativo, 1 verbo, 2 objeto);
// el resto ya viene puesto
// Grammar > Numbers & plurals: "One desk", "Five desks"... (igual que en actualizar_web.py)
const NUMEROS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
// Niveles de Numbers & plurals: pasos 0 número, 1 objeto (singular o plural)
const NIVELES_NUMEROS = {
  1: {pasos: [1], nombre: "singular / plural"},
  2: {pasos: [0], nombre: "número"},
  3: {pasos: [0, 1], nombre: "frase completa"},
};
// Apartados de demostrativos en Grammar: qué demostrativos salen y qué pasos se eligen en la prueba
// (0 demostrativo, 1 verbo, 2 objeto; el resto ya viene puesto). Cada uno va a su nivel, sin elegirlo.
const APARTADOS_DEMOSTRATIVOS = [
  {clave: "thisThat", nombre: "This / that", demos: ["this", "that"], pasos: [0]},
  {clave: "theseThose", nombre: "These / those", demos: ["these", "those"], pasos: [0]},
  {clave: "isAre", nombre: "Is / are", demos: ["this", "these", "that", "those"], pasos: [1]},
  {clave: "demostrativos", nombre: "Demonstratives", demos: ["this", "these", "that", "those"], pasos: [0, 1, 2]},
];

// Grammar de la Unit 2: cuántos tiene una persona de cada parte del cuerpo
// ("He has got two eyes", "She has got a nose"). Las que no están aquí no salen (igual que en actualizar_web.py)
const PARTES_CUERPO = {eye: 2, ear: 2, arm: 2, hand: 2, leg: 2, foot: 2,
                       head: 1, mouth: 1, nose: 1, tongue: 1, neck: 1, chin: 1, cheek: 2, elbow: 2, knee: 2};
// finger no sale en Grammar: serían "ten fingers" (no caben en el dibujo ni en How many?)
// Sujetos: verbo y cuántas personas son. Habla el asistente: I es él, You el avatar del niño, It el robot y
// He, She y They, personajes en color (otros avatares o piratas: ver figurasDe() y escena()).
// partes: solo esas partes del cuerpo (los robots no tienen nariz, lengua, barbilla ni cuello).
// En How many? el asistente pregunta y el avatar contesta: a "you" se responde con I
// ("How many eyes have you got?" "I have got two eyes")
const PARTES_ROBOT = ["eye", "ear", "mouth", "head", "arm", "hand", "leg", "foot", "elbow", "knee"];
const SUJETOS = {
  I: {verbo: "have got", personas: 1, sinPregunta: true, partes: PARTES_ROBOT},
  You: {verbo: "have got", personas: 1, responde: "I"},
  He: {verbo: "has got", personas: 1},
  She: {verbo: "has got", personas: 1},
  It: {dibujos: ["img/icons/robot.png"], verbo: "has got", personas: 1, partes: PARTES_ROBOT},
  We: {verbo: "have got", personas: 2},  // solo Unit 3
  They: {verbo: "have got", personas: 2},
};
// Los piratas tienen un ojo (el parche), una mano (el garfio), una pierna y un pie (la pata de palo).
// Con knee no salen: la pata de palo empieza en la rodilla y no se sabe cuántas tienen (igual que en actualizar_web.py)
// Enfoque nuevo (de momento, en los apartados del cuerpo de la Unit 2): habla el avatar, que es I; You es el asistente, al que
// señala, y He, She e It están detrás del avatar, que los señala sin dejar de mirar al asistente.
// Se va pasando ejercicio a ejercicio (habla: "avatar" en el apartado)
const SUJETOS_AVATAR = {I: {partes: null, sinPregunta: false}, You: {partes: PARTES_ROBOT}};
const datosSujeto = (sujeto, habla) => ({...SUJETOS[sujeto], ...(habla === "avatar" && SUJETOS_AVATAR[sujeto])});
const PIRATA = {eye: 1, hand: 1, leg: 1, foot: 1};
const SIN_PIRATA = ["knee"];
const TODOS_SUJETOS = ["I", "You", "He", "She", "It", "They"];
// To be con Feelings ("I am happy", "They are tired"): verbo de cada sujeto y qué cara pone
// (la del niño o la de la niña de cada tarjeta de Feelings; They, las dos): con You, la del avatar; con I,
// la del asistente (niña el del lazo, niño el del bigote). Sin It: el robot no tiene caras
const SER = {I: "am", You: "are", He: "is", She: "is", They: "are"};
// Con el enfoque nuevo (habla: "avatar") es al revés: I, la del avatar; You, la del asistente.
const carasDe = (sujeto, habla = null) => {
  const [yo, tu] = habla === "avatar" ? [generoAvatar(), voz.robot === "alan" ? "boy" : "girl"]
    : [voz.robot === "alan" ? "boy" : "girl", generoAvatar()];
  return {I: [yo], You: [tu], He: ["boy"], She: ["girl"]}[sujeto] || ["girl", "boy"];
};
// Negativas (Unit 2). Has got / hasn't got con los objetos de clase (con ✓ o ✗) y, con el robot,
// las partes del cuerpo que no tiene. Is / isn't con las caras de Feelings
const NO_TENER = {I: "haven't got", You: "haven't got", He: "hasn't got", She: "hasn't got",
                  It: "hasn't got", They: "haven't got"};
const OBJETOS_TENER = ["backpack", "chair", "computer", "desk", "glue stick", "marker", "notebook",
                       "pencil", "pencil case", "sharpener"];  // igual que en actualizar_web.py
const NO_SER = {I: "am not", You: "aren't", He: "isn't", She: "isn't", They: "aren't"};
// Apartados de To be en Grammar (Unit 2): pasos 0 sujeto, 1 am / is / are, 2 sentimiento
const APARTADOS_SER = [
  {clave: "amIsAre", nombre: "Am / is / are", pasos: [1]},
  {clave: "feelings", nombre: "Feelings", pasos: [2]},
  {clave: "toBe", nombre: "To be", pasos: [0, 1, 2]},
];
/** ¿Sale esta parte del cuerpo con este sujeto? */
const tieneParte = (sujeto, nombre, habla = null) => Boolean(PARTES_CUERPO[nombre]) &&
  (!datosSujeto(sujeto, habla).partes || datosSujeto(sujeto, habla).partes.includes(nombre));
// Apartados de la Unit 2 en Grammar: qué sujetos salen y qué pasos se eligen en la prueba
// (0 sujeto, 1 has got / have got, 2 parte del cuerpo; en How many?, 2 número y 3 parte del cuerpo)
const APARTADOS_CUERPO = [
  {clave: "iYou", nombre: "I / You", sujetos: ["I", "You"], pasos: [0], habla: "avatar"},
  {clave: "heShe", nombre: "He / She / It", sujetos: ["He", "She", "It"], pasos: [0], habla: "avatar"},
  {clave: "hasHave", nombre: "Has got / have got", sujetos: TODOS_SUJETOS, pasos: [1], habla: "avatar"},
  // En How many? pregunta el asistente: su "you" es el avatar, que contesta "I…" señalándose
  {clave: "howMany", nombre: "How many?", sujetos: TODOS_SUJETOS, pasos: [2, 3], pregunta: true, habla: "avatar"},
  {clave: "haveGot", nombre: "Have got", sujetos: TODOS_SUJETOS, pasos: [0, 1, 2], habla: "avatar"},
];

const TARJETAS = window.DATOS.tarjetas;

/* ---------- Utilidades ---------- */

function crear(etiqueta, atributos = {}, ...hijos) {
  const el = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(atributos)) {
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const h of hijos) el.append(h);
  return el;
}

function barajar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

const azar = lista => lista[Math.floor(Math.random() * lista.length)];
const capitalizar = t => t.charAt(0).toUpperCase() + t.slice(1);
const nombreTipo = tipo => NOMBRES_TIPO[tipo] || capitalizar(tipo);

function plural(nombre) {
  if (SOLO_PLURAL.has(nombre)) return nombre;
  if (PLURALES_IRREGULARES[nombre]) return PLURALES_IRREGULARES[nombre];
  if (/(s|sh|ch|x|z)$/.test(nombre)) return nombre + "es";
  if (/[^aeiou]y$/.test(nombre)) return nombre.slice(0, -1) + "ies";
  return nombre + "s";
}

/** Tamaño más grande con esa proporción (ancho/alto) que cabe en el elemento. */
function encajar(caja, proporcion, margen = 0) {
  const w = Math.max(caja.clientWidth - margen, 10);
  const h = Math.max(caja.clientHeight - margen, 10);
  return w / h > proporcion ? [h * proporcion, h] : [w, w / proporcion];
}

/** Reduce la letra hasta que el texto quepa en su caja. */
function ajustarTexto(el, tamMaximo) {
  let tam = tamMaximo;
  el.style.fontSize = tam + "px";
  const sobra = () => [el, ...el.children].some(e => e.scrollWidth > e.clientWidth);
  while (sobra() && tam > 10) {
    tam -= 1;
    el.style.fontSize = tam + "px";
  }
}

/* ---------- Imágenes ---------- */

const imagenes = new Map();
function cargar(src) {
  if (!imagenes.has(src)) {
    imagenes.set(src, new Promise((ok, ko) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = ko;
      img.src = src;
    }));
  }
  return imagenes.get(src);
}
const listas = new Map();  // src -> Image ya cargada (tras precargar todo)
async function precargar() {
  const srcs = TARJETAS.flatMap(t => t.variantes || [t.archivo]).concat(
    ["img/icons/hand_up.png", "img/icons/brush.png", "img/icons/robot.png", dibujoPirata("boy"), dibujoPirata("girl")],
    AVATARES.flatMap(a => ["front", "side", "mi", "tu", "alla"].map(v => dibujoAvatar(a, v))),
    ROBOTS.flatMap(r => Object.keys(POSES).map(pose => cuerpoRobot(r, pose))), [frenteRobot()]);
  await Promise.all(srcs.map(async s => listas.set(s, await cargar(s))));
}

/** Las tarjetas con varios dibujos (el niño y la niña de Feelings) enseñan uno al azar:
 * se elige al barajar, para que no cambie mientras está en pantalla. */
const conVariante = t => t.variantes ? {...t, archivo: azar(t.variantes)} : t;

/** Dibujo de una tarjeta. Los colores llevan una brocha abajo a la izquierda como pista. */
function dibujoTarjeta(tarjeta) {
  const img = listas.get(tarjeta.archivo);
  if (tarjeta.tipo !== "color") {
    return crear("img", {src: tarjeta.archivo, alt: "", draggable: "false"});
  }
  // El color es liso: se agranda antes de poner la brocha para que salga nítida
  const escala = 600 / Math.min(img.width, img.height);
  const lienzo = crear("canvas");
  lienzo.width = Math.round(img.width * escala);
  lienzo.height = Math.round(img.height * escala);
  const ctx = lienzo.getContext("2d");
  ctx.drawImage(img, 0, 0, lienzo.width, lienzo.height);
  const brocha = listas.get("img/icons/brush.png");
  const lado = Math.min(lienzo.width, lienzo.height) * 0.225;
  const alto = brocha.height * lado / brocha.width;
  const margen = Math.min(lienzo.width, lienzo.height) * 0.04;
  ctx.drawImage(brocha, margen, lienzo.height - alto - margen, lado, alto);
  return lienzo;
}

/** Mesa vista desde arriba en cuatro cuadrantes: izquierda singular, derecha plural;
 * abajo cerca (this/these), arriba lejos (that/those). Una mano abajo apunta hacia arriba
 * desde la columna del ejercicio. Los objetos miden siempre lo mismo. */
function componerDemostrativo(demo, tarjeta) {
  const [, , esPlural, cerca] = DEMOSTRATIVOS.find(d => d[0] === demo);
  const W = 800, H = 520;
  const lienzo = crear("canvas");
  lienzo.width = W;
  lienzo.height = H;
  const ctx = lienzo.getContext("2d");
  pintarMesa(ctx, W, H);

  // Rejilla: deja abajo una franja para la mano
  const m = W * 0.03, x0 = m, x1 = W - m, y0 = m, y1 = H * 0.76;
  const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(xm, y0); ctx.lineTo(xm, y1);
  ctx.moveTo(x0, ym); ctx.lineTo(x1, ym);
  ctx.stroke();
  ctx.restore();

  // Objetos (en tarjetitas blancas sobre la mesa), centrados en su cuadrante
  const qw = xm - x0, qh = ym - y0;
  const obj = listas.get(tarjeta.archivo);
  const esc = Math.min(qw * 0.4 / obj.width, qh * 0.76 / obj.height);
  const ow = obj.width * esc, oh = obj.height * esc;
  const n = esPlural ? 2 : 1, hueco = qw * 0.12;
  const cx = esPlural ? (xm + x1) / 2 : (x0 + xm) / 2;
  const cy = cerca ? (ym + y1) / 2 : (y0 + ym) / 2;
  let x = cx - (n * ow + (n - 1) * hueco) / 2;
  for (let i = 0; i < n; i++) {
    tarjetita(ctx, obj, x, cy - oh / 2, ow, oh);
    x += ow + hueco;
  }

  // Mano: bajo la columna del ejercicio, con la muñeca saliendo por abajo
  const mano = listas.get("img/icons/hand_up.png");
  const mh = H - y1 + H * 0.02, mw = mano.width * mh / mano.height;
  ctx.drawImage(mano, cx - mw * 0.26, H - mh * 0.98, mw, mh);  // el índice está a ~26 % del ancho
  return lienzo;
}

/** Tablero de madera clara: más cálido cerca (abajo) y más pálido lejos (arriba). */
function pintarMesa(ctx, W, H) {
  const fondo = ctx.createLinearGradient(0, H, 0, 0);
  fondo.addColorStop(0, "#c8935a");
  fondo.addColorStop(1, "#ecd2ac");
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, W, H);
  // Vetas: ondas suaves, siempre las mismas
  ctx.save();
  ctx.strokeStyle = "rgba(120, 72, 30, 0.13)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const yb = H * (i + 0.5) / 14, fase = i * 1.7, amp = 3 + (i * 7) % 5;
    ctx.beginPath();
    for (let xx = 0; xx <= W; xx += 10) {
      const yy = yb + Math.sin(xx / 90 + fase) * amp + Math.sin(xx / 23 + fase * 2) * 1.2;
      xx ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Dibujo sobre una tarjeta blanca redondeada con sombra, como si estuviera encima de la mesa. */
function tarjetita(ctx, img, x, y, w, h) {
  const p = Math.min(w, h) * 0.08, r = Math.min(w, h) * 0.1;
  ctx.save();
  ctx.shadowColor = "rgba(60, 30, 0, 0.35)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.roundRect(x - p, y - p, w + 2 * p, h + 2 * p, r);
  ctx.fill();
  ctx.restore();
  ctx.drawImage(img, x, y, w, h);
}

/** n dibujos del objeto: hasta 5 en una fila; de 6 a 10, en dos filas. Mismo tamaño que los demostrativos. */
function componerNumero(n, tarjeta) {
  const W = 800, H = 520;
  const lienzo = crear("canvas");
  lienzo.width = W;
  lienzo.height = H;
  const ctx = lienzo.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, W, H);
  const filas = n <= 5 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)];
  const columnas = filas[0];
  const celdaW = W * 0.92 / columnas, celdaH = H * 0.9 / filas.length;
  const obj = listas.get(tarjeta.archivo);
  const esc = Math.min(celdaW * 0.85 / obj.width, celdaH * 0.85 / obj.height);
  const ow = obj.width * esc, oh = obj.height * esc;
  filas.forEach((cuantos, f) => {
    const y = H * 0.05 + celdaH * f + (celdaH - oh) / 2;
    const x0 = (W - cuantos * celdaW) / 2;
    for (let i = 0; i < cuantos; i++) ctx.drawImage(obj, x0 + celdaW * i + (celdaW - ow) / 2, y, ow, oh);
  });
  return lienzo;
}

/** "One desk", "Five desks"... */
const fraseNumero = (n, tarjeta) => `${capitalizar(NUMEROS[n - 1])} ${n === 1 ? tarjeta.nombre : plural(tarjeta.nombre)}`;

/** "a nose", "an eye", "two eyes" */
const cuantas = (nombre, n) => n === 1 ? (/^[aeiou]/.test(nombre) ? "an " : "a ") + nombre : `${NUMEROS[n - 1]} ${plural(nombre)}`;

/* ---------- Personajes: el avatar del niño y los asistentes ---------- */

const AVATARES = ["boy1", "boy2", "boy3", "boy4", "girl1", "girl2", "girl3", "girl4"];
const avatar = {elegido: leerAvatarGuardado()};  // null: todavía no ha elegido
function leerAvatarGuardado() {
  try {
    const a = localStorage.getItem("avatar");
    return AVATARES.includes(a) ? a : null;
  } catch { return null; }
}
const avatarActual = () => avatar.elegido || AVATARES[0];
const generoAvatar = () => avatarActual().slice(0, -1);
/** El amigo que acompaña al avatar en el You de varios: el del mismo número, del otro sexo. */
const otroAvatar = () => (generoAvatar() === "boy" ? "girl" : "boy") + avatarActual().slice(-1);
const dibujoAvatar = (nombre, vista) => `img/icons/avatar_${nombre}_${vista}.png`;
const dibujoPirata = genero => `img/icons/pirate_${genero}.png`;

/** Personajes de He, She y They: {genero, pirata, r}. Sin piratas, siempre los mismos (el niño y la niña de They);
 * con piratas (partes del cuerpo), a veces lo son, y más con las partes en que tienen un número impar. */
function figurasDe(sujeto, {piratas = false, parte = null} = {}) {
  const generos = {He: ["boy"], She: ["girl"], They: ["boy", "girl"]}[sujeto];
  if (!generos) return null;
  if (!piratas) return generos.map(genero => ({genero, pirata: false, r: 0}));
  const p = SIN_PIRATA.includes(parte) ? 0 : PIRATA[parte] ? 0.5 : 0.3;
  return (sujeto === "They" ? [azar(["boy", "girl"]), azar(["boy", "girl"])] : generos)
    .map(genero => ({genero, pirata: Math.random() < p, r: Math.random()}));
}
/** Dibujo de un personaje: el pirata, o un avatar de frente que no sea el del niño ni el de su amigo (You de varios). */
function srcFigura({genero, pirata, r}) {
  if (pirata) return dibujoPirata(genero);
  const libres = AVATARES.filter(a => a.startsWith(genero) && a !== avatarActual() && a !== otroAvatar());
  return dibujoAvatar(libres[Math.floor(r * libres.length)], "front");
}
/** Cuántas tienen de esa parte del cuerpo esos personajes. */
const cuantasTienen = (parte, figuras) =>
  figuras.reduce((t, f) => t + (f.pirata ? PIRATA[parte] ?? PARTES_CUERPO[parte] : PARTES_CUERPO[parte]), 0);

/** Posturas del asistente, que mira a la izquierda (al avatar): izquierda y derecha del dibujo, y brazos. */
const POSES = {
  yo: [12, 164, ["cara"]],              // se señala a sí mismo (en We, los dos asistentes)
  tu: [-8, 160, ["izquierda"]],           // señala al avatar
  otros: [34, 214, ["derecha"]],         // señala a los que están detrás de él
  quieto: [40, 164, ["abajo"]],          // escucha al avatar, con el brazo colgando
};
/** Asistente de cuerpo entero, de lado, en SVG (como imagen para el canvas). */
function cuerpoRobot(robot, pose) {
  const [x0, x1, brazos] = POSES[pose];
  const N = "#282828", gris = "#c8d2dc", oscuro = "#aab7c4";
  const tubo = (d, g = 13, color = gris) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="${g + 7}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${color}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // mano con el índice estirado, apuntando a la derecha; se gira hacia donde señala
  const mano = (x, y, giro) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(1.2)" stroke="${N}" stroke-width="3.5" stroke-linejoin="round" fill="#f4f7fa">
    <rect x="4" y="-9" width="23" height="9" rx="4.5"/><circle cx="0" cy="0" r="10.5"/><path d="M2 2 H9 M1 6 H7" stroke-width="2.5" stroke-linecap="round"/></g>`;
  const dibujoBrazo = {
    cara: tubo("M94 136 L46 174 L36 128") + mano(36, 118, -42),  // baja, dobla el codo hacia el avatar y sube hasta la cara
    izquierda: tubo("M92 140 L62 144 L36 140") + mano(30, 139, 180),
    derecha: tubo("M114 138 L142 146 L170 140") + mano(176, 139, 0),
    abajo: tubo("M84 132 L80 192") + `<circle cx="80" cy="200" r="10.5" fill="#f4f7fa" stroke="${N}" stroke-width="3.5"/>`,
  };
  const adorno = robot.adorno === "bigote"
    ? `<path d="M84 66 C78 60 68 61 60 71 C68 69 76 72 84 70 C92 72 100 69 108 71 C100 61 90 60 84 66 Z" fill="#5a3a1e" stroke="${N}" stroke-width="1.5"/>`
    : `<g stroke="${N}" stroke-width="2" stroke-linejoin="round" fill="#f06aa0"><path d="M122 20 L106 10 L108 32 Z"/><path d="M122 20 L138 10 L136 32 Z"/><circle cx="122" cy="20" r="5"/></g>`;
  const ojo = (x, rx) => `<ellipse cx="${x}" cy="46" rx="${rx}" ry="10" fill="white" stroke="${N}" stroke-width="3.5"/><circle cx="${x - 3}" cy="46" r="4" fill="${N}"/>`;
  return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} 0 ${x1 - x0} 292" width="${(x1 - x0) * 2}" height="584">
    ${tubo("M110 208 V262", 15, oscuro)}<path d="M120 284 H84 a12 13 0 0 1 12 -18 H120 Z" fill="${oscuro}" stroke="${N}" stroke-width="3.5" stroke-linejoin="round"/>
    ${tubo("M92 208 V266", 15)}<path d="M102 289 H64 a13 14 0 0 1 13 -19 H102 Z" fill="${gris}" stroke="${N}" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="90" y="92" width="20" height="24" fill="${oscuro}" stroke="${N}" stroke-width="3.5"/>
    <rect x="72" y="112" width="56" height="100" rx="17" fill="${gris}" stroke="${N}" stroke-width="4"/>
    <rect x="92" y="188" width="24" height="15" rx="4" fill="#8fcdf2" stroke="${N}" stroke-width="3"/>
    <line x1="100" y1="6" x2="100" y2="20" stroke="${N}" stroke-width="4"/><circle cx="100" cy="9" r="7" fill="#e64646" stroke="${N}" stroke-width="2"/>
    <rect x="54" y="20" width="90" height="76" rx="16" fill="${gris}" stroke="${N}" stroke-width="4"/>
    <rect x="122" y="46" width="13" height="25" rx="4" fill="${N}"/>
    ${ojo(68, 8)}${ojo(98, 10)}<line x1="68" y1="80" x2="100" y2="80" stroke="${N}" stroke-width="4" stroke-linecap="round"/>${adorno}
    ${[...brazos].reverse().map(b => dibujoBrazo[b]).join("")}</svg>`);
}

/** El robot de It, de frente: de lado solo se le verían una oreja y un brazo, y en Grammar se cuentan.
 * Codos y rodillas, con una bolita. Sin lazo ni bigote: con ellos parecía niña o niño y decían She o He. */
function frenteRobot() {
  const N = "#282828", gris = "#c8d2dc", oscuro = "#aab7c4";
  const tubo = (d, g = 13, color = gris) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="${g + 7}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${color}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bola = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="${oscuro}" stroke="${N}" stroke-width="3"/>`;
  const mano = x => `<circle cx="${x}" cy="210" r="10.5" fill="#f4f7fa" stroke="${N}" stroke-width="3.5"/>`;
  const ojo = x => `<ellipse cx="${x}" cy="50" rx="9" ry="10" fill="white" stroke="${N}" stroke-width="3.5"/><circle cx="${x}" cy="51" r="4" fill="${N}"/>`;
  return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 0 140 292" width="280" height="584">
    ${tubo("M88 208 V266", 15)}${tubo("M112 208 V266", 15)}${bola(88, 238)}${bola(112, 238)}
    <path d="M94 289 H62 a13 14 0 0 1 13 -19 H94 Z" fill="${gris}" stroke="${N}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M106 289 H138 a13 14 0 0 0 -13 -19 H106 Z" fill="${gris}" stroke="${N}" stroke-width="3.5" stroke-linejoin="round"/>
    ${tubo("M72 128 L58 168 L54 200")}${tubo("M128 128 L142 168 L146 200")}${bola(58, 168)}${bola(142, 168)}${mano(54)}${mano(146)}
    <rect x="90" y="92" width="20" height="24" fill="${oscuro}" stroke="${N}" stroke-width="3.5"/>
    <rect x="68" y="112" width="64" height="100" rx="17" fill="${gris}" stroke="${N}" stroke-width="4"/>
    <rect x="88" y="188" width="24" height="15" rx="4" fill="#8fcdf2" stroke="${N}" stroke-width="3"/>
    <line x1="100" y1="6" x2="100" y2="20" stroke="${N}" stroke-width="4"/><circle cx="100" cy="9" r="7" fill="#e64646" stroke="${N}" stroke-width="2"/>
    <rect x="42" y="44" width="16" height="28" rx="4" fill="${N}"/><rect x="142" y="44" width="16" height="28" rx="4" fill="${N}"/>
    <rect x="55" y="20" width="90" height="76" rx="16" fill="${gris}" stroke="${N}" stroke-width="4"/>
    ${ojo(80)}${ojo(120)}<line x1="86" y1="82" x2="114" y2="82" stroke="${N}" stroke-width="4" stroke-linecap="round"/></svg>`);
}

/** Quién sale en el dibujo de un sujeto, de izquierda a derecha. El avatar y el asistente conversan, siempre
 * en el mismo sitio; detrás del asistente, de quien hablan (He, She, It, They) o el otro asistente (We).
 * foco: de quién se habla; dice: de él sale el bocadillo grande; pregunta: le sale el "?" y el grande es del que
 * contesta (el avatar; en We, el otro asistente); separacion: con el de su izquierda (negativa, muy juntos:
 * They y We). varios: You con dos avatares. habla: "avatar", el enfoque nuevo: el avatar dice la frase y señala
 * (a sí mismo con I, al asistente con You; con los demás, mira al asistente y señala atrás, a los que tiene detrás). */
function escena(sujeto, {varios = false, pregunta = false, figuras = null, habla = null} = {}) {
  const robot = ROBOTS.find(r => r.voz === voz.robot) || ROBOTS[0];
  const otro = ROBOTS.find(r => r !== robot);
  const yo = {src: dibujoAvatar(avatarActual(), "side"), alto: 1, foco: sujeto === "You"};
  // Al estirar un brazo, la cabeza y los pies no quedan en medio del dibujo
  const deRobot = (r, pose, resto) => {
    const centro = (100 - POSES[pose][0]) / (POSES[pose][1] - POSES[pose][0]);
    return {src: cuerpoRobot(r, pose), alto: 0.96, cabeza: centro, pies: centro, ...resto};
  };
  const asistente = (pose, foco = false) => deRobot(robot, pose, {foco, dice: !pregunta, pregunta});
  yo.dice = pregunta && sujeto !== "We";
  if (habla === "avatar") {
    const avatarQue = pose => ({src: dibujoAvatar(avatarActual(), pose), alto: 1, dice: true});
    // We: el avatar y su asistente, pegados y señalándose; en una pregunta, el "you" de varios contesta "we"
    if (sujeto === "We" || (pregunta && sujeto === "You" && varios)) {
      return [{...avatarQue("mi"), foco: true}, deRobot(robot, pregunta ? "quieto" : "yo", {foco: true, separacion: -0.02, pregunta})];
    }
    // en una pregunta, "you" es el avatar, que contesta "I…"
    if (sujeto === "I" || (pregunta && sujeto === "You")) return [{...avatarQue("mi"), foco: true}, deRobot(robot, "quieto", {pregunta})];
    // You: el asistente; con varios, también el otro asistente, a su lado
    if (sujeto === "You") {
      return [avatarQue("tu"), deRobot(robot, "quieto", {foco: true}),
              ...(varios ? [deRobot(otro, "quieto", {foco: true, separacion: -0.12})] : [])];
    }
  }
  if (sujeto === "I") return [yo, asistente("yo", true)];
  if (sujeto === "You") {
    const amigo = {src: dibujoAvatar(otroAvatar(), "side"), alto: 1, foco: true};
    return [...(varios ? [amigo] : []), yo, asistente("tu")];
  }
  if (sujeto === "We") {
    return [yo, asistente("yo", true), deRobot(otro, "yo", {foco: true, separacion: -0.12, dice: pregunta})];
  }
  // los piratas, algo más altos: el sombrero cuenta en el alto y si no se quedaban más bajitos que los niños
  // It: con el enfoque nuevo, un robot como los asistentes, de frente y en color
  const dibujos = sujeto !== "It" ? (figuras || figurasDe(sujeto)).map(srcFigura)
    : habla === "avatar" ? [frenteRobot()] : SUJETOS.It.dibujos;
  const terceros = dibujos.map((src, i) => ({src, alto: src.includes("pirate_") ? 1.1 : 1, foco: true, ...(i > 0 && {separacion: -0.05})}));
  if (habla === "avatar") {
    return [...terceros, {src: dibujoAvatar(avatarActual(), "alla"), alto: 1, dice: true, separacion: 0.06},
            deRobot(robot, "quieto", {pregunta})];
  }
  return [yo, asistente("otros"), ...terceros];
}

const AZUL_PREGUNTA = "#d3e9fb";  // lo que pregunta el asistente: su bocadillo y su frase (.pregunta en styles.css)

/** Bocadillo pequeño y azul con "?" sobre la cabeza del que pregunta; el pico, hacia abajo. */
function pintarPregunta(ctx, x, y, k) {
  const [w, h] = [64 * k, 44 * k];
  ctx.save();
  ctx.fillStyle = AZUL_PREGUNTA;
  ctx.strokeStyle = "#282828";
  ctx.lineWidth = 3.5;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h - 10 * k, w, h, 14 * k);
  ctx.stroke();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 9 * k, y - 11 * k); ctx.lineTo(x, y); ctx.lineTo(x + 9 * k, y - 11 * k);
  ctx.stroke();
  ctx.fill();
  ctx.fillRect(x - 8 * k, y - 14 * k, 16 * k, 4 * k);
  ctx.fillStyle = "#282828";
  ctx.font = `bold ${38 * k}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("?", x, y - h / 2 - 8 * k);
  ctx.restore();
}

// Sobre las cabezas, para el pico del bocadillo grande y, si lo hay, el de la pregunta; en proporción al alto
const AIRE = 0.1, AIRE_PREGUNTA = 0.32, ALTO_PREGUNTA = 0.27;

/** Alto de las figuras para que quepan en ancho x alto, contando el aire de encima. */
function medirEscena(figuras, ancho, alto) {
  const separacion = f => f.separacion ?? 0.015;
  const anchos = figuras.map(f => { const d = listas.get(f.src); return d.width / d.height * f.alto; });
  const total = anchos.reduce((t, a) => t + a, 0) + figuras.slice(1).reduce((t, f) => t + separacion(f), 0);
  const aire = figuras.some(f => f.pregunta) ? AIRE_PREGUNTA : AIRE;
  return {anchos, separacion, total, aire, alto: Math.min(alto / (1 + aire), ancho / total)};
}

/** Pinta la escena centrada en cx, con los pies de todos en el suelo. Devuelve la punta de la antena
 * del que dice la frase: de ahí sale el bocadillo grande. */
function pintarEscena(ctx, figuras, {anchos, separacion, total, alto}, cx, suelo) {
  let x = cx - total * alto / 2;
  const puestos = figuras.map((f, i) => {
    const h = alto * f.alto, w = alto * anchos[i];
    const p = {x, y: suelo - h, w, h};
    x += w + (figuras[i + 1] ? separacion(figuras[i + 1]) * alto : 0);
    return p;
  });
  // Una luz en el suelo bajo aquel de quien se habla
  ctx.fillStyle = "#ffd94a";
  figuras.forEach((f, i) => {
    if (!f.foco) return;
    const p = puestos[i];
    ctx.beginPath();
    ctx.ellipse(p.x + p.w * (f.pies || 0.5), suelo - alto * 0.015, alto * 0.21, alto * 0.045, 0, 0, 2 * Math.PI);
    ctx.fill();
  });
  const cabeza = i => [puestos[i].x + puestos[i].w * (figuras[i].cabeza || 0.5), puestos[i].y - 2];
  figuras.forEach((f, i) => {
    ctx.drawImage(listas.get(f.src), puestos[i].x, puestos[i].y, puestos[i].w, puestos[i].h);
    if (f.pregunta) pintarPregunta(ctx, ...cabeza(i), alto * ALTO_PREGUNTA / 58);
  });
  return cabeza(figuras.findIndex(f => f.dice));
}

/** Bocadillo grande en [x, x + w] x [y, y + h], con el pico hasta (px, py). */
function pintarBocadilloGrande(ctx, x, y, w, h, px, py) {
  const r = 34, base = 26, abajo = y + h;
  const c = Math.max(x + r + base, Math.min(px, x + w - r - base));
  ctx.save();
  ctx.fillStyle = "white";
  ctx.strokeStyle = "#282828";
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, abajo, r);
  ctx.arcTo(x + w, abajo, x, abajo, r);
  ctx.lineTo(c + base, abajo); ctx.lineTo(px, py); ctx.lineTo(c - base, abajo);
  ctx.arcTo(x, abajo, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** La conversación, con la parte del cuerpo n veces en el bocadillo. */
function componerPersona(sujeto, tarjeta, n, {pregunta = false, figuras = null, habla = null} = {}) {
  return componerSujeto(sujeto, Array(n).fill(tarjeta.archivo), {pregunta, grande: false, figuras, habla});
}

/** ✓ verde o ✗ roja en un círculo, centrado en (x, y): la esquina de la tarjetita. */
function pintarMarca(ctx, x, y, r, si) {
  ctx.save();
  ctx.fillStyle = si ? "#3a9d4a" : "#d9443a";
  ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "white";
  ctx.lineWidth = r * 0.28;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.beginPath();
  if (si) {
    ctx.moveTo(x - r * 0.45, y + r * 0.02); ctx.lineTo(x - r * 0.1, y + r * 0.38); ctx.lineTo(x + r * 0.48, y - r * 0.35);
  } else {
    ctx.moveTo(x - r * 0.4, y - r * 0.4); ctx.lineTo(x + r * 0.4, y + r * 0.4);
    ctx.moveTo(x + r * 0.4, y - r * 0.4); ctx.lineTo(x - r * 0.4, y + r * 0.4);
  }
  ctx.stroke();
  ctx.restore();
}

/** Dibujo de una tarjeta de Feelings con la cara del niño o de la niña. */
const cara = (tarjeta, quien) => (tarjeta.variantes || []).find(a => a.includes(`.${quien}.`)) || tarjeta.archivo;

const LABORABLES = ["Mo", "Tu", "We", "Th", "Fr"];
const SEMANA = {width: 400, height: 110};

/** 5 casillas de lunes a viernes, cada una con su ✓ o su ✗. */
function pintarSemana(ctx, semana, x, y, w, h) {
  const hueco = w * 0.02, cw = (w - hueco * 4) / 5;
  LABORABLES.forEach((d, i) => {
    const cx = x + i * (cw + hueco);
    ctx.fillStyle = "white";
    ctx.strokeStyle = "#282828";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cx, y, cw, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#555";
    ctx.font = `bold ${h * 0.25}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(d, cx + cw / 2, y + h * 0.3);
    pintarMarca(ctx, cx + cw / 2, y + h * 0.66, h * 0.23, semana[i]);
  });
}

const ALTO_PERSONAS = 740;  // alto del lienzo de los ejercicios con personajes (ancho, 800)

/** El avatar y el asistente conversan (ver escena) y encima, en un bocadillo grande que sale del asistente,
 * lo que dice: esos dibujos, en fila. grande: ocupan todo el bocadillo; si no, siempre el mismo
 * tamaño, haya los que haya. marca: ✓ / ✗ en el último dibujo. semana: además, 5 casillas de lunes a viernes
 * con ✓ / ✗. pregunta: el asistente solo lleva un "?" y los dibujos son la respuesta, en el bocadillo del que contesta. */
function componerSujeto(sujeto, archivos, {grande = true, marca = null, semana = null, varios = false, pregunta = false, figuras = null, habla = null} = {}) {
  const W = 800, H = ALTO_PERSONAS, margen = 8, relleno = 32, hueco = 36;
  const lienzo = crear("canvas");
  lienzo.width = W;
  lienzo.height = H;
  const ctx = lienzo.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, W, H);

  // Lo que va dentro del bocadillo, con su tamaño
  const libre = W - 2 * (margen + relleno) - (semana ? SEMANA.width + hueco : 0);
  const celda = grande ? (libre - hueco * (archivos.length - 1)) / archivos.length : 135;
  const piezas = archivos.map(src => {
    const img = listas.get(src);
    const esc = Math.min(celda / img.width, (grande ? 235 : 150) / img.height);
    return {img, w: img.width * esc, h: img.height * esc};
  });
  if (semana) piezas.push({semana, w: SEMANA.width, h: SEMANA.height});
  const dentro = piezas.reduce((t, p) => t + p.w, 0) + hueco * (piezas.length - 1);
  const bw = Math.max(dentro + 2 * relleno, 300), bh = Math.max(...piezas.map(p => p.h)) + 2 * relleno;

  // Todo junto, centrado a lo alto
  const quienes = escena(sujeto, {varios, pregunta, figuras, habla});
  const medidas = medirEscena(quienes, W - 2 * margen, H - 3 * margen - bh);
  const by = (H - bh - medidas.alto * (1 + medidas.aire)) / 2;
  const [px, py] = pintarEscena(ctx, quienes, medidas, W / 2, by + bh + medidas.alto * (1 + medidas.aire) - margen / 2);
  // El bocadillo, centrado, pero siempre por encima del que habla
  const bx = Math.max(margen, Math.min(W - margen - bw, Math.max(px + 70 - bw, Math.min(px - 70, (W - bw) / 2))));
  pintarBocadilloGrande(ctx, bx, by, bw, bh, px, py - 4);

  let x = bx + (bw - dentro) / 2;
  piezas.forEach(({img, w, h}, i) => {
    const y = by + (bh - h) / 2;
    if (img) {
      ctx.drawImage(img, x, y, w, h);
      if (marca && i === archivos.length - 1) pintarMarca(ctx, x + w, y + h * 0.04, Math.min(w, h) * 0.16, marca === "si");
    } else {
      pintarSemana(ctx, semana, x, y, w, h);
    }
    x += w + hueco;
  });
  return lienzo;
}

/* ---------- Voz ---------- */
/* El robot habla con audios ya generados (audio/<voz>/*.ogg, voz de Piper con efecto robótico,
 * creados por actualizar_web.py). Si falta alguno, se usa la voz del dispositivo. */

// {alba: Map(clave -> segundo en que empieza cada palabra), alan: ...}
const AUDIOS = Object.fromEntries(Object.entries(window.DATOS.audios || {}).map(([v, a]) => [v, new Map(Object.entries(a))]));
// Robots del selector del principio: voz y adorno de la cara
const ROBOTS = [{voz: "alba", adorno: "lazo"}, {voz: "alan", adorno: "bigote"}];
const VOZ_NINO = "nino";  // la de todos los avatares; solo tiene las respuestas
const voz = {elegida: null, turno: 0, pendiente: null, audio: null, robot: leerRobotGuardado()};

function leerRobotGuardado() {
  try { return localStorage.getItem("robot") || ROBOTS[0].voz; } catch { return ROBOTS[0].voz; }
}

/** 'These are the pencil cases' -> 'these_are_the_pencil_cases' (igual que en actualizar_web.py). */
const claveAudio = texto => (texto.toLowerCase().match(/[a-z]+/g) || []).join("_");

function elegirVoz() {
  const voces = speechSynthesis.getVoices();
  voz.elegida = voces.find(v => /^en[-_]GB/i.test(v.lang)) || voces.find(v => /^en/i.test(v.lang)) || null;
}
if ("speechSynthesis" in window) {
  elegirVoz();
  speechSynthesis.addEventListener("voiceschanged", elegirVoz);
}

/** Corta lo que se esté diciendo (avisando a quien lo pidió). */
function callar() {
  voz.turno++;
  if (voz.audio) {
    voz.audio.pause();
    voz.audio = null;
  }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  const pendiente = voz.pendiente;
  voz.pendiente = null;
  if (pendiente) pendiente(true);
}

/** Dice el texto en inglés. alTerminar(cortado) se llama al acabar o si se corta;
 * alPalabra(i), al empezar cada palabra. Con solo, dice nada más que las primeras palabras
 * (la pregunta: está grabada junto con su respuesta, con una pausa en medio). Con deNino, lo dice el avatar.
 * Una pregunta con su respuesta se dice a dos voces: pregunta el asistente y contesta el avatar.
 * alEmpezar(), cuando empieza a sonar de verdad (si el audio no estaba descargado, tarda un poco). */
function hablar(texto, alTerminar, alPalabra = () => {}, {solo = 0, deNino = false, alEmpezar = () => {}} = {}) {
  const [, pregunta, respuesta] = texto.match(/^(.+\?) (.+)$/) || [];
  if (pregunta && !solo) {
    const n = pregunta.split(" ").length;
    return hablar(texto, cortado => cortado ? alTerminar(true)
      : hablar(respuesta, alTerminar, i => alPalabra(i < 0 ? i : i + n), {deNino: true}), alPalabra, {solo: n, alEmpezar});
  }
  callar();
  const turno = voz.turno;
  voz.pendiente = alTerminar;
  const terminar = () => {
    if (turno !== voz.turno) return;
    voz.pendiente = null;
    voz.audio = null;
    alTerminar(false);
  };
  const clave = claveAudio(texto);
  const quien = deNino && AUDIOS[VOZ_NINO]?.has(clave) ? VOZ_NINO : voz.robot;
  const inicios = AUDIOS[quien] && AUDIOS[quien].get(clave);
  const dispositivo = () => hablarDispositivo(solo ? texto.split(" ").slice(0, solo).join(" ") : texto, turno, terminar, alPalabra, alEmpezar);
  if (!inicios || (solo && !inicios[solo])) return dispositivo();

  const url = `audio/${quien}/${clave}.ogg`;
  const audio = new Audio();
  voz.audio = audio;
  const planB = () => { if (turno === voz.turno && voz.audio === audio) dispositivo(); };
  audio.onended = terminar;
  audio.onplaying = () => alEmpezar();
  audio.onerror = planB;
  const sonar = src => {
    if (voz.audio !== audio) return;  // ya se ha cortado
    audio.src = src;
    audio.play().catch(planB);
  };
  let parar = Infinity;  // solo si no se puede recortar: se para sobre la marcha, menos exacto
  if (solo) {
    const fin = inicios[solo] - 0.07;  // en la pausa entre la pregunta y la respuesta
    recortar(url, fin).then(sonar, () => { parar = fin - 0.05; sonar(url); });
  } else {
    sonar(url);
  }
  let palabra = -1;
  const seguir = () => {
    if (voz.audio !== audio) return;
    if (audio.currentTime >= parar) {
      audio.pause();
      return terminar();
    }
    // un pelín antes de que suene, que el ojo tarda más que el oído
    const i = audio.currentTime > 0 ? inicios.findLastIndex((t, k) => !k || t <= audio.currentTime + 0.04) : -1;
    if (i !== palabra) alPalabra(palabra = i);
    requestAnimationFrame(seguir);
  };
  requestAnimationFrame(seguir);
  // Si el audio se queda colgado, se da por dicho: las pruebas esperan a que acabe para dejar seguir
  setTimeout(() => { if (voz.audio === audio) terminar(); }, 15000);
}

const recortes = new Map();  // url -> promesa del trozo, para no recortarlo cada vez que se repite

/** El principio de un audio, hasta ese segundo, como un WAV aparte. Pararlo sobre la marcha no vale: los móviles
 * tardan en callarse y se colaba el principio de la respuesta. */
function recortar(url, fin) {
  if (!recortes.has(url)) {
    const trozo = (async () => {
      const respuesta = await fetch(url);
      if (!respuesta.ok) throw new Error(`${respuesta.status} ${url}`);
      const sr = 22050;
      const audio = await new OfflineAudioContext(1, 1, sr).decodeAudioData(await respuesta.arrayBuffer());
      const n = Math.min(Math.round(fin * sr), audio.length), bajada = sr * 0.03;  // se apaga suave, sin chasquido
      const muestras = Int16Array.from(audio.getChannelData(0).subarray(0, n),
        (x, i) => Math.max(-1, Math.min(1, x * Math.min(1, (n - i) / bajada))) * 32767);
      const c = new DataView(new ArrayBuffer(44));  // cabecera: PCM de 16 bits, mono
      const texto = (pos, t) => [...t].forEach((l, i) => c.setUint8(pos + i, l.charCodeAt(0)));
      texto(0, "RIFF"); c.setUint32(4, 36 + n * 2, true); texto(8, "WAVEfmt ");
      c.setUint32(16, 16, true); c.setUint16(20, 1, true); c.setUint16(22, 1, true);
      c.setUint32(24, sr, true); c.setUint32(28, sr * 2, true); c.setUint16(32, 2, true); c.setUint16(34, 16, true);
      texto(36, "data"); c.setUint32(40, n * 2, true);
      return URL.createObjectURL(new Blob([c, muestras], {type: "audio/wav"}));
    })();
    recortes.set(url, trozo);
    trozo.catch(() => recortes.delete(url));
  }
  return recortes.get(url);
}

/** Voz del dispositivo, con la frase entera de una vez (por palabras queda muy cortado). */
function hablarDispositivo(texto, turno, terminar, alPalabra, alEmpezar = () => {}) {
  voz.audio = null;
  alEmpezar();
  if (!("speechSynthesis" in window)) return setTimeout(terminar, 300);
  const frase = new SpeechSynthesisUtterance(texto.toLowerCase());
  frase.lang = voz.elegida ? voz.elegida.lang : "en-GB";
  if (voz.elegida) frase.voice = voz.elegida;
  frase.rate = 0.85;
  let hecho = false;
  const fin = () => {
    if (hecho) return;
    hecho = true;
    clearTimeout(reloj);
    if (turno === voz.turno) terminar();
  };
  const reloj = setTimeout(fin, 2000 + 120 * texto.length);  // por si el navegador no avisa
  frase.onend = fin;
  frase.onboundary = e => {  // no todos los dispositivos avisan
    if (turno === voz.turno && !hecho && e.name !== "sentence") alPalabra(texto.slice(0, e.charIndex).split(" ").length - 1);
  };
  frase.onerror = fin;
  try {
    speechSynthesis.speak(frase);
  } catch (error) {
    fin();
  }
}

/* ---------- Robot ---------- */

/** Carita de robot en SVG. animo: null, "feliz", "triste" o "sobrecargado". carga: 0-1 de rojo.
 * adorno: null, "bigote" o "lazo" (solo en el selector de voz). */
function svgRobot({animo = null, boca = false, carga = 0, adorno = null} = {}) {
  const id = "c" + Math.random().toString(36).slice(2);
  let ojos = "";
  for (const x of [33, 67]) {
    if (animo === "feliz") {
      const puntos = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 14 : 6.3, a = Math.PI / 2 + i * Math.PI / 5;
        puntos.push(`${(x + r * Math.cos(a)).toFixed(1)},${(46 - r * Math.sin(a)).toFixed(1)}`);
      }
      ojos += `<polygon points="${puntos.join(" ")}" fill="#ffc800" stroke="#282828" stroke-width="2"/>`;
    } else if (animo === "sobrecargado") {
      ojos += `<path d="M${x - 8} 38 L${x + 8} 54 M${x - 8} 54 L${x + 8} 38" stroke="#282828" stroke-width="5" stroke-linecap="round"/>`;
    } else {
      ojos += `<circle cx="${x}" cy="46" r="10" fill="white" stroke="#282828" stroke-width="3.5"/>
               <circle cx="${x}" cy="46" r="4" fill="#282828"/>`;
      if (animo === "triste") {
        const lx = x < 50 ? x - 10 : x + 10;
        ojos += `<path d="M${lx} 54 L${lx - 5} 64 A5 5 0 1 0 ${lx + 5} 64 Z" fill="#3c96f0"/>`;
      }
    }
  }
  const nivel = 95 - 75 * Math.min(carga, 1);
  const bocaSvg = boca
    ? `<rect x="30" y="66" width="40" height="20" rx="6" fill="#282828"/>`
    : `<line x1="30" y1="76" x2="70" y2="76" stroke="#282828" stroke-width="4" stroke-linecap="round"/>`;
  let adornoSvg = "";
  if (adorno === "bigote") {
    adornoSvg = `<path d="M50 63 C44 57 33 58 25 68 C33 66 42 69 50 67 C58 69 67 66 75 68 C67 58 56 57 50 63 Z"
                       fill="#5a3a1e" stroke="#282828" stroke-width="1.5"/>`;
  } else if (adorno === "lazo") {
    adornoSvg = `<g stroke="#282828" stroke-width="2" stroke-linejoin="round" fill="#f06aa0">
                   <path d="M74 21 L58 11 L60 33 Z"/><path d="M74 21 L90 11 L88 33 Z"/>
                   <circle cx="74" cy="21" r="5"/></g>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <defs><clipPath id="${id}"><rect x="10" y="20" width="80" height="75" rx="14"/></clipPath></defs>
    <line x1="50" y1="6" x2="50" y2="20" stroke="#282828" stroke-width="4"/>
    <circle cx="50" cy="7" r="7" fill="#e64646" stroke="#282828" stroke-width="2"/>
    <rect x="2" y="45" width="8" height="25" fill="#282828"/>
    <rect x="90" y="45" width="8" height="25" fill="#282828"/>
    <rect x="10" y="20" width="80" height="75" rx="14" fill="#c8d2dc"/>
    <rect x="10" y="${nivel}" width="80" height="${95 - nivel}" fill="#eb3c32" clip-path="url(#${id})"/>
    <rect x="10" y="20" width="80" height="75" rx="14" fill="none" stroke="#282828" stroke-width="4"/>
    ${ojos}${bocaSvg}${adornoSvg}</svg>`;
}

// Mini-bocadillo en blanco que sale del robot (más estrecho que el antiguo altavoz)
const SVG_BOCADILLO = `<svg viewBox="0 0 44 100" aria-hidden="true">
  <path d="M8 14 H38 Q42 14 42 18 V42 Q42 46 38 46 H18 L4 58 L10 46 H8 Q4 46 4 42 V18 Q4 14 8 14 Z"
        fill="white" stroke="#282828" stroke-width="3.5" stroke-linejoin="round"/></svg>`;

/** Contador de ejercicios compartido por todos los robots; se vacía al cambiar de sección. */
const carga = {hechos: 0, limite: EJERCICIOS_DESCANSO, robots: new Set(), alSobrecargar: null};

function ejercicioHecho() {
  if (carga.hechos >= carga.limite) return;  // ya está lleno; esperando al descanso
  carga.hechos++;
  carga.robots.forEach(r => r.pintar());
  if (carga.hechos >= carga.limite && carga.alSobrecargar) carga.alSobrecargar();
}

function vaciarCarga() {
  carga.hechos = 0;
  carga.robots.forEach(r => r.pintar());
}

/** Botón 🤖💬: lee lo que devuelve texto(); mientras habla se pone amarillo y mueve la boca. */
class Robot {
  constructor(texto, {grande = false, alTerminar = null, alCambiar = null, alPalabra = null} = {}) {
    this.texto = texto;
    this.alPalabra = alPalabra;  // (i): la palabra que está diciendo, o -1 al callarse
    this.alCambiar = alCambiar;  // al empezar a hablar y al callarse: las pruebas quitan y ponen el siguiente
    this.alTerminar = alTerminar;
    this.animo = null;
    this.boca = false;
    this.hablando = false;
    this.turno = 0;
    this.el = crear("button", {class: "robot" + (grande ? " grande" : ""), "aria-label": "Escuchar",
                               onclick: () => this.pulsar()});
    carga.robots.add(this);
    this.pintar();
  }

  pintar() {
    // al acertar o fallar se queda con la boca abierta; si habla, la mueve
    const boca = this.hablando ? this.boca : this.animo === "feliz" || this.animo === "triste";
    this.el.innerHTML = svgRobot({animo: this.animo, boca,
                                  carga: carga.hechos / carga.limite}) + SVG_BOCADILLO;
    this.el.classList.toggle("hablando", this.hablando);
  }

  set activo(valor) { this.el.disabled = !valor; }

  ponerAnimo(animo) {
    this.animo = animo;
    this.pintar();
  }

  pulsar() {
    if (this.el.disabled) return;
    const dicho = this.texto();  // el texto, o {texto, solo}: solo sus primeras palabras
    if (!dicho) return;
    const {texto, solo} = dicho.texto ? dicho : {texto: dicho};
    const turno = ++this.turno;
    clearInterval(this.reloj);
    this.hablando = true;
    // Hasta que suena, una rueda (el audio puede estar bajándose); entonces mueve la boca
    this.el.classList.add("cargando");
    const alEmpezar = () => {
      if (turno !== this.turno || !this.hablando) return;
      this.el.classList.remove("cargando");
      clearInterval(this.reloj);
      this.reloj = setInterval(() => { this.boca = !this.boca; this.pintar(); }, 180);
    };
    this.pintar();
    if (this.alCambiar) this.alCambiar();
    const alPalabra = i => { if (this.alPalabra) this.alPalabra(i); };
    hablar(texto, cortado => {
      alPalabra(-1);
      if (turno !== this.turno) return;  // se volvió a pulsar: sigue la nueva
      clearInterval(this.reloj);
      this.el.classList.remove("cargando");
      this.hablando = false;
      this.boca = false;
      this.pintar();
      if (this.alCambiar) this.alCambiar();
      if (this.alTerminar) this.alTerminar(cortado);
    }, alPalabra, {solo, deNino: this.deNino, alEmpezar});
  }
}

/** Botón como el del robot, pero con la cara del avatar: dice lo que contesta el niño. */
class BotonAvatar extends Robot {
  get deNino() { return true; }

  pintar() {
    const src = dibujoAvatar(avatarActual(), "front");
    if (this.src !== src) {
      this.src = src;
      this.el.classList.add("con-avatar");
      this.el.setAttribute("aria-label", "Responder");
      this.el.innerHTML = `<span class="cara-avatar" style="background-image: url(${src})"></span>` + SVG_BOCADILLO;
    }
    this.el.classList.toggle("hablando", this.hablando);
  }
}

/** Resalta la palabra i (las .palabra de el, en orden); con -1, ninguna. */
function resaltarPalabra(el, i) {
  el.querySelectorAll(".palabra").forEach((p, k) => p.classList.toggle("sonando", k === i));
}

/** La frase, con cada palabra en su .palabra. */
const enPalabras = frase => frase.split(" ").flatMap((p, i) => [...(i ? [" "] : []), crear("span", {class: "palabra"}, p)]);

/* ---------- Iconos de ojo (modos) ---------- */

function svgOjo(tachado) {
  return `<svg viewBox="0 0 100 60" aria-hidden="true">
    <ellipse cx="50" cy="30" rx="44" ry="22" fill="none" stroke="#282828" stroke-width="6"/>
    <circle cx="50" cy="30" r="12" fill="#282828"/>
    ${tachado ? `<line x1="18" y1="56" x2="82" y2="4" stroke="white" stroke-width="14"/>
                 <line x1="18" y1="56" x2="82" y2="4" stroke="#282828" stroke-width="6" stroke-linecap="round"/>` : ""}
  </svg>`;
}

/* ---------- Arrastrar con el dedo (móvil) ---------- */

// En pantallas táctiles no se ven las flechas ◀ ▶ ni Siguiente: se arrastra con el dedo
const TACTIL = matchMedia("(pointer: coarse)").matches;
document.body.classList.toggle("tactil", TACTIL);

/** Arrastre horizontal en la zona: lo que se mueve sigue al dedo y, si se suelta lejos,
 * pasa al siguiente (hacia la izquierda) o al anterior (hacia la derecha).
 * acciones: {siguiente, anterior, puedeSiguiente, puedeAnterior}.
 * A los lados se ponen flechas translúcidas como pista (también se pueden tocar). */
function arrastre(zona, movil, acciones) {
  const flecha = (lado, accion, simbolo) =>
    crear("button", {class: `flecha-pista ${lado}`, "aria-hidden": "true", tabindex: "-1",
                     onclick: () => { if (puede(accion)) acciones[accion](); }}, simbolo);
  const puede = accion => acciones[accion] && (accion === "siguiente" ? acciones.puedeSiguiente()
                                                                      : acciones.puedeAnterior());
  const flechas = {anterior: flecha("izquierda", "anterior", "‹"), siguiente: flecha("derecha", "siguiente", "›")};
  zona.classList.add("arrastrable");
  zona.append(flechas.anterior, flechas.siguiente);

  let inicio = null, arrastrando = false, recienArrastrado = false;
  zona.addEventListener("pointerdown", e => {
    if (e.pointerType !== "touch" || inicio) return;
    inicio = {x: e.clientX, y: e.clientY, id: e.pointerId};
    arrastrando = false;
    movil.style.transition = "none";
  });
  zona.addEventListener("pointermove", e => {
    if (!inicio || e.pointerId !== inicio.id) return;
    const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
    if (!arrastrando && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
      arrastrando = true;
      zona.setPointerCapture(e.pointerId);
    }
    if (arrastrando) {
      // hacia un lado sin nada que pasar, se mueve poco (como un tope)
      const posible = puede(dx < 0 ? "siguiente" : "anterior");
      movil.style.transform = `translateX(${posible ? dx : dx * 0.2}px)`;
    }
  });
  const soltar = (e, cancelado) => {
    if (!inicio || e.pointerId !== inicio.id) return;
    const dx = e.clientX - inicio.x;
    inicio = null;
    movil.style.transition = "transform 0.2s ease";
    movil.style.transform = "";
    if (!arrastrando) return;
    recienArrastrado = true;  // el "click" que llega al soltar no cuenta
    setTimeout(() => { recienArrastrado = false; }, 50);
    const umbral = Math.min(80, zona.clientWidth * 0.2);
    if (cancelado) return;
    if (dx < -umbral && puede("siguiente")) acciones.siguiente();
    else if (dx > umbral && puede("anterior")) acciones.anterior();
  };
  zona.addEventListener("pointerup", e => soltar(e, false));
  zona.addEventListener("pointercancel", e => soltar(e, true));
  zona.addEventListener("click", e => {
    if (recienArrastrado) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  return {
    /** Enseña solo las flechas de lo que se puede hacer ahora. */
    actualizar() {
      for (const [accion, f] of Object.entries(flechas)) f.classList.toggle("oculta", !puede(accion));
    },
  };
}

/* ---------- Vocabulary ---------- */

/** Tarjetas para estudiar, de una en una (Vocabulary y también las frases de Grammar).
 * opciones: preparar(tarjetas) -> mazo, dibujo(carta), texto(carta), proporcion de la tarjeta
 * y clase extra para la tarjeta. */
class VistaVocabulario {
  constructor({preparar = t => barajar(t.map(conVariante)), dibujo = dibujoTarjeta, texto = c => c.nombre,
               proporcion = 0.72, clase = "", habla = null} = {}) {
    Object.assign(this, {preparar, dibujar: dibujo, textoDe: texto, proporcion});
    this.modo = "entrenamiento";
    this.mazo = [];
    this.pos = 0;
    this.pista = 0;  // modo test: 0 = "?", 1 = iniciales "P***** C***", 2 = palabra entera

    // Un solo botón para cambiar de modo: enseña el ojo del modo al que se pasa
    // (con la palabra a la vista, ojo tachado; en modo test, ojo normal)
    this.botonOjo = crear("button", {class: "boton boton-ojo",
      onclick: () => this.cambiarModo(this.modo === "test" ? "entrenamiento" : "test")});

    this.dibujo = crear("div", {class: "dibujo"});
    this.palabra = crear("div", {class: "palabra"});
    this.tarjeta = crear("div", {class: `tarjeta ${clase}`, onclick: () => this.avanzar()}, this.dibujo, this.palabra);
    this.hueco = crear("div", {class: "hueco"}, this.tarjeta);
    new ResizeObserver(() => this.redimensionar()).observe(this.hueco);
    this.arrastre = arrastre(this.hueco, this.tarjeta, {
      siguiente: () => this.mover(1), anterior: () => this.mover(-1),
      puedeSiguiente: () => this.mazo.length > 0, puedeAnterior: () => this.pos > 0});

    this.contador = crear("span", {class: "marcador"});
    // con habla: "avatar", lo dice el niño: botón con su cara y su voz
    this.robot = new (habla === "avatar" ? BotonAvatar : Robot)(() => this.palabraVisible() ? this.textoDe(this.carta()) : null);
    const controles = crear("div", {class: "fila-botones"},
      crear("button", {class: "boton solo-raton", onclick: () => this.mover(-1), "aria-label": "Anterior"}, "◀"),
      this.contador,
      crear("button", {class: "boton solo-raton", onclick: () => this.mover(1), "aria-label": "Siguiente"}, "▶"),
      this.botonOjo,
      this.robot.el);

    this.el = crear("section", {class: "vista"}, this.hueco, controles);
  }

  entrar(tarjetas) {
    this.tarjetas = tarjetas;
    this.empezar();
  }

  empezar() {
    this.mazo = this.preparar(this.tarjetas);
    this.pos = 0;
    this.pista = 0;
    this.mostrar();
  }

  carta() { return this.mazo[this.pos]; }
  palabraVisible() { return this.mazo.length > 0 && (this.modo !== "test" || this.pista === 2); }

  cambiarModo(modo) {
    this.modo = modo;
    this.pista = 0;
    this.mostrar();
  }

  /** En modo test, primero da pistas; si la palabra ya se ve, pasa a la siguiente. */
  avanzar() {
    if (this.modo === "test" && this.pista < 2) {
      this.pista++;
      this.mostrar();
    } else {
      this.mover(1);
    }
  }

  mover(paso) {
    if (!this.mazo.length) return;
    if (paso > 0 && this.modo === "test" && this.pista === 2) ejercicioHecho();
    this.pista = 0;
    this.pos += paso;
    if (this.pos >= this.mazo.length) {  // fin del mazo: se vuelve a barajar
      this.mazo = this.preparar(this.tarjetas);
      this.pos = 0;
    }
    this.pos = Math.max(this.pos, 0);
    this.mostrar();
  }

  mostrar() {
    const test = this.modo === "test";
    this.botonOjo.innerHTML = svgOjo(!test);
    this.botonOjo.setAttribute("aria-label", test ? "Ver la palabra" : "Ocultar la palabra");
    if (!this.mazo.length) return;
    const carta = this.carta();
    this.dibujo.replaceChildren(this.dibujar(carta));
    const pista = this.modo === "test" ? this.pista : 2;
    let texto = this.textoDe(carta).toUpperCase();
    if (pista === 0) texto = "?";
    else if (pista === 1) texto = texto.replace(/[A-Z]+/g, p => p[0] + "*".repeat(p.length - 1));
    // Con pregunta, en dos líneas: lo que pregunta el asistente (en azul) y lo que se contesta
    const [, pregunta, respuesta] = texto.match(/^(.+\?) (.+)$/) || [];
    this.palabra.replaceChildren(...(pregunta
      ? [crear("div", {class: "pregunta"}, pregunta), crear("div", {}, respuesta)] : [texto]));
    this.palabra.classList.toggle("con-pregunta", Boolean(pregunta));
    this.palabra.classList.toggle("oculta", pista < 2);
    this.contador.textContent = `${this.pos + 1} / ${this.mazo.length}`;
    this.robot.activo = this.palabraVisible();
    this.arrastre.actualizar();
    this.redimensionar();
  }

  repintar() { this.mostrar(); }

  redimensionar() {
    const [w, h] = encajar(this.hueco, this.proporcion, 12);
    this.tarjeta.style.width = w + "px";
    this.tarjeta.style.height = h + "px";
    ajustarTexto(this.palabra, h * (this.palabra.children.length ? 0.052 : 0.075));
  }

  tecla(e) {
    if (e.key === " ") this.avanzar();
    else if (e.key === "ArrowRight") this.mover(1);
    else if (e.key === "ArrowLeft") this.mover(-1);
    else return false;
    return true;
  }
}

/* ---------- Listening ---------- */

/** Marcador de las pruebas: aciertos y hechas; en el juego, por qué intento va de los 10 de la etapa. */
function textoMarcador(vista, respondida) {
  if (!vista.juego) return `Aciertos: ${vista.aciertos} / ${vista.hechas}`;
  const intento = Math.min(vista.hechas + (respondida ? 0 : 1), vista.juego.intentos);
  return `${intento} / ${vista.juego.intentos} · ✓ ${vista.aciertos}`;
}

class VistaListening {
  constructor() {
    this.aciertos = this.hechas = 0;
    this.ronda = 0;
    this.marcador = crear("div", {class: "marcador"});
    this.robot = new Robot(() => { this.rondaLeida = this.ronda; return this.objetivo.nombre; },
                           {grande: true, alTerminar: cortado => this.finDeHablar(cortado),
                            alCambiar: () => this.arrastre.actualizar()});
    this.opciones = crear("div", {class: "opciones"});
    this.hueco = crear("div", {class: "hueco"}, this.opciones);
    new ResizeObserver(() => this.redimensionar()).observe(this.hueco);
    this.solucion = crear("div", {class: "solucion"});
    this.arrastre = arrastre(this.hueco, this.opciones, {
      siguiente: () => this.siguiente(), puedeSiguiente: () => this.puedeSeguir,
      anterior: null, puedeAnterior: () => false});
    // Arriba, la palabra; a la izquierda, el robot (en medio); a la derecha, las tres láminas.
    // Para seguir, la flecha › del borde derecho (también con ratón) o arrastrar con el dedo.
    // Nada cambia de sitio al contestar.
    this.el = crear("section", {class: "vista escucha"}, this.marcador, this.solucion,
                    crear("div", {class: "cuerpo-escucha"},
                          crear("div", {class: "lado-escucha"}, this.robot.el), this.hueco));
  }

  entrar(tarjetas) {
    this.tarjetas = tarjetas;
    this.pendientes = [];
    this.aciertos = this.hechas = 0;
    this.siguiente();
  }

  siguiente() {
    // En el modo juego, cada etapa tiene un número fijo de intentos
    if (this.juego && this.hechas >= this.juego.intentos) return this.juego.alAcabar(this.aciertos);
    if (!this.pendientes.length) this.pendientes = barajar([...this.tarjetas]);  // cada palabra, una vez
    this.objetivo = this.pendientes.pop();
    const otras = barajar(this.tarjetas.filter(t => t.nombre !== this.objetivo.nombre));
    this.eleccion = barajar(otras.slice(0, 2).concat([this.objetivo])).map(conVariante);
    this.objetivo = this.eleccion.find(t => t.nombre === this.objetivo.nombre);
    this.elegida = null;
    this.escuchada = false;  // no se puede elegir hasta que el robot termine de decir la palabra
    this.ronda++;
    this.robot.ponerAnimo(null);
    this.mostrar();
  }

  /** Contestada y con el robot callado: hasta que no acaba de hablar, no se pasa a la siguiente. */
  get puedeSeguir() { return Boolean(this.elegida) && !this.robot.hablando; }

  finDeHablar(cortado) {
    if (!cortado && !this.escuchada && this.rondaLeida === this.ronda) {
      this.escuchada = true;
      this.mostrar();
    }
  }

  elegir(tarjeta) {
    if (this.elegida || !this.escuchada) return;
    this.elegida = tarjeta;
    this.hechas++;
    const bien = tarjeta === this.objetivo;
    this.aciertos += bien;
    this.robot.ponerAnimo(bien ? "feliz" : "triste");
    this.mostrar();
    ejercicioHecho();
  }

  mostrar() {
    const respondida = Boolean(this.elegida);
    this.marcador.textContent = textoMarcador(this, respondida);
    // Tal como se escribe (sin pasar a mayúsculas), para que vea la palabra de verdad
    this.solucion.textContent = respondida ? this.objetivo.nombre : "";
    this.solucion.classList.toggle("visible", respondida);
    this.ajustarSolucion();
    this.opciones.replaceChildren(...this.eleccion.map((t, i) => {
      const b = crear("button", {class: "opcion", onclick: () => this.elegir(t), "aria-label": String(i + 1)});
      if (!this.escuchada) {
        // Antes de escuchar no se enseñan los dibujos: así se concentra en oír
        b.classList.add("bloqueada");
        b.append(crear("span", {class: "interrogante"}, "?"));
      } else {
        b.append(dibujoTarjeta(t));
        if (respondida && t === this.objetivo) b.classList.add("correcta");
        else if (t === this.elegida) b.classList.add("fallada");
      }
      b.append(crear("span", {class: "numero"}, String(i + 1)));
      return b;
    }));
    this.arrastre.actualizar();
    this.redimensionar();
  }

  /** Letra lo más grande posible, en una sola línea que quepa en su recuadro. */
  ajustarSolucion() {
    const el = this.solucion;
    el.style.fontSize = "";
    if (!el.textContent || !el.isConnected) return;
    let tam = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth && tam > 16) el.style.fontSize = (tam -= 2) + "px";
  }

  redimensionar() {
    const n = this.eleccion ? this.eleccion.length : 3;
    const columna = getComputedStyle(this.opciones).flexDirection === "column";
    const hueco = columna ? 10 : 16;
    const w = this.hueco.clientWidth - 12, h = this.hueco.clientHeight - 12;
    const lado = Math.max(40, columna ? Math.min(w, (h - hueco * (n - 1)) / n)
                                      : Math.min(h, (w - hueco * (n - 1)) / n));
    for (const b of this.opciones.children) {
      b.style.width = b.style.height = lado + "px";
      b.style.setProperty("--tam-numero", lado * 0.11 + "px");
      b.style.setProperty("--tam-interrogante", lado * 0.55 + "px");
    }
  }

  tecla(e) {
    if (["1", "2", "3"].includes(e.key)) {
      const t = this.eleccion[Number(e.key) - 1];
      if (t) this.elegir(t);
    } else if (e.key === " ") {
      this.robot.pulsar();
    } else if (e.key === "Enter") {
      // Intro hace hablar al robot hasta contestar; después, Siguiente
      if (this.puedeSeguir) this.siguiente();
      else if (!this.elegida) this.robot.pulsar();
    } else {
      return false;
    }
    return true;
  }
}

/* ---------- Vocabulary > Spelling ---------- */

/** Spelling: el robot dice la palabra (y se ve su dibujo); el niño la escribe tocando las letras
 * desordenadas. Cada letra se comprueba al ponerla: si no toca, la ficha tiembla y no se pone.
 * La palabra cuenta como acierto si se escribe sin ningún fallo. */
class VistaSpelling {
  constructor() {
    this.aciertos = this.hechas = 0;
    this.marcador = crear("div", {class: "marcador"});
    this.robot = new Robot(() => this.objetivo && this.objetivo.nombre,
                           {grande: true, alCambiar: () => this.arrastre.actualizar(),
                            alPalabra: i => { if (this.acabada) resaltarPalabra(this.casillas, i); }});
    this.casillas = crear("div", {class: "casillas"});
    this.lamina = crear("div", {class: "lamina"});
    this.hueco = crear("div", {class: "hueco"}, this.lamina);
    this.fichas = crear("div", {class: "fichas"});
    new ResizeObserver(() => this.redimensionar()).observe(this.hueco);
    this.arrastre = arrastre(this.hueco, this.lamina, {
      siguiente: () => this.siguiente(), puedeSiguiente: () => this.puedeSeguir,
      anterior: null, puedeAnterior: () => false});
    // Como Listening: arriba la palabra (sus casillas), a la izquierda el robot, a la derecha el dibujo;
    // abajo, las letras para tocar
    this.el = crear("section", {class: "vista escucha deletreo"}, this.marcador, this.casillas,
                    crear("div", {class: "cuerpo-escucha"},
                          crear("div", {class: "lado-escucha"}, this.robot.el), this.hueco),
                    this.fichas);
  }

  entrar(tarjetas) {
    this.tarjetas = tarjetas;
    this.pendientes = [];
    this.aciertos = this.hechas = 0;
    this.siguiente();
  }

  siguiente() {
    if (this.juego && this.hechas >= this.juego.intentos) return this.juego.alAcabar(this.aciertos);
    if (!this.pendientes.length) this.pendientes = barajar([...this.tarjetas]);  // cada palabra, una vez
    this.objetivo = conVariante(this.pendientes.pop());
    this.letras = [...this.objetivo.nombre];
    // los espacios y guiones ya vienen puestos; las letras, por escribir
    this.puestas = this.letras.map(c => !/\p{L}/u.test(c));
    const solo = this.letras.filter(c => /\p{L}/u.test(c));
    let orden = barajar([...solo]);
    for (let n = 0; n < 5 && solo.length > 1 && orden.join("") === solo.join(""); n++) orden = barajar([...solo]);
    this.monton = orden.map(letra => ({letra, usada: false}));
    this.fallos = 0;
    this.acabada = false;
    this.robot.ponerAnimo(null);
    this.lamina.replaceChildren(dibujoTarjeta(this.objetivo));
    this.mostrar();
  }

  /** Acabada y con la palabra ya dicha por el robot. */
  get puedeSeguir() { return this.acabada && !this.robot.hablando; }

  /** La siguiente casilla por rellenar (o -1 si ya está toda la palabra). */
  get porPoner() { return this.puestas.indexOf(false); }

  ponerFicha(ficha, el) {
    if (this.acabada || ficha.usada) return;
    const i = this.porPoner;
    if (ficha.letra !== this.letras[i]) {
      // no toca: tiembla y no se pone
      this.fallos++;
      this.robot.ponerAnimo("triste");
      if (el) {
        el.classList.remove("mal");
        void el.offsetWidth;  // para que la animación vuelva a empezar
        el.classList.add("mal");
        el.addEventListener("animationend", () => el.classList.remove("mal"), {once: true});
      }
      return;
    }
    ficha.usada = true;
    this.puestas[i] = true;
    this.robot.ponerAnimo(null);
    if (this.porPoner === -1) this.terminar();
    this.mostrar();
  }

  terminar() {
    this.acabada = true;
    this.hechas++;
    const bien = this.fallos === 0;
    this.aciertos += bien;
    this.robot.ponerAnimo(bien ? "feliz" : "triste");
    this.robot.pulsar();  // al acabar, el robot dice la palabra entera
    ejercicioHecho();
  }

  mostrar() {
    this.marcador.textContent = textoMarcador(this, this.acabada);
    this.casillas.classList.toggle("hecha", this.acabada);
    this.casillas.classList.toggle("con-fallos", this.acabada && this.fallos > 0);
    // cada palabra junta; si no caben todas en una línea, pasan a la siguiente por palabras
    const palabras = [crear("span", {class: "palabra"})];
    this.letras.forEach((c, i) => {
      if (c === " ") return palabras.push(crear("span", {class: "palabra"}));
      palabras.at(-1).append(/\p{L}/u.test(c)
        ? crear("span", {class: "casilla" + (i === this.porPoner ? " actual" : "")}, this.puestas[i] ? c : "")
        : crear("span", {class: "separacion"}, c));
    });
    this.casillas.replaceChildren(...palabras);
    this.fichas.replaceChildren(...this.monton.map(f => {
      const b = crear("button", {class: "ficha" + (f.usada ? " usada" : ""), onclick: () => this.ponerFicha(f, b)}, f.letra);
      b.disabled = f.usada || this.acabada;
      return b;
    }));
    this.arrastre.actualizar();
    this.redimensionar();
  }

  redimensionar() {
    if (!this.letras) return;
    // casillas: la frase en una línea si cabe con buen tamaño; si no, por palabras (la más larga, entera);
    // fichas: en una o dos filas
    const ancho = this.el.clientWidth - 24;
    const larga = Math.max(...this.objetivo.nombre.split(" ").map(p => p.length));
    const n = this.letras.length * 30 + 6 * (this.letras.length - 1) <= ancho ? this.letras.length : larga;
    const casilla = Math.max(18, Math.min(60, (ancho - 6 * (n - 1)) / n));
    this.el.style.setProperty("--casilla", casilla + "px");
    const m = this.monton.length;
    const porFila = m > 8 ? Math.ceil(m / 2) : m;
    const ficha = Math.max(34, Math.min(68, (ancho - 8 * (porFila - 1)) / porFila));
    this.el.style.setProperty("--ficha", ficha + "px");
    const lado = Math.max(60, Math.min(this.hueco.clientWidth, this.hueco.clientHeight) - 12);
    this.lamina.style.width = this.lamina.style.height = lado + "px";
  }

  tecla(e) {
    if (e.key === "Enter") {
      if (this.puedeSeguir) this.siguiente();
      else if (!this.acabada) this.robot.pulsar();
    } else if (e.key === " ") {
      this.robot.pulsar();
    } else if (/^\p{L}$/u.test(e.key)) {
      // con el teclado: la ficha de esa letra (si es la que toca, esa; si no, cuenta como fallo)
      const tecla = e.key.toLowerCase();
      const libres = this.monton.filter(f => !f.usada && f.letra.toLowerCase() === tecla);
      if (!libres.length || this.acabada) return true;
      const buena = libres.find(f => f.letra === this.letras[this.porPoner]) || libres[0];
      const el = this.fichas.children[this.monton.indexOf(buena)];
      this.ponerFicha(buena, el);
    } else {
      return false;
    }
    return true;
  }
}

/* ---------- Grammar > Demonstratives ---------- */

function frasesDemostrativos(tarjetas) {
  const frases = [];
  for (const t of tarjetas) {
    for (const [demo, verbo, esPlural] of DEMOSTRATIVOS) {
      if (SOLO_PLURAL.has(t.nombre) && !esPlural) continue;
      frases.push({demo: capitalizar(demo), verbo, tarjeta: t, esPlural,
                   objeto: "the " + (esPlural ? plural(t.nombre) : t.nombre)});
    }
  }
  return frases;
}

/** Frases de demostrativos solo con esos demostrativos ("this", "that"...). */
const frasesCon = (tarjetas, demos) => frasesDemostrativos(tarjetas).filter(f => demos.includes(f.demo.toLowerCase()));

/** Ejercicio nuevo de demostrativos: {opciones, correctas, lienzo}. estado guarda las frases pendientes. */
function nuevoDemostrativo(tarjetas, estado, demos) {
  if (!estado.frases || !estado.frases.length) estado.frases = barajar(frasesCon(tarjetas, demos));
  const actual = estado.frases.pop();
  // Paso 3: el objeto correcto y otra opción: el mismo objeto en el otro número
  // (the pencil / the pencils) o un objeto distinto en el mismo número
  const {tarjeta, esPlural} = actual;
  let otro;
  if (!SOLO_PLURAL.has(tarjeta.nombre) && Math.random() < 0.5) {
    otro = "the " + (esPlural ? tarjeta.nombre : plural(tarjeta.nombre));
  } else {
    const otras = tarjetas.filter(t => t !== tarjeta && (esPlural || !SOLO_PLURAL.has(t.nombre)));
    const nombre = azar(otras).nombre;
    otro = "the " + (esPlural ? plural(nombre) : nombre);
  }
  return {
    // Demostrativos agrupados por cerca (This/These) y lejos (That/Those)
    opciones: [demos.map(capitalizar), barajar(["is", "are"]), barajar([actual.objeto, otro])],
    correctas: [actual.demo, actual.verbo, actual.objeto],
    lienzo: componerDemostrativo(actual.demo.toLowerCase(), tarjeta),
  };
}

/** Ejercicio nuevo de Numbers & plurals. El 1 sale a menudo para que singular/plural no sea siempre plural. */
function nuevoNumero(tarjetas) {
  const tarjeta = azar(tarjetas);
  const n = Math.random() < 0.4 ? 1 : 2 + Math.floor(Math.random() * 9);
  // 4 números para elegir, ordenados de menor a mayor
  const otros = barajar(NUMEROS.map((_, i) => i + 1).filter(i => i !== n)).slice(0, 3);
  const numeros = [n, ...otros].sort((a, b) => a - b).map(i => capitalizar(NUMEROS[i - 1]));
  const [numero, objeto] = [capitalizar(NUMEROS[n - 1]), n === 1 ? tarjeta.nombre : plural(tarjeta.nombre)];
  return {
    opciones: [numeros, [tarjeta.nombre, plural(tarjeta.nombre)]],
    correctas: [numero, objeto],
    lienzo: componerNumero(n, tarjeta),
  };
}

// Las formas del verbo (has got / have got, do / does / don't / doesn't...) y los adverbios salen cada vez en otro
// orden: si no, el niño se aprendía dónde está cada una en vez de leerla. Sujetos y números siguen en su orden.

/* ---------- Grammar > Unit 2 (partes del cuerpo) ---------- */

/** Frases de un apartado de la Unit 2: de cada parte del cuerpo, una por sujeto.
 * {sujeto, verbo, tarjeta, n, objeto ("two eyes"), respuesta, pregunta (solo en How many?)} */
function frasesCuerpo(tarjetas, apartado) {
  const habla = apartado.pregunta ? null : apartado.habla;  // en las preguntas, You sigue siendo el avatar
  return tarjetas.filter(t => PARTES_CUERPO[t.nombre]).flatMap(t => apartado.sujetos
    .filter(sujeto => tieneParte(sujeto, t.nombre, habla) && !(apartado.pregunta && datosSujeto(sujeto, habla).sinPregunta))
    .map(sujeto => {
    const {verbo, personas, responde} = datosSujeto(sujeto, habla);
    const figuras = figurasDe(sujeto, {piratas: true, parte: t.nombre});
    const n = figuras ? cuantasTienen(t.nombre, figuras) : PARTES_CUERPO[t.nombre] * personas;
    // sujeto: el del dibujo; quien: el de la frase (en How many?, a "you" se contesta con "I")
    const quien = apartado.pregunta && responde || sujeto;
    const frase = {sujeto, quien, verbo, tarjeta: t, n, figuras, habla: apartado.habla};
    if (apartado.pregunta) {
      // "How many eyes has he got?" "He has got two eyes" ("one nose", no "a nose")
      frase.pregunta = `How many ${plural(t.nombre)} ${verbo.split(" ")[0]} ${sujeto.toLowerCase()} got?`;
      frase.objeto = `${NUMEROS[n - 1]} ${n === 1 ? t.nombre : plural(t.nombre)}`;
    } else {
      frase.objeto = cuantas(t.nombre, n);
    }
    frase.respuesta = `${quien} ${verbo} ${frase.objeto}`;
    return frase;
  }));
}
/** Texto de la tarjeta de estudiar: la frase, con la pregunta delante en How many? */
const textoCuerpo = f => f.pregunta ? `${f.pregunta} ${f.respuesta}` : f.respuesta;

/** Ejercicio nuevo de un apartado de la Unit 2: {opciones, correctas, lienzo, pregunta}.
 * estado guarda las frases pendientes. */
function nuevoCuerpo(tarjetas, estado, apartado) {
  if (!estado.frases || !estado.frases.length) estado.frases = barajar(frasesCuerpo(tarjetas, apartado));
  const actual = estado.frases.pop();
  const {sujeto, quien, verbo, tarjeta, n, figuras} = actual;
  const dibujo = () => componerPersona(sujeto, tarjeta, n, {pregunta: Boolean(apartado.pregunta), figuras, habla: apartado.habla});
  const verbos = ["has got", "have got"];
  if (apartado.pregunta) {
    // Número (de one a four, ordenados) y la parte del cuerpo en singular o en plural
    return {
      opciones: [[quien], barajar([...verbos]), NUMEROS.slice(0, 4), [tarjeta.nombre, plural(tarjeta.nombre)]],
      correctas: [quien, verbo, NUMEROS[n - 1], n === 1 ? tarjeta.nombre : plural(tarjeta.nombre)],
      pregunta: actual.pregunta, dibujo};
  }
  // La otra opción: la misma parte con otro número (an eye / two eyes: hay que contar) o una parte distinta,
  // pero con el mismo número que la buena (si no, el número delataría cuál es sin mirar la palabra)
  const cuantasDe = nombre => figuras ? cuantasTienen(nombre, figuras) : PARTES_CUERPO[nombre] * datosSujeto(sujeto, apartado.habla).personas;
  const pirata = figuras && figuras.some(f => f.pirata);
  const mismoNumero = tarjetas.filter(t => t !== tarjeta && tieneParte(sujeto, t.nombre, apartado.habla) && cuantasDe(t.nombre) === n
    && !(pirata && SIN_PIRATA.includes(t.nombre)));
  const otro = mismoNumero.length && Math.random() < 0.6 ? cuantas(azar(mismoNumero).nombre, n)
    : cuantas(tarjeta.nombre, n === 1 ? 2 : n === 4 || Math.random() < 0.5 ? n - 1 : n + 1);
  return {
    opciones: [apartado.sujetos, barajar([...verbos]), barajar([actual.objeto, otro])],
    correctas: [sujeto, verbo, actual.objeto],
    dibujo};
}

/* ---------- Grammar > To be con Feelings (Unit 2) ---------- */

/** Frases "I am happy", "He is sad"...: de cada sentimiento, una por sujeto. */
function frasesSer(tarjetas) {
  return tarjetas.flatMap(t => Object.keys(SER).map(sujeto =>
    ({sujeto, verbo: SER[sujeto], tarjeta: t, respuesta: `${sujeto} ${SER[sujeto]} ${t.nombre}`})));
}
// Feelings y las negativas, con el enfoque nuevo: habla el avatar
const dibujoSer = f => componerSujeto(f.sujeto, carasDe(f.sujeto, "avatar").map(q => cara(f.tarjeta, q)), {habla: "avatar"});

/** Ejercicio nuevo de To be: {opciones, correctas, lienzo}. estado guarda las frases pendientes. */
function nuevoSer(tarjetas, estado) {
  if (!estado.frases || !estado.frases.length) estado.frases = barajar(frasesSer(tarjetas));
  const actual = estado.frases.pop();
  const otro = azar(tarjetas.filter(t => t !== actual.tarjeta)).nombre;
  return {
    opciones: [Object.keys(SER), barajar(["am", "is", "are"]), barajar([actual.tarjeta.nombre, otro])],
    correctas: [actual.sujeto, actual.verbo, actual.tarjeta.nombre],
    dibujo: () => dibujoSer(actual)};
}

/* ---------- Grammar > Negativas (Unit 2) ---------- */

/** Has got / hasn't got: de cada objeto de clase, con cada sujeto, lo tiene (✓) o no (✗);
 * y el robot, sin las partes del cuerpo que no tiene ("It hasn't got a nose"). */
function frasesTener(tarjetas) {
  const frase = (sujeto, t, tiene) => {
    const verbo = tiene ? SUJETOS[sujeto].verbo : NO_TENER[sujeto];
    return {sujeto, tarjeta: t, tiene, verbo, objeto: cuantas(t.nombre, 1),
            respuesta: `${sujeto} ${verbo} ${cuantas(t.nombre, 1)}`};
  };
  return tarjetas.flatMap(t => {
    if (t.tipo === "body") return PARTES_CUERPO[t.nombre] && !tieneParte("It", t.nombre) ? [frase("It", t, false)] : [];
    if (!OBJETOS_TENER.includes(t.nombre)) return [];
    return TODOS_SUJETOS.flatMap(sujeto => [frase(sujeto, t, true), frase(sujeto, t, false)]);
  });
}
const dibujoTener = f => componerSujeto(f.sujeto, [f.tarjeta.archivo],
  {marca: f.tiene ? "si" : "no", habla: "avatar"});

/** Ejercicio nuevo de Has got / hasn't got. estado guarda las frases pendientes. */
function nuevoTener(tarjetas, estado) {
  if (!estado.frases || !estado.frases.length) estado.frases = barajar(frasesTener(tarjetas));
  const f = estado.frases.pop();
  return {
    opciones: [[f.sujeto], barajar([SUJETOS[f.sujeto].verbo, NO_TENER[f.sujeto]]), [f.objeto]],
    correctas: [f.sujeto, f.verbo, f.objeto],
    dibujo: () => dibujoTener(f)};
}

/** Para estudiar: de cada objeto, un sujeto al azar con ✓ y otro con ✗, seguidos;
 * las partes que no tiene el robot, sueltas. */
const tenerParaEstudiar = tarjetas => barajar([...tarjetas]).flatMap(t => {
  const frases = frasesTener([t]);
  if (frases.length <= 1) return frases;
  return [azar(frases.filter(f => f.tiene)), azar(frases.filter(f => !f.tiene))];
});

/** Is / isn't: la cara de un sentimiento y una frase con ese sentimiento (is) o con otro (isn't).
 * Mitad y mitad. */
function fraseSerNo(tarjeta, sujeto, es, tarjetas) {
  const adjetivo = es ? tarjeta.nombre : azar(tarjetas.filter(t => t !== tarjeta)).nombre;
  const verbo = es ? SER[sujeto] : NO_SER[sujeto];
  return {sujeto, tarjeta, verbo, adjetivo, respuesta: `${sujeto} ${verbo} ${adjetivo}`};
}

function nuevoSerNo(tarjetas) {
  const sujeto = azar(Object.keys(SER));
  const f = fraseSerNo(azar(tarjetas), sujeto, Math.random() < 0.5, tarjetas);
  return {
    opciones: [[sujeto], barajar([SER[sujeto], NO_SER[sujeto]]), [f.adjetivo]],
    correctas: [f.sujeto, f.verbo, f.adjetivo],
    dibujo: () => dibujoSer(f)};
}

/** Para estudiar: de cada cara, con un sujeto al azar, "She is sad" y "She isn't happy" seguidos. */
const serNoParaEstudiar = tarjetas => barajar([...tarjetas]).flatMap(t => {
  const sujeto = azar(Object.keys(SER));
  return [fraseSerNo(t, sujeto, true, tarjetas), fraseSerNo(t, sujeto, false, tarjetas)];
});

/* ---------- Grammar > Unit 3 (rutinas y días: presente simple) ---------- */

const SUJETOS_RUTINA = ["I", "You", "He", "She", "We", "They"];
const TERCERA = new Set(["He", "She"]);  // los que llevan -s: she plays, he goes
const VERBOS_S = {have: "has", go: "goes", do: "does", watch: "watches"};  // igual que en actualizar_web.py
const conS = v => VERBOS_S[v] || v + "s";
const formaVerbo = (sujeto, v) => TERCERA.has(sujeto) ? conS(v) : v;
const ADVERBIOS = ["always", "sometimes", "never"];

/** Datos comunes de una frase con rutina: el verbo y el resto ("play" + "football") y qué dibujo sale
 * (el niño con He, la niña con She; con I y You, según el asistente y el avatar; uno de los dos con los demás).
 * varios: la mitad de las veces, You son dos avatares (la frase es la misma). */
function baseRutina(sujeto, t) {
  const [v, ...resto] = t.nombre.split(" ");
  const varios = sujeto === "You" && Math.random() < 0.5;
  return {sujeto, tarjeta: t, v, resto: resto.join(" "), archivo: cara(t, azar(carasDe(sujeto, "avatar"))), varios};
}
const rutinasDe = tarjetas => tarjetas.filter(t => t.tipo === "routine");

/** Apartados de la Unit 3. Cada uno: frases(tarjetas) -> [{texto, correctas, opciones, pregunta?, dibujo()}]
 * y los pasos que se eligen en la prueba. Los textos, igual que en actualizar_web.py (audios). */
const APARTADOS_RUTINA = [
  {clave: "plays", nombre: "Play / plays", tipos: ["routine"], pasos: [1],
   // "She plays football": play o plays
   frases: tarjetas => rutinasDe(tarjetas).flatMap(t => SUJETOS_RUTINA.map(s => {
     const b = baseRutina(s, t);
     const correctas = [s, formaVerbo(s, b.v), b.resto];
     return {texto: correctas.join(" "), correctas, opciones: [[s], barajar([b.v, conS(b.v)]), [b.resto]],
             dibujo: () => componerSujeto(s, [b.archivo], {varios: b.varios, habla: "avatar"})};
   }))},
  {clave: "dontDoesnt", nombre: "Don't / doesn't", tipos: ["routine"], pasos: [1],
   // ✓ "He plays football" / ✗ "He doesn't play football"
   frases: tarjetas => rutinasDe(tarjetas).flatMap(t => SUJETOS_RUTINA.flatMap(s => [true, false].map(si => {
     const b = baseRutina(s, t);
     const verbo = si ? formaVerbo(s, b.v) : `${TERCERA.has(s) ? "doesn't" : "don't"} ${b.v}`;
     const correctas = [s, verbo, b.resto];
     return {texto: correctas.join(" "), correctas,
             opciones: [[s], barajar([b.v, conS(b.v), `don't ${b.v}`, `doesn't ${b.v}`]), [b.resto]],
             dibujo: () => componerSujeto(s, [b.archivo], {marca: si ? "si" : "no", varios: b.varios, habla: "avatar"})};
   })))},
  {clave: "doDoes", nombre: "Do / does?", tipos: ["routine"], pasos: [0, 2],
   // "Does she play football?" ✓ "Yes, she does" / ✗ "No, she doesn't" (a "you" se contesta con "I", o con "we" si son varios)
   frases: tarjetas => rutinasDe(tarjetas).flatMap(t => SUJETOS_RUTINA.filter(s => s !== "I").flatMap(s =>
     [true, false].map(si => {
       const b = baseRutina(s, t);
       const tercera = TERCERA.has(s);
       const pregunta = `${tercera ? "Does" : "Do"} ${s.toLowerCase()} ${t.nombre}?`;
       const quien = s === "You" ? (b.varios ? "we" : "I") : s.toLowerCase();
       const aux = tercera ? (si ? "does" : "doesn't") : (si ? "do" : "don't");
       const correctas = [si ? "Yes," : "No,", quien, aux];
       return {pregunta, texto: `${pregunta} ${correctas.join(" ")}`, correctas,
               opciones: [["Yes,", "No,"], [quien], barajar(["do", "does", "don't", "doesn't"])],
               dibujo: () => componerSujeto(s, [b.archivo], {marca: si ? "si" : "no", varios: b.varios, pregunta: true, habla: "avatar"})};
     })))},
  {clave: "onDays", nombre: "On Mondays", tipos: ["routine", "day"], pasos: [0, 2],
   // "On Mondays I play football": el día del calendario y play o plays
   frases: tarjetas => {
     const dias = tarjetas.filter(t => t.tipo === "day");
     return rutinasDe(tarjetas).flatMap(t => SUJETOS_RUTINA.flatMap(s => dias.map(d => {
       const b = baseRutina(s, t);
       const correctas = [`On ${d.nombre}s`, s, formaVerbo(s, b.v), b.resto];
       const otros = barajar(dias.filter(o => o !== d)).slice(0, 2);
       // desordenados: en orden, con el calendario numerado, la posición delataba el día
       const opcionesDia = barajar([d, ...otros]).map(o => `On ${o.nombre}s`);
       return {texto: correctas.join(" "), correctas, opciones: [opcionesDia, [s], barajar([b.v, conS(b.v)]), [b.resto]],
               dibujo: () => componerSujeto(s, [d.archivo, b.archivo], {varios: b.varios, habla: "avatar"})};
     })));
   }},
  {clave: "frecuencia", nombre: "Always / sometimes / never", tipos: ["routine"], pasos: [1, 2],
   // Lunes a viernes: todo ✓ = always, alguno = sometimes, ninguno = never
   frases: tarjetas => rutinasDe(tarjetas).flatMap(t => SUJETOS_RUTINA.flatMap(s => ADVERBIOS.map(adv => {
     const b = baseRutina(s, t);
     const algunos = barajar([true, true, false, false, Math.random() < 0.5]);
     const semana = adv === "always" ? Array(5).fill(true) : adv === "never" ? Array(5).fill(false) : algunos;
     const correctas = [s, adv, formaVerbo(s, b.v), b.resto];
     return {texto: correctas.join(" "), correctas, opciones: [[s], barajar([...ADVERBIOS]), barajar([b.v, conS(b.v)]), [b.resto]],
             dibujo: () => componerSujeto(s, [b.archivo], {semana, varios: b.varios, habla: "avatar"})};
   })))},
];

/** Prueba de Grammar: construir la frase por pasos y comprobarla con el robot.
 * config: {nuevo(tarjetas, estado) -> {opciones, correctas, lienzo}} y, o bien pasos (fijos),
 * o bien niveles + clave (se elige el nivel al entrar y se recuerda con esa clave). */
class VistaFrasePrueba {
  constructor(config) {
    this.config = config;
    this.aciertos = this.hechas = 0;
    this.marcador = crear("div", {class: "marcador"});
    // Nivel actual; al tocarlo se puede elegir otro
    this.etiquetaNivel = crear("button", {class: "etiqueta-nivel",
      onclick: () => this.elegirNivel()});
    this.marco = crear("div", {class: "marco"});
    this.hueco = crear("div", {class: "hueco"}, this.marco);
    new ResizeObserver(() => this.redimensionar()).observe(this.hueco);

    this.filas = [0, 1, 2, 3].map(() => crear("div", {class: "paso"}));
    this.textoPregunta = crear("div", {class: "pregunta"});
    this.textoRespuesta = crear("div");
    this.frase = crear("div", {class: "caja frase"}, this.textoPregunta, this.textoRespuesta);

    // El robot comprueba y dice la frase correcta: se activa cuando están todos los pasos elegidos.
    // Después se pasa a la siguiente arrastrando (o con Siguiente en el ordenador).
    // Si hay pregunta, el robot solo la dice, cuando se quiera, y el que comprueba y contesta es el avatar.
    const responder = () => {
      if (!this.elegido.every(Boolean)) return null;
      if (!this.corregida) this.comprobar();
      return this.correctas.join(" ");
    };
    const alCambiar = () => this.actualizarSiguiente();
    this.robot = new Robot(() => this.pregunta
      ? {texto: `${this.pregunta} ${this.correctas.join(" ")}`, solo: this.pregunta.split(" ").length} : responder(),
      {alCambiar, alPalabra: i => resaltarPalabra(this.pregunta ? this.textoPregunta : this.textoRespuesta, i)});
    this.avatar = new BotonAvatar(responder, {alCambiar, alPalabra: i => resaltarPalabra(this.textoRespuesta, i)});
    this.siguienteBtn = crear("button", {class: "boton fuerte solo-raton", onclick: () => this.siguiente()}, "Siguiente ▶");
    // El robot, al lado de la frase y no abajo del todo: en Android la barra del sistema lo tapaba
    const cajas = crear("div", {class: "cajas"}, crear("div", {class: "caja pasos"}, ...this.filas),
                        crear("div", {class: "fila-frase"}, this.frase,
                              crear("div", {class: "botones-voz"}, this.robot.el, this.avatar.el)));
    this.arrastre = arrastre(this.hueco, this.marco, {
      siguiente: () => this.siguiente(), puedeSiguiente: () => this.puedeSeguir,
      anterior: null, puedeAnterior: () => false});
    this.el = crear("section", {class: "vista"},
                    crear("div", {class: "fila-marcador"}, this.marcador, this.etiquetaNivel), this.hueco, cajas,
                    crear("div", {class: "fila-botones solo-raton"}, this.siguienteBtn));
  }

  /** Con niveles, entra con el último y enseña el selector de nivel. */
  entrar(tarjetas) {
    this.tarjetas = tarjetas;
    this.etiquetaNivel.hidden = !this.config.niveles;
    if (!this.config.niveles) return this.empezar(null);
    this.empezar(leerNivelGuardado(this.config.clave));
    this.elegirNivel();
  }

  elegirNivel() {
    mostrarNiveles(this.config.niveles, this.nivel, this.config.clave, n => this.empezar(n));
  }

  empezar(nivel) {
    this.nivel = nivel;
    this.etiquetaNivel.textContent = `Level ${nivel} ▾`;
    this.pasos = this.config.pasos || this.config.niveles[nivel].pasos;
    this.estado = {};
    this.aciertos = this.hechas = 0;
    this.siguiente();
  }

  siguiente() {
    // En el modo juego, cada etapa tiene un número fijo de intentos
    if (this.juego && this.hechas >= this.juego.intentos) return this.juego.alAcabar(this.aciertos);
    this.pregunta = null;  // solo algunos ejercicios traen pregunta (How many?)
    this.dibujo = null;  // los que tienen personajes traen dibujo() en vez de lienzo, para poder repintarlos
    Object.assign(this, this.config.nuevo(this.tarjetas, this.estado));
    if (this.dibujo) this.lienzo = this.dibujo();
    this.corregida = false;
    this.robot.ponerAnimo(null);
    this.robot.el.classList.toggle("pregunta", Boolean(this.pregunta));
    // Con pregunta, los dos botones; con habla: "avatar", solo el del niño, que dice la frase y comprueba
    this.avatar.el.hidden = !this.pregunta && this.config.habla !== "avatar";
    this.robot.el.hidden = !this.pregunta && this.config.habla === "avatar";
    this.textoPregunta.hidden = !this.pregunta;
    this.textoPregunta.replaceChildren(...enPalabras(this.pregunta || ""));
    // Los pasos que no se eligen en este nivel ya vienen puestos
    this.elegido = this.correctas.map((c, i) => this.pasos.includes(i) ? null : c);

    this.marco.replaceChildren(this.lienzo);
    this.mostrar();
    this.redimensionar();
    // Con pregunta, el asistente la hace solo al aparecer (el botón sigue ahí para repetirla)
    const pregunta = this.pregunta;
    if (pregunta) {
      setTimeout(() => {
        if (this.el.isConnected && this.pregunta === pregunta && !this.corregida && !this.robot.hablando) this.robot.pulsar();
      }, 400);
    }
  }

  /** Al cambiar de avatar o de asistente: el mismo ejercicio, con los nuevos. */
  repintar() {
    if (!this.dibujo) return;
    this.avatar.pintar();
    this.lienzo = this.dibujo();
    this.marco.replaceChildren(this.lienzo);
    this.arrastre.actualizar();
    this.redimensionar();
  }

  elegir(paso, texto) {
    if (this.corregida || (paso > 0 && !this.elegido[paso - 1])) return;  // cada paso, tras el anterior
    this.elegido[paso] = texto;
    this.mostrar();
  }

  /** Corregida y con la frase ya dicha por el robot: así se para a escucharla antes de seguir. */
  get puedeSeguir() { return this.corregida && !this.robot.hablando && !this.avatar.hablando; }

  actualizarSiguiente() {
    this.siguienteBtn.disabled = !this.puedeSeguir;
    this.arrastre.actualizar();
  }

  comprobar() {
    this.corregida = true;
    this.hechas++;
    const bien = this.elegido.every((e, i) => e === this.correctas[i]);
    this.aciertos += bien;
    this.robot.ponerAnimo(bien ? "feliz" : "triste");
    this.mostrar();
    ejercicioHecho();
  }

  mostrar() {
    this.filas.forEach((fila, i) => {
      fila.style.display = this.pasos.includes(i) ? "" : "none";  // solo las filas de este nivel
      if (i >= this.opciones.length) return fila.replaceChildren();
      const activo = i === 0 || Boolean(this.elegido[i - 1]);  // bloqueado hasta elegir el anterior
      fila.replaceChildren(...this.opciones[i].map(t => {
        const b = crear("button", {onclick: () => this.elegir(i, t)}, t);
        b.disabled = !activo;  // tras comprobar siguen blancas; elegir() ya no deja cambiarlas
        if (this.corregida && t === this.correctas[i]) b.classList.add("correcta");
        else if (this.corregida && t === this.elegido[i]) b.classList.add("fallada");
        else if (t === this.elegido[i]) b.classList.add("elegido");
        return b;
      }));
    });
    // Ya corregida, siempre la frase buena, que es la que dice el robot: cada palabra se resalta al decirla
    // (lo que había elegido mal se queda en rojo arriba)
    const respuesta = (this.corregida ? this.correctas : this.elegido.map(e => e || "___")).join(" ")
      + (this.config.punto === false ? "" : ".");
    this.textoRespuesta.replaceChildren(...enPalabras(respuesta));
    const completa = this.elegido.every(Boolean);
    this.robot.activo = Boolean(this.pregunta) || completa;
    this.avatar.activo = completa;
    this.actualizarSiguiente();
    this.marcador.textContent = textoMarcador(this, this.corregida);
  }

  redimensionar() {
    if (!this.lienzo) return;
    const [w, h] = encajar(this.hueco, this.lienzo.width / this.lienzo.height, 40);
    this.lienzo.style.width = w + "px";
    this.lienzo.style.height = h + "px";
  }

  tecla(e) {
    if (e.key === " " && this.pregunta) {  // espacio: escuchar la pregunta
      this.robot.pulsar();
      return true;
    }
    if (e.key !== "Enter") return false;
    // Intro: comprueba y, ya comprobada, pasa a la siguiente
    if (this.puedeSeguir) this.siguiente();
    else if (!this.corregida) (this.robot.el.hidden || this.pregunta ? this.avatar : this.robot).pulsar();
    return true;
  }
}

/* ---------- Aviso de descanso ---------- */

function mostrarDescanso() {
  const cerrar = () => {
    document.removeEventListener("keydown", teclaModal, true);
    fondo.remove();
    vaciarCarga();
  };
  const teclaModal = e => {
    if (["Enter", "Escape", " "].includes(e.key)) cerrar();
    e.preventDefault();
    e.stopPropagation();  // mientras está abierto, el teclado no llega a los ejercicios
  };
  const caja = crear("div", {class: "modal", role: "dialog"});
  caja.innerHTML = svgRobot({animo: "sobrecargado", carga: 1});
  caja.append(
    crear("div", {class: "uf"}, "¡Uf, qué calor!"),
    crear("p", {}, `¡Has hecho ${carga.limite} ejercicios!`),
    crear("p", {}, "Necesito un descanso"),
    crear("button", {class: "boton", onclick: cerrar}, "¡Vale!"));
  const fondo = crear("div", {class: "modal-fondo"}, caja);
  document.body.append(fondo);
  document.addEventListener("keydown", teclaModal, true);
}
// Un segundo después del último ejercicio, para que antes vea si ha acertado
carga.alSobrecargar = () => setTimeout(mostrarDescanso, 1000);

/* ---------- Selector de nivel (Grammar, modo prueba) ---------- */

function leerNivelGuardado(clave) {
  try { return Number(localStorage.getItem(clave)) || 1; } catch { return 1; }
}

/** Modal con los niveles; el último elegido sale marcado y se recuerda con clave. alElegir(nivel). */
function mostrarNiveles(config, actual, clave, alElegir) {
  const niveles = Object.keys(config).map(Number);
  const elegir = nivel => {
    document.removeEventListener("keydown", teclaModal, true);
    fondo.remove();
    try { localStorage.setItem(clave, nivel); } catch { /* sin almacenamiento: no pasa nada */ }
    alElegir(nivel);
  };
  const teclaModal = e => {
    if (niveles.includes(Number(e.key))) elegir(Number(e.key));
    else if (["Enter", " ", "Escape"].includes(e.key)) elegir(actual);
    e.preventDefault();
    e.stopPropagation();  // mientras está abierto, el teclado no llega a los ejercicios
  };
  const botones = niveles.map(n => crear("button",
    {class: "elegir-nivel" + (n === actual ? " ultimo" : ""), onclick: () => elegir(n)},
    crear("strong", {}, `Level ${n}`), crear("span", {}, config[n].nombre)));
  const caja = crear("div", {class: "modal niveles", role: "dialog"},
    crear("p", {}, "¿Qué nivel quieres?"), ...botones);
  const fondo = crear("div", {class: "modal-fondo"}, caja);
  document.body.append(fondo);
  document.addEventListener("keydown", teclaModal, true);
}

/* ---------- Selector de robot (voz) ---------- */

/** Al abrir la app se elige el robot: el del lazo (voz femenina) o el del bigote (masculina). */
function mostrarSelector(alElegir) {
  const elegir = robot => {
    document.removeEventListener("keydown", teclaModal, true);
    fondo.remove();
    voz.robot = robot.voz;
    try { localStorage.setItem("robot", robot.voz); } catch { /* sin almacenamiento: no pasa nada */ }
    guardarVoz(robot.voz);
    hablar("Hello!", () => {});
    if (alElegir) alElegir();
  };
  const teclaModal = e => {
    const n = Number(e.key);
    if (n >= 1 && n <= ROBOTS.length) elegir(ROBOTS[n - 1]);
    else if (e.key === "Enter" || e.key === " ") elegir(ROBOTS.find(r => r.voz === voz.robot) || ROBOTS[0]);
    e.preventDefault();
    e.stopPropagation();  // mientras está abierto, el teclado no llega a los ejercicios
  };
  const botones = ROBOTS.map(robot => {
    const b = crear("button", {class: "elegir-robot" + (robot.voz === voz.robot ? " ultimo" : ""),
                               "aria-label": robot.voz, onclick: () => elegir(robot)});
    b.innerHTML = svgRobot({adorno: robot.adorno});
    return b;
  });
  const caja = crear("div", {class: "modal selector", role: "dialog"},
    crear("p", {}, "¿Qué ayudante quieres?"),
    crear("div", {class: "robots"}, ...botones));
  const fondo = crear("div", {class: "modal-fondo"}, caja);
  document.body.append(fondo);
  document.addEventListener("keydown", teclaModal, true);
}

/** Elegir el avatar del niño: los ocho, de frente. Se recuerda; se cambia desde el menú. */
function mostrarAvatares(alElegir) {
  const elegir = nombre => {
    document.removeEventListener("keydown", teclaModal, true);
    fondo.remove();
    avatar.elegido = nombre;
    try { localStorage.setItem("avatar", nombre); } catch { /* sin almacenamiento: no pasa nada */ }
    if (alElegir) alElegir();
  };
  const teclaModal = e => {
    const n = Number(e.key);
    if (n >= 1 && n <= AVATARES.length) elegir(AVATARES[n - 1]);
    else if (e.key === "Enter" || e.key === " ") elegir(avatarActual());
    e.preventDefault();
    e.stopPropagation();
  };
  const caja = crear("div", {class: "modal selector", role: "dialog"},
    crear("p", {}, "¿Quién eres tú?"),
    crear("div", {class: "avatares"}, ...AVATARES.map(nombre =>
      crear("button", {class: "elegir-avatar" + (nombre === avatar.elegido ? " ultimo" : ""), "aria-label": nombre,
                       onclick: () => elegir(nombre)},
            crear("img", {src: dibujoAvatar(nombre, "front"), alt: ""})))));
  const fondo = crear("div", {class: "modal-fondo"}, caja);
  document.body.append(fondo);
  document.addEventListener("keydown", teclaModal, true);
}

/** Con otro avatar u otro asistente, lo que está en pantalla se vuelve a dibujar (el mapa, en su sitio). */
function repintarPersonajes() {
  if (vistaActual === mapa) mapa.entrar();
  else if (vistaActual && vistaActual.repintar) vistaActual.repintar();
}

/* ---------- Menú y arranque ---------- */

/** Frases para estudiar: las de cada objeto seguidas (this, these, that, those, o solo las del
 * apartado) para ver el contraste; los objetos, en orden aleatorio. */
const frasesParaEstudiar = demos => tarjetas => barajar([...tarjetas]).flatMap(t => frasesCon([t], demos));

/** Numbers & plurals para estudiar: de cada objeto, "One ..." y otro número al azar, seguidos. */
const numerosParaEstudiar = tarjetas => barajar([...tarjetas]).flatMap(t =>
  [{n: 1, tarjeta: t}, {n: 2 + Math.floor(Math.random() * 9), tarjeta: t}]);

const vistas = {
  vocab: new VistaVocabulario(),
  listen: new VistaListening(),
  spelling: new VistaSpelling(),
  numerosEstudio: new VistaVocabulario({
    preparar: numerosParaEstudiar,
    dibujo: c => componerNumero(c.n, c.tarjeta),
    texto: c => fraseNumero(c.n, c.tarjeta),
    proporcion: 1.25, clase: "tarjeta-frase"}),
  numerosPrueba: new VistaFrasePrueba({niveles: NIVELES_NUMEROS, nuevo: nuevoNumero, clave: "nivel_numeros"}),
};
// Cada apartado de demostrativos: <clave>Estudio y <clave>Prueba
for (const {clave, demos, pasos} of APARTADOS_DEMOSTRATIVOS) {
  vistas[clave + "Estudio"] = new VistaVocabulario({
    preparar: frasesParaEstudiar(demos),
    dibujo: f => componerDemostrativo(f.demo.toLowerCase(), f.tarjeta),
    texto: f => `${f.demo} ${f.verbo} ${f.objeto}`,
    proporcion: 1.25, clase: "tarjeta-frase"});
  vistas[clave + "Prueba"] = new VistaFrasePrueba({pasos, nuevo: (t, estado) => nuevoDemostrativo(t, estado, demos)});
}
// Cada apartado de la Unit 2: de cada parte del cuerpo, sus frases seguidas (He, She, They)
for (const apartado of APARTADOS_CUERPO) {
  vistas[apartado.clave + "Estudio"] = new VistaVocabulario({
    preparar: tarjetas => barajar([...tarjetas]).flatMap(t => frasesCuerpo([t], apartado)),
    dibujo: f => componerPersona(f.sujeto, f.tarjeta, f.n, {pregunta: Boolean(f.pregunta), figuras: f.figuras, habla: f.habla}),
    texto: textoCuerpo, habla: apartado.habla,
    proporcion: 0.92, clase: "tarjeta-frase"});
  vistas[apartado.clave + "Prueba"] = new VistaFrasePrueba({
    pasos: apartado.pasos, nuevo: (t, estado) => nuevoCuerpo(t, estado, apartado), habla: apartado.habla});
}
// Cada apartado de To be: de cada sentimiento, sus frases seguidas (I, You, He, She, They)
for (const apartado of APARTADOS_SER) {
  vistas[apartado.clave + "Estudio"] = new VistaVocabulario({
    preparar: tarjetas => barajar([...tarjetas]).flatMap(t => frasesSer([t])),
    dibujo: dibujoSer,
    texto: f => f.respuesta,
    proporcion: 0.92, clase: "tarjeta-frase", habla: "avatar"});
  vistas[apartado.clave + "Prueba"] = new VistaFrasePrueba({pasos: apartado.pasos, nuevo: nuevoSer, habla: "avatar"});
}
vistas.tenerEstudio = new VistaVocabulario({preparar: tenerParaEstudiar, dibujo: dibujoTener,
  texto: f => f.respuesta, proporcion: 0.92, clase: "tarjeta-frase", habla: "avatar"});
vistas.tenerPrueba = new VistaFrasePrueba({pasos: [1], nuevo: nuevoTener, habla: "avatar"});
vistas.serNoEstudio = new VistaVocabulario({preparar: serNoParaEstudiar, dibujo: dibujoSer,
  texto: f => f.respuesta, proporcion: 0.92, clase: "tarjeta-frase", habla: "avatar"});
vistas.serNoPrueba = new VistaFrasePrueba({pasos: [1], nuevo: nuevoSerNo, habla: "avatar"});
// Cada apartado de la Unit 3: estudiar sus frases (barajadas) y la prueba
for (const apartado of APARTADOS_RUTINA) {
  vistas[apartado.clave + "Estudio"] = new VistaVocabulario({
    preparar: tarjetas => barajar(apartado.frases(tarjetas)),
    dibujo: f => f.dibujo(), texto: f => f.texto, proporcion: 0.92, clase: "tarjeta-frase", habla: "avatar"});
  vistas[apartado.clave + "Prueba"] = new VistaFrasePrueba({pasos: apartado.pasos, nuevo: (tarjetas, estado) => {
    if (!estado.frases || !estado.frases.length) estado.frases = barajar(apartado.frases(tarjetas));
    const f = estado.frases.pop();
    return {opciones: f.opciones, correctas: f.correctas, pregunta: f.pregunta, dibujo: f.dibujo};
  }, habla: "avatar"});
}
let vistaActual = null;

const menu = document.getElementById("menu");
const fondoMenu = document.getElementById("fondo-menu");
function abrirMenu(abierto) {
  menu.classList.toggle("abierto", abierto);
  fondoMenu.classList.toggle("visible", abierto);
}
document.getElementById("abrir-menu").addEventListener("click", () => abrirMenu(!menu.classList.contains("abierto")));
fondoMenu.addEventListener("click", () => abrirMenu(false));

// Unidades: qué secciones de Grammar tienen y qué tipos de tarjetas van en su Vocabulary
// (en el menú y, en este orden, en el mapa del modo juego)
const UNIDADES = [
  {nombre: "Unit 1", tema: "campo", tipos: ["classroom", "color", "number"],
   grammar: [...APARTADOS_DEMOSTRATIVOS.map(a => [a.clave, ["classroom"], a.nombre]),
             ["numeros", ["classroom"], "Numbers & plurals"]]},
  {nombre: "Unit 2", tema: "desierto", tipos: ["body", "feeling"],
   grammar: [...APARTADOS_CUERPO.map(a => [a.clave, ["body"], a.nombre]),
             ...APARTADOS_SER.map(a => [a.clave, ["feeling"], a.nombre]),
             ["tener", ["classroom", "body"], "Has got / hasn't got"],
             ["serNo", ["feeling"], "Is / isn't"]]},
  {nombre: "Unit 3", tema: "cementerio", tipos: ["routine", "day"],
   grammar: APARTADOS_RUTINA.map(a => [a.clave, a.tipos, a.nombre])},
];
const conTarjetas = tipos => tipos.filter(t => TARJETAS.some(c => c.tipo === t));

function construirMenu() {
  const unidades = UNIDADES;
  // Apartados (Grammar, Vocabulary) > unidades > secciones [vista, tipos de tarjeta, nombre, título].
  // Cada sección tiene dos modos (iconos de la barra): estudiar y prueba
  const apartados = [
    ["Grammar", [], unidades.map(u => [u.nombre,
      u.grammar.map(([vista, tipos, nombre]) => [vista, tipos, nombre, `Grammar · ${nombre}`])])],
    // Vocabulary: arriba, "All" con todas las unidades; en cada unidad, su "All" y cada tipo
    ["Vocabulary",
     [["vocab", conTarjetas(unidades.flatMap(u => u.tipos)), "All units", "Vocabulary · All"]],
     unidades.map(u => [u.nombre, [["vocab", conTarjetas(u.tipos), "All", `Vocabulary · ${u.nombre}`],
       ...conTarjetas(u.tipos).map(t => ["vocab", [t], nombreTipo(t), `Vocabulary · ${nombreTipo(t)}`])]])],
  ];
  const boton = ([vista, tipos, nombre, titulo], clase = "") => {
    const b = crear("button", {class: clase, onclick: () => abrirSeccion(vista, tipos, titulo, b)}, nombre);
    return b;
  };
  // Game: un mapa por unidad que recorre todas sus secciones
  const juegos = plegable(menu, "Game", "leccion");
  for (const unidad of unidades) {
    const b = crear("button", {class: "general", onclick: () => entrarJuego(unidad, b)}, `▶ ${unidad.nombre}`);
    juegos.append(b);
  }
  // Apartados y unidades se pliegan y despliegan tocando su nombre; al abrir la app, todo plegado
  for (const [apartado, generales, porUnidad] of apartados) {
    const contenido = plegable(menu, apartado, "leccion");
    contenido.append(...generales.map(s => boton(s, "general")));
    for (const [unidad, secciones] of porUnidad) {
      plegable(contenido, unidad, "unidad").append(...secciones.map(s => boton(s)));
    }
  }
  // Abajo del todo: elegir otro avatar u otro asistente (otra voz)
  menu.append(crear("div", {class: "menu-pie"}, crear("h2", {}, "Characters"),
              crear("button", {onclick: () => { abrirMenu(false); mostrarAvatares(repintarPersonajes); }}, "Change avatar"),
              crear("button", {onclick: () => { abrirMenu(false); mostrarSelector(repintarPersonajes); }}, "Change assistant")));
}

/** Cabecera que pliega y despliega su contenido (empieza plegado). Devuelve el contenido. */
function plegable(padre, titulo, clase) {
  const contenido = crear("div", {hidden: ""});
  const cabecera = crear("button", {class: `plegable ${clase}`, "aria-expanded": "false", onclick: () => {
    contenido.hidden = !contenido.hidden;
    cabecera.setAttribute("aria-expanded", String(!contenido.hidden));
  }}, titulo);
  padre.append(cabecera, contenido);
  return contenido;
}

/* Iconos de la barra para los modos de Vocabulary: libro (estudiar) y bandera de cuadros (prueba) */
const SVG_LIBRO = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M50 28 C38 20 22 20 10 24 L10 80 C22 76 38 76 50 84 Z" fill="#5a8fd8" stroke="#282828" stroke-width="5" stroke-linejoin="round"/>
  <path d="M50 28 C62 20 78 20 90 24 L90 80 C78 76 62 76 50 84 Z" fill="#7aa9e8" stroke="#282828" stroke-width="5" stroke-linejoin="round"/>
  <path d="M20 38 C28 36 36 36 42 39 M20 50 C28 48 36 48 42 51 M58 39 C64 36 72 36 80 38 M58 51 C64 48 72 48 80 50"
        stroke="white" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`;
const SVG_BANDERA = (() => {
  let cuadros = "";
  for (let f = 0; f < 4; f++) {
    for (let c = 0; c < 5; c++) {
      if ((f + c) % 2 === 0) cuadros += `<rect x="${26 + c * 12}" y="${14 + f * 11}" width="12" height="11" fill="#282828"/>`;
    }
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <rect x="26" y="14" width="60" height="44" fill="white"/>${cuadros}
    <rect x="26" y="14" width="60" height="44" fill="none" stroke="#282828" stroke-width="4"/>
    <line x1="22" y1="10" x2="22" y2="92" stroke="#282828" stroke-width="7" stroke-linecap="round"/></svg>`;
})();
// Spelling: fichas de letras
const SVG_LETRAS = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <rect x="6" y="30" width="40" height="40" rx="7" fill="#ffd54a" stroke="#282828" stroke-width="5"/>
  <rect x="54" y="30" width="40" height="40" rx="7" fill="#ffd54a" stroke="#282828" stroke-width="5"/>
  <text x="26" y="62" text-anchor="middle" font-size="32" font-weight="700" font-family="sans-serif" fill="#282828">a</text>
  <text x="74" y="62" text-anchor="middle" font-size="32" font-weight="700" font-family="sans-serif" fill="#282828">b</text></svg>`;
// Modos de cada sección: [vista, icono, nombre]; el primero es con el que se abre
const MODOS = {
  vocab: [["vocab", SVG_LIBRO, "Estudiar"], ["listen", SVG_BANDERA, "Prueba de listening"],
          ["spelling", SVG_LETRAS, "Spelling"]],
  ...Object.fromEntries([...APARTADOS_DEMOSTRATIVOS, ...APARTADOS_CUERPO, ...APARTADOS_SER, ...APARTADOS_RUTINA, {clave: "tener"}, {clave: "serNo"}].map(({clave}) =>
    [clave, [[clave + "Estudio", SVG_LIBRO, "Estudiar"], [clave + "Prueba", SVG_BANDERA, "Prueba"]]])),
  numeros: [["numerosEstudio", SVG_LIBRO, "Estudiar"], ["numerosPrueba", SVG_BANDERA, "Prueba"]],
};

const modosBarra = document.getElementById("modos-barra");
let tarjetasSeccion = [];

/** Las tarjetas de los tipos de la sección (en números, sin los que solo tienen plural: "one scissors";
 * en la Unit 2, solo las partes del cuerpo que tienen frase) */
function tarjetasDe(vista, tipos) {
  const cuerpo = APARTADOS_CUERPO.some(a => a.clave === vista);
  return TARJETAS.filter(t => tipos.includes(t.tipo) &&
    !(vista === "numeros" && SOLO_PLURAL.has(t.nombre)) && !(cuerpo && !PARTES_CUERPO[t.nombre]));
}

function abrirSeccion(vista, tipos, titulo, boton) {
  callar();
  carga.limite = EJERCICIOS_DESCANSO;
  vaciarCarga();  // cada sección empieza con el robot limpio
  menu.querySelectorAll("button").forEach(b => b.classList.toggle("activo", b === boton));
  document.getElementById("titulo").textContent = titulo;
  tarjetasSeccion = tarjetasDe(vista, tipos);
  modosBarra.replaceChildren(...MODOS[vista].map(([modo, icono, nombre]) => {
    const b = crear("button", {"data-modo": modo, title: nombre, "aria-label": nombre,
                               onclick: () => ponerVista(modo)});
    b.innerHTML = icono;
    return b;
  }));
  ponerVista(MODOS[vista][0][0]);
  abrirMenu(false);
}

/** Enseña una vista con las tarjetas de la sección. Cambiar de modo no vacía el robot. */
function ponerVista(vista) {
  callar();
  vistaActual = vistas[vista];
  modosBarra.querySelectorAll("button").forEach(b => b.classList.toggle("activo", b.dataset.modo === vista));
  document.getElementById("centro").replaceChildren(vistaActual.el);
  vistaActual.entrar(tarjetasSeccion);  // la prueba de Grammar pide antes el nivel
}

/* ---------- Game: mapa de cada unidad ---------- */

const INTENTOS_ETAPA = 10;  // ejercicios de cada etapa del mapa

/** Reading en el juego: el dibujo y cuatro palabras para elegir la suya; al comprobar, el robot la dice. */
function componerPalabra(tarjeta) {
  const [W, H] = [800, 520];
  const lienzo = crear("canvas");
  lienzo.width = W;
  lienzo.height = H;
  const ctx = lienzo.getContext("2d");
  const img = tarjeta.tipo === "color" ? dibujoTarjeta(tarjeta) : listas.get(tarjeta.archivo);
  const escala = Math.min((W - 40) / img.width, (H - 40) / img.height);
  const [w, h] = [img.width * escala, img.height * escala];
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  return lienzo;
}

function nuevaPalabra(tarjetas, estado) {
  if (!estado.mazo || !estado.mazo.length) estado.mazo = barajar(tarjetas.map(conVariante));  // cada palabra, una vez
  const t = estado.mazo.pop();
  const otras = barajar(tarjetas.filter(o => o.nombre !== t.nombre)).slice(0, 3).map(o => o.nombre);
  return {opciones: [barajar([t.nombre, ...otras])], correctas: [t.nombre], lienzo: componerPalabra(t)};
}

/** Etapas del mapa de una unidad: primero el vocabulario de cada tipo (Listening y Reading)
 * y luego cada apartado de Grammar.
 * {clave, nombre, tarjetas, config de la prueba de elegir (sin config: la de listening; siempre
 * con pasos fijos, sin elegir nivel)} */
function etapasDe(unidad) {
  return [
    // De cada tipo, tres etapas seguidas: Listening (oír y elegir el dibujo), Reading (leer y elegir la
    // palabra) y Spelling (escribirla con letras)
    ...conTarjetas(unidad.tipos).flatMap(tipo => [
      {clave: "vocab_" + tipo, nombre: `Words - Listening: ${nombreTipo(tipo)}`, tarjetas: tarjetasDe("vocab", [tipo])},
      {clave: "lectura_" + tipo, nombre: `Words - Reading: ${nombreTipo(tipo)}`, tarjetas: tarjetasDe("vocab", [tipo]),
       config: {pasos: [0], nuevo: nuevaPalabra, punto: false}},  // una palabra: sin punto
      {clave: "spelling_" + tipo, nombre: `Words - Spelling: ${nombreTipo(tipo)}`, tarjetas: tarjetasDe("vocab", [tipo]),
       spelling: true},
    ]),
    ...unidad.grammar.map(([vista, tipos, nombre]) => {
      const config = vistas[vista + "Prueba"].config;
      return {clave: vista, nombre, tarjetas: tarjetasDe(vista, tipos),
              // Numbers: frase completa. habla: si lo dice el avatar (su botón y su voz), igual que fuera del mapa
              config: {nuevo: config.nuevo, pasos: config.pasos || [0, 1], habla: config.habla}};
    }),
  ];
}

const estrellasDe = aciertos => aciertos >= 9 ? 3 : aciertos >= 7 ? 2 : aciertos >= 5 ? 1 : 0;
const claveJuego = (unidad, clave) => `juego:${unidad.nombre}:${clave}`;
function leerJuego(clave, defecto) {
  try { return localStorage.getItem(clave) ?? defecto; } catch { return defecto; }
}
function guardarJuego(clave, valor) {
  try { localStorage.setItem(clave, valor); } catch { /* sin almacenamiento: no pasa nada */ }
}
// Al acabar una etapa se guardan sus estrellas (también 0): así se sabe que ya se ha jugado
const estrellasGuardadas = (unidad, etapa) => Number(leerJuego(claveJuego(unidad, etapa.clave), 0));
const etapaJugada = (unidad, etapa) => leerJuego(claveJuego(unidad, etapa.clave), null) !== null;

const SVG_MAPA = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M10 22 L36 12 L64 22 L90 12 L90 78 L64 88 L36 78 L10 88 Z" fill="#f6e3a8" stroke="#282828" stroke-width="5" stroke-linejoin="round"/>
  <path d="M36 12 V78 M64 22 V88" stroke="#282828" stroke-width="4"/>
  <path d="M18 66 C30 58 40 70 50 56 S70 40 80 34" stroke="#d93a2b" stroke-width="5" stroke-dasharray="7 6" fill="none" stroke-linecap="round"/>
  <circle cx="80" cy="34" r="6" fill="#d93a2b"/></svg>`;

const juego = {unidad: null, etapas: [], pruebas: new Map()};

/* Adornos del mapa (dibujos sencillos en SVG): árboles, pinos, casas, montañas y arbustos */
const ADORNOS = {
  arbol: [68, `<svg viewBox="0 0 40 50"><rect x="17" y="28" width="6" height="18" rx="2" fill="#8b5a2b"/>
    <circle cx="20" cy="19" r="15" fill="#5aa84f" stroke="#3d7a35" stroke-width="2.5"/>
    <circle cx="14" cy="15" r="4" fill="#77c46b"/></svg>`],
  pino: [62, `<svg viewBox="0 0 40 56"><rect x="17" y="44" width="6" height="10" fill="#8b5a2b"/>
    <polygon points="20,2 6,24 34,24" fill="#3f8f4a" stroke="#2c6b35" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="20,14 3,38 37,38" fill="#3f8f4a" stroke="#2c6b35" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="20,26 1,48 39,48" fill="#3f8f4a" stroke="#2c6b35" stroke-width="2" stroke-linejoin="round"/></svg>`],
  casa: [78, `<svg viewBox="0 0 50 46"><rect x="9" y="20" width="32" height="24" fill="#f7e6c4" stroke="#8a6d4b" stroke-width="2.5"/>
    <polygon points="4,22 25,4 46,22" fill="#d9534f" stroke="#9b2f2b" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="21" y="30" width="9" height="14" fill="#8b5a2b"/>
    <rect x="12" y="25" width="7" height="7" fill="#9fd3f2" stroke="#8a6d4b" stroke-width="1.5"/>
    <rect x="33" y="8" width="5" height="9" fill="#8a6d4b"/></svg>`],
  montana: [120, `<svg viewBox="0 0 86 54"><polygon points="34,52 60,14 86,52" fill="#b7c0c9" stroke="#7d8894" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="0,52 30,4 60,52" fill="#9aa5b1" stroke="#6b7682" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="22,17 30,4 38,17 34,15 30,19 26,15" fill="white"/>
    <polygon points="54,23 60,14 66,23 62,21 58,24" fill="white"/></svg>`],
  arbusto: [50, `<svg viewBox="0 0 40 26"><ellipse cx="12" cy="16" rx="11" ry="9" fill="#6bb35e" stroke="#3d7a35" stroke-width="2"/>
    <ellipse cx="27" cy="15" rx="12" ry="10" fill="#6bb35e" stroke="#3d7a35" stroke-width="2"/>
    <circle cx="24" cy="10" r="2.5" fill="#f28b82"/><circle cx="12" cy="12" r="2.5" fill="#ffd966"/></svg>`],
  // Vaca pastando en el campo (Unit 1); mira a la derecha
  vaca: [80, `<svg viewBox="0 0 74 54"><path d="M8 18 C2 20 3 30 5 36" fill="none" stroke="#3a3a3a" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M3 35 L8 35 L6 42 Z" fill="#3a3a3a"/>
    <g fill="white" stroke="#3a3a3a" stroke-width="2.5" stroke-linejoin="round">
    <rect x="11" y="34" width="7" height="17" rx="2"/><rect x="20" y="34" width="7" height="17" rx="2"/>
    <rect x="37" y="34" width="7" height="17" rx="2"/><rect x="46" y="34" width="7" height="17" rx="2"/></g>
    <path d="M27 39 H37 V42 a5 4 0 0 1 -10 0 Z" fill="#f5a9b0" stroke="#3a3a3a" stroke-width="2"/>
    <rect x="7" y="14" width="48" height="26" rx="10" fill="white" stroke="#3a3a3a" stroke-width="2.5"/>
    <path d="M14 15.5 C12 24 22 27 26 21 C28 18 26 16 25 15.5 Z M31 38.5 C29 30 38 26 42 31 C45 35 42 38 41 38.5 Z" fill="#3a3a3a"/>
    <path d="M50 9 C46 7 46 3 48 1 M64 9 C68 7 68 3 66 1" fill="none" stroke="#c9a24a" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="45" cy="13" rx="5" ry="3" fill="#3a3a3a"/><ellipse cx="69" cy="13" rx="4.5" ry="3" fill="#3a3a3a"/>
    <path d="M48 12 a9 6 0 0 1 18 0 L65 27 H49 Z" fill="white" stroke="#3a3a3a" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="57" cy="27" rx="11" ry="7" fill="#f5a9b0" stroke="#3a3a3a" stroke-width="2.5"/>
    <circle cx="53" cy="26" r="1.6" fill="#3a3a3a"/><circle cx="61" cy="26" r="1.6" fill="#3a3a3a"/>
    <path d="M53 30 Q57 32.5 61 30" fill="none" stroke="#3a3a3a" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="53" cy="15" r="2" fill="#222"/><circle cx="61" cy="15" r="2" fill="#222"/></svg>`],
  // Desierto egipcio (Unit 2)
  palmera: [76, `<svg viewBox="0 0 60 66"><path d="M27 63 C30 48 30 36 27 22 L33 21 C37 36 37 50 36 63 Z" fill="#a9733c" stroke="#6f4a22" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M29 33 L35 31 M30 42 L36 40 M30 51 L36 49" stroke="#6f4a22" stroke-width="2" stroke-linecap="round"/>
    <g fill="#4f9e4a" stroke="#2f6b30" stroke-width="2.2" stroke-linejoin="round">
    <path d="M30 20 C22 8 10 8 3 18 C13 15 21 17 30 20 Z"/><path d="M30 20 C38 8 50 8 57 18 C47 15 39 17 30 20 Z"/>
    <path d="M30 20 C18 18 8 26 7 38 C14 29 22 25 30 20 Z"/><path d="M30 20 C42 18 52 26 53 38 C46 29 38 25 30 20 Z"/>
    <path d="M30 20 C22 14 22 6 28 1 C36 6 37 13 30 20 Z"/></g>
    <circle cx="27" cy="23" r="3.6" fill="#8a4f1d" stroke="#5c3411" stroke-width="1.5"/><circle cx="34" cy="24" r="3.6" fill="#8a4f1d" stroke="#5c3411" stroke-width="1.5"/></svg>`],
  piramide: [100, `<svg viewBox="0 0 96 62"><g stroke="#a8742a" stroke-width="2.5" stroke-linejoin="round">
    <polygon points="42,4 4,58 60,58" fill="#f0c766"/><polygon points="42,4 60,58 90,50" fill="#cf9740"/></g>
    <path d="M32 18 L46.5 18 M22 32 L51 32 M13 45 L55.5 45 M38 18 V32 M30 32 V45 M44 32 V45 M22 45 V58 M38 45 V58" stroke="#cf9f45" stroke-width="2"/>
    <path d="M46.5 18 L55.5 17 M51 32 L68.5 29 M55.5 45 L80 40" stroke="#ac7831" stroke-width="2"/></svg>`],
  momia: [58, `<svg viewBox="0 0 50 62"><g stroke="#9a8c6c" stroke-width="2.2" stroke-linejoin="round" fill="#f7f1df">
    <rect x="14" y="42" width="9" height="18" rx="4"/><rect x="25" y="42" width="9" height="18" rx="4"/>
    <rect x="12" y="25" width="24" height="24" rx="7"/>
    <rect x="30" y="27" width="18" height="8" rx="4"/><rect x="1" y="29" width="17" height="8" rx="4"/>
    <rect x="11" y="4" width="26" height="24" rx="11"/></g>
    <path d="M14 34 L35 40 M13 43 L34 38 M15 52 L22 50 M26 51 L33 54 M15 9 L34 6 M13 23 L35 26 M37 28 L39 34 M8 30 L10 36" stroke="#c9bb97" stroke-width="2" stroke-linecap="round"/>
    <path d="M12 13 Q24 9 36 13 V20 Q24 23 12 20 Z" fill="#4a3b2a"/>
    <circle cx="19" cy="16" r="4" fill="white"/><circle cx="29" cy="16" r="4" fill="white"/>
    <circle cx="17.5" cy="14.5" r="1.8" fill="#222"/><circle cx="30.5" cy="17.5" r="1.8" fill="#222"/>
    <path d="M3 37 C1 43 6 45 3 51" fill="none" stroke="#9a8c6c" stroke-width="2.5" stroke-linecap="round"/></svg>`],
  // La cabeza de un cocodrilo asomando del río (mira a la derecha)
  cocodrilo: [66, `<svg viewBox="0 0 66 32"><path d="M4 26 C4 15 9 11 14 11 C15 3 26 3 28 11 C36 15 46 16 52 15 C54 11 61 12 62 17 C64 21 63 24 62 26 Z" fill="#6aa84f" stroke="#38682c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M30 22 L33 27 L36 22 L39 27 L42 22 L45 27 L48 22 L51 27 L54 22 L57 27 L60 22 Z" fill="white" stroke="#38682c" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M27 22 H62" stroke="#38682c" stroke-width="2" stroke-linecap="round"/>
    <circle cx="21" cy="11" r="4.5" fill="#fff3a6" stroke="#38682c" stroke-width="1.5"/><ellipse cx="22" cy="11" rx="1.5" ry="3.5" fill="#222"/>
    <circle cx="57" cy="17" r="1.5" fill="#38682c"/>
    <path d="M0 27 Q6 23 12 27 T24 27 T36 27 T48 27 T66 27 V32 H0 Z" fill="#8fcdf2"/>
    <path d="M0 27 Q6 23 12 27 T24 27 T36 27 T48 27 T66 27" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"/></svg>`],
  roca: [46, `<svg viewBox="0 0 44 26"><polygon points="2,24 8,10 18,4 30,6 40,14 42,24" fill="#c99a5b" stroke="#8a6332" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M14 12 L20 16 M28 10 L32 15" stroke="#a87b45" stroke-width="2" stroke-linecap="round"/></svg>`],
  // Cementerio de noche (Unit 3)
  lapida: [46, `<svg viewBox="0 0 40 48"><path d="M5 46 V18 a15 15 0 0 1 30 0 V46 Z" fill="#a9a9b3" stroke="#55556a" stroke-width="2.5"/>
    <path d="M20 14 V30 M14 20 H26" stroke="#6d6d80" stroke-width="3" stroke-linecap="round"/>
    <path d="M1 46 H39" stroke="#3b2f52" stroke-width="3" stroke-linecap="round"/></svg>`],
  cruz: [40, `<svg viewBox="0 0 34 50"><path d="M13 48 V20 H3 V12 H13 V2 H21 V12 H31 V20 H21 V48 Z" fill="#9b9ba6" stroke="#55556a" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M2 48 H32" stroke="#3b2f52" stroke-width="3" stroke-linecap="round"/></svg>`],
  arbolSeco: [74, `<svg viewBox="0 0 60 64"><path d="M30 62 V36 M30 44 L16 30 M16 30 L8 32 M16 30 L14 18 M30 36 L44 22 M44 22 L54 24 M44 22 L42 10 M30 36 L28 14 M28 14 L22 6 M28 14 L34 4"
    fill="none" stroke="#2a2036" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M30 62 V36" stroke="#2a2036" stroke-width="8" stroke-linecap="round"/></svg>`],
  mausoleo: [84, `<svg viewBox="0 0 64 56"><polygon points="4,20 32,4 60,20" fill="#b9b9c4" stroke="#55556a" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="8" y="20" width="48" height="34" fill="#a3a3b0" stroke="#55556a" stroke-width="2.5"/>
    <rect x="12" y="24" width="6" height="30" fill="#c4c4ce"/><rect x="46" y="24" width="6" height="30" fill="#c4c4ce"/>
    <path d="M25 54 V38 a7 7 0 0 1 14 0 V54 Z" fill="#2a2036"/>
    <path d="M28 14 H36 M32 10 V18" stroke="#6d6d80" stroke-width="2.5" stroke-linecap="round"/></svg>`],
  fantasma: [52, `<svg viewBox="0 0 44 52"><path d="M4 48 V22 a18 18 0 0 1 36 0 V48 l-6 -5 -6 5 -6 -5 -6 5 -6 -5 Z" fill="white" fill-opacity="0.92" stroke="#c9c2e0" stroke-width="2"/>
    <ellipse cx="16" cy="22" rx="3.5" ry="5" fill="#2a2036"/><ellipse cx="28" cy="22" rx="3.5" ry="5" fill="#2a2036"/>
    <ellipse cx="22" cy="33" rx="4" ry="3" fill="#2a2036"/></svg>`],
};

const RIO = ["#5aa9dc", "#8fcdf2"];  // colores del río (borde y agua) si el paisaje no dice otros
/** Cada unidad, su paisaje: color del suelo y del camino, y qué adornos salen. Además, si los hay:
 * cadaDosRios y seguro, los que tienen sitio reservado para que no falten (uno cada dos ríos y uno cada 500 px);
 * intentos, cuántas veces se busca hueco para cada adorno (más, mapa más lleno); despistado, un adorno que sale solo de vez en cuando, y enRio, el que asoma en cada río */
const TEMAS = {
  campo: {suelo: "#cfe6b4", camino: "#e9d3a6", rayas: "#fff6e0",
          adornos: ["arbol", "arbol", "pino", "pino", "casa", "montana", "arbusto"], seguro: "vaca", intentos: 30},
  desierto: {suelo: "#f3dc94", camino: "#d6a865", rayas: "#fbecc4",
             adornos: ["palmera", "roca"],
             cadaDosRios: "piramide", seguro: "palmera", despistado: "momia", enRio: "cocodrilo"},
  // en vez de ríos, vallas de hierro negro con un hueco por donde pasa el camino
  cementerio: {suelo: "#4a3868", camino: "#6e5c8f", rayas: "#a796c8", valla: true, texto: "white",
               adornos: ["lapida", "lapida", "cruz", "arbolSeco", "arbolSeco", "mausoleo", "fantasma"]},
};

/** Números al azar pero siempre los mismos para cada unidad: el mapa no cambia de una vez a otra. */
function azarFijo(semilla) {
  return () => {
    semilla = (semilla + 0x6D2B79F5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** El avatar del niño, de frente, para el mapa. */
const avatarMapa = () => crear("span", {class: "avatar-mapa"},
                               crear("img", {src: dibujoAvatar(avatarActual(), "front"), alt: ""}));

/** El mapa: un camino que baja serpenteando con una parada por etapa y el trofeo al final, entre
 * árboles, casas, montañas y ríos. Cada etapa se abre al acabar la anterior una vez (con las estrellas
 * que sean); las cerradas salen apagadas. El avatar espera en la siguiente a la última acabada
 * y, al acabar la última, celebra junto al trofeo. */
class VistaMapa {
  constructor() {
    this.robot = {pulsar() {}};  // el teclado (L) no hace nada aquí
    this.camino = crear("div", {class: "camino"});
    this.el = crear("section", {class: "vista mapa"}, this.camino);
  }

  entrar() {
    const {unidad, etapas} = juego;
    const tema = TEMAS[unidad.tema] || TEMAS.campo;
    this.el.style.background = tema.suelo;
    const paso = 120, arriba = 112, extraRio = 100;
    // Ríos: cruzan el mapa de lado a lado tras algunas etapas (cada 4), con más sitio para no tapar nada
    const rios = [];
    for (let i = 1; i < etapas.length; i += 4) rios.push(i);
    const puntos = [];
    let yy = arriba;
    for (let i = 0; i <= etapas.length; i++) {
      puntos.push([50 + 24 * Math.sin(i * Math.PI / 2), yy]);
      yy += paso + (rios.includes(i) ? extraRio : 0) + (i === etapas.length - 1 ? 40 : 0);  // el trofeo, algo más abajo
    }
    const alto = puntos[etapas.length][1] + 90;
    const tramo = i => {  // curva del camino de la etapa i-1 a la i: [x0, y0, x1, y1] y sus puntos de control
      const [[x0, y0], [x1, y1]] = [puntos[i - 1], puntos[i]];
      return [x0, y0, x0, y0 + (y1 - y0) / 2, x1, y1 - (y1 - y0) / 2, x1, y1];
    };
    const trazo = puntos.map(([x, y], i) => i === 0 ? `M${x} ${y}` : `C${tramo(i).slice(2).join(" ")}`).join(" ");
    // El río pasa justo por debajo del nombre de la etapa; el camino lo cruza por encima
    const yRio = i => puntos[i][1] + paso + 28;
    const ondas = tema.valla ? "" : rios.map(i => {
      const y = yRio(i);
      const d = `M-5 ${y} C15 ${y - 22} 25 ${y + 22} 45 ${y} S75 ${y - 22} 105 ${y}`;
      return `<path d="${d}" fill="none" stroke="${(tema.rio || RIO)[0]}" stroke-width="30" vector-effect="non-scaling-stroke"/>
        <path d="${d}" fill="none" stroke="${(tema.rio || RIO)[1]}" stroke-width="18" vector-effect="non-scaling-stroke"/>`;
    }).join("");
    this.camino.style.height = alto + "px";
    this.camino.innerHTML = `<svg class="sendero" viewBox="0 0 100 ${alto}" preserveAspectRatio="none" style="height:${alto}px">
      ${ondas}
      <path d="${trazo}" fill="none" stroke="${tema.camino}" stroke-width="26" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      <path d="${trazo}" fill="none" stroke="${tema.rayas}" stroke-width="4" stroke-dasharray="10 12" vector-effect="non-scaling-stroke"/></svg>`;
    if (tema.valla) {
      // x (en %) por donde el camino de la etapa i a la i+1 cruza la altura de la valla
      const cruce = i => {
        const [x0, y0, cx0, cy0, cx1, cy1, x1, y1] = tramo(i + 1);
        const bezier = (p0, p1, p2, p3, t) => ((1 - t) ** 3) * p0 + 3 * ((1 - t) ** 2) * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3;
        let a = 0, b = 1;
        for (let n = 0; n < 30; n++) {
          const t = (a + b) / 2;
          if (bezier(y0, cy0, cy1, y1, t) < yRio(i)) a = t; else b = t;
        }
        return bezier(x0, cx0, cx1, x1, a);
      };
      for (const i of rios) {
        const x = cruce(i), y = yRio(i);
        const izq = crear("div", {class: "valla izq"}), der = crear("div", {class: "valla der"});
        izq.style.cssText = `top:${y}px; left:0; width:calc(${x}% - 30px)`;
        der.style.cssText = `top:${y}px; left:calc(${x}% + 30px); right:0`;
        this.camino.append(izq, der);
      }
    }
    // Adornos repartidos por el mapa sin tapar paradas, nombres, ríos ni otros adornos
    const ancho = this.camino.clientWidth || 390;
    const azar = azarFijo(UNIDADES.indexOf(unidad) * 1000 + 7);
    const tipos = tema.adornos;
    const ocupado = [  // cajas [izquierda, arriba, derecha, abajo] en px
      ...puntos.map(([x, y]) => [x * ancho / 100 - 70, y - 55, x * ancho / 100 + 70, y + 115]),
      ...puntos.map(([x, y]) => [x * ancho / 100 - 20, y - 105, x * ancho / 100 + 20, y - 50]),  // el avatar, de pie en el número
      [puntos[etapas.length][0] * ancho / 100, alto - 150, puntos[etapas.length][0] * ancho / 100 + 95, alto],  // y celebrando junto al trofeo
      ...rios.map(i => [-999, yRio(i) - 30, 9999, yRio(i) + 30]),
    ];
    const choca = c => ocupado.some(o => c[0] < o[2] && c[2] > o[0] && c[1] < o[3] && c[3] > o[1]);
    const ponerAdorno = (tipo, x, y, clase = "") => {
      const [lado, svg] = ADORNOS[tipo];
      const adorno = crear("div", {class: "adorno" + clase});
      adorno.innerHTML = svg;
      adorno.style.cssText = `width:${lado}px; left:${x}; top:${y}px`;
      this.camino.append(adorno);
    };
    // En cada río, a un lado del camino y luego al otro, sobre la curva del agua y mirando al centro
    if (tema.enRio) rios.forEach((i, n) => {
      if (n % 2) ponerAdorno(tema.enRio, "86%", yRio(i) - 18, " espejo");
      else ponerAdorno(tema.enRio, "20%", yRio(i) - 9);
    });
    // Los de sitio reservado van antes que los demás: en el primer hueco libre desde esa altura, a un lado o al otro
    const reservar = (tipo, desde, derecha) => {
      const [lado, svg] = ADORNOS[tipo];
      const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
      const medio = lado * h / w / 2 + 4;
      const lados = [lado / 2 + 8, ancho - lado / 2 - 8];
      if (derecha) lados.reverse();
      for (let y = desde; y < alto - 40; y += 10) {
        for (const x of lados) {
          const caja = [x - lado / 2 - 4, y - medio, x + lado / 2 + 4, y + medio];
          if (choca(caja)) continue;
          ocupado.push(caja);
          // los de la derecha, del revés: las vacas miran al camino
          ponerAdorno(tipo, x + "px", y, tipo === tema.seguro && x > ancho / 2 ? " espejo" : "");
          return;
        }
      }
    };
    if (tema.cadaDosRios) {  // el primero, arriba; luego, pasado el 2.º río, el 4.º...
      for (let n = 0; n === 0 || 2 * n < rios.length; n++) {
        reservar(tema.cadaDosRios, n ? yRio(rios[2 * n - 1]) + 60 : 60, n % 2 === 0);
      }
    }
    if (tema.seguro) {
      for (let desde = 120, n = 0; desde < alto - 40; desde += 500, n++) reservar(tema.seguro, desde, n % 2 === 1);
    }
    // pocos y grandes: como mucho uno por franja de 110 px
    let puestos = 0;
    for (let y = 50; y < alto - 40; y += 110) {
      for (let intento = 0; intento < (tema.intentos || 5); intento++) {
        const alAzar = tipos[Math.floor(azar() * tipos.length)];
        const tipo = tema.despistado && puestos % 5 === 1 ? tema.despistado : alAzar;
        const lado = ADORNOS[tipo][0];
        const [x, yy] = [lado / 2 + 4 + azar() * (ancho - lado - 8), y + azar() * 50];
        const caja = [x - lado / 2 - 6, yy - lado / 2 - 6, x + lado / 2 + 6, yy + lado / 2 + 6];
        if (choca(caja)) continue;
        ocupado.push(caja);
        ponerAdorno(tipo, x + "px", yy);
        puestos++;
        break;
      }
    }

    const estrellas = etapas.map(e => estrellasGuardadas(unidad, e));
    const ultima = Number(leerJuego(claveJuego(unidad, "ultima"), -1));
    const jugadas = etapas.map(e => etapaJugada(unidad, e));
    // (o si ya se jugó: así una etapa nueva metida en medio no cierra las que ya se habían hecho)
    const abierta = i => i === 0 || jugadas[i - 1] || jugadas[i];
    const enTrofeo = ultima === etapas.length && jugadas[etapas.length - 1];
    const aqui = enTrofeo ? -1 : ultima >= 0 && ultima < etapas.length && abierta(ultima) ? ultima
      : Math.max(0, jugadas.findIndex(j => !j));
    let actual = null;
    etapas.forEach((etapa, i) => {
      const [x, y] = puntos[i];
      const n = estrellas[i];
      const boton = crear("button", {class: "etapa" + (jugadas[i] ? " hecha" : "") + (i === aqui ? " aqui" : "") +
                                            (abierta(i) ? "" : " cerrada"),
                                     onclick: () => { if (abierta(i)) jugarEtapa(i); }},
        crear("span", {class: "numero"}, String(i + 1)),
        crear("span", {class: "estrellas"}, "★".repeat(n) + "☆".repeat(3 - n)),
        crear("span", {class: "nombre"}, etapa.nombre));
      boton.style.left = x + "%";
      boton.style.top = y + "px";
      if (i === aqui) {
        boton.append(avatarMapa());
        actual = boton;
      }
      this.camino.append(boton);
    });
    // Al final, el trofeo con todas las estrellas conseguidas; tras la última etapa, el avatar celebra a su lado
    const total = estrellas.reduce((a, b) => a + b, 0);
    const [x, y] = puntos[etapas.length];
    const trofeo = crear("div", {class: "trofeo" + (estrellas.every(n => n > 0) ? " ganado" : "")},
      crear("span", {class: "copa"}, "🏆"), crear("span", {}, `★ ${total} / ${etapas.length * 3}`));
    if (enTrofeo) {
      const figura = avatarMapa();
      figura.classList.add("celebra");
      trofeo.append(figura);
      actual = trofeo;
    }
    trofeo.style.color = tema.texto || "";  // el total de estrellas, legible sobre el suelo
    trofeo.style.left = x + "%";
    trofeo.style.top = y + "px";
    this.camino.append(trofeo);
    // Se desplaza solo el mapa (scrollIntoView movía también la página y la barra de arriba desaparecía)
    if (actual) requestAnimationFrame(() => {
      this.el.scrollTop = actual.offsetTop - this.el.clientHeight / 2;
      document.scrollingElement.scrollTop = 0;
    });
  }

  tecla() { return false; }
}
const mapa = new VistaMapa();

/** Empieza el juego de una unidad desde el menú: el robot, vacío y con más aguante (30). */
/** Al entrar en el Game de una unidad se eligen las etapas del mapa (todas marcadas al principio)
 * o se sigue con la última partida (mismas etapas, el avatar donde se quedó). */
function entrarJuego(unidad, boton) {
  callar();
  abrirMenu(false);
  const todas = etapasDe(unidad);
  const claveSeleccion = claveJuego(unidad, "seleccion");
  let guardada = null;
  try { guardada = JSON.parse(leerJuego(claveSeleccion, "null")); } catch { /* estropeada: como si no hubiera */ }
  // de antes de poder elegir: si ya se había jugado, la partida era con todas las etapas
  if (!guardada && leerJuego(claveJuego(unidad, "ultima"), null) !== null) guardada = todas.map(e => e.clave);
  const etapasDeGuardada = guardada && todas.filter(e => guardada.includes(e.clave));

  const empezar = (etapas, nueva) => {
    cerrar();
    if (nueva) {
      guardarJuego(claveSeleccion, JSON.stringify(etapas.map(e => e.clave)));
      guardarJuego(claveJuego(unidad, "ultima"), 0);
    }
    carga.limite = EJERCICIOS_DESCANSO_JUEGO;
    vaciarCarga();
    menu.querySelectorAll("button").forEach(b => b.classList.toggle("activo", b === boton));
    juego.unidad = unidad;
    juego.etapas = etapas;
    mostrarMapa();
  };
  const cerrar = () => {
    document.removeEventListener("keydown", teclaModal, true);
    fondo.remove();
  };
  const marcas = todas.map(e => crear("input", {type: "checkbox"}));
  marcas.forEach(m => { m.checked = true; m.addEventListener("change", revisar); });
  const nuevo = () => empezar(todas.filter((e, i) => marcas[i].checked), true);
  const empezarBtn = crear("button", {class: "boton", onclick: nuevo}, "Start ▶");
  function revisar() { empezarBtn.disabled = !marcas.some(m => m.checked); }
  const todasONinguna = valor => () => { marcas.forEach(m => { m.checked = valor; }); revisar(); };

  const seguir = etapasDeGuardada && etapasDeGuardada.length ? (() => {
    const ultima = Number(leerJuego(claveJuego(unidad, "ultima"), 0));
    const donde = ultima >= etapasDeGuardada.length ? "🏆"
      : `${Math.max(ultima, 0) + 1} / ${etapasDeGuardada.length} · ${etapasDeGuardada[Math.max(ultima, 0)].nombre}`;
    return crear("button", {class: "boton seguir", onclick: () => empezar(etapasDeGuardada, false)},
                 crear("strong", {}, "Continue ▶"), crear("span", {}, donde));
  })() : null;

  const teclaModal = e => {
    if (e.key === "Escape") cerrar();
    else if (e.key === "Enter") (seguir ? seguir : empezarBtn).click();
    else return;  // las demás teclas (Espacio en una casilla, Tab...) hacen lo suyo
    e.preventDefault();
    e.stopPropagation();
  };
  const caja = crear("div", {class: "modal etapas-juego", role: "dialog"},
    crear("p", {class: "titulo-modal"}, `Game · ${unidad.nombre}`),
    ...(seguir ? [seguir, crear("p", {class: "o-bien"}, "or a new map with:")] : [crear("p", {class: "o-bien"}, "Stages of the map:")]),
    crear("div", {class: "lista-etapas"}, ...todas.map((e, i) =>
      crear("label", {}, marcas[i], crear("span", {}, e.nombre)))),
    crear("div", {class: "fila-botones"},
      crear("button", {class: "boton secundario pequeno", onclick: todasONinguna(true)}, "All"),
      crear("button", {class: "boton secundario pequeno", onclick: todasONinguna(false)}, "None"),
      empezarBtn),
    crear("button", {class: "cerrar-modal", "aria-label": "Cerrar", onclick: cerrar}, "✕"));
  const fondo = crear("div", {class: "modal-fondo"}, caja);
  fondo.addEventListener("click", e => { if (e.target === fondo) cerrar(); });
  document.body.append(fondo);
  document.addEventListener("keydown", teclaModal, true);
}

function mostrarMapa() {
  callar();
  document.getElementById("titulo").textContent = `Game · ${juego.unidad.nombre}`;
  modosBarra.replaceChildren();
  vistaActual = mapa;
  document.getElementById("centro").replaceChildren(mapa.el);
  mapa.entrar();
}

/** Juega una etapa: 10 ejercicios de su prueba y, al acabar, las estrellas. */
function jugarEtapa(i) {
  callar();
  const {unidad, etapas} = juego;
  const etapa = etapas[i];
  const clave = claveJuego(unidad, etapa.clave);
  if (!juego.pruebas.has(clave)) {
    juego.pruebas.set(clave, etapa.config ? new VistaFrasePrueba(etapa.config)
                           : etapa.spelling ? new VistaSpelling() : new VistaListening());
  }
  const prueba = juego.pruebas.get(clave);
  prueba.juego = {intentos: INTENTOS_ETAPA, alAcabar: aciertos => acabarEtapa(i, aciertos)};
  guardarJuego(claveJuego(unidad, "ultima"), i);
  document.getElementById("titulo").textContent = `${unidad.nombre} · ${i + 1}. ${etapa.nombre}`;
  const volver = crear("button", {title: "Mapa", "aria-label": "Mapa", onclick: mostrarMapa});
  volver.innerHTML = SVG_MAPA;
  modosBarra.replaceChildren(volver);
  vistaActual = prueba;
  document.getElementById("centro").replaceChildren(prueba.el);
  prueba.entrar(etapa.tarjetas);
}

/** Fin de etapa: estrellas (se guarda la mejor) y seguir, repetir o volver al mapa. */
function acabarEtapa(i, aciertos) {
  const {unidad, etapas} = juego;
  const n = estrellasDe(aciertos);
  const clave = claveJuego(unidad, etapas[i].clave);
  const antes = Number(leerJuego(clave, 0));
  if (n > antes || leerJuego(clave, null) === null) guardarJuego(clave, n);  // la primera vez, aunque sean 0
  // Siempre se vuelve al mapa, con el avatar en la siguiente etapa (tras la última, junto al trofeo)
  guardarJuego(claveJuego(unidad, "ultima"), i + 1);
  mostrarMapa();
  const cerrar = () => {
    document.removeEventListener("keydown", teclaModal, true);
    fondo.remove();
  };
  const teclaModal = e => {
    if (["Enter", " ", "Escape"].includes(e.key)) cerrar();
    e.preventDefault();
    e.stopPropagation();
  };
  const caja = crear("div", {class: "modal fin-etapa", role: "dialog"},
    crear("div", {class: "uf"}, n === 3 ? "Excellent!" : n > 0 ? "Well done!" : "Try again!"),
    crear("div", {class: "estrellas-fin"}, ...[0, 1, 2].map(k => crear("span", {class: k < n ? "llena" : ""}, "★"))),
    crear("p", {}, `${aciertos} / ${INTENTOS_ETAPA}`),
    ...(n > antes && antes > 0 ? [crear("p", {class: "record"}, "¡Nuevo récord!")] : []),
    crear("button", {class: "boton", onclick: cerrar}, "OK"));
  const fondo = crear("div", {class: "modal-fondo"}, caja);
  document.body.append(fondo);
  document.addEventListener("keydown", teclaModal, true);
  hablar(n === 3 ? "Excellent!" : n > 0 ? "Well done!" : "Try again!", () => {});
}

// Tras pulsar un botón con el dedo o el ratón se le quita el foco: si no, Intro o Espacio
// lo volverían a pulsar además de hacer su atajo
document.addEventListener("click", e => {
  const boton = e.target.closest("button");
  if (boton) boton.blur();
});

document.addEventListener("keydown", e => {
  if (e.repeat || !vistaActual) return;
  if ((e.key === "l" || e.key === "L") && !(vistaActual instanceof VistaSpelling)) {  // en Spelling, L es una letra
    vistaActual.robot.pulsar();  // L: habla el robot de la pantalla (si puede)
    e.preventDefault();
  } else if (vistaActual.tecla(e)) {
    e.preventDefault();
  }
});

/* El alto de la app, medido a mano: en la app instalada de Android, a veces 100dvh vale más que lo que
 * de verdad se ve (al volver de segundo plano, p. ej.) y lo de abajo (el robot de Reading) queda cortado.
 * Se usa la medida más pequeña de las que da el navegador. */
function ajustarAlto() {
  const medidas = [innerHeight, document.documentElement.clientHeight];
  if (window.visualViewport) medidas.push(visualViewport.height);
  const alto = Math.min(...medidas.filter(m => m > 100));
  if (Number.isFinite(alto)) document.body.style.height = Math.round(alto) + "px";
}
ajustarAlto();
for (const evento of ["resize", "orientationchange", "pageshow"]) addEventListener(evento, ajustarAlto);
if (window.visualViewport) visualViewport.addEventListener("resize", ajustarAlto);
document.addEventListener("visibilitychange", () => {
  ajustarAlto();
  setTimeout(ajustarAlto, 300);  // al volver a la app, las medidas a veces tardan en ponerse bien
});

precargar().then(() => {
  document.querySelector(".cargando-app")?.remove();
  construirMenu();
  // Primero se elige robot (y la primera vez, antes, el avatar); después, como no hay nada elegido, el menú
  const robot = () => mostrarSelector(() => abrirMenu(true));
  if (avatar.elegido) robot();
  else mostrarAvatares(robot);
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  // Cuando se publica una versión nueva, la app se recarga sola al recibirla
  // (sin esto, la versión nueva solo se vería al volver a abrir la app)
  const habiaVersion = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (habiaVersion) location.reload();
  });
  navigator.serviceWorker.register("sw.js").then(r => r.update());
  // Que baje en segundo plano los audios de la voz del último robot elegido y los del avatar
  guardarVoz(voz.robot);
  guardarVoz(VOZ_NINO);
}

/** Pide al service worker que guarde (en segundo plano) los audios de una voz que aún no tenga.
 * Mientras tanto, los audios que falten se oyen igual, pidiéndolos a internet. */
function guardarVoz(nombre) {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage({completar: nombre}));
}
