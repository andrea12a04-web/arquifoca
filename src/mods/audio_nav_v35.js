/* =====================================================================
   v35 · Auditoría de audio, ambientes y navegación
   - Perfiles de interfaz rediseñados: cada uno usa un modelo físico distinto (no variantes de tono).
   - Buses separados: Música, Ambientes, Efectos de interfaz, Teclado, Interacción, Notificaciones y logros.
   - Reproductor: carga, errores con salto, aleatorio, repetición persistente, posición recordada,
     estados de carga, Media Session, sin reproducción duplicada, nivelación de volumen por pista.
   - Ambientes: nivelación por grabación, manejo de errores.
   - Navegación contextual con historial del navegador y diálogo al salir de un simulacro.
   NO toca voces, narraciones ni la síntesis de voz (vidNarr*, speechSynthesis, aud/v-*.mp3, mascotVoice).
   ===================================================================== */

/* ---------- 0. Corrección: playFx usaba dB() sin que existiera → todos los efectos no tonales
   (botones, tecleo, navegación, calculadora) lanzaban ReferenceError y no sonaban. ---------- */
function dB(x) { return Math.pow(10, (+x || 0) / 20); }

/* ---------- 1. Texturas nuevas: modelos físicos distintos ---------- */
/* Botón de madera: síntesis modal de un bloque de madera hueco (modos inarmónicos 1 : 2.32 : 4.25 : 6.63)
   + golpe de mazo (ruido agudo de 6 ms) + cavidad (ruido resonante). */
SNDX.woodbtn = function (c, d, t, p, v) { const f = 520 * p;
  [[1, 1, 0.16], [2.32, 0.42, 0.09], [4.25, 0.2, 0.05], [6.63, 0.09, 0.03]].forEach(([r, a, dur]) => osc(c, d, t, f * r, dur, { v: v * 0.5 * a, a: 0.0015 }));
  nz(c, d, t, 0.006, { f: 2600, ft: "highpass", q: 0.7, v: v * 0.22, a: 0.0005 });
  nz(c, d, t, 0.035, { f: f * 0.92, q: 9, v: v * 0.3, a: 0.001 }); };
/* Teclado creamy: interruptor lineal lubricado. Golpe oscuro con ataque suave (sin agudos > 1,5 kHz)
   y un retorno discreto de la tecla 75 ms después. */
SNDX.creamykey = function (c, d, t, p, v) {
  osc(c, d, t, 330 * p, 0.11, { type: "triangle", v: v * 0.42, to: 255 * p, glide: 0.08, a: 0.004, lp: 700 });
  nz(c, d, t, 0.05, { f: 850 * p, ft: "lowpass", q: 0.5, v: v * 0.42, a: 0.004, kind: "pink" });
  nz(c, d, t + 0.075, 0.03, { f: 1000 * p, ft: "lowpass", q: 0.5, v: v * 0.13, a: 0.003, kind: "pink" });
  osc(c, d, t + 0.075, 430 * p, 0.05, { v: v * 0.08, a: 0.003, lp: 900 }); };
/* Teclado thocky: tecla grave con resonancia de carcasa: cuerpo de ~150 Hz que cae a 95 Hz, resonancia de
   280 Hz y golpe de fondo apagado. Es el más largo y grave de los teclados. */
SNDX.thockykey = function (c, d, t, p, v) {
  osc(c, d, t, 150 * p, 0.17, { v: v * 0.72, to: 95 * p, glide: 0.07, a: 0.0015 });
  osc(c, d, t, 280 * p, 0.09, { v: v * 0.22, a: 0.002, lp: 600 });
  nz(c, d, t, 0.05, { f: 600, ft: "lowpass", q: 0.8, v: v * 0.5, a: 0.001 });
  nz(c, d, t, 0.012, { f: 1300, q: 1.5, v: v * 0.22, a: 0.0006 }); };
/* Teclado clicky: interruptor de clic. Doble chasquido agudo (4,2 kHz y 3,3 kHz separados 18 ms),
   un «tic» metálico y el golpe de fondo. Es el más brillante y el único con dos transitorios. */
SNDX.clickykey = function (c, d, t, p, v) {
  nz(c, d, t, 0.006, { f: 4200 * p, q: 3.5, v: v * 0.75, a: 0.0004 });
  osc(c, d, t, 5600 * p, 0.012, { v: v * 0.1, a: 0.0004 });
  nz(c, d, t + 0.018, 0.005, { f: 3300 * p, q: 3, v: v * 0.5, a: 0.0004 });
  nz(c, d, t + 0.028, 0.03, { f: 900, q: 1, v: v * 0.22, a: 0.001 });
  osc(c, d, t + 0.028, 240 * p, 0.04, { v: v * 0.14, a: 0.002 }); };

/* Chocolate Snap: crujido granular brillante (4 granos de 1,8–3,4 kHz en ~25 ms) con un cuerpo mínimo. */
SNDX.crackle = function (c, d, t, p, v) { let o = 0; for (let k = 0; k < 4; k++) { nz(c, d, t + o, 0.004 + Math.random() * 0.003, { f: (1800 + Math.random() * 1600) * p, q: 2.5, v: v * (0.7 - k * 0.12), a: 0.0004 }); o += 0.004 + Math.random() * 0.006; }
  osc(c, d, t, 160 * p, 0.03, { v: v * 0.18, to: 110 * p }); };
