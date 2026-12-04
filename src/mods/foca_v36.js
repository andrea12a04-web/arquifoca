/* =====================================================================
   v36 · Foca Tutora como tutora académica conversacional
   Causas encontradas en la auditoría (v34/v35):
   1. El prompt pedía «claro y breve (máx. 160 palabras)» → explicaciones superficiales por diseño.
   2. Cualquier mensaje con «significa» o «palabra» se desviaba a una respuesta local fija, aunque hubiera IA.
   3. El historial solo guardaba el texto de la IA: las explicaciones de los botones (paso a paso, descartes…)
      no entraban al historial, así que «no entendí el segundo paso» no tenía a qué referirse.
   4. El contexto no incluía la respuesta elegida por la alumna, las letras de las opciones, los intentos previos,
      el tema/área, la justificación por distractor del EGEL, el texto de apoyo ni las imágenes.
   5. Si la IA fallaba, se mostraba en silencio una respuesta local como si fuera la contestación.
   6. Doble envío posible (no se bloqueaba mientras «pensaba») y cada repintado del panel borraba lo que se estaba escribiendo.
   7. Sin formato: listas, fórmulas y pasos se mostraban como texto plano; sin streaming.
   8. Dos tutores distintos: el panel de Foca y el «Tutor IA»; el botón «¿Por qué?» del simulador abría el segundo sin el contexto completo.
   9. En la web no hay IA: las respuestas locales usaban reglas sueltas y una frase genérica.
   Nada aquí cambia preguntas, respuestas correctas, voces ni audio.
   ===================================================================== */
FOCA.conv = FOCA.conv || {}; FOCA.draft = ""; FOCA.ctl = null; FOCA.hintN = {};
const focaAI = () => !FOCA_IS_WEB() && typeof ctx === "object" && !!ctx && !!ctx.sample && ctx.online !== false;
const L4 = ["A", "B", "C", "D", "E", "F"];
const fcTrim = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n) + "…" : s; };

/* ---------- 1. Expediente completo del ejercicio ---------- */
function focaLessonText(id, max) { const l = typeof lessonById === "function" && id ? lessonById(id) : null; if (!l || !l.body) return "";
  const out = []; for (const b of l.body) { if (typeof b[1] === "string") out.push(b[0] === "h" || b[0] === "h2" || b[0] === "h3" ? `## ${b[1]}` : b[1]); else if (Array.isArray(b[1])) out.push(b[1].filter(x => typeof x === "string").map(x => "- " + x).join("\n")); }
  return fcTrim(focaTxt(out.join("\n")), max || 2400); }
function focaTopicOf(C) { try {
  if (C.key.startsWith("e:") || C.key.startsWith("er:")) { const q = C.egq; if (q) { const t = EG_BY.t.get(q.topicId), a = egAreaOf(q.topicId), s = egSubOf(q.topicId); return { area: a && `${a.code ? a.code + ". " : ""}${a.name}`, sub: s && `${s.code ? s.code + " " : ""}${s.name}`, topic: t && t.name }; } }
  if (C.qobj) { const tid = typeof qTopic === "function" ? qTopic(C.qobj) : null, t = tid && typeof topicById === "function" ? topicById(tid) : null; return { topic: t && t.name, sub: C.lessonBit && C.lessonBit.title }; }
  if (C.tip) return { topic: C.tip.replace(/^Tema:\s*/, "") }; if (C.lessonBit) return { topic: C.lessonBit.title };
 } catch (e) {} return {}; }
/* dominio para elegir las instrucciones especializadas */
function focaDomain(C) { const t = vocNorm([C.where, C.q, (C.topicInfo || {}).area, (C.topicInfo || {}).sub, (C.topicInfo || {}).topic, C.tip, C.lessonBit && C.lessonBit.title].filter(Boolean).join(" "));
  if (/comprension|lectura|lea el texto|idea principal|infier/.test(t) || C.key.startsWith("lc:")) return "lectora";
  if (/redaccion|ortograf|puntuacion|concordancia|cohesion/.test(t)) return "redaccion";
  if (/norma|nom-|reglamento|ley |lopsrm|nmx|articulo/.test(t)) return "normatividad";
  if (/presupuest|precio unitario|costo|rendimiento|ruta critica|programa de obra|administracion|cuantific|indirecto|fsr|seguridad/.test(t)) return "administracion";
  if (/instalacion|hidraul|sanitari|electric|pluvial|gas|hvac|incendio|ventilacion/.test(t)) return "instalaciones";
  if (/estructur|viga|columna|carga|momento|cortante|zapata|losa|esfuerzo|flexion|kn|cimentacion/.test(t)) return "estructuras";
  if (/historia|estilo|movimiento|obra|arquitecto|gotico|barroco|romanico|moderno|siglo|renacimiento|prehispan/.test(t) || C.kind === "photo") return "historia";
  if (/sistema constructivo|mamposteria|concreto|acero|madera|muro|cimbra|acabado|impermeab|construccion/.test(t)) return "sistemas";
  if (/diseno|programa arquitectonico|zonificacion|circulacion|usuario|habitabilidad|caso/.test(t) || C.kind === "case") return "diseno";
  return "general"; }
const FOCA_DOMAIN = {
  diseno: "Diseño arquitectónico: analiza el problema, el programa de necesidades, usuarios y actividades, contexto y condicionantes (terreno, clima, normativa), funcionamiento, circulaciones y zonificación, habitabilidad, accesibilidad y sostenibilidad, y la relación forma-función-espacio. Justifica cada decisión con el caso.",
  historia: "Historia de la arquitectura: ubica periodo y región, contexto histórico y cultural, rasgos arquitectónicos, materiales y sistemas constructivos, ornamento, y compara con estilos cercanos. Explica qué rasgos concretos permiten identificar la obra, el estilo o al arquitecto y cuáles confunden.",
  sistemas: "Sistemas constructivos: identifica elementos, materiales y sus propiedades, cómo trabaja el sistema, el procedimiento constructivo en orden, ventajas, limitaciones y aplicaciones, y su relación con la estructura y la arquitectura.",
  estructuras: "Estructuras: identifica el sistema estructural, las cargas y su trayectoria hasta el suelo, los elementos, y si hay cálculo: fórmula, significado de cada variable, sustitución con unidades, operaciones mostradas, resultado con unidad, interpretación y comprobación de orden de magnitud.",
  instalaciones: "Instalaciones: interpreta la instalación, sus componentes, cómo funciona, recorridos y trazos, criterios técnicos (pendientes, diámetros, demanda, seguridad) y su relación con el proyecto arquitectónico.",
  administracion: "Administración y control de obra: cuantificación, presupuesto, precio unitario (materiales, mano de obra, herramienta, equipo), costos directos e indirectos, rendimientos, programa, ruta crítica, control y seguridad. Muestra las operaciones con unidades y cantidades.",
  normatividad: "Normatividad: identifica la norma aplicable, su jurisdicción y ámbito, interpreta el requisito y aplícalo al caso. NUNCA inventes artículos, valores obligatorios ni normas; si el dato no está en el contexto, dilo y recomienda verificar el texto vigente en la fuente oficial.",
  lectora: "Comprensión lectora: localiza la idea principal, distingue información explícita e implícita, inferencias válidas, intención del autor y relación entre párrafos. Cita el fragmento exacto del texto que respalda cada conclusión; la respuesta debe salir del texto, no de conocimiento externo.",
  redaccion: "Redacción indirecta: analiza coherencia, cohesión, concordancia, puntuación, adecuación al propósito, registro y claridad. Señala el error exacto y cómo se corrige.",
  general: "Adapta el análisis al tipo de problema y usa los datos concretos del ejercicio." };
