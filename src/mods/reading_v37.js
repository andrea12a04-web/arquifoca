/* =====================================================================
   v37 · Lectura y accesibilidad, campos de escritura en modos nocturnos y presentación de Foca
   Auditoría (v36):
   - El tamaño se aplicaba con --fs-scale sobre el html (correcto), pero no existía control de grosor:
     los textos con peso 600–700 (etiquetas, botones, chips, encabezados) crecían con el tamaño y se percibían
     «más negros». Además, con familias sin ciertos pesos el navegador sintetizaba negritas falsas.
   - Solo 4 tamaños, 3 interlineados, sin elección de familia, grosor, espaciado ni alineación.
   - El campo del chat de Foca usaba un color de fondo con una variable inexistente (--card) que caía en blanco,
     mientras el texto heredaba el color claro del tema: texto casi invisible en los 15 modos nocturnos.
   - Los placeholders usaban --muted: en temas claros quedaban por debajo de 3:1.
   ===================================================================== */
if (!document.documentElement.lang) document.documentElement.lang = "es";
const RD_FONTS = [
  ["", "Del tema", "", [200, 300, 400, 500, 600, 700], "Usa la tipografía de tu estilo visual"],
  ["system", "Sistema", 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', [300, 400, 500, 600, 700], "La del dispositivo; carga inmediata"],
  ["questrial", "Questrial", '"AF Questrial", "Questrial", system-ui, sans-serif', [400], "Geométrica, limpia y ligera"],
  ["montserrat", "Montserrat", '"AF Montserrat", "Montserrat", system-ui, sans-serif', [200, 300, 400, 500, 600, 700], "Geométrica, amplia"],
  ["inter", "Inter", '"AF Inter", "Inter", system-ui, sans-serif', [200, 300, 400, 500, 600, 700], "Neutra, pensada para pantalla"],
  ["lato", "Lato", '"AF Lato", "Lato", system-ui, sans-serif', [300, 400, 700], "Humanista, cálida"],
  ["open-sans", "Open Sans", '"AF Open Sans", "Open Sans", system-ui, sans-serif', [300, 400, 500, 600, 700], "Abierta y muy legible"],
  ["nunito-sans", "Nunito Sans", '"AF Nunito Sans", "Nunito Sans", system-ui, sans-serif', [200, 300, 400, 500, 600, 700], "Suave, sin terminaciones redondas"],
  ["source-sans-3", "Source Sans 3", '"AF Source Sans 3", "Source Sans 3", system-ui, sans-serif', [200, 300, 400, 500, 600, 700], "Sobria, para textos largos"],
  ["roboto", "Roboto", '"AF Roboto", Roboto, system-ui, sans-serif', [200, 300, 400, 500, 600, 700], "Compacta y familiar"],
  ["ibm-plex-sans", "IBM Plex Sans", '"AF IBM Plex Sans", "IBM Plex Sans", system-ui, sans-serif', [200, 300, 400, 500, 600, 700], "Técnica y precisa"],
  ["lexend", "Lexend", '"AF Lexend", "Lexend", system-ui, sans-serif', [200, 300, 400, 500, 600, 700], "Diseñada para fluidez lectora"],
  ["atkinson-hyperlegible", "Atkinson Hyperlegible", '"AF Atkinson Hyperlegible", "Atkinson Hyperlegible", system-ui, sans-serif', [400, 700], "Máxima distinción entre letras (baja visión)"],
  ["literata", "Literata", '"AF Literata", "Literata", Georgia, serif', [200, 300, 400, 500, 600, 700], "Serifa para lectura prolongada"] ];
const RD_BY = Object.fromEntries(RD_FONTS.map(f => [f[0], f]));
const RD_SIZES = [[12, "Extra pequeño"], [13, "Pequeño"], [14.5, "Normal"], [15.5, "Mediano"], [16.5, "Mediano grande"], [18, "Grande"], [20, "Extra grande"], [23, "Muy grande"]];
const RD_WEIGHTS = [[200, "Extra ligero"], [300, "Ligero"], [400, "Normal"], [500, "Medio"], [600, "Seminegrita"], [700, "Negrita"]];
const RD_LH = { compacto: 1.35, normal: 1.5, comodo: 1.65, amplio: 1.85 };
const RD_LS = { compacto: "-0.01em", normal: "0em", ligero: "0.012em", amplio: "0.03em" };
const RD_BASE = 14.4; /* tamaño del texto de lectura con escala 1 (body = .9rem) */
Object.assign(UI_DEF, { fBody: "", fHead: "", px: 0, fw: 400, lhv: 1.6, ls: "normal", align: "left" });
function rdPx(u) { u = u || uiP(); return u.px || +(RD_BASE * (u.fs || (S.prefs.big ? 1.12 : 1))).toFixed(1); }
function rdWeights(u) { u = u || uiP(); const f = RD_BY[u.fBody || ""] || RD_FONTS[0]; return f[3]; }
function rdApply() { const u = uiP(), h = document.documentElement, st = h.style;
  st.setProperty("--fs-scale", (rdPx(u) / RD_BASE).toFixed(4));
  const fb = RD_BY[u.fBody]; if (fb && fb[2]) st.setProperty("--f-body", fb[2]); else st.removeProperty("--f-body");
  const fhKey = u.fHead === "same" ? u.fBody : u.fHead, fh = RD_BY[fhKey]; if (fh && fh[2]) st.setProperty("--f-display", fh[2]); else st.removeProperty("--f-display");
  const ws = rdWeights(u), fw = ws.reduce((a, b) => Math.abs(b - (u.fw || 400)) < Math.abs(a - (u.fw || 400)) ? b : a, ws[0]); st.setProperty("--fw-body", fw);
  st.setProperty("--lh", u.lh === "custom" ? String(u.lhv || 1.6) : String(RD_LH[u.lh] || 1.5));
  st.setProperty("--ls", RD_LS[u.ls] || "0em"); h.classList.toggle("rd-justify", u.align === "justify"); }
{ const _aa37 = applyAppearance; applyAppearance = function () { const r = _aa37.apply(this, arguments); try { rdApply(); } catch (e) {} return r; }; }

/* ---------- configuración ---------- */
const RD_PREV = `<h3 class="rdph">Muros de carga y planta libre</h3><p>Durante siglos, los muros de carga hicieron dos trabajos a la vez: sostener el edificio y cerrar el espacio. Por eso las ventanas eran pequeñas y la distribución de los cuartos dependía de dónde caían los apoyos. Con el concreto armado y el acero, la estructura pudo concentrarse en columnas y losas, y el muro quedó libre para dividir o abrirse a la luz. A esa separación entre estructura y cerramiento se le llama <b>planta libre</b>, y es uno de los principios que Le Corbusier resumió en sus cinco puntos de 1926.</p><p>Cuando leas un plano, ubica primero los ejes y las columnas: te dirán cómo baja la carga hasta la cimentación. Después revisa qué muros son divisorios y cuáles trabajan. La carga sobre una columna se estima con su área tributaria: <code class="mdc">P = w · A</code>.</p>`;
settingsReading = function () { const u = uiP(), px = rdPx(u), ws = rdWeights(u), lhv = u.lh === "custom" ? (u.lhv || 1.6) : (RD_LH[u.lh] || 1.5);
  const chip = (k, v, n, cur, extra = "") => `<button class="tvchip ${String(cur) === String(v) ? "on" : ""}" data-act="rd-set" data-k="${k}" data-v="${v}" aria-pressed="${String(cur) === String(v)}" ${extra}>${n}</button>`;
  const fontCard = (f, cur, k) => `<button class="rdfont ${cur === f[0] ? "on" : ""}" data-act="rd-set" data-k="${k}" data-v="${f[0]}" aria-pressed="${cur === f[0]}"><span class="rdfont-aa" style="font-family:${f[2] ? esc(f[2]) : "var(--f-body)"}">Aa</span><b style="font-family:${f[2] ? esc(f[2]) : "inherit"}">${esc(f[1])}</b><span class="tiny muted">${esc(f[4])}</span></button>`;
  const presetOn = RD_SIZES.some(([v]) => Math.abs(v - px) < .01);
  return `<section class="card stack rdset" style="gap:18px"><h2>Lectura y accesibilidad</h2>
  <div class="rdsec"><h3>Tipografía</h3><p class="tiny muted">Para el texto de lectura (enunciados, lecciones, Foca, opciones). Los títulos pueden usar otra.</p>
    <div class="rdfonts" role="group" aria-label="Tipografía del texto">${RD_FONTS.map(f => fontCard(f, u.fBody || "", "fBody")).join("")}</div>
    <label class="rdrow"><span class="small"><b>Títulos</b></span><select class="rosel" data-rd-sel="fHead" aria-label="Tipografía de los títulos"><option value="" ${!u.fHead ? "selected" : ""}>Del tema</option><option value="same" ${u.fHead === "same" ? "selected" : ""}>Igual que el texto</option>${RD_FONTS.filter(f => f[0]).map(f => `<option value="${f[0]}" ${u.fHead === f[0] ? "selected" : ""}>${esc(f[1])}</option>`).join("")}</select></label></div>
  <div class="rdsec"><h3>Tamaño y grosor</h3>
    <div class="tvmodes" role="group" aria-label="Tamaño del texto">${RD_SIZES.map(([v, n]) => chip("px", v, n, presetOn ? px : -1)).join("")}<button class="tvchip ${presetOn ? "" : "on"}" data-act="rd-custom" aria-pressed="${!presetOn}">Personalizado</button></div>
    <label class="rdrow"><span class="small">Tamaño exacto</span><input type="range" min="12" max="30" step="0.5" value="${px}" data-rd-range="px" aria-label="Tamaño del texto en píxeles"><span class="small num" id="rd-px">${px} px</span></label>
    <p class="eyebrow" style="margin-top:4px">Grosor del texto</p><div class="tvmodes" role="group" aria-label="Grosor del texto">${RD_WEIGHTS.map(([v, n]) => ws.includes(v) ? chip("fw", v, n, u.fw || 400) : `<button class="tvchip" disabled title="Esta tipografía no tiene este grosor">${n}</button>`).join("")}</div>
    <p class="tiny muted">El grosor es independiente del tamaño. Solo se ofrecen los grosores que existen en la tipografía elegida; las negritas de los conceptos clave se mantienen más marcadas que el texto.</p></div>
  <div class="rdsec"><h3>Comodidad de lectura</h3>
    <p class="eyebrow">Interlineado</p><div class="tvmodes">${[["compacto", "Compacto"], ["normal", "Normal"], ["comodo", "Cómodo"], ["amplio", "Amplio"], ["custom", "Personalizado"]].map(([v, n]) => chip("lh", v, n, u.lh || "normal")).join("")}</div>
    ${u.lh === "custom" ? `<label class="rdrow"><span class="small">Interlineado exacto</span><input type="range" min="1.2" max="2.2" step="0.05" value="${lhv}" data-rd-range="lhv" aria-label="Interlineado"><span class="small num" id="rd-lhv">${lhv}</span></label>` : ""}
    <p class="eyebrow">Espaciado entre letras</p><div class="tvmodes">${[["compacto", "Compacto"], ["normal", "Normal"], ["ligero", "Ligero"], ["amplio", "Amplio"]].map(([v, n]) => chip("ls", v, n, u.ls || "normal")).join("")}</div>
    <p class="eyebrow">Ancho de lectura</p><div class="tvmodes">${[["estrecha", "Estrecho"], ["normal", "Normal"], ["amplia", "Amplio"]].map(([v, n]) => chip("width", v, n, u.width)).join("")}</div>
    <p class="eyebrow">Alineación</p><div class="tvmodes">${chip("align", "left", "Izquierda", u.align || "left")}${chip("align", "justify", "Justificada", u.align || "left")}</div>
    <p class="tiny muted">La justificación solo se aplica a párrafos largos de lecciones, lecturas y Foca, con separación silábica; en pantallas angostas se mantiene a la izquierda para evitar huecos.</p>
    <p class="eyebrow">Densidad de la interfaz</p><div class="tvmodes">${[["compacta", "Compacta"], ["normal", "Normal"], ["espaciosa", "Espaciosa"]].map(([v, n]) => `<button class="tvchip ${u.dens === v ? "on" : ""}" data-act="ux-set" data-k="dens" data-v="${v}">${n}</button>`).join("")}</div></div>
  <div class="rdsec"><h3>Vista previa</h3><div class="readprev rdprev" aria-live="polite">${RD_PREV}</div><p class="tiny muted">Es exactamente como se verán lecciones, enunciados y explicaciones en toda ArquiFoca.</p></div>
  <div class="rdsec"><h3>Más opciones</h3>
    <label class="check"><input type="checkbox" data-ux="hc" ${u.hc ? "checked" : ""}><span class="ct"><b>Contraste aumentado</b><span class="tiny muted">Textos secundarios y bordes más marcados.</span></span></label>
    <label class="check"><input type="checkbox" data-act="pref" data-k="calm" ${S.prefs.calm ? "checked" : ""}><span class="ct"><b>Reducir movimiento</b><span class="tiny muted">Sin confeti, rebotes ni transiciones.</span></span></label>
    <label class="check"><input type="checkbox" data-ux="nodeco" ${u.nodeco ? "checked" : ""}><span class="ct"><b>Reducir elementos decorativos</b><span class="tiny muted">Quita fondos y destellos de adorno.</span></span></label></div>
  <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" data-act="rd-save">${icon("check")}Guardar configuración</button><button class="btn ghost" data-act="rd-reset">Restaurar valores predeterminados</button></div>
  <p class="tiny muted">Los cambios se aplican al momento y se guardan en tu progreso: se conservan al cambiar de sección, al recargar y al entrar desde otro dispositivo con tu cuenta.</p></section>`; };
const RD_KEYS = ["fBody", "fHead", "px", "fw", "lh", "lhv", "ls", "width", "align", "fs", "dens"];
function rdSet(k, v, save) { S.prefs.ui = { ...uiP(), [k]: v }; if (k === "px") S.prefs.ui.fs = 0; if (k === "fBody") { const ws = rdWeights(S.prefs.ui); if (!ws.includes(S.prefs.ui.fw || 400)) S.prefs.ui.fw = ws.includes(400) ? 400 : ws[0]; }
  applyAppearance(); if (save) { lastShellKey = ""; commit(); } }
addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act; if (!/^rd-/.test(a)) return; e.preventDefault(); e.stopImmediatePropagation();
  if (a === "rd-set") { const k = b.dataset.k; let v = b.dataset.v; if (k === "px" || k === "fw") v = +v; rdSet(k, v, true); }
  else if (a === "rd-custom") { const r = document.querySelector('[data-rd-range="px"]'); if (r) r.focus(); return; }
  else if (a === "rd-save") { commit(); toast("Configuración de lectura guardada"); return; }
  else if (a === "rd-reset") { const d = {}; RD_KEYS.forEach(k => d[k] = UI_DEF[k]); S.prefs.ui = { ...uiP(), ...d }; S.prefs.big = false; applyAppearance(); lastShellKey = ""; commit(); toast("Lectura restaurada a los valores predeterminados"); } }, true);