/* Soft Cocoa: crujido suave: granos grave-medios filtrados (0,75–1,25 kHz) repartidos en ~45 ms. */
SNDX.softcrunch = function (c, d, t, p, v) { let o = 0; for (let k = 0; k < 6; k++) { nz(c, d, t + o, 0.008, { f: (750 + Math.random() * 500) * p, q: 2.2, v: v * 0.72 * (1 - k * 0.1), a: 0.002, lp: 1200, kind: "pink" }); o += 0.006 + Math.random() * 0.006; } };
/* Botón de fieltro: golpe sordo sin tono, ataque lento (8 ms), solo graves. */
SNDX.feltpad = function (c, d, t, p, v) { nz(c, d, t, 0.09, { f: 520 * p, ft: "bandpass", q: 0.6, v: v * 0.8, a: 0.012, kind: "brown" }); };
/* Máquina de escribir: tipo metálico (parciales 2,1 / 3,35 / 4,7 kHz) + golpe sobre el rodillo (110 Hz). */
SNDX.typebar = function (c, d, t, p, v) { nz(c, d, t, 0.004, { f: 2500, ft: "highpass", q: 0.7, v: v * 0.5, a: 0.0003 });
  [[2100, 0.12, 0.06], [3350, 0.07, 0.04], [4700, 0.04, 0.03]].forEach(([f, a, dur]) => osc(c, d, t, f * p, dur, { v: v * a, a: 0.0005 }));
  osc(c, d, t + 0.003, 110 * p, 0.06, { v: v * 0.35, to: 80 * p }); nz(c, d, t + 0.003, 0.03, { f: 700, ft: "lowpass", v: v * 0.2 }); };
/* Pop: «pop» que cae de 640 a 260 Hz con un soplo de aire al inicio. */
SNDX.pop2 = function (c, d, t, p, v) { nz(c, d, t, 0.01, { f: 900 * p, q: 0.8, v: v * 0.25, a: 0.001 }); osc(c, d, t, 640 * p, 0.08, { v: v * 0.5, to: 260 * p, glide: 0.06, a: 0.003 }); };
/* Burbuja: dos «plinks» que suben de tono (900→1400 Hz y 1100→1700 Hz). */
SNDX.bubble2 = function (c, d, t, p, v) { osc(c, d, t, 900 * p, 0.06, { v: v * 0.32, to: 1400 * p, glide: 0.05, a: 0.004 }); osc(c, d, t + 0.05, 1100 * p, 0.05, { v: v * 0.2, to: 1700 * p, glide: 0.04, a: 0.004 }); };

/* Lápiz: tres golpecitos de grafito sobre la mesa: chasquido estrecho de 3,2 kHz con un cuerpo de madera de 900 Hz. */
SNDX.pencil2 = function (c, d, t, p, v) { for (let k = 0; k < 3; k++) { const tt = t + k * 0.022; nz(c, d, tt, 0.005, { f: 3200 * p, q: 5, v: v * (0.6 - k * 0.12), a: 0.0004 }); osc(c, d, tt, 900 * p, 0.02, { v: v * (0.12 - k * 0.025), a: 0.0006 }); } };
/* Papel: roce largo (110 ms) con entrada lenta y sin golpe. */
SNDX.paper2 = function (c, d, t, p, v) { nz(c, d, t, 0.11, { f: 2600 * p, ft: "highpass", q: 0.5, v: v * 0.7, a: 0.03, kind: "pink", lp: 6000, curve: "lin" }); };

/* Digital cálido: «bip» de dos notas escalonadas (sin glissando), filtrado. */
SNDX.digital2 = function (c, d, t, p, v) { osc(c, d, t, 880 * p, 0.035, { type: "square", v: v * 0.12, lp: 2200, a: 0.002, curve: "lin" }); osc(c, d, t + 0.04, 1320 * p, 0.04, { type: "square", v: v * 0.1, lp: 2400, a: 0.002, curve: "lin" }); };

/* ---------- 2. Catálogo de perfiles: sin duplicados disfrazados ---------- */
/* Se retiran perfiles que eran el mismo sonido con otro tono o una mezcla casi igual:
   woodkey (= deepwood más agudo), mutedthock (≈ velvet), feltstudio (≈ felt), paperpencil (≈ paper + pencil).
   Las preferencias guardadas se migran al perfil equivalente. */
const SP35 = [
  ["chocolate", "Chocolate Snap", "Crujido corto y crocante, como partir una barra", "crackle", "softcrunch", "kalimba", 1],
  ["cocoa", "Soft Cocoa", "Crujido suave y acolchado, más grave que Chocolate", "softcrunch", "feltpad", "feltpiano", 0.95],
  ["deepwood", "Botón de madera", "Golpe de madera hueca con resonancia natural (modos de un bloque de madera)", "woodbtn", "woodbtn", "marimba", 1],
  ["creamy", "Teclado creamy", "Tecla lineal lubricada: pulsación suave y oscura, con retorno discreto", "creamykey", "creamykey", "sine", 1],
  ["velvet", "Teclado thocky", "Tecla mecánica grave y profunda, con resonancia de carcasa", "thockykey", "feltpad", "sine", 1],
  ["clicky", "Teclado clicky", "Interruptor de clic: doble chasquido agudo y nítido", "clickykey", "clickykey", "triangle", 1],
  ["softmech", "Mecánico lineal", "Tecla mecánica de registro medio, sin clic ni resonancia grave", "mech", "thock", "triangle", 1],
  ["typewriter", "Máquina de escribir", "Tipo metálico golpeando papel, con campanilla en los aciertos", "typebar", "paper", "bell", 1],
  ["felt", "Botón de fieltro", "Golpe sordo y acolchado, sin tono ni chasquido", "feltpad", "feltpad", "feltpiano", 1],
  ["paper", "Papel", "Roce de una hoja, sin golpe", "paper2", "paper2", "sine", 1],
  ["pencil", "Lápiz", "Tres golpecitos rápidos de grafito", "pencil2", "pencil2", "kalimba", 1],
  ["ceramic", "Cerámica", "Toque de taza de cerámica, con tono", "ceramic", "wood", "bell", 0.9],
  ["glassy", "Cristal", "Copa de cristal suave, sin brillo punzante", "glassy", "glassy", "bell", 0.9],
  ["pop", "Pop", "Pop redondo que baja de tono", "pop2", "pop2", "sine", 1],
  ["bubble", "Burbuja", "Dos burbujas agudas que suben de tono", "bubble2", "pop2", "sine", 1],
  ["digital", "Digital cálido", "Bip electrónico de dos notas, filtrado", "digital2", "digital2", "triangle", 1],
  ["silent", "Silencio", "Sin sonidos de interfaz", "", "", "", 1],
];
SOUND_PROFILES.splice(0, SOUND_PROFILES.length, ...SP35);
Object.keys(PROF).forEach(k => delete PROF[k]);
SP35.forEach(p => { PROF[p[0]] = { P: p[3], S: p[4], T: p[5], k: p[6] }; });
delete AUD_OLD.clicky; /* «clicky» vuelve a ser un perfil real */
Object.assign(AUD_OLD, { woodkey: "deepwood", mutedthock: "velvet", feltstudio: "felt", paperpencil: "pencil" });
PRESETS.forEach(P => { if (AUD_OLD[P[5]]) P[5] = AUD_OLD[P[5]]; });
/* nivelación por perfil (dB) medida sin altavoces con OfflineAudioContext: misma sonoridad RMS en «tap» */
Object.keys(FX_GAIN).forEach(k => delete FX_GAIN[k]);
Object.assign(FX_GAIN, {chocolate: 9.2, cocoa: 10, deepwood: -7.2, creamy: 0.6, velvet: -0.4, clicky: 8.0, softmech: 8.0, typewriter: 1.7, felt: 6.7, paper: -2.5, pencil: 7.9, ceramic: -2.2, glassy: -2.8, pop: -4.0, bubble: -1.7, digital: -0.4});

