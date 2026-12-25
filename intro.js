/* INTRODUZIONE alla legge delle probabilità (Valerio 25/12/2026: «un'introduzione in cui spieghiamo per bambini in maniera molto semplificata la legge delle probabilità. Dopodiché comincia il gioco»).
   Copione: una idea per scena, una cosa che si muove, la voce di Einstein è quella della frase. Usa il pennello del gioco (x, box, scritta, dado, POSE). */
const ROSSA = '#e8332c', BLU = '#2f80ed';
const tra01 = v => Math.max(0, Math.min(1, v));
const morbido = v => { v = tra01(v); return v * v * (3 - 2 * v); };
const molla = v => { v = tra01(v) - 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; };

function cerchio(a, b, r, col, sp = 5) { x.beginPath(); x.arc(a, b, Math.max(0, r), 0, 7); x.fillStyle = col; x.fill(); if (sp) { x.lineWidth = sp; x.strokeStyle = '#3a170a'; x.stroke(); } }
function ombra(a, b, w) { x.beginPath(); x.ellipse(a, b, Math.max(1, w), Math.max(1, w * .16), 0, 0, 7); x.fillStyle = 'rgba(58,23,10,.22)'; x.fill(); }
function pallina(a, b, r, col) { cerchio(a, b, r, col); cerchio(a - r * .32, b - r * .34, r * .22, 'rgba(255,255,255,.75)', 0); }
function moneta(a, b, r, testa, largo = 1) {
  x.save(); x.translate(a, b); x.scale(Math.max(.08, largo), 1);
  cerchio(0, 0, r, '#ffc400', r * .08); cerchio(0, 0, r * .78, '#ffd95a', r * .04);
  if (testa) { x.fillStyle = '#a5652d'; x.beginPath(); x.arc(0, -r * .14, r * .27, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, r * .42, r * .46, r * .26, 0, Math.PI, 0); x.fill(); }
  else scritta('1', 0, r * .06, r * 1.1, '#a5652d');
  x.restore();
}
const SACCO = [[-92, 100], [0, 112], [92, 100], [-47, 22], [46, 23], [0, -56]];
function sacchetto(a, b, arrivate = 6, fuori = -1) {
  ombra(a, b + 172, 180);
  x.beginPath(); x.moveTo(a - 120, b - 170); x.quadraticCurveTo(a - 215, b + 20, a - 165, b + 130); x.quadraticCurveTo(a, b + 205, a + 165, b + 130); x.quadraticCurveTo(a + 215, b + 20, a + 120, b - 170);
  x.fillStyle = 'rgba(180,220,240,.55)'; x.fill(); x.lineWidth = 8; x.strokeStyle = '#3a170a'; x.stroke();
  box(a - 135, b - 188, 270, 30, 14, '#a5652d');
  SACCO.forEach(([p, q], k) => { const s = tra01(arrivate - k); if (s > 0 && k !== fuori) pallina(a + p, b + q - (1 - molla(s)) * 320, 46, k === 5 ? BLU : ROSSA); });
}
/* una pallina esce, si fa vedere e TORNA nel sacchetto (restano sempre 5 rosse e 1 blu); sotto resta il segno di ciò che è uscito */
const inMano = v => v > 0 && v < 1;
function pescata(k, col, v) {
  if (v > .45) cerchio(840 + k * 90, 740, 28 * molla((v - .45) * 4), col);
  if (!inMano(v)) return;
  const s = v < .45 ? morbido(v / .45) : v > .6 ? morbido((1 - v) / .4) : 1;
  pallina(520 + 430 * s, 270 + 210 * s - Math.sin(Math.PI * s) * 120, 48, col);   /* parte sopra il tappo, non lo attraversa */
}
const vassoio = () => box(790, 768, 390, 18, 9, '#a5652d');