document.addEventListener("input", e => { const t = e.target; if (!t || !t.dataset) return; if (t.dataset.rdRange) { const k = t.dataset.rdRange, v = +t.value; S.prefs.ui = { ...uiP(), [k]: v, ...(k === "px" ? { fs: 0 } : {}) }; rdApply(); const lab = document.getElementById("rd-" + k); if (lab) lab.textContent = k === "px" ? `${v} px` : v; } });
document.addEventListener("change", e => { const t = e.target; if (!t || !t.dataset) return; if (t.dataset.rdRange) { commit(); render(); } else if (t.dataset.rdSel) rdSet(t.dataset.rdSel, t.value, true); });

/* ---------- Foca y Tutor: presentación estructurada y segura ---------- */
const FX_CALL = [[/^concepto( clave)?$/i, "concepto", "Concepto clave"], [/^importante( recordar)?$|^recuerda$/i, "importante", "Importante recordar"], [/^error( frecuente| común)?$/i, "error", "Error frecuente"], [/^ejemplo( práctico)?$/i, "ejemplo", "Ejemplo práctico"], [/^conclusi[oó]n$|^en resumen$|^resumen$/i, "conclusion", "Conclusión"], [/^paso a paso$/i, "pasos", "Paso a paso"], [/^nota$|^fuente$|^referencia(s)?$/i, "nota", null]];
function fxInline(t) { return t.replace(/`([^`]+)`/g, '<code class="mdc">$1</code>').replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>").replace(/(\w)\^(\d+)/g, "$1<sup>$2</sup>"); }
function fxBlocks(L) { const out = []; let list = null, para = [], i = 0, hid = 0;
  const flushP = () => { if (para.length) { out.push(`<p>${fxInline(para.join(" "))}</p>`); para = []; } }, flushL = () => { if (list) { out.push(`<${list.t} class="fx-list">${list.items.map(x => `<li>${fxInline(x)}</li>`).join("")}</${list.t}>`); list = null; } }, flush = () => { flushP(); flushL(); };
  while (i < L.length) { const l = L[i], tl = l.trim(); let m;
    if (/^```/.test(tl)) { flush(); const lang = tl.slice(3).trim().toLowerCase(), buf = []; i++; while (i < L.length && !/^```/.test(L[i].trim())) buf.push(L[i++]); i++;
      out.push(lang && !/^(formula|fórmula|math|calc)$/.test(lang) ? `<pre class="fx-code">${buf.join("\n")}</pre>` : `<div class="fx-formula">${buf.map(x => `<div>${fxInline(x)}</div>`).join("")}</div>`); continue; }
    if ((m = tl.match(/^:::\s*(.+)$/))) { flush(); const title = m[1], buf = []; i++; while (i < L.length && L[i].trim() !== ":::") buf.push(L[i++]); i++; out.push(`<details class="fx-more"><summary>${fxInline(title)}</summary><div class="fx-more-in">${fxBlocks(buf).html}</div></details>`); continue; }
    if (/^&gt;/.test(tl)) { flush(); const buf = []; while (i < L.length && /^&gt;/.test(L[i].trim())) buf.push(L[i++].trim().replace(/^&gt;\s?/, ""));
      let cls = "nota", lab = null; const lm = buf[0].match(/^\*\*([^*]+?):?\*\*:?\s*(.*)$/);
      if (lm) { const name = lm[1].replace(/:$/, "").trim(), hit = FX_CALL.find(([re]) => re.test(name)); cls = hit ? hit[1] : "nota"; lab = hit && hit[2] ? hit[2] : name; buf[0] = lm[2]; }
      out.push(`<aside class="fx-call fx-${cls}">${lab ? `<span class="fx-lab">${esc(lab)}</span>` : ""}${fxBlocks(buf).html}</aside>`); continue; }
    if (/^\|.*\|$/.test(tl)) { flush(); const rows = []; while (i < L.length && /^\|.*\|$/.test(L[i].trim())) { const r = L[i].trim(); if (!/^\|[\s:|-]+\|$/.test(r)) rows.push(r.slice(1, -1).split("|").map(c => c.trim())); i++; }
      if (rows.length) { const H = rows[0]; out.push(`<div class="fx-tbl ${H.length > 2 ? "fx-wide" : ""}"><table><thead><tr>${H.map(c => `<th>${fxInline(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map((c, k) => `<td data-l="${(H[k] || "").replace(/\*\*/g, "").replace(/"/g, "&quot;")}">${fxInline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); } continue; }
    if (!tl) { flush(); i++; continue; }
    if (/^(-{3,}|\*{3,})$/.test(tl)) { flush(); out.push('<hr class="fx-hr">'); i++; continue; }
    if ((m = tl.match(/^(#{1,4})\s+(.+)/))) { flush(); const lv = m[1].length <= 2 ? 3 : 4, id = "fxh" + (++hid); out.push(`<h${lv} class="fx-h fx-h${lv}" data-fxh="${id}">${fxInline(m[2].replace(/\*\*/g, ""))}</h${lv}>`); i++; continue; }
    if ((m = tl.match(/^(?:\*\*)?Resultado final:?(?:\*\*)?:?\s*(.+)$/i))) { flush(); out.push(`<div class="mdres"><span class="tiny">Resultado final</span><b>${fxInline(m[1].replace(/\*\*/g, ""))}</b></div>`); i++; continue; }
    if (/^`[^`]+`$/.test(tl)) { flush(); out.push(`<div class="fx-formula"><div>${fxInline(tl.slice(1, -1))}</div></div>`); i++; continue; }
    if ((m = tl.match(/^(\d+)[.)]\s+(.+)/))) { flushP(); if (!list || list.t !== "ol") { flushL(); list = { t: "ol", items: [] }; } list.items.push(m[2]); i++; continue; }
    if ((m = tl.match(/^[-*•]\s+(.+)/))) { flushP(); if (!list || list.t !== "ul") { flushL(); list = { t: "ul", items: [] }; } list.items.push(m[1]); i++; continue; }
    if (list && /^\s{2,}\S/.test(l)) { list.items[list.items.length - 1] += " " + tl; i++; continue; }
    flushL(); para.push(tl); i++; }
  flush(); return { html: out.join(""), hid }; }
function focaRich(src) { const raw = String(src || "").replace(/\r/g, ""), L = esc(raw).split("\n"), r = fxBlocks(L);
  let heads = [...r.html.matchAll(/<h4 class="fx-h fx-h4" data-fxh="(fxh\d+)">(.*?)<\/h4>/g)]; if (heads.length < 4) heads = [...r.html.matchAll(/<h[34] class="fx-h fx-h[34]" data-fxh="(fxh\d+)">(.*?)<\/h[34]>/g)].slice(1);
  const idx = heads.length >= 4 && raw.length > 900 ? `<details class="fx-idx"><summary>Índice de la explicación</summary><ol>${heads.map(h => `<li><button type="button" data-fxgo="${h[1]}">${h[2].replace(/<[^>]+>/g, "")}</button></li>`).join("")}</ol></details>` : "";
  return `<div class="fx">${idx}${r.html}</div>`; }
tutorMd = focaRich; /* el Tutor IA general usa la misma presentación */
addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-fxgo]"); if (!b) return; e.preventDefault(); const box = b.closest(".fcmd, .msg, .fcbody") || document, h = box.querySelector(`[data-fxh="${b.dataset.fxgo}"]`) || document.querySelector(`[data-fxh="${b.dataset.fxgo}"]`); if (h) h.scrollIntoView({ block: "start", behavior: document.documentElement.classList.contains("rm") ? "auto" : "smooth" }); }, true);
const AF37 = { RD_FONTS, RD_SIZES, RD_WEIGHTS, rdApply, rdPx, rdWeights, rdSet, focaRich };