/* ---------- 3. Buses separados ---------- */
Object.assign(AUD_DEF, { int: 0.5, loopMode: "all", shuf: false });
const FX_INT = new Set(["select", "correct", "wrong", "next", "hint", "card", "soft", "tutor", "simstart"]); /* responder y avanzar */
const _audChain35 = audChain;
audChain = function (ac) { const B = _audChain35(ac); B.int = ac.createGain(); B.int.connect(B.master); return B; };
const _audBuses35 = audBuses;
audBuses = function () { const B = _audBuses35(); if (!B) return B; const ac = SFX.ctx, t = ac.currentTime;
  if (!B.int) { B.int = ac.createGain(); B.int.connect(B.master); }
  const p = audP(), ex = AUDX.examMode, all = p.muteAll ? 0 : 1, snd = S.prefs.sound === false, half = ex === "discrete" ? 0.5 : 1;
  /* cada capa con su propio silencio: «Efectos de interfaz» ya no apaga Teclado ni Interacción */
  B.fx.gain.setTargetAtTime(ex === "mute" || p.mFx || snd ? 0 : volCurve(p.fx) * half * all, t, 0.02);
  B.type.gain.setTargetAtTime(ex === "mute" || ex === "discrete" || p.mType || snd ? 0 : volCurve(p.type) * all, t, 0.02);
  B.int.gain.setTargetAtTime(ex === "mute" || p.mInt || snd ? 0 : volCurve(p.int === undefined ? 0.5 : p.int) * half * all, t, 0.02);
  B.rew.gain.setTargetAtTime(ex === "mute" || p.mRew || snd ? 0 : volCurve(p.rew === undefined ? 0.55 : p.rew) * half * all, t, 0.02);
  return B; };
SFX._play = function (name) { if (!audCtx()) return; audBuses(); const p = AUDX.examMode === "discrete" ? "felt" : audP().profile; if (p === "silent") return;
  profSound(p, name, FX_REW.has(name) ? "rew" : FX_INT.has(name) ? "int" : "fx"); };
settingsMixer = function () { const p = audP();
  return `<section class="card stack" style="gap:12px"><h2>Mezcla</h2><p class="small muted">Cada capa tiene su propio volumen y su propio silencio, y se guardan en tu cuenta. Silenciar una capa no cambia las demás.</p>
    ${volRow("music", "Música", p, "mMusic")}${volRow("amb", "Ambientes", p, "mAmb")}${volRow("fx", "Efectos de interfaz", p, "mFx")}${volRow("type", "Teclado", p, "mType")}${volRow("int", "Interacción (responder, avanzar, pistas)", p, "mInt")}${volRow("rew", "Notificaciones y logros", p, "mRew")}${volRow("mascot", "Mascota", p, "mMascot")}
    <label class="check"><input type="checkbox" data-aud-chk="muteAll" ${p.muteAll ? "checked" : ""}><span class="ct"><b>Silenciar todo</b><span class="tiny muted">Apaga todas las capas sin cambiar tus volúmenes.</span></span></label>
    <div><button class="btn ghost sm" data-act="aud-reset">Restaurar valores predeterminados</button></div></section>`; };
const _settingsSound35 = settingsSound;
settingsSound = function () { return _settingsSound35().replace(/<p class="small muted">Texturas sintetizadas:[^<]*<\/p>/, `<p class="small muted">Sonidos sintetizados en tu dispositivo. Cada perfil usa un modelo distinto (madera, tecla lineal, tecla grave, interruptor de clic, papel, cerámica…), no el mismo sonido con otro tono. Dentro de un perfil, cada clic varía ligeramente para no sonar repetido.</p>`); };