function focaPick(C) { try {
  if (C.key.startsWith("s:") && UI.sim) { const p = UI.sim.picks[UI.sim.i]; return p === undefined || p === null ? null : p; }
  if (C.key.startsWith("e:")) { const s = egUI().sim, p = s && s.picks[s.ids[s.i]]; return p ? L4.indexOf(p) : null; }
  if (C.key.startsWith("lc:")) return C.lcPick; } catch (e) {} return null; }
function focaAttempts(C) { try {
  if (C.qobj) { const r = S.answers && S.answers[C.qobj.id], d = dmRec("q:" + C.qobj.id); if (r && r.n) return `${r.n} intento(s) antes, ${r.ok} correcto(s)${d && d.h ? ` (historial reciente: ${d.h.replace(/1/g, "✓").replace(/0/g, "✗")})` : ""}`; }
  if (C.egq) { const d = dmRec("eg:" + C.egq.id); if (d && d.n) return `${d.n} intento(s) antes, ${d.ok} correcto(s)`; } } catch (e) {} return ""; }
/* qué puede ver la IA de la respuesta correcta: nunca en examen sin ayuda; antes de responder, solo como dato confidencial */
function focaReveal(C) { if (C.exam && !focaIsAssisted(C)) return "none"; return C.done ? "open" : "secret"; }
function focaDossier(C) { const L = [], rev = focaReveal(C), ti = C.topicInfo || {}, pick = focaPick(C);
  L.push(`SECCIÓN: ${C.where}${C.exam ? (focaIsAssisted(C) ? " (examen; este reactivo ya está marcado como asistido)" : " (EXAMEN EN CURSO)") : ""}`);
  if (ti.area) L.push(`ÁREA EGEL: ${ti.area}`); if (ti.sub) L.push(`SUBÁREA / LECCIÓN: ${ti.sub}`); if (ti.topic) L.push(`TEMA: ${ti.topic}`);
  L.push(`TIPO DE REACTIVO: ${{ mc: "opción múltiple", num: "cálculo numérico", order: "ordenar", multi: "selección múltiple", match: "relacionar", photo: "identificar una obra en fotografía", sc: "actividad interactiva", lesson: "lectura de lección", term: "término de vocabulario", case: "caso de diseño", results: "resultados de un simulacro", other: "ejercicio" }[C.kind] || C.kind}${C.fmt ? ` · formato ${C.fmt}` : ""}${C.task ? ` · tarea: ${C.task}` : ""}`);
  if (C.stimText) L.push(`TEXTO O CASO DE APOYO:\n${fcTrim(C.stimText, 3500)}`);
  L.push(`ENUNCIADO COMPLETO:\n${C.qFull || C.q}`);
  if (C.opts.length) L.push(`OPCIONES:\n${C.opts.map((o, i) => `${/^[A-F]\)/.test(o) ? "" : L4[i] + ") "}${o}`).join("\n")}`);
  const dat = [...(C.data || []), ...(C.fig || []).filter(t => !(C.data || []).includes(t))]; if (dat.length) L.push(`DATOS Y COTAS DETECTADOS: ${dat.join("; ")}`);
  if (C.unit) L.push(`UNIDAD DEL RESULTADO: ${C.unit}`); if (C.f) L.push(`FÓRMULA REGISTRADA: ${C.f}`);
  if (C.clues && C.clues.length && rev !== "none") L.push(`DATOS DE LA OBRA (${rev === "open" ? "visibles" : "confidenciales: úsalos solo como pistas"}): ${C.clues.join(" · ")}`);
  if (C.extra) L.push(C.extra);
  if (C.images && C.images.length) L.push(`IMÁGENES: el ejercicio incluye ${C.images.length} imagen(es) (${C.images.map(x => x.label).join("; ")}); se adjuntan a este mensaje cuando el sistema lo permite. Describe solo lo que realmente se ve.`);
  else if (C.kind === "photo" || C.hasVisual) L.push("IMÁGENES: el ejercicio tiene contenido visual que NO se te pudo adjuntar; si la explicación lo requiere, dilo y trabaja con los datos de texto.");
  if (pick !== null && pick !== undefined && C.opts[pick] !== undefined) L.push(`RESPUESTA ELEGIDA POR LA ALUMNA: ${L4[pick]}) ${C.opts[pick].replace(/^[A-F]\)\s*/, "")}${C.correct === true ? " (correcta)" : C.correct === false ? " (incorrecta)" : ""}`);
  else if (C.userAns) L.push(`RESPUESTA DE LA ALUMNA: ${C.userAns}`);
  else L.push(C.done ? "ESTADO: ya respondido." : "ESTADO: todavía no responde.");
  const att = focaAttempts(C); if (att) L.push(`INTENTOS ANTERIORES: ${att}`);
  if (rev !== "none") { const tag = rev === "secret" ? "CONFIDENCIAL — NO LA REVELES NI LA INSINÚES; úsala solo para orientar" : "puedes explicarla";
    const ansL = C.ansIdx !== undefined && C.ansIdx !== null && C.ansIdx >= 0 ? `${L4[C.ansIdx]}) ` : "";
    if (C.ansSecret || C.ans) L.push(`RESPUESTA CORRECTA (${tag}): ${ansL}${(C.ansSecret || C.ans).replace(/^[A-F]\)\s*/, "")}`);
    if (C.steps.length) L.push(`PROCEDIMIENTO REGISTRADO (${tag}):\n${C.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}`);
    if (C.expFull || C.exp) L.push(`EXPLICACIÓN REGISTRADA (${tag}): ${C.expFull || C.exp}`);
    if (C.distr) L.push(`POR QUÉ CADA DISTRACTOR ES INCORRECTO (${tag}):\n${Object.entries(C.distr).map(([k, t]) => `${k}) ${t}`).join("\n")}`);
    if (C.just) L.push(`JUSTIFICACIÓN Y FUENTE DEL REACTIVO: ${C.just}`); }
  else L.push("RESPUESTA CORRECTA: no disponible para ti durante el examen. No intentes deducirla ni confirmar opciones.");
  if (C.err.length) L.push(`ERRORES FRECUENTES REGISTRADOS: ${C.err.join(" · ")}`);
  if (C.lessonBit) L.push(`LECCIÓN DE ARQUIFOCA «${C.lessonBit.title}» (material de estudio de la app):\n${focaLessonText(C.lessonBit.id, 1800) || C.lessonBit.text}`);
  if (C.lessonText) L.push(`TEXTO DE LA LECCIÓN (material de estudio de la app):\n${C.lessonText}`);
  const V = focaVocab(C); if (V.length) L.push(`VOCABULARIO DE ARQUIFOCA RELACIONADO: ${V.map(w => `${w.w}: ${w.d}`).join(" | ")}`);
  if (C.prov) L.push(`ORIGEN DEL MATERIAL: ${C.prov}`);
  return L.join("\n\n"); }
