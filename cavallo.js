// Cavallo originale in stile cartone americano classico (linea marrone, ombra a due toni,
// muso grande, collo a S, criniera e coda lunghe). Una sola fonte per fogli e animazione.
const INK = "#3a170a";
// mantello, ombra, muso, criniera, casacca del fantino
const COLORI = [
  ["#c3c4cc","#9a9ba8","#e9e6ea","#f4f1e6","#7b4fd0"], ["#d9813a","#b25d22","#f6c590","#f8d36b","#e0362c"],
  ["#f0bd45","#cf912a","#fbe2a6","#a9581b","#2f74d0"], ["#8cc95c","#66a33d","#d6efb0","#2f6b2a","#ee8a2e"],
  ["#55b6e2","#318ebd","#c3e9f8","#1b4f8a","#f2c230"], ["#ee86ab","#cc5f88","#fbd0dd","#8a2453","#23a05a"],
  ["#de5536","#b3371f","#f7b79a","#541509","#f4f4ee"], ["#a983d8","#8360b5","#ddcbf2","#45236e","#f2c230"],
  ["#f49b36","#cd7414","#fdd7a2","#7a3b06","#3f5bd6"], ["#48bfa4","#2b9a82","#bdeade","#12503f","#e0362c"],
  ["#a26b45","#7d4c2b","#dcb594","#2e180b","#3fb8e8"], ["#efeadf","#cdc4b3","#fbf3ee","#4a414f","#e23f4c"],
];
const TAU = Math.PI * 2;
const n1 = v => Math.round(v * 10) / 10;

// pose chiave del galoppo: [angolo coscia, angolo stinco] in gradi, positivo = in avanti
const AVANTI = [[66,62],[44,42],[24,30],[-20,-30],[14,-56],[38,-58],[28,-72],[56,4]];
const DIETRO = [[-62,-74],[-52,-34],[-36,16],[14,-6],[20,-30],[14,-70],[-8,-68],[-44,-84]];
function posa(tab, p) {            // interpolazione morbida (Catmull-Rom) fra le pose
  p = ((p % 1) + 1) % 1;
  const n = tab.length, x = p * n, i = Math.floor(x), t = x - i;
  return [0, 1].map(k => {
    const a = tab[(i + n - 1) % n][k], b = tab[i % n][k], c = tab[(i + 1) % n][k], d = tab[(i + 2) % n][k];
    return 0.5 * (2*b + (c - a)*t + (2*a - 5*b + 4*c - d)*t*t + (3*b - a - 3*c + d)*t*t*t);
  });
}