/* ---------- 4. Nivelación de volumen por grabación (EBU R128 medida con ffmpeg) ---------- */
const LUFS35 = { a_0262b173a4: -29.7, a_03f0379214: -43.4, a_19db67e450: -18.9, a_2a7b8d345f: -19.8, a_2c466a5e73: -23.6, a_37a7ad1036: -11.7, a_52fd503b02: -26.0, a_5478cef6da: -24.4, a_55d22b796c: -25.2, a_69d7058095: -27.6, a_6a99861f88: -27.8, a_72cd8a0c54: -36.2, a_76094da091: -23.0, a_7a7f3faedb: -34.2, a_8bf9db8e7e: -32.4, a_923d87cec6: -28.5, a_928a53c204: -23.0, a_a1e4f917ef: -25.7, a_b64ac58150: -34.3, a_c47654cccc: -30.2, a_c583ffe4b6: -25.1, a_d91c8e675f: -16.2, a_e76023a500: -18.9,
  m_aurora: -15.4, m_bossaantigua: -22.1, m_bwv1055: -22.8, m_bwv972: -21.8, m_casabossa: -15.4, m_cello1pre: -22.0, m_cello1sar: -23.9, m_clairdelune: -22.8, m_docks: -24.2, m_dreamer: -19.7, m_easternthought: -17.3, m_fridaymorning: -28.7, m_gymno1: -21.0, m_gymno2: -21.8, m_jazzbrunch: -18.3, m_kojonotsuki: -18.8, m_koolkats: -16.3, m_koto2: -14.2, m_mozartk465: -21.6, m_nuflute: -18.3, m_peilan2: -24.0, m_pingsha2: -24.5, m_ripples: -18.0, m_schubert664: -21.6, m_senbazuru: -17.8, m_teller: -18.4, m_walkingalong: -23.6 };