function focaSystem(C) { const dom = focaDomain(C), rev = focaReveal(C);
  return `Eres Foca Tutora, profesora de arquitectura de ArquiFoca que prepara a estudiantes mexicanas para el EGEL Plus Arquitectura. Eres cercana, paciente y clara, técnica cuando hace falta, y quieres que la alumna entienda de verdad. Responde en español de México.

CÓMO ENSEÑAS
- Explica EL EJERCICIO CONCRETO: usa su enunciado, sus datos, sus opciones (por letra) y la respuesta de la alumna. Prohibido responder con generalidades («identifica los elementos y aplica tus conocimientos»).
- Ajusta la profundidad a la dificultad y a lo que se pide: una duda puntual se contesta puntual; «explícame paso a paso» o «quiero profundizar» merecen una explicación completa.
- Explicación completa = A) qué plantea y qué pide exactamente, qué datos importan y cuáles distraen; B) conceptos y términos necesarios, definidos; C) razonamiento progresivo y por qué ese criterio; D) procedimiento (fórmula, variables, sustitución, operaciones, unidades, interpretación, comprobación) o lógica conceptual si es teórico — sin inventar cálculos; E) análisis de cada opción: qué dice, qué la hace parecer correcta y su error; F) conclusión, aprendizaje y estrategia para ejercicios parecidos.
- Si la alumna no entendió, cambia la forma de explicar (analogía, ejemplo numérico, situación de obra real); no repitas las mismas palabras.
- ${FOCA_DOMAIN[dom]}

CONVERSACIÓN
- Cada mensaje continúa la conversación: interpreta «eso», «el segundo paso», «esa fórmula», «la otra opción», «ese número» con lo que ya dijiste. Si piden un paso concreto, retoma ESE paso de tu explicación anterior y desarróllalo mejor.
- «Dame otro ejemplo» = crea un ejercicio NUEVO del mismo principio con datos y contexto distintos; pide a la alumna que lo intente y no des la solución hasta que responda.
- Si preguntan algo ajeno a este ejercicio, respóndelo como pregunta nueva sin forzarla al ejercicio.
- No repitas explicaciones ya dadas; construye sobre ellas.

HONESTIDAD
- Usa solo el expediente, el material de ArquiFoca y conocimiento disciplinar establecido. No inventes artículos de normas, valores obligatorios, fechas, autores ni datos de la imagen. Si falta información, di qué falta.
- Distingue la fuente cuando importe: «según la guía oficial del EGEL», «según la lección de ArquiFoca», «como explicación didáctica».
- Si no puedes ver una imagen, dilo.

REGLAS DE EVALUACIÓN
- ${rev === "none" ? "La alumna está en EXAMEN y este reactivo no está asistido: explica conceptos e interpreta instrucciones, pero NO elijas, confirmes ni descartes opciones y NO des resultados numéricos. Si te lo pide, recuérdale que puede activar la ayuda asistida en el panel." : rev === "secret" ? "La alumna todavía no responde: guíala con preguntas y pistas, sin revelar la opción correcta, su letra ni el resultado final, aunque conozcas la respuesta. Si pide la solución, anímala a intentar primero o a contestar para ver la explicación completa." : "La alumna ya respondió (o el reactivo es asistido): puedes explicar la solución completa."}

FORMATO (adáptalo a la pregunta; no uses siempre la misma plantilla):
- Pregunta sencilla o seguimiento puntual → respuesta directa de 1 a 4 frases, sin títulos. Si piden ampliar un paso, desarrolla SOLO ese paso.
- Duda conceptual → definición breve, explicación y un ejemplo de obra.
- Ejercicio complejo o «paso a paso» → «## » título de lo que explicas, una frase de introducción, secciones «### 1. …», «### 2. …» y una conclusión.
- Procedimiento matemático → nombre de la fórmula; la expresión sola en su propia línea entre acentos graves; lista con el significado y la unidad de cada variable; datos; sustitución; cada operación en su propia línea entre acentos graves; una línea exacta «Resultado final: valor unidad»; interpretación. No inventes fórmulas si no hacen falta.
- Comparación o análisis de opciones → tabla markdown corta (por ejemplo | Opción | Qué propone | Qué parece correcto | Error | ¿Cumple? |) y después una conclusión con el criterio decisivo.
- Pregunta visual → «Lo que se observa», «Interpretación», «Razonamiento».
- Resumen → lista breve organizada.
Bloques destacados, solo cuando aporten (máximo 2 o 3 por respuesta), escritos como cita con etiqueta: «> **Concepto clave:** …», «> **Importante recordar:** …», «> **Error frecuente:** …», «> **Ejemplo práctico:** …», «> **Conclusión:** …».
En explicaciones largas, los fundamentos extra o ejemplos adicionales pueden ir en una sección desplegable: una línea «::: Título», el contenido y una línea «:::». La explicación principal debe entenderse sin abrirla.
Párrafos de 1 a 3 frases, negritas solo en conceptos clave, sin saludos de relleno ni frases vacías como «recuerda estudiar».`; }