const QUADRI = [
  { durata: 4, scena: q => { const s = molla(q * 1.4); x.save(); x.translate(750, 410); x.scale(s, s); if (EINSTEIN.complete && EINSTEIN.naturalWidth) x.drawImage(EINSTEIN, -170, -190, 340, 340); x.restore(); const p = molla(q - .9); if (p > 0 && q > .9) scritta('PROBABILITÀ', 750, 700, 84 * p, ROSSA, '#fff'); } },
  { durata: 4.5, scena: q => {
      const testa = molla(q * 1.8), croce = tra01((q - 1.4) / .9);
      ombra(560, 690, 130); moneta(560, 480, 150 * testa, true); scritta('TESTA', 560, 760, 58);
      if (croce > 0) { ombra(940, 690, 130); moneta(940, 480 - Math.sin(Math.PI * croce) * 150, 150, croce <= .5, Math.abs(Math.cos(Math.PI * croce))); if (croce > .5) scritta('CROCE', 940, 760, 58); }
    } },
  { durata: 6, suoni: [['giusto', 1.1]], scena: q => {
      const n = Math.floor(tra01((q - 1.2) / 3) * 11), ordine = [1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1], quante = [0, 0];
      const s = tra01(q / 1.1), su = Math.sin(Math.PI * s), largo = s < 1 ? Math.abs(Math.cos(s * 19)) : 1, schiaccia = q > 1.1 && q < 1.3 ? 8 : 0;
      moneta(750, 380 - su * 140 + schiaccia, 90, true, largo);
      ordine.slice(0, n).forEach(testa => { const c = testa ? 0 : 1; moneta(c ? 940 : 560, 700 - quante[c] * 34, 34, !!testa); quante[c]++; });
      scritta('TESTA', 560, 780, 46); scritta('CROCE', 940, 780, 46);
    } },
  { durata: 5, scena: q => sacchetto(750, 530, q * 2.6) },
  { durata: 5, suoni: [['giusto', 1.1], ['giusto', 2.1], ['giusto', 3.1]], scena: q => {
      const v = [0, 1, 2].map(k => q - .6 - k);
      sacchetto(520, 530, 6, v.some(inMano) ? 0 : -1); vassoio(); v.forEach((p, k) => pescata(k, ROSSA, p));
    } },
  { durata: 4.5, suoni: [['giusto', 1.7]], scena: q => {
      const trema = q < .8 ? Math.sin(q * 45) * 9 : 0;   /* anticipazione: il sacchetto trema prima */
      const v = (q - .8) / 2;
      sacchetto(520 + trema, 530, 6, inMano(v) ? 5 : -1); vassoio(); [0, 1, 2].forEach(k => pescata(k, ROSSA, 1)); pescata(3, BLU, v);
      if (q > 2) scritta('!', 1110, 660 - Math.abs(Math.sin(q * 5)) * 14, 72, BLU, '#fff');
    } },
  { durata: 5.5, scena: q => {
      for (let k = 0; k < 5; k++) { const s = molla((q - .2 - k * .3) * 2); if (q > .2 + k * .3) pallina(580, 690 - k * 90, 44 * s, ROSSA); }
      if (q > 1.9) pallina(920, 690, 44 * molla((q - 1.9) * 2), BLU);
      box(490, 740, 180, 16, 8, '#a5652d'); box(830, 740, 180, 16, 8, '#a5652d'); scritta('5', 580, 790, 56, ROSSA); scritta('1', 920, 790, 56, BLU);
      if (q > 2.4) { x.save(); x.translate(580, 268); x.rotate(Math.PI / 2); x.scale(.6, .6); freccia(0, 0); x.restore(); }   /* indica la torre alta */
    } },
  { durata: 4.5, suoni: [['dadi', .1]], scena: q => {
      const fermo = q > 1, su = fermo ? 0 : Math.sin(Math.PI * q) * 90;
      dado(fermo ? 3 : (q * 18 % 6 | 0) + 1, 560, 330 - su, 150, ROSSA, fermo ? 0 : q * 9); dado(fermo ? 4 : (q * 15 % 6 | 0) + 1, 790, 330 - su, 150, BLU, fermo ? 0 : -q * 8);
      const c = morbido((q - 1) / 2.6); ombra(330 + c * 590 + 150, 790, 110); x.drawImage(POSE[7][(q * 14 | 0) % 8], 330 + c * 590, 550, 310, 240);
      if (fermo) scritta('= 7', 1070, 405, 100 * molla((q - 1) * 2));
    } }
];

let quadro = 0, daQuadro = 0, suonati = 0;
async function introduzione() {
  giro++; const g = giro; fase = 'intro'; evid = 0;
  for (let k = 0; k < SP_INTRO.length; k++) {
    quadro = k; daQuadro = t; suonati = 0;
    await Promise.all([dici(SP_INTRO[k]), attesa(QUADRI[k].durata * 1000 - 800)]);
    await attesa(500); if (g !== giro) return;
  }
  fineIntro();
}
function fineIntro() {
  segnaPunto('cavalli-intro', '1');
  if (liv === 0 && !leggi('cavalli-tut')) tutorial(); else avvia(liv);
}
function disegnaIntro() {
  const s = QUADRI[quadro], q = t - daQuadro, zoom = 1 + .035 * morbido(q / s.durata);   /* la camera si avvicina piano */
  (s.suoni || []).forEach(([n, quando], k) => { if (k === suonati && q >= quando) { suonati++; suona(n); } });
  x.save(); x.translate(750, 500); x.scale(zoom, zoom); x.translate(-750, -500); x.globalAlpha = tra01(q * 4);
  box(230, 185, 1040, 640, 30, '#fff8e0'); s.scena(q);
  x.restore();
  for (let k = 0; k < QUADRI.length; k++) cerchio(625 + k * 36, 862, k === quadro ? 13 : 9, k <= quadro ? '#ffd23c' : '#fff', 4);
}