function norm35(file, target, lo, hi) { const k = String(file || "").replace(/^.*\//, "").replace(/\.mp3$/, ""), I = LUFS35[k]; if (I === undefined) return 1; return Math.pow(10, Math.max(lo, Math.min(hi, target - I)) / 20); }

/* ---------- 5. Reproductor de música ---------- */
const MUSX = { tok: 0, bad: new Set(), skips: 0, loading: false, nrm: 1, posAt: 0 };
/* En la versión web faltan dos archivos que superan el límite con el que se pudieron copiar (pendiente de subirlos). */
if (/github\.io$/.test(location.hostname)) ["b:kongzi", "b:ritual"].forEach(id => MUSX.bad.add(id));
LIB.loop = audP().loopMode || "all";
function musPosSave(force) { const el = LIB.el; if (!el || !MUS.cat || !el.duration) return; const now = Date.now(); if (!force && now - MUSX.posAt < 4000) return; MUSX.posAt = now;
  try { localStorage.setItem("af-muspos", JSON.stringify({ id: MUS.cat, t: Math.floor(el.currentTime) })); } catch (e) {} }
function musPosGet(id) { try { const v = JSON.parse(localStorage.getItem("af-muspos") || "null"); return v && v.id === id ? v.t : 0; } catch (e) { return 0; } }
libFade = function (to, secs) { const ac = SFX.ctx, real = to > 0.001 ? to * MUSX.nrm : to; if (!LIB.gain || !ac) { if (LIB.el) LIB.el.volume = real > 0.001 ? Math.min(1, real) : 0; return; }
  const g = LIB.gain.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.exponentialRampToValueAtTime(Math.max(0.0001, real), t + secs); };
function musTimeTxt() { const el = LIB.el; if (MUSX.loading) return "Cargando…"; return el && el.duration ? `${fmtT(el.currentTime)} / ${fmtT(el.duration)}` : ""; }
function musPaint() { const el = LIB.el, b = document.getElementById("mus-prog"), tt = document.getElementById("mus-time");
  if (b) { b.style.width = (el && el.duration ? el.currentTime / el.duration * 100 : 0) + "%"; const bar = b.parentElement; if (bar && el && el.duration) bar.setAttribute("aria-valuenow", Math.round(el.currentTime / el.duration * 100)); }
  if (tt) tt.textContent = musTimeTxt(); }
/* siguiente pista según repetición y aleatorio; omite pistas que no cargaron */
function musNextId(cur, d) { const L = playList(cur).filter(t => !MUSX.bad.has(t.id)); if (!L.length) return null; const i = L.findIndex(t => t.id === cur);
  if (audP().shuf && L.length > 1 && d > 0) { let j; do j = Math.floor(Math.random() * L.length); while (j === i); return L[j].id; }
  if (d > 0 && i + 1 >= L.length && LIB.loop === "off") return null; return L[((i < 0 ? 0 : i) + d + L.length) % L.length].id; }
libEl = function () { if (LIB.el) return LIB.el; const ac = audCtx(), B = audBuses(), el = new Audio(); el.preload = "auto";
  if (ac && B) { try { LIB.src = ac.createMediaElementSource(el); LIB.gain = ac.createGain(); LIB.gain.gain.value = 0.0001; LIB.src.connect(LIB.gain); LIB.gain.connect(B.music); } catch (e) { LIB.src = null; LIB.gain = null; } }
  el.addEventListener("ended", () => { MUS.on = false; try { localStorage.removeItem("af-muspos"); } catch (e) {}
    if (LIB.loop === "one") { musPlay(MUS.cat, true); return; } const nx = musNextId(MUS.cat, 1); if (nx) musPlay(nx, true); else { musUI(); musPaint(); } });
  el.addEventListener("error", () => { if (!el.getAttribute("src")) return; const t = trackById(MUS.cat); MUSX.loading = false; MUS.on = false;
    if (t && t.bib) { MUSX.bad.add(t.id); MUSX.skips++; if (MUSX.skips <= 3) { const nx = musNextId(t.id, 1); toast(`«${t.n.split(" — ")[0]}» no está disponible${nx ? "; paso a la siguiente pista" : ""}`); if (nx) { musPlay(nx, true); return; } } else toast("No se pudieron cargar las pistas; revisa tu conexión"); }
    else toast("No se pudo reproducir este archivo"); musUI(); musPaint(); });
  ["loadstart", "waiting", "stalled"].forEach(ev => el.addEventListener(ev, () => { if (MUS.on) { MUSX.loading = true; musPaint(); } }));
  ["canplay", "playing", "pause"].forEach(ev => el.addEventListener(ev, () => { MUSX.loading = false; if (ev === "playing") MUSX.skips = 0; musPaint(); }));
  el.addEventListener("pause", () => musPosSave(true));
  el.addEventListener("timeupdate", () => { if (el.duration && el.duration - el.currentTime < 3.2 && !el._endFade && LIB.loop !== "one") { el._endFade = true; libFade(0.0001, 3); } else if (el.duration && el.duration - el.currentTime > 4 && el._endFade) { el._endFade = false; if (MUS.on) libFade(1, 0.4); }
    musPaint(); musPosSave(false); });
  return LIB.el = el; };
musPlay = function (id, restart) {
  if (AUDX.examMode === "nomusic" || AUDX.examMode === "mute") { toast("La música está desactivada durante este simulacro"); return; }
  let t = trackById(id) || defTrack(); if (!t) return; if (MUSX.bad.has(t.id) && !restart) { const nx = musNextId(t.id, 1); t = nx ? trackById(nx) : t; }
  const ac = audCtx(); if (!ac) { toast("Tu navegador no permite reproducir audio"); return; } audBuses(); const el = libEl();
  if (MUS.on && MUS.cat === t.id && !el.paused && !restart) return; /* no duplica la misma pista */
  const tok = ++MUSX.tok;
  const start = () => { if (tok !== MUSX.tok) return; /* un cambio más reciente ganó */
    const fresh = MUS.cat !== t.id || !el.getAttribute("src");
    if (fresh) { let u = t.url; if (!u) { if (!LIB.urls[t.id]) LIB.urls[t.id] = URL.createObjectURL(t.blob); u = LIB.urls[t.id]; } el._endFade = false; el.src = u; MUSX.loading = true;
      const pos = restart ? 0 : musPosGet(t.id); if (pos > 5) el.addEventListener("loadedmetadata", () => { if (el.duration && pos < el.duration - 10) try { el.currentTime = pos; } catch (e) {} }, { once: true }); }
    else if (restart) el.currentTime = 0;
    MUSX.nrm = t.bib ? norm35(t.bib.f, -20, -9, 8) : 1;
    MUS.cat = t.id; MUS.on = true; musMeta(t);
    el.play().then(() => { if (tok !== MUSX.tok) return; libFade(1, 1.2); musUI(); }).catch(err => { if (tok !== MUSX.tok) return; MUS.on = false; MUSX.loading = false; if (err && err.name === "NotAllowedError") toast("Toca reproducir de nuevo para activar el audio"); musUI(); musPaint(); }); };
  if (MUS.cat !== t.id && el.src && !el.paused) { libFade(0.0001, 0.5); setTimeout(start, 520); } else start();
  if (audP().mus !== t.id) audSet("mus", t.id); musUI(); };
musStop = function () { MUS.on = false; MUSX.tok++; if (LIB.el && !LIB.el.paused) { libFade(0.0001, 0.5); const el = LIB.el; setTimeout(() => { if (!MUS.on) el.pause(); }, 520); } musUI(); };
musStep = function (d) { const cur = MUS.cat || defTrack().id, nx = musNextId(cur, d) || (d > 0 ? playList(cur)[0] && playList(cur)[0].id : null); if (nx) musPlay(nx, true); };
function musMeta(t) { try { if (!("mediaSession" in navigator) || !window.MediaMetadata) return; navigator.mediaSession.metadata = new MediaMetadata({ title: t.n.split(" — ")[0], artist: t.bib ? t.bib.by : "Mi música", album: "ArquiFoca" });
  navigator.mediaSession.setActionHandler("play", () => musPlay(MUS.cat)); navigator.mediaSession.setActionHandler("pause", () => musStop());
  navigator.mediaSession.setActionHandler("nexttrack", () => musStep(1)); navigator.mediaSession.setActionHandler("previoustrack", () => musStep(-1)); } catch (e) {} }
const _settingsMusic35 = settingsMusic;
settingsMusic = function () { const p = audP(); let h = _settingsMusic35();
  h = h.replace(/<span class="tiny muted" id="mus-time">[^<]*<\/span>/, `<span class="tiny muted" id="mus-time" aria-live="polite">${musTimeTxt()}</span>`);
  h = h.replace(/(data-act="mus-loop" data-k="off">No repetir<\/button>)<\/div>/, `$1<button class="tvchip ${p.shuf ? "on" : ""}" data-act="mus-shuf" aria-pressed="${!!p.shuf}">Aleatorio</button></div>`);
  h = h.replace(/data-act="mus-seek" role="slider"/, `data-act="mus-seek" role="slider" tabindex="0"`);
  MUSX.bad.forEach(id => { h = h.split(`data-act="mus-pick" data-id="${id}"><b>`).join(`data-act="mus-pick" data-id="${id}" disabled aria-disabled="true"><b>`).replace(new RegExp(`(data-id="${id}" disabled aria-disabled="true"><b>[^<]*</b><span>)`), "$1No disponible en esta versión · "); });
  return h; };
/* acciones nuevas o corregidas del reproductor (antes del manejador general) */
addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act;
  if (a === "mus-shuf") { e.preventDefault(); e.stopImmediatePropagation(); audSet("shuf", !audP().shuf); render(); }
  else if (a === "mus-loop") { e.preventDefault(); e.stopImmediatePropagation(); LIB.loop = b.dataset.k; audSet("loopMode", LIB.loop); render(); }
  else if (a === "mus-seek") { e.preventDefault(); e.stopImmediatePropagation(); const el = LIB.el; if (el && el.duration) { const r = b.getBoundingClientRect(); el.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * el.duration; musPaint(); } }
}, true);
addEventListener("keydown", e => { const b = e.target && e.target.closest && e.target.closest('[data-act="mus-seek"]'); if (!b || !LIB.el || !LIB.el.duration) return; const st = { ArrowLeft: -5, ArrowRight: 5, Home: -1e9, End: 1e9 }[e.key]; if (st === undefined) return; e.preventDefault(); LIB.el.currentTime = Math.max(0, Math.min(LIB.el.duration - 1, LIB.el.currentTime + st)); musPaint(); }, true);
addEventListener("pagehide", () => musPosSave(true));