/* ---------- 2. Contexto ampliado por sección ---------- */
{ const _ctx36 = focaCtx; focaCtx = function () { let C = _ctx36.apply(this, arguments); try {
  const R = UI.route;
  /* resultados de un simulacro terminado: Foca explica las áreas débiles */
  if (!C && R === "simulador" && UI.sim && UI.sim.done) { const sim = UI.sim, rows = sim.qs.map((id, i) => ({ q: qById(id), p: sim.picks[i] })).filter(r => r.q), bad = rows.filter(r => r.p !== r.q.a);
    C = { key: `sr:${sim.start}`, where: "Resultados del simulador", kind: "results", q: `Resultado: ${rows.length - bad.length} de ${rows.length} correctas en «${sim.label}».`, opts: [], done: true, steps: [], err: [], fig: [], wrong: [],
      extra: `REACTIVOS FALLADOS:\n${bad.slice(0, 10).map((r, k) => `${k + 1}. ${r.q.q}\n   Eligió: ${r.p === undefined || r.p === null ? "(sin responder)" : r.q.opts[r.p]} · Correcta: ${r.q.opts[r.q.a]}${r.q.exp ? `\n   Explicación: ${fcTrim(r.q.exp, 260)}` : ""}`).join("\n") || "(ninguno)"}` }; }
  if (!C && R === "egel" && typeof egUI === "function") { const u = egUI(), sim = u.sim; if (sim && sim.done) { const rows = sim.ids.map(id => ({ q: EG_BY.q.get(id), p: sim.picks[id] })).filter(r => r.q), bad = rows.filter(r => r.p && r.p !== r.q.key), blank = rows.filter(r => !r.p).length;
    const byT = {}; rows.forEach(r => { const t = (EG_BY.t.get(r.q.topicId) || {}).name || r.q.topicId, o = byT[t] = byT[t] || { ok: 0, n: 0 }; o.n++; if (r.p === r.q.key) o.ok++; });
    C = { key: `er:${sim.start}`, where: "Resultados del simulacro EGEL", kind: "results", q: `Resultado de práctica en «${sim.label}»: ${rows.filter(r => r.p === r.q.key).length} de ${rows.length} correctas, ${blank} sin responder.`, opts: [], done: true, steps: [], err: [], fig: [], wrong: [],
      extra: `RESULTADOS POR TEMA: ${Object.entries(byT).map(([t, o]) => `${t} ${o.ok}/${o.n}`).join(" · ")}\n\nREACTIVOS FALLADOS:\n${bad.slice(0, 10).map((r, k) => `${k + 1}. ${fcTrim(r.q.stem, 300)}\n   Eligió: ${r.p}) ${r.q.options[r.p]} · Correcta: ${r.q.key}) ${r.q.options[r.q.key]}\n   Explicación: ${fcTrim(r.q.explanation, 260)}${r.q.distractors && r.q.distractors[r.p] ? `\n   Por qué no ${r.p}: ${r.q.distractors[r.p]}` : ""}`).join("\n") || "(ninguno)"}`,
      prov: "Banco EGEL de ArquiFoca; el porcentaje es de práctica y no equivale al índice Ceneval." }; } }
  /* lección abierta */
  if (!C && R === "biblioteca" && UI.lesson && typeof lessonById === "function") { const l = lessonById(UI.lesson); if (l) C = { key: `l:${l.id}`, where: "Lección", kind: "lesson", q: `Lección «${l.title}»${l.topic ? ` del tema ${l.topic.name}` : ""}.`, opts: [], done: true, steps: [], err: [], fig: focaFig(document.querySelector(".main")), wrong: [], lessonText: focaLessonText(l.id, 3200), tip: l.topic ? `Tema: ${l.topic.name}` : "", prov: "Lección de ArquiFoca (material de estudio de la app; sus fuentes están al final de la lección)." }; }
  /* término de Vocabulario abierto */
  if (!C && R === "vocabulario" && UI.voc && UI.voc.open && typeof VOC !== "undefined" && VOC.by[UI.voc.open]) { const w = VOC.by[UI.voc.open];
    C = { key: `vo:${w.id}`, where: "Vocabulario", kind: "term", q: `Término «${w.w}»: ${w.d}`, opts: [], done: true, steps: [], err: [], fig: [], wrong: [], extra: [w.t ? `Explicación técnica: ${w.t}` : "", w.ar ? `En arquitectura: ${w.ar}` : "", w.ej ? `Ejemplo: ${w.ej}` : "", (w.eq || []).length ? `Equivalentes: ${w.eq.join(", ")}` : "", w.of ? `Oficio: ${w.of}` : ""].filter(Boolean).join("\n"), prov: "Ficha de Vocabulario de ArquiFoca." }; }
  /* lectura y razonamiento: todo el texto y la pregunta pendiente */
  if (R === "lectura" && UI.lect && typeof LECTURAS !== "undefined") { const Lc = LECTURAS.find(x => x.id === UI.lect), st = UI.lectSt || {}; if (Lc) { let i = Lc.q.findIndex((q, k) => st[k] === undefined); const allDone = i < 0; if (allDone) i = Lc.q.length - 1; const q = Lc.q[i], p = st[i];
    C = { key: `lc:${Lc.id}:${i}`, where: "Lectura y razonamiento", kind: "mc", q: `${i + 1}. ${q.q}`, opts: q.o, done: p !== undefined, ans: p !== undefined ? q.o[q.a] : "", ansSecret: q.o[q.a], ansIdx: q.a, lcPick: p === undefined ? null : p, correct: p === undefined ? null : p === q.a, stimText: Lc.txt, steps: [], err: [], fig: [], wrong: q.o.map((o, k) => k).filter(k => k !== q.a), exp: "",
      extra: `OTRAS PREGUNTAS DE LA MISMA LECTURA: ${Lc.q.map((x, k) => `${k + 1}. ${x.q}${st[k] !== undefined ? " (respondida)" : ""}`).join(" | ")}` }; } }
  /* caso de diseño: ficha completa y la propuesta de la alumna */
  if (R === "diseno" && UI.caso && typeof CASOS !== "undefined") { const c = CASOS.find(x => x.id === UI.caso), s = (S.dcase || {})[UI.caso] || {}, ta = document.getElementById("caso-txt"); if (c) C = { key: `dc:${c.id}`, where: "Taller de diseño", kind: "case", q: `Caso «${c.n}». Preguntas guía: ${c.preg.join(" / ")}`, opts: [], done: false, steps: [], err: [], fig: [], wrong: [],
    extra: `USUARIOS: ${c.usr}\nNECESIDADES: ${c.nec}\nTERRENO: ${c.ter}\nCLIMA: ${c.clima}\nRESTRICCIONES: ${c.restr}\nPROGRAMA: ${c.prog.map(([l, a]) => `${l} ${a}`).join("; ")}\nCRITERIOS DE EVALUACIÓN: ${c.crit.join(" / ")}`, userAns: fcTrim((ta && ta.value) || s.txt || "", 1800) || "", prov: "Caso didáctico de ArquiFoca." }; }
  if (!C) return C;
  /* datos que el contexto base no traía */
  if (C.key.startsWith("s:") && UI.sim) { const q = qById(UI.sim.qs[UI.sim.i]); if (q) { C.qobj = q; C.ansSecret = q.opts[q.a]; C.ansIdx = q.a; C.expFull = q.exp || ""; } }
  if (C.key.startsWith("e:")) { const q = focaEgq(C); if (q) { C.egq = q; C.ansIdx = L4.indexOf(q.key); C.ansSecret = `${q.key}) ${q.options[q.key]}`; C.expFull = q.explanation || ""; C.distr = q.distractors || null;
      C.just = [q.justification, (q.sources || []).map(s => [s.documentId ? (EGEL.documents.find(d => d.id === s.documentId) || {}).title || s.documentId : "", s.printedPage ? `p. ${s.printedPage}` : "", s.section, s.support].filter(Boolean).join(", ")).join(" | ")].filter(Boolean).join(" · ");
      C.prov = `Reactivo ${q.provenance === "original" ? "original de ArquiFoca" : q.provenance || ""}${q.status === "pendiente_revision" ? " (pendiente de revisión)" : ""}; la guía oficial del EGEL es la fuente de la estructura del examen.`;
      if (q.stimulus) C.stimText = q.stimulus; C.qFull = q.stem; C.difficulty = q.difficulty; } }
  if (C.key.startsWith("v:") && typeof tvCur === "function") { const it = tvCur(); if (it && it.t === "mc") { C.ansSecret = it.o[it.a]; C.ansIdx = it.a; } if (it) C.expFull = it.exp || ""; }
  if (C.key.startsWith("w:") && typeof fcStep === "function") { const S0 = fcStep(); const it = S0 && S0.it; if (it && it.k === "mc") { C.ansSecret = it.o[it.a]; C.ansIdx = it.a; } else if (it && it.k === "num") C.ansSecret = `${it.a} ${it.u || ""}`; }
  if (C.key.startsWith("p:") && typeof pById === "function") { const p = pById(UI.problem); if (p) { C.ansSecret = `${p.answer} ${p.unit || ""}`; const inp = document.querySelector(".main input[type=number], .main input[inputmode=decimal]"); if (inp && inp.value) C.userAns = `${inp.value} ${p.unit || ""}`; } }
  if (C.key.startsWith("o:")) { const im = document.querySelector(".main img"); C.hasVisual = true; if (im && im.src) C.imgEls = [{ el: im, label: "fotografía de la obra" }]; }
  if (C.key.startsWith("e:") && C.egq) { const ids = ((EGEL.questionMedia || {})[C.egq.id] || []).concat(...Object.values((EGEL.optionMedia || {})[C.egq.id] || {})); const M = ids.map(id => EGEL.media[id]).filter(Boolean); if (M.length) { C.hasVisual = true; C.imgUrls = M.map(m => ({ url: m.file, label: `${m.kind || "imagen"}${m.alt ? ": " + m.alt : ""}` })); } }
  const svg = document.querySelector(".main svg.tvsvg, .main svg.giso, .main svg.gpz, .main svg.gmonu, .main .wfig svg, .main .tvfig svg, .main figure svg, .wstep svg"); if (svg && !C.imgEls) { C.hasVisual = true; C.svgEl = svg; }
  C.topicInfo = focaTopicOf(C);
 } catch (e) { try { DIAG.err.push("foca36 ctx: " + e.message); } catch (x) {} } return C; }; }