const path = (d, fill, sw = 3.2, extra = "") =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const linea = (d, sw = 2.6, col = INK) =>
  `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;

// zampa «a tubo di gomma», come nei cartoni: una sola curva morbida, mai spigoli
function zampa(hx, hy, ang, pelo, largo) {
  const L1 = 36, L2 = 38, r = Math.PI / 180;
  const [a, b] = ang, kx = hx + L1*Math.sin(a*r), ky = hy + L1*Math.cos(a*r);
  const fx = kx + L2*Math.sin(b*r), fy = ky + L2*Math.cos(b*r);
  const qx = 2*kx - (hx+fx)/2, qy = 2*ky - (hy+fy)/2;           // la curva passa dal ginocchio
  const cx = (kx + qx)/2, cy = (ky + qy)/2;
  const gamba = `M${n1(hx)} ${n1(hy)} Q${n1(cx)} ${n1(cy)} ${n1(fx)} ${n1(fy)}`;
  const coscia = `M${n1(hx)} ${n1(hy)} Q${n1((hx+cx)/2)} ${n1((hy+cy)/2)} ${n1((hx+2*cx+fx)/4)} ${n1((hy+2*cy+fy)/4)}`;
  const tubo = linea(gamba, 16) + linea(coscia, largo + 7) + linea(coscia, largo, pelo) + linea(gamba, 10, pelo);
  // zoccolone a campana, con il ciuffo
  const zoc = `<g transform="translate(${n1(fx)} ${n1(fy)}) rotate(${n1(-b*.85)})">`
    + path("M-6 -3 C-7 4 -12 10 -12 15 C-4 19 10 19 16 15 C14 8 7 4 6 -3 Z", "#6b3a22", 3)
    + path("M-7 -4 L-10 4 L-4 0 L-2 6 L2 0 L8 4 L7 -4 Z", pelo, 2.4) + `</g>`;
  return tubo + zoc;
}

// ciuffo lungo e ondeggiante (coda, criniera)
function ciuffo(x, y, lung, alt, fase, col, ang = 0) {
  const w = k => Math.sin(TAU*(fase - k)) * alt * .45;
  const d = `M0 0 C${-lung*.25} ${-alt+w(.1)} ${-lung*.65} ${-alt*.7+w(.3)} ${-lung} ${-alt*.2+w(.55)}`
    + ` C${-lung*.82} ${-alt*.1+w(.5)} ${-lung*.8} ${alt*.05+w(.5)} ${-lung*.86} ${alt*.25+w(.55)}`
    + ` C${-lung*.68} ${alt*.05+w(.4)} ${-lung*.6} ${alt*.2+w(.4)} ${-lung*.62} ${alt*.55+w(.45)}`
    + ` C${-lung*.45} ${alt*.2+w(.25)} ${-lung*.22} ${alt*.55+w(.15)} 4 ${alt*.5} Z`;
  return `<g transform="translate(${x} ${y}) rotate(${ang})">` + path(d, col)
    + linea(`M-4 ${alt*.08} C${-lung*.3} ${-alt*.45+w(.15)} ${-lung*.55} ${-alt*.35+w(.3)} ${-lung*.78} ${-alt*.12+w(.45)}`, 1.6) + `</g>`;
}

function fantino(p, maglia) {
  const salto = Math.sin(TAU*(p - .28)) * 11;
  let o = `<g transform="translate(-18 ${n1(salto - 2)})">`;
  // gamba piegata e stivale
  o += path("M132 112 C150 108 168 118 166 128 C162 136 150 130 140 128 Z", "#f6f2e6", 3)
    + path("M156 122 C164 126 164 136 162 140 C168 140 178 142 178 148 L152 150 C150 140 150 132 150 126 Z", "#2c2430", 3);
  // busto chinato
  o += path("M124 112 C122 86 142 66 168 70 C180 74 178 90 168 98 C158 104 152 112 148 118 C140 122 128 120 124 112 Z", maglia)
    + linea("M136 108 C136 92 148 80 162 76", 5, "rgba(255,255,255,.45)");
  // testa, naso, occhi, sorriso
  o += path("M160 62 C158 40 194 36 198 58 C206 58 208 68 198 69 C196 82 184 86 174 84 C164 80 160 72 160 62 Z", "#ffcf9c");
  o += `<ellipse cx="184" cy="56" rx="4" ry="7" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="185.5" cy="58" rx="2" ry="3.6" fill="${INK}"/>`
    + `<ellipse cx="192" cy="56" rx="4" ry="7" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="193.5" cy="58" rx="2" ry="3.6" fill="${INK}"/>`
    + path("M178 70 C184 80 194 78 196 70 C190 73 184 73 178 70 Z", "#7d1f1f", 2);
  // cappellino da fantino
  o += path("M157 56 C152 30 194 24 198 48 L214 46 C214 54 204 55 196 53 C184 46 168 48 157 56 Z", maglia)
    + path("M172 30 C172 24 180 24 180 30 Z", "#fff", 2.4);
  // braccio
  const br = "M150 88 C160 104 176 108 196 102";
  o += linea(br, 13) + linea(br, 7.5, maglia) + `<circle cx="198" cy="101" r="7" fill="#fff" stroke="${INK}" stroke-width="2.8"/>`;
  return o + `</g>`;
}

// Restituisce il contenuto di un <svg viewBox="-20 -34 380 294">. p = fase del galoppo 0..1
function cavallo(i, p, opz = {}) {
  const [pelo, ombra, muso, crine, maglia] = COLORI[i - 1];
  const numero = opz.numero !== false;
  const onda = Math.sin(TAU*p), onda2 = Math.cos(TAU*p);
  const su = -22*Math.max(0, onda2) - 16*Math.max(0, -onda2) + 8;   // due salti a ogni giro
  const sx = 1 + .24*onda2, sy = 1 - .17*onda2;               // allunga e schiaccia
  const becco = 8*Math.sin(TAU*(p + .1));                      // il corpo becchegga
  let o = "";
  if (opz.polvere) {
    for (let k = 0; k < 4; k++) {
      const v = (p + k/4) % 1, x = 92 - v*88, y = 236 - v*22, r = 6 + v*13;
      o += `<g opacity="${n1(1 - v)}" transform="translate(${n1(x)} ${n1(y)}) scale(${n1(r/12)})">`
        + path("M-12 4 C-18 -4 -8 -12 -2 -7 C0 -16 14 -12 11 -4 C20 -3 16 10 6 8 C0 13 -10 11 -12 4 Z", "#efd9a8", 2.4) + `</g>`;
    }
  }
  if (opz.polvere) {
    for (let k = 0; k < 3; k++) {
      const v = (p*1.5 + k/3) % 1;
      o += `<g opacity="${n1(.75*(1 - v))}">` + linea(`M${n1(70 - v*55)} ${96 + k*30} l${n1(-22 - 14*k%2)} 0`, 4) + `</g>`;
    }
  }
  o += `<g transform="translate(0 ${n1(su)}) rotate(${n1(becco)} 140 140)">`;
  const passo = 1.5*0;
  o += zampa(114 - 14*onda2, 150, posa(DIETRO, p + .08), ombra, 15) + zampa(202 + 4*onda2, 148, posa(AVANTI, p + .2 + (opz.passo || 0)), ombra, 12);
  // coda
  o += ciuffo(92 - 18*onda2, 128, 86, 36, p + .2, crine, 10 + 8*onda);
  // zampe vicine, cosce piene
  o += zampa(100 - 14*onda2, 154, posa(DIETRO, p), pelo, 25) + zampa(188 + 6*onda2, 152, posa(AVANTI, p + .12), pelo, 17);
  // corpo, collo (sagoma unica)
  const corpo = "M86 140 C80 108 106 96 128 108 C148 120 162 104 182 108 C206 118 210 154 190 168 C172 180 156 170 138 176 C112 184 90 170 86 140 Z";
  const collo = "M162 116 C190 108 192 80 208 60 C216 48 240 52 240 68 C230 82 226 108 216 130 C208 148 194 154 182 148 Z";
  o += `<g transform="translate(140 140) scale(${n1(sx*100)/100} ${n1(sy*100)/100}) translate(-140 -140)">`
    + path(corpo, pelo, 6.4) + path(collo, pelo, 6.4)
    + `<path d="${corpo}" fill="${pelo}"/><path d="${collo}" fill="${pelo}"/>`
    + `<path d="M90 148 C96 176 126 180 144 171 C162 166 180 176 194 160 C186 184 160 176 140 182 C112 190 94 172 90 148 Z" fill="${ombra}"/>`
    + `<path d="M238 74 C228 90 226 112 214 134 C208 146 198 150 190 149 C208 132 210 100 222 80 Z" fill="${ombra}"/>`
    + linea("M94 138 C98 116 114 110 124 116", 2.4)
    + `</g>`;
  if (numero) {
    o += `<g transform="translate(-10 5)">`;
    o += path("M90 124 C104 130 118 126 130 120 L136 164 C122 174 104 172 92 164 Z", "#fdfaf0", 3)
      + `<text x="113" y="160" text-anchor="middle" font-family="Arial Black, Arial" font-size="36" font-weight="900" fill="${INK}">${i}</text></g>`;
  }
  // testa
  o += `<g transform="translate(${n1(24*Math.cos(TAU*(p - .08)))} ${n1(7*Math.sin(TAU*(p - .2)))}) rotate(${n1(12*Math.sin(TAU*(p - .22)))} 205 100)">`;
  o += ciuffo(214, 52, 60, 24, p + .5, crine, -6);                                   // criniera
  o += ciuffo(206, 78, 46, 20, p + .35, crine, 6);
  o += path("M214 42 C198 26 180 18 166 24 C180 30 188 44 206 56 Z", ombra);        // orecchio lontano
  o += `<g transform="rotate(${n1(-16*Math.sin(TAU*(p - .3)))} 216 46)">`
    + path("M224 46 C196 50 166 34 160 12 C186 10 212 24 230 36 Z", pelo)
    + `<path d="M214 40 C198 40 178 30 170 18 C188 19 204 28 218 36 Z" fill="${muso}"/></g>`;
  // mandibola aperta, bocca, lingua
  o += path("M230 88 C236 112 266 128 292 116 C304 108 294 100 282 104 C262 110 250 96 244 82 Z", pelo);
  o += path("M236 82 C256 96 282 98 304 90 C300 102 290 112 274 114 C254 114 242 100 236 82 Z", "#6e1620", 2.8);
  const lg = 14 * Math.sin(TAU*(p - .35));
  o += path(`M262 108 C250 116 236 ${n1(112+lg)} 224 ${n1(122+lg)} C222 ${n1(134+lg)} 240 ${n1(132+lg)} 248 ${n1(126+lg*.5)} C262 124 278 118 282 108 C276 102 268 104 262 108 Z`, "#f07a86", 2.8);
  // cranio e muso grande
  const testa = "M220 36 C238 30 248 50 262 58 C276 44 310 44 316 68 C320 88 308 96 292 96 C274 98 248 96 232 86 C212 78 204 44 220 36 Z";
  o += path(testa, pelo, 3.4);
  o += path("M266 62 C278 46 308 48 315 68 C319 86 308 95 292 95 C280 96 268 92 262 86 C256 78 258 68 266 62 Z", muso, 2.6);
  o += `<ellipse cx="300" cy="64" rx="6" ry="8.5" transform="rotate(30 300 64)" fill="${INK}"/>`
    + linea("M290 58 C292 48 310 48 312 60", 3);
  // dentoni
  o += path("M258 92 L259 108 C262 111 268 111 270 108 L271 94 Z", "#fffdf2", 2.6)
    + path("M271 95 L272 110 C276 113 282 113 284 109 L285 95 Z", "#fffdf2", 2.6)
    + path("M285 95 L286 105 C289 108 294 107 296 103 L298 93 Z", "#fffdf2", 2.6)
    + linea("M236 82 C256 96 282 98 306 89", 3.4) + linea("M234 76 C232 82 233 86 238 88", 2.4);
  // occhi alti e vicini, palpebra e sopracciglia
  for (const [cx, cy, rx, ry] of [[222, 38, 9, 16], [240, 40, 10, 17]]) {
    o += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fffdf6" stroke="${INK}" stroke-width="3"/>`
      + `<ellipse cx="${cx+3.5}" cy="${cy+4}" rx="${rx*.45}" ry="${ry*.46}" fill="${INK}"/>`
      + `<ellipse cx="${cx+4.5}" cy="${cy}" rx="2" ry="3" fill="#fff"/>`;
  }
  const s = 2.5*onda;
  o += path(`M208 ${n1(18-s)} C212 ${n1(6-s)} 224 ${n1(6-s)} 228 ${n1(14-s)} C222 ${n1(12-s)} 214 ${n1(13-s)} 208 ${n1(18-s)} Z`, INK, 2)
    + path(`M234 ${n1(15-s)} C242 ${n1(5-s)} 254 ${n1(10-s)} 256 ${n1(20-s)} C250 ${n1(16-s)} 242 ${n1(14-s)} 234 ${n1(15-s)} Z`, INK, 2);
  o += ciuffo(232, 24, 30, 15, p + .65, crine, 22);                                   // frangetta
  o += `</g>`;
  o += fantino(p, maglia);
  o += linea(`M180 ${n1(99 + Math.sin(TAU*(p - .28))*11)} Q222 ${n1(122+6*onda)} 242 ${n1(90+2*onda)}`, 2.4);  // redini
  return o + `</g>`;
}

const svgCavallo = (i, p, opz) =>
  `<svg viewBox="-20 -34 380 294" xmlns="http://www.w3.org/2000/svg">${cavallo(i, p, opz)}</svg>`;