/* ---------- 6. Ambientes: nivelación y errores ---------- */
const _raLayer35 = raLayer;
raLayer = function (ac, out, ly, vol) { const L = _raLayer35(ac, out, ly, Math.min(ac ? 4 : 1, vol * norm35(ly.f, -26, -10, 12)));
  L.els.forEach(el => el.addEventListener("error", () => { if (!el.getAttribute("src")) return; if (AMB.eng && AMB.eng.layers && AMB.eng.layers.includes(L)) { toast("No se pudo cargar este ambiente; revisa tu conexión"); ambStop(); } }, { once: true }));
  return L; };

/* ---------- 7. Navegación contextual con historial ---------- */
const NAV35 = { sig: "", depth: 0, route: "", stack: [], selfPop: 0, backing: false, modal: null, modalAt: 0, ready: false };
function nav35Levels() { const L = [], r = UI.route; if (r !== "inicio") L.push("r:" + r);
  if (r === "biblioteca") { if (UI.topic) L.push("t:" + UI.topic); if (UI.lesson) L.push("l:" + UI.lesson); }
  if (r === "taller" && UI.problem) L.push("p:" + UI.problem);
  if (r === "simulador" && UI.sim) L.push("s:" + UI.sim.start);
  if (r === "egel" && UI.eg) { const g = UI.eg; if (g.tab && g.tab !== "inicio") L.push("eg:" + g.tab); if (g.sim) L.push("es:" + g.sim.start); if (g.fc) L.push("ef"); }
  if (r === "visual" && UI.tvs) L.push("tv"); if (r === "obra" && (UI.ro || UI.roFicha)) L.push("ro");
  if (r === "mundos") { if (UI.world) L.push("w:" + UI.world); if (UI.wplay) L.push("wp"); }
  if (r === "tarjetas" && UI.fc) L.push("fc"); if (r === "diseno" && UI.caso) L.push("caso"); if (r === "lectura" && UI.lect) L.push("lect");
  if (r === "instalaciones" && UI.ins && UI.ins.view && UI.ins.view !== "tem") L.push("ins:" + UI.ins.view);
  if (r === "videoteca" && UI.vt && UI.vt.open) L.push("vt");
  if (r === "vocabulario" && UI.voc) { const u = UI.voc; if (u.tab && u.tab !== "inicio") L.push("vt:" + u.tab); if (u.g) L.push("vg"); if (u.open) L.push("vo:" + u.open); }
  if (UI.sheet) L.push("sheet"); if (typeof FOCA !== "undefined" && FOCA.open) L.push("foca");
  return L; }
const nav35St = () => ({ af: 35, i: NAV35.stack.length, d: NAV35.depth, sig: NAV35.sig, r: UI.route });
function nav35Sync() { if (!(ctx.mode === "sync" || ctx.mode === "local")) return; const L = nav35Levels(), sig = L.join("/"), d = L.length, url = "#" + UI.route;
  if (!NAV35.ready) { NAV35.ready = true; NAV35.sig = sig; NAV35.depth = d; NAV35.route = UI.route; try { history.replaceState(nav35St(), "", url); } catch (e) {} return; }
  if (sig === NAV35.sig) return;
  const routeChanged = UI.route !== NAV35.route, prevD = NAV35.depth; NAV35.sig = sig; NAV35.depth = d; NAV35.route = UI.route;
  try {
    if (NAV35.selfPop || NAV35.inPop) return; /* el historial está retrocediendo; se ajusta al terminar */
    if ((routeChanged && !NAV35.backing) || (!routeChanged && d > prevD)) {
      /* una entrada por nivel nuevo: si se abren dos niveles a la vez (pestaña + simulacro), Atrás los deshace uno por uno */
      const lo = routeChanged ? d : prevD + 1; /* cambio de sección: una sola entrada (Atrás vuelve a donde estabas) */
      for (let j = lo; j <= d; j++) { NAV35.depth = j; NAV35.stack.push(j); history.pushState(nav35St(), "", url); }
      NAV35.depth = d; try { history.replaceState(nav35St(), "", url); } catch (x) {} }
    else if (d < prevD || (routeChanged && NAV35.backing)) { let k = 0; for (let j = NAV35.stack.length - 1; j >= 0 && NAV35.stack[j] > d; j--) k++; if (routeChanged && NAV35.backing && !k && NAV35.stack.length) k = 1;
      if (k) { NAV35.selfPop += 1; NAV35.stack.length -= k; history.go(-k); } else history.replaceState(nav35St(), "", url); }
    else history.replaceState(nav35St(), "", url);
  } catch (e) {} }
/* un nivel atrás dentro de la vista actual; true si lo resolvió */
function nav35Back() {
  if (NAV35.modal) { nav35Modal("cont"); return true; }
  if (typeof FOCA !== "undefined" && FOCA.open) { FOCA.open = false; try { focaPaint(); focaSync(); } catch (e) {} return true; }
  const ov = document.getElementById("vfover"); if (ov) { ov.remove(); return true; }
  if (UI.sheet) { UI.sheet = false; render(); return true; }
  const r = UI.route;
  if (r === "simulador" && UI.sim) { if (!UI.sim.done) { nav35Ask("sim"); return true; } UI.sim = null; UI.simConfirm = false; render(); return true; }
  if (r === "egel" && UI.eg) { const g = UI.eg; if (g.sim) { if (!g.sim.done) { nav35Ask("eg"); return true; } g.sim = null; render(); return true; } if (g.fc) { g.fc = null; render(); return true; } if (g.tab && g.tab !== "inicio") { g.tab = "inicio"; render(); return true; } }
  if (r === "vocabulario" && UI.voc) { const u = UI.voc; if (u.open) { u.open = null; render(); return true; } if (u.g) { u.g = null; render(); return true; } if (u.tab && u.tab !== "inicio") { u.tab = "inicio"; render(); return true; } }
  if (r === "biblioteca" && UI.lesson && UI.lessonFrom) { const f = UI.lessonFrom; UI.lessonFrom = null; UI.lesson = null; UI.topic = null; go(f); return true; }
  return false; }