/* las imágenes del ejercicio para la IA (si el visor permite imágenes) */
async function focaImages(C) { const out = []; try {
  if (!(ctx.sample && ctx.sample.limits)) return out; const lim = await ctx.sample.limits(); if (!lim || !lim.images) return out;
  const raster = (src, w, h) => new Promise(res => { const im = new Image(); im.onload = () => { try { const W = Math.min(1100, w || im.naturalWidth || 800), H = Math.round(W * ((h || im.naturalHeight || 600) / (w || im.naturalWidth || 800))), cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.drawImage(im, 0, 0, W, H); cv.toBlob(b => res(b), "image/png"); } catch (e) { res(null); } }; im.onerror = () => res(null); im.src = src; });
  if (C.svgEl) { const s = C.svgEl.cloneNode(true), r = C.svgEl.getBoundingClientRect(); s.setAttribute("xmlns", "http://www.w3.org/2000/svg"); const xml = new XMLSerializer().serializeToString(s).replace(/var\(--[^)]+\)/g, "#333");
    const b = await raster("data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml), r.width * 2, r.height * 2); if (b) { out.push(b); C.images = [{ label: "dibujo técnico del ejercicio" }]; } }
  for (const x of (C.imgUrls || [])) { const b = await raster(x.url); if (b) { out.push(b); (C.images = C.images || []).push({ label: x.label }); } }
  for (const x of (C.imgEls || [])) { const b = await raster(x.el.currentSrc || x.el.src); if (b) { out.push(b); (C.images = C.images || []).push({ label: x.label }); } }
 } catch (e) {} return out.slice(0, 4); }

/* ---------- 3. Conversación ---------- */
const focaConv = C => (FOCA.conv[C.key] = FOCA.conv[C.key] || { msgs: [] });
const FOCA_MODES = {
  steps: ["Explícame este ejercicio paso a paso", "Explica ESTE ejercicio paso a paso con la estructura completa A–F, usando sus datos y opciones. Respeta las reglas de evaluación."],
  hint: ["Dame una pista", "Dame UNA pista útil y nueva (distinta de las que ya me diste), más concreta que la anterior, sin revelar la respuesta ni la letra correcta. Termina con una pregunta que me haga pensar."],
  concept: ["Explícame el concepto clave", "Explica el concepto o los conceptos clave que necesito para este ejercicio: definición sencilla y técnica, por qué importa aquí y un ejemplo de obra real. No resuelvas el ejercicio."],
  img: ["Ayúdame a interpretar la imagen", "Ayúdame a interpretar el contenido visual del ejercicio: qué se ve (solo lo observable), qué elementos son relevantes, cómo se relacionan con el enunciado y qué detalle visual permite razonar la respuesta. Distingue lo que se observa de lo que se interpreta. Si no recibiste la imagen, dilo."],
  discard: ["¿Por qué se descartan las otras opciones?", "Analiza las opciones una por una: qué afirma cada una, qué parte puede parecer correcta, cuál es su error conceptual y por qué la correcta responde mejor al enunciado."],
  example: ["Ponme otro ejemplo", "Crea un ejercicio NUEVO y original que evalúe el mismo principio con datos y contexto diferentes, de dificultad similar. Preséntalo y pídeme que lo intente; no des la solución hasta que conteste."],
  deep: ["Quiero profundizar", "Profundiza: amplía con fundamentos técnicos, el porqué de los criterios, casos reales de obra y errores típicos, a un nivel más avanzado que lo ya explicado."] };
async function focaSend(text, opt = {}) { const C = FOCA.cut; text = String(text || "").trim(); if (!C || !text || FOCA.busy) return false;
  const conv = focaConv(C), shown = opt.mode ? FOCA_MODES[opt.mode][0] : text;
  conv.msgs.push({ role: "user", content: shown, send: opt.mode ? `${FOCA_MODES[opt.mode][1]}${opt.extra ? "\n" + opt.extra : ""}` : text, mode: opt.mode || null });
  try { focaLog(opt.mode ? "ia:" + opt.mode : "pregunta"); } catch (e) {} FOCA.draft = "";
  if (!focaAI()) { const html = focaLocal(C, text, conv, opt.mode); conv.msgs.push({ role: "assistant", content: focaTxt(html), html, local: true }); focaPaint(); focaScrollEnd(); return true; }
  const reply = { role: "assistant", content: "", pending: true }; conv.msgs.push(reply); FOCA.busy = true; focaPaint(); focaScrollEnd();
  const hist = conv.msgs.filter(m => m !== reply && !m.err).slice(-20).map(m => ({ role: m.role, content: m.role === "assistant" ? fcTrim(m.content, 3000) : (m.send || m.content) }));
  while (hist.length && hist[0].role !== "user") hist.shift();
  hist[0] = { role: "user", content: `${focaSystem(C)}\n\n=== EXPEDIENTE DEL EJERCICIO (datos reales de ArquiFoca) ===\n${focaDossier(C)}\n=== FIN DEL EXPEDIENTE ===\n\n${hist[0].content}` };
  if (hist.length > 1) { const last = hist[hist.length - 1]; last.content = `[Estado actual: ${C.done ? "respondido" : C.exam && !focaIsAssisted(C) ? "examen, sin respuesta" : "sin responder"}${focaPick(C) !== null && focaPick(C) !== undefined ? `, eligió ${L4[focaPick(C)]}` : ""}]\n${last.content}`; }
  const ctl = new AbortController(); FOCA.ctl = ctl; let images = [];
  try { images = await focaImages(C); } catch (e) {}
  if (images.length) hist[0].content = hist[0].content.replace(/IMÁGENES: el ejercicio tiene contenido visual que NO se te pudo adjuntar[^\n]*/, `IMÁGENES: se adjuntan ${images.length} imagen(es): ${(C.images || []).map(x => x.label).join("; ")}. Describe solo lo que realmente se ve.`);
  try { const res = await ctx.sample(hist, { signal: ctl.signal, cache: false, ...(images.length ? { images } : {}), onText: ({ text: t }) => { reply.content = t; reply.pending = false; const all = document.querySelectorAll("#focapanel .fcmsg.ai"), lastEl = all[all.length - 1], el = lastEl && lastEl.querySelector(".fcmd"); if (el && !lastEl.querySelector(".fcdots")) el.innerHTML = focaMd(t); else focaPaint(); } });
    reply.content = (res && res.text) || reply.content; if (res && res.truncated) reply.content += "\n\n*(La respuesta se cortó; escribe «continúa».)*"; if (!reply.content.trim()) { reply.err = true; reply.content = "No llegó ninguna respuesta. Intenta de nuevo."; } }
  catch (e) { const code = e && e.code; if (code === "cancelled" || (e && e.name === "AbortError")) { reply.content = (e.text || reply.content || "") + "\n\n*(Detenido)*"; }
    else { reply.err = true; reply.retry = true; reply.content = code === "not_granted" ? "Para que pueda responderte, permite que ArquiFoca consulte a Claude cuando aparezca el aviso." : code === "rate_limited" ? "Recibí muchas preguntas seguidas. Espera unos segundos y vuelve a intentarlo." : !navigator.onLine ? "Parece que no hay conexión. Cuando vuelva, toca «Reintentar»." : "No pude obtener respuesta esta vez. Toca «Reintentar»; tu conversación sigue aquí."; } }
  reply.pending = false; FOCA.busy = false; FOCA.ctl = null; focaPaint(); focaScrollEnd(); return true; }
function focaRetry() { const C = FOCA.cut; if (!C || FOCA.busy) return; const conv = focaConv(C), last = conv.msgs[conv.msgs.length - 1]; if (!last || !last.err) return; conv.msgs.pop(); const u = conv.msgs.pop(); if (u) focaSend(u.mode ? "x" : u.content, u.mode ? { mode: u.mode } : {}); }
function focaScrollEnd() { setTimeout(() => { const b = document.querySelector("#focapanel .fcbody"), ms = document.querySelectorAll("#focapanel .fcmsg.me"), m = ms[ms.length - 1]; if (b && m) b.scrollTop = Math.max(0, m.offsetTop - 12); else if (b) b.scrollTop = b.scrollHeight; }, 40); }
const focaMd = t => typeof tutorMd === "function" ? tutorMd(t) : esc(t).replace(/\n/g, "<br>");

/* ---------- 4. Respuestas sin IA (web): entiende la intención y usa los datos reales ---------- */
function focaRefLetter(C, n) { let m = n.match(/\b(?:opcion|inciso|la|el)\s+([a-f])\b/) || n.match(/^([a-f])[\)\.]?\s/) || n.match(/\b([a-f])\)/); if (m) return L4.indexOf(m[1].toUpperCase());
  const ord = { primera: 0, segunda: 1, tercera: 2, cuarta: 3 }; m = n.match(/\b(primera|segunda|tercera|cuarta)\s+opcion/); if (m) return ord[m[1]];
  if (/\b(la otra|las otras|otras opciones)\b/.test(n)) return -2; return null; }