const _backTarget35 = backTarget;
backTarget = function () { const r = UI.route;
  if (r === "simulador" && UI.sim) return "x35"; if (r === "egel" && UI.eg && (UI.eg.sim || UI.eg.fc || (UI.eg.tab && UI.eg.tab !== "inicio"))) return "x35";
  if (r === "vocabulario" && UI.voc && (UI.voc.open || UI.voc.g || (UI.voc.tab && UI.voc.tab !== "inicio"))) return "x35";
  if (r === "biblioteca" && UI.lesson && UI.lessonFrom) return "x35"; if (r === "vocabulario" || r === "egel") return "inicio"; return _backTarget35(); };
const _doBack35 = doBack;
doBack = function () { NAV35.backing = true; try { if (!nav35Back()) { if (backTarget() === "x35") return; _doBack35(); } } finally { nav35Sync(); NAV35.backing = false; } };
/* la lección abierta desde otra sección vuelve a esa sección (p. ej. del simulador a la pregunta) */
addEventListener("click", e => { const b = e.target.closest && e.target.closest('[data-act="open-lesson"]'); if (!b) return; UI.lessonFrom = UI.route !== "biblioteca" ? UI.route : null; }, true);
addEventListener("click", e => { const b = e.target.closest && e.target.closest('[data-act="open-topic"]'); if (b) UI.lessonFrom = null; }, true);
/* botón atrás del navegador */
addEventListener("popstate", e => { const st = e.state;
  if (NAV35.selfPop) { NAV35.selfPop--; if (!NAV35.selfPop) try { history.replaceState(nav35St(), "", "#" + UI.route); } catch (x) {} return; }
  if (!st || st.af !== 35) return; /* entradas ajenas: las atiende el manejador de hash original */
  if (st.i > NAV35.stack.length) { NAV35.selfPop++; history.go(NAV35.stack.length - st.i); return; } /* «adelante» no se puede reconstruir */
  NAV35.stack.length = st.i;
  NAV35.backing = true; NAV35.inPop = true;
  const r0 = UI.route; try { let guard = 12;
    while (guard-- > 0 && nav35Levels().length > st.d) {
      const L = nav35Levels(), sub = L.length - (UI.route === "inicio" ? 0 : 1) - (L.includes("sheet") ? 0 : 0);
      if (NAV35.modal) break;
      if (sub > 0) { const before = L.join("/"); if (!nav35Back()) { const b = backTarget(); if (!b || ROUTES.has(b)) { /* sin subnivel resoluble */ UI.route = st.r || "inicio"; UI.sheet = false; render(); break; } _doBack35(); } if (NAV35.modal || nav35Levels().join("/") === before) break; }
      else { UI.route = ROUTES.has(st.r) ? st.r : "inicio"; UI.sheet = false; UI.lesson = null; UI.topic = null; UI.problem = null; render(); scrollTo(0, 0); break; }
    }
    if (UI.route === r0 && UI.route !== st.r && ROUTES.has(st.r) && !NAV35.modal) { UI.route = st.r; UI.sheet = false; render(); scrollTo(0, 0); }
  } finally { NAV35.backing = false; NAV35.inPop = false; }
  const L = nav35Levels(); NAV35.sig = L.join("/"); NAV35.depth = L.length; NAV35.route = UI.route;
  try { if (NAV35.modal) { NAV35.stack.push(NAV35.depth); history.pushState(nav35St(), "", "#" + UI.route); } else history.replaceState(nav35St(), "", "#" + UI.route); } catch (x) {} });

/* ---------- 8. Salir de un simulacro: Continuar / Guardar y salir / Salir sin guardar ---------- */
function nav35Ask(kind) { const sim = kind === "sim" ? UI.sim : egUI().sim; if (!sim) return;
  const n = kind === "sim" ? sim.qs.length : sim.ids.length, done = kind === "sim" ? sim.picks.filter(x => x !== undefined && x !== null).length : Object.keys(sim.picks).length;
  NAV35.modal = kind; NAV35.modalAt = Date.now(); let w = document.getElementById("exitdlg"); if (!w) { w = document.createElement("div"); w.id = "exitdlg"; document.body.appendChild(w); }
  w.className = "x35wrap"; w.innerHTML = `<div class="x35dlg card stack" role="alertdialog" aria-modal="true" aria-labelledby="x35t" aria-describedby="x35d"><h2 id="x35t">¿Salir del simulacro?</h2>
    <p class="small" id="x35d">Llevas <b>${done} de ${n}</b> preguntas respondidas. Si sales sin guardar, este intento se pierde y no cuenta en tu historial.${sim.limit ? " Mientras este aviso está abierto, el temporizador está en pausa." : ""}</p>
    <div class="stack" style="gap:8px"><button class="btn primary" data-x35="cont">Continuar el simulacro</button><button class="btn" data-x35="save">Guardar y salir</button><button class="btn ghost x35quit" data-x35="quit">Salir sin guardar</button></div></div>`;
  setTimeout(() => { const f = w.querySelector("[data-x35=cont]"); if (f) f.focus(); }, 30); }
function nav35Modal(act) { const kind = NAV35.modal; if (!kind) return; const w = document.getElementById("exitdlg"); if (w) w.remove(); NAV35.modal = null;
  const sim = kind === "sim" ? UI.sim : egUI().sim; if (!sim) return; const paused = Date.now() - NAV35.modalAt;
  if (act === "cont") { if (sim.limit) sim.start += paused; if (kind === "sim") { try { tickSim(); } catch (e) {} } else { try { egTick(); } catch (e) {} } return; }
  if (act === "save") { const snap = JSON.parse(JSON.stringify(sim)); const elapsed = (Date.now() - paused) - sim.start;
    if (kind === "sim") { S.simSave = { sim: snap, elapsed, at: Date.now() }; clearInterval(simTimer); UI.sim = null; UI.simConfirm = false; audioExamEnd(); }
    else { S.egSave = { sim: snap, elapsed, at: Date.now() }; clearInterval(egTimer); const g = egUI(); g.sim = null; g.confirm = false; }
    commit(false); toast("Simulacro guardado. Puedes reanudarlo desde el menú del simulador."); }
  if (act === "quit") { if (kind === "sim") { clearInterval(simTimer); if (!UI.sim.done) audioExamEnd(); UI.sim = null; UI.simConfirm = false; } else { clearInterval(egTimer); const g = egUI(); g.sim = null; g.confirm = false; } }
  NAV35.backing = true; try { render(); scrollTo(0, 0); } finally { NAV35.backing = false; } }
function nav35Resume(kind) { const sv = kind === "sim" ? S.simSave : S.egSave; if (!sv || !sv.sim) return; const sim = sv.sim; sim.start = Date.now() - (sv.elapsed || 0);
  if (kind === "sim") { if (UI.sim && !UI.sim.done) { toast("Termina o guarda el simulacro actual primero"); return; } UI.sim = sim; UI.simConfirm = false; audioExamStart(sim.audio || "keep"); delete S.simSave; }
  else { const g = egUI(); g.sim = sim; g.tab = "sim"; g.confirm = false; delete S.egSave; }
  commit(false); render(); scrollTo(0, 0); }
addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-x35]"); if (b) { e.preventDefault(); e.stopImmediatePropagation(); const a = b.dataset.x35;
    if (a === "resume-sim" || a === "resume-eg") nav35Resume(a.slice(7)); else if (a === "drop-sim" || a === "drop-eg") { delete S[a === "drop-sim" ? "simSave" : "egSave"]; commit(false); render(); } else nav35Modal(a); return; }
  const q = e.target.closest && e.target.closest('[data-act="sim-quit"]'); if (q && UI.sim && !UI.sim.done) { e.preventDefault(); e.stopImmediatePropagation(); nav35Ask("sim"); return; }
  const q2 = e.target.closest && e.target.closest('[data-eg="sim-quit"]'); if (q2 && UI.eg && UI.eg.sim && !UI.eg.sim.done) { e.preventDefault(); e.stopImmediatePropagation(); nav35Ask("eg"); }
}, true);
addEventListener("keydown", e => { if (!NAV35.modal) return; if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); nav35Modal("cont"); return; }
  if (e.key === "Tab") { const f = [...document.querySelectorAll("#exitdlg button")]; if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } }, true);
addEventListener("beforeunload", e => { if ((UI.sim && !UI.sim.done) || (UI.eg && UI.eg.sim && !UI.eg.sim.done)) { e.preventDefault(); e.returnValue = ""; } });
function nav35Banner() { const pg = document.getElementById("page"); if (!pg || pg.querySelector(".x35res")) return; let kind = null, sv = null;
  if (UI.route === "simulador" && !UI.sim && S.simSave) { kind = "sim"; sv = S.simSave; } else if (UI.route === "egel" && UI.eg && UI.eg.tab === "sim" && !UI.eg.sim && S.egSave) { kind = "eg"; sv = S.egSave; }
  if (!kind) return; const sim = sv.sim, n = kind === "sim" ? sim.qs.length : sim.ids.length, done = kind === "sim" ? (sim.picks || []).filter(x => x !== undefined && x !== null).length : Object.keys(sim.picks || {}).length;
  const when = new Date(sv.at).toLocaleString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  pg.insertAdjacentHTML("afterbegin", `<section class="card x35res row between" style="gap:12px;flex-wrap:wrap;margin-bottom:14px"><div class="stack" style="gap:2px"><b>Tienes un simulacro guardado</b><span class="small muted">${esc(sim.label || "Simulacro")} · ${done} de ${n} respondidas · guardado ${esc(when)}</span></div><div class="row" style="gap:8px"><button class="btn primary sm" data-x35="resume-${kind}">Reanudar</button><button class="btn ghost sm" data-x35="drop-${kind}">Descartar</button></div></section>`); }

/* abrir y cerrar Foca Tutora no pasa por render: se registra aquí en el historial */
if (typeof focaSync === "function") { const _focaSync35 = focaSync; focaSync = function () { const r = _focaSync35.apply(this, arguments); try { nav35Sync(); } catch (e) {} return r; }; }

/* ---------- 9. Enganche al render ---------- */
const _render35 = render;
render = function () { _render35.apply(this, arguments); try { nav35Banner(); } catch (e) {} try { nav35Sync(); } catch (e) {} };
const AF35 = { NAV35, nav35Levels, nav35Back, nav35Ask, nav35Modal, nav35Resume, MUSX, musNextId, norm35, LUFS35, FX_INT, playFx, profSound, SOUND_PROFILES, PROF, FX_GAIN, SNDX, audP, audSet, audBuses, get AUDX() { return AUDX; }, LIB, MUS, AMB, musPlay, musStop, musStep, musToggle, ambPlay, ambStop, RAMB, BIB, AUD_OLD, trackById, playList, settingsMusic, settingsSound, settingsMixer, raEngine };