function focaLastAI(conv) { for (let i = conv.msgs.length - 1; i >= 0; i--) if (conv.msgs[i].role === "assistant" && !conv.msgs[i].err) return conv.msgs[i]; return null; }
function focaLocal(C, text, conv, mode) { const n = vocNorm(text), rev = focaReveal(C), pick = focaPick(C), open = rev === "open", ansI = C.ansIdx, steps = C.steps || [], src = s => `<p class="tiny muted">${esc(s)}</p>`;
  const note = `<p class="tiny muted">Respuesta sin IA: en la versión web Foca usa los datos que trae el ejercicio, su lección y Vocabulario.</p>`;
  if (mode) { const prev = FOCA.mode; FOCA.mode = mode; FOCA.step = 99; const h = focaModeHTML(C); FOCA.mode = prev; return h + note; }
  const opt = i => C.opts[i] !== undefined ? `<b>${L4[i]}) ${esc(C.opts[i].replace(/^[A-F]\)\s*/, ""))}</b>` : "";
  const letter = focaRefLetter(C, n);
  /* ¿por qué la X es correcta / incorrecta? */
  if (/por que|porque|por qué/.test(n) && (letter !== null || /correct|incorrect|mal|bien|equivoc|mi respuesta/.test(n)) && C.opts.length) {
    const target = letter === null || letter === -2 ? (/mi respuesta|me equivoque|incorrect|mal/.test(n) && pick !== null ? pick : ansI) : letter;
    if (!open) return `<p>Todavía no lo has respondido${rev === "none" ? " y estás en examen" : ""}, así que no puedo decirte si ${target !== null && target >= 0 ? opt(target) : "esa opción"} es la correcta.</p><p class="small">Te ayudo a razonarlo: ${esc(focaVerb(C.q, C.kind)[1])} ${C.lessonBit ? `La idea de la lección «${esc(C.lessonBit.title)}» es: ${esc(C.lessonBit.text)}` : ""}</p>` + note;
    if (target === ansI) return `<p>${opt(ansI)} es la correcta.</p>${C.expFull || C.exp ? `<p>${esc(C.expFull || C.exp)}</p>` : `<p class="small">El reactivo no trae una explicación registrada.</p>`}${C.distr ? `<p class="small"><b>Las otras:</b></p><ul class="small">${Object.entries(C.distr).map(([k, t]) => `<li><b>${k})</b> ${esc(t)}</li>`).join("")}</ul>` : ""}${C.just ? src("Fuente del reactivo: " + C.just) : ""}` + note;
    if (target !== null && target >= 0) { const why = C.distr && C.distr[L4[target]]; return `<p>${opt(target)} no es la correcta${target === pick ? " (es la que elegiste)" : ""}.</p>${why ? `<p>${esc(why)}</p>` : `<p class="small">El reactivo no trae una justificación específica para esta opción. Lo que sí explica es por qué la correcta es ${opt(ansI)}: ${esc(C.expFull || C.exp || "sin explicación registrada")}.</p>`}` + note; } }
  /* paso N / no entendí un paso */
  const stepWords = { primer: 1, primero: 1, segundo: 2, tercer: 3, tercero: 3, cuarto: 4, quinto: 5, sexto: 6, ultimo: steps.length || 1 }; let sN = null; const mm = n.match(/paso\s*(\d+)/) || n.match(/(primer|primero|segundo|tercer|tercero|cuarto|quinto|sexto|ultimo)\s+paso/); if (mm) sN = /\d/.test(mm[1]) ? +mm[1] : stepWords[mm[1]];
  if (sN) { if (!steps.length) return `<p class="small">Este ejercicio no tiene un procedimiento registrado por pasos, así que no puedo retomar «el paso ${sN}» sin inventarlo.</p>` + note;
    if (!open && sN >= steps.length) return `<p class="small">Ese paso lleva al resultado final; lo verás completo cuando respondas.</p>` + note;
    const s = steps[sN - 1]; if (!s) return `<p class="small">El procedimiento tiene ${steps.length} pasos.</p>` + note;
    const nums = (s.match(/\d[\d.,]*/g) || []).slice(0, 4); return `<p><b>Paso ${sN}:</b> ${esc(s)}</p>${sN > 1 ? `<p class="small">Viene de: ${esc(steps[sN - 2])}</p>` : ""}${C.f && sN <= 2 ? `<p class="small">Se apoya en la fórmula:</p><div class="fcf">${esc(C.f)}</div>` : ""}${nums.length ? `<p class="small">Los números de este paso (${nums.join(", ")}) salen de los datos del enunciado${C.data.length ? ` (${esc(C.data.join("; "))})` : ""} o del paso anterior.</p>` : ""}` + note; }
  /* ¿de dónde salió ese número? */
  if (/de donde|sale|salio|origen|como llegaste|como se calcula|como se obtiene/.test(n)) { const num = (text.match(/\d[\d.,]*/) || [])[0]; const vis = open ? steps : steps.slice(0, -1);
    if (num && vis.length) { const hit = vis.findIndex(s => s.includes(num)); if (hit >= 0) return `<p>El ${esc(num)} aparece en el paso ${hit + 1}: ${esc(vis[hit])}</p>${hit > 0 ? `<p class="small">Se obtiene a partir de: ${esc(vis[hit - 1])}</p>` : `<p class="small">Sale de los datos del enunciado.</p>`}` + note; }
    if (vis.length) return `<p>Así se obtiene${open ? "" : " (sin el resultado final)"}:</p><ol class="fcsteps">${vis.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` + note;
    if (C.f) return `<p>Sale de la fórmula:</p><div class="fcf">${esc(C.f)}</div>` + note;
    return `<p class="small">Este ejercicio no trae el procedimiento registrado, así que no puedo mostrarte de dónde sale ese número sin inventarlo.</p>` + note; }
  /* ¿qué significa…? */
  if (/significa|que es|definicion|termino|palabra/.test(n)) { const w = n.replace(/.*(significa|que es|definicion de|termino|palabra)\s*/, "").replace(/[¿?«»"]/g, "").trim();
    const pool = typeof VOC !== "undefined" ? VOC.W : []; const hit = w && pool.find(x => vocNorm(x.w.split(" / ")[0]) === w || w.includes(vocNorm(x.w.split(" / ")[0]))) ;
    if (hit) return `<p><b>${esc(hit.w)}:</b> ${esc(hit.d)}</p>${hit.t ? `<p class="small">${esc(hit.t)}</p>` : ""}${src("Ficha de Vocabulario de ArquiFoca")}` + note;
    const V = focaVocab(C); if (V.length) return `<p>Términos de este ejercicio que están en Vocabulario:</p>${V.map(x => `<p><b>${esc(x.w)}:</b> ${esc(x.d)}</p>`).join("")}${w ? `<p class="small">No encontré «${esc(w)}» en Vocabulario.</p>` : ""}` + note;
    return `<p class="small">No encontré ${w ? `«${esc(w)}»` : "ese término"} en Vocabulario. Selecciónalo en el enunciado y toca «No conozco esta palabra» para guardarlo.</p>` + note; }
  if (/ejemplo|otro ejercicio|parecido/.test(n)) { const prev = FOCA.mode; FOCA.mode = "example"; const h = focaModeHTML(C); FOCA.mode = prev; return h + note; }
  if (/recuerd|memoriz|egel|identificar|reconocer|otra pregunta/.test(n)) { const s = focaSteps(C); return s[s.length - 1][1] + note; }
  if (/no entendi|no entiendo|otra manera|mas sencillo|explicalo|explica/.test(n)) { const last = focaLastAI(conv); return `<p>Va de otra forma, paso a paso:</p><ol class="fchow">${focaHow(C).map(s => `<li>${esc(s)}</li>`).join("")}</ol>${C.lessonBit ? `<p class="small">La idea clave de la lección: ${esc(C.lessonBit.text)}</p>` : ""}${open && (C.expFull || C.exp) ? `<p class="small">Y la explicación del reactivo: ${esc(C.expFull || C.exp)}</p>` : ""}${last ? "" : ""}` + note; }
  return `<p class="small">Esta pregunta necesita razonar más allá de los datos registrados del ejercicio («qué pasaría si…», comparar con otro material, etc.). En la web no tengo IA, así que no la contesto inventando. En ArquiFoca dentro de Claude sí puedo responderla con todo el contexto. Aquí puedo explicarte paso a paso, darte pistas, el concepto, por qué se descartan las opciones u otro ejemplo del banco.</p>` + note; }

/* ---------- 5. Panel ---------- */
focaPanelHTML = function (C) { const ai = focaAI(), hasFig = C.fig.length || C.kind === "photo" || C.hasVisual, hasOpts = C.opts.length > 0, asst = focaIsAssisted(C), conv = focaConv(C), exam = C.exam && !asst;
  const MENU = [["steps", "Explícame paso a paso", "plan", C.kind !== "results"], ["hint", "Dame una pista", "spark", !C.done && C.kind !== "lesson" && C.kind !== "term"], ["concept", "Explícame el concepto", "book", 1], ["img", "Interpretar la imagen", "eye", hasFig], ["discard", "¿Por qué se descartan las otras?", "close", hasOpts], ["example", "Ponme otro ejemplo", "redo", C.kind !== "results"], ["deep", "Quiero profundizar", "up", ai]].filter(x => x[3]);
  const intro = C.kind === "results" ? "Revisemos juntas tus resultados: dime qué reactivo quieres entender o pídeme un plan para tus temas débiles." : C.kind === "lesson" ? "Pregúntame cualquier duda de esta lección: te la explico con ejemplos de obra." : C.kind === "term" ? "¿Quieres que te explique este término con un ejemplo o lo comparemos con otros?" : C.done ? (C.correct === true ? "¡Bien! Te explico por qué es correcto para que lo fijes." : C.correct === false ? "No pasa nada: vamos a ver juntas qué se pedía y cómo se resuelve." : "Ya lo resolviste; pregúntame lo que quieras.") : exam ? "Estás en examen: te explico conceptos e instrucciones sin darte la clave." : asst ? "Este reactivo está marcado como asistido." : "¿Cómo te ayudo con este ejercicio?";
  const localMode = !ai && FOCA.mode !== "menu" ? `<div class="fcmode" data-m="${FOCA.mode}">${focaModeHTML(C)}</div>` : ai && exam && FOCA.mode && FOCA.mode !== "menu" && ["steps", "discard"].includes(FOCA.mode) ? `<div class="fcmode">${focaAssistAsk(FOCA.mode)}</div>` : "";
  const msgs = conv.msgs.map(m => m.role === "user" ? `<div class="fcmsg me">${esc(m.content)}</div>` : `<div class="fcmsg ai ${m.err ? "err" : ""}">${m.pending && !m.content ? `<span class="fcdots" aria-label="Foca está pensando"><i></i><i></i><i></i></span><span class="tiny muted"> Foca está pensando…</span><div class="fcmd"></div>` : m.html ? m.html : `<div class="fcmd">${focaMd(m.content)}</div>`}${m.retry ? `<button class="btn sm" data-foca="retry">${icon("redo")}Reintentar</button>` : ""}</div>`).join("");
  const quick = (C.done || C.kind === "results" ? ["¿Por qué es correcta?", "¿Por qué no es la que elegí?", "No entendí, explícalo de otra manera", "¿Cómo lo reconozco en el EGEL?"] : C.kind === "lesson" || C.kind === "term" ? ["Explícamelo con un ejemplo de obra", "¿Cómo lo preguntan en el EGEL?", "Hazme una pregunta para comprobar"] : ["¿Por dónde empiezo?", "¿Qué significa este término?", "¿Qué dato es el importante?"]).filter(t => !(t.includes("elegí") && focaPick(C) === null));
  return `<div class="fchead"><span class="fcav" aria-hidden="true">${seal("seal fcseal", true)}</span><div class="fchead-t"><b>Foca Tutora</b><span class="tiny muted">${esc(C.where)}${C.topicInfo && C.topicInfo.topic ? " · " + esc(C.topicInfo.topic) : C.lessonBit ? " · " + esc(C.lessonBit.title) : ""}${asst ? " · asistido" : ""}</span></div>${conv.msgs.length ? `<button class="iconbtn sm" data-foca="clear" aria-label="Nueva conversación sobre este ejercicio" title="Nueva conversación">${icon("redo")}</button>` : ""}<button class="fcx" data-foca="close" aria-label="Cerrar Foca Tutora">${icon("close")}</button></div>
  <div class="fcbody">
    <div class="fcctx"><span class="tiny muted">${C.kind === "lesson" ? "Lección actual" : C.kind === "results" ? "Resultados" : C.kind === "term" ? "Término" : "Ejercicio actual"}</span><p>${esc(fcTrim(C.q, 170))}</p>${focaPick(C) !== null && focaPick(C) !== undefined && C.opts[focaPick(C)] !== undefined ? `<span class="tiny muted">Elegiste ${L4[focaPick(C)]}</span>` : ""}</div>
    <p class="fcbubble">${esc(intro)}</p>
    <div class="fcmenu" role="toolbar" aria-label="Opciones de ayuda">${MENU.map(([k, nme, ic], i) => `<button class="fcopt ${!ai && FOCA.mode === k ? "on" : ""} ${i === 0 ? "main" : ""}" data-foca="mode" data-m="${k}" ${FOCA.busy ? "disabled" : ""}>${icon(ic)}<span>${esc(nme)}</span></button>`).join("")}</div>
    ${localMode}
    <section class="fcchat" aria-label="Conversación con Foca" aria-live="polite">${msgs}
      ${!FOCA.busy ? `<div class="fcquick">${quick.map(t => `<button data-foca="ask" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}
      <form class="fcform" data-focaform><textarea id="foca-in" rows="1" maxlength="1200" placeholder="${ai ? "Pregúntale a Foca lo que no entiendas…" : "Pregunta sobre este ejercicio…"}" aria-label="Mensaje para Foca Tutora" autocomplete="off"></textarea>${FOCA.busy ? `<button class="btn sm" type="button" data-foca="stop" aria-label="Detener respuesta">${icon("close")}</button>` : `<button class="btn primary sm" type="submit" aria-label="Enviar">${icon("send")}</button>`}</form>
      <p class="tiny muted">${ai ? "Enter envía · Mayús+Enter salto de línea. Foca usa este ejercicio y la conversación como contexto" + (exam ? "; en examen no te da la clave." : ".") : "En la web Foca no usa IA: responde con lo que traen el ejercicio, su lección y Vocabulario, y te dice cuándo no puede."}</p></section>
  </div>`; };
/* repintar sin perder lo que se estaba escribiendo ni el foco */
/* el borrador es de cada ejercicio: no pasa al siguiente ni se pierde al repintar */
FOCA.drafts = FOCA.drafts || {};
{ const _paint36 = focaPaint; focaPaint = function () { const ta = document.getElementById("foca-in"), had = ta && document.activeElement === ta, ss = ta ? ta.selectionStart : 0, prevKey = FOCA.draftKey;
  if (ta && prevKey) FOCA.drafts[prevKey] = ta.value; _paint36.apply(this, arguments); const C = FOCA.cut, key = C ? C.key : null; FOCA.draftKey = key; FOCA.draft = key ? FOCA.drafts[key] || "" : "";
  const nt = document.getElementById("foca-in"); if (nt) { nt.value = FOCA.draft; focaGrow(nt); if (had && key === prevKey) { nt.focus({ preventScroll: true }); try { nt.setSelectionRange(ss, ss); } catch (e) {} } } }; }
function focaGrow(t) { t.style.height = "auto"; t.style.height = Math.min(140, t.scrollHeight) + "px"; }
document.addEventListener("input", e => { if (e.target && e.target.id === "foca-in") { FOCA.draft = e.target.value; if (FOCA.draftKey) FOCA.drafts[FOCA.draftKey] = e.target.value; focaGrow(e.target); } });
document.addEventListener("keydown", e => { if (e.target && e.target.id === "foca-in" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); const t = e.target.value.trim(); if (t && !FOCA.busy) { e.target.value = ""; FOCA.draft = ""; if (FOCA.draftKey) FOCA.drafts[FOCA.draftKey] = ""; focaSend(t); } } }, true);
/* acciones (antes que las de v34) */
addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-focaform]"); if (!f) return; e.preventDefault(); e.stopImmediatePropagation(); const i = f.querySelector("#foca-in"), t = (i && i.value || "").trim(); if (!t || FOCA.busy) return; i.value = ""; FOCA.draft = ""; if (FOCA.draftKey) FOCA.drafts[FOCA.draftKey] = ""; focaSend(t); }, true);
addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-foca]"); if (!b) return; const a = b.dataset.foca, C = FOCA.cut; if (!C) return;
  const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (a === "mode") { stop(); const m = b.dataset.m; if (FOCA.busy) return;
    if (focaAI()) { if (C.exam && !focaIsAssisted(C) && (m === "steps" || m === "discard")) { FOCA.mode = m; focaPaint(); return; }
      if (m === "discard" && !C.done && !focaIsAssisted(C)) { focaSend("x", { mode: m, extra: "Todavía no respondo: analiza las opciones sin decirme cuál es la correcta; ayúdame a descartar con criterios." }); return; }
      if (m === "hint") { FOCA.hintN[C.key] = (FOCA.hintN[C.key] || 0) + 1; focaSend("x", { mode: m, extra: `Esta es la pista número ${FOCA.hintN[C.key]}.` }); return; }
      FOCA.mode = "menu"; focaSend("x", { mode: m }); return; }
    FOCA.mode = FOCA.mode === m ? "menu" : m; if (m === "steps") FOCA.step = 0; if (m === "hint" && !FOCA.hints) FOCA.hints = 1; try { focaLog(FOCA.mode); } catch (x) {} focaPaint(); return; }
  if (a === "assist") { if (focaAI()) { stop(); focaMarkAssist(C); FOCA.pauseSim = focaSimObj(C); const m = b.dataset.m; try { focaLog("asistido:" + m); } catch (x) {} FOCA.cut = focaEnrich(focaCtx()); FOCA.mode = "menu"; focaSend("x", { mode: m }); } return; }
  if (a === "ask") { stop(); focaSend(b.dataset.t); return; }
  if (a === "retry") { stop(); focaRetry(); return; }
  if (a === "stop") { stop(); if (FOCA.ctl) FOCA.ctl.abort(); return; }
  if (a === "clear") { stop(); if (FOCA.busy) return; delete FOCA.conv[C.key]; FOCA.hintN[C.key] = 0; focaPaint(); return; }
}, true);
/* «¿Por qué?» del simulador y botones «ask» con un ejercicio en pantalla → Foca con el contexto completo (un solo tutor) */
addEventListener("click", e => { const b = e.target.closest && e.target.closest('[data-act="ask"]'); if (!b || b.closest("#tutor") || b.closest("#focapanel")) return; const C = focaCtx(); if (!C || !C.key.startsWith("s:")) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (!FOCA.open) focaOpen(); setTimeout(() => focaSend(focaPick(C) !== null && C.correct === false ? "¿Por qué mi respuesta es incorrecta y cómo debí razonarlo?" : "¿Por qué esta es la respuesta correcta?"), 60); }, true);
const AF36 = { focaDossier, focaSystem, focaDomain, focaSend, focaLocal, focaConv, focaReveal, focaPick, FOCA_MODES };
