/* ============ v34 · Lecciones profundizadas (fase 1 de la ampliación académica) ============
   Mismo formato de bloques que v30 (LZ). Cada afirmación lleva [n] → refs[n-1]. Origen marcado con ["tag", …].
   Fuentes: documentos del proyecto ArquiFoca (consulta 29 nov 2026). Lo que es deducción didáctica se marca como tal. */
Object.assign(LZR, {
  moreno: { t: "Moreno García, Francisco. Arcos y bóvedas (Monografías CEAC de la construcción), cap. I «Componentes del arco» y cap. II «Clases de arco y su trazado»", a: "Ediciones CEAC — documento del proyecto «Arcos y Bovedas Arquinube.pdf» (escaneado; texto leído con OCR)", url: "", tag: "DOCUMENTO COMPLEMENTARIO" },
  chingArco: { t: "Ching, F. D. K. Diccionario visual de arquitectura, 2a. ed., sección «Arco», p. 23 y siguiente", a: "Gustavo Gili, 2015 — documento del proyecto", url: "", tag: "DOCUMENTO COMPLEMENTARIO" },
  chingBov: { t: "Ching, F. D. K. Diccionario visual de arquitectura, 2a. ed., secciones «Bóveda» y contrafuertes (p. 28)", a: "Gustavo Gili, 2015 — documento del proyecto", url: "", tag: "DOCUMENTO COMPLEMENTARIO" },
  chingCup: { t: "Ching, F. D. K. Diccionario visual de arquitectura, 2a. ed., sección «Cúpula», p. 80", a: "Gustavo Gili, 2015 — documento del proyecto", url: "", tag: "DOCUMENTO COMPLEMENTARIO" },
  vent: { t: "Ventilación natural — Conceptos básicos (recopilación con fines educativos)", a: "YUSO Proyectos — documento del proyecto «Ventilacion Natural Arquinube.pdf». Compila a Koenigsberger et al., Viviendas y edificios en zonas cálidas y tropicales (Paraninfo, 1977); García y Fuentes, Viento y arquitectura (Trillas, 1987); Givoni (1962) y apuntes de M. Smith (UCR)", url: "", tag: "DOCUMENTO COMPLEMENTARIO" },
});
const LZ34 = {};
LZ34.l6 = { title: "Arcos y bóvedas", min: 16,
  body: [
    ["tag", "DOCUMENTO COMPLEMENTARIO"],
    ["p", "Un arco cierra por arriba un vano de forma que todas sus piezas trabajan a compresión y ninguna a tensión; las presiones que producen su peso y las cargas que recibe se transmiten a los apoyos de sus extremos [1]. Nació para salvar claros mayores que los que alcanzan piezas de piedra o ladrillo, materiales que casi no resisten tensión y, por eso, no pueden trabajar a flexión como una viga [1]."],
    ["h", "Partes del arco"],
    ["svg", '<svg viewBox="0 0 640 330" role="img" aria-label="Partes de un arco de medio punto"><g font-family="Inter,sans-serif" font-size="12"><rect x="60" y="240" width="95" height="80" fill="#D9DEE8" stroke="#6B7690"/><rect x="485" y="240" width="95" height="80" fill="#D9DEE8" stroke="#6B7690"/><g stroke="#4B5670" stroke-width="1.3"><path d="M155.0 240.0 L115.0 240.0 A205 205 0 0 1 127.4 169.9 L165.0 183.6 A165 165 0 0 0 155.0 240.0Z" fill="#E6DCFB"/><path d="M165.0 183.6 L127.4 169.9 A205 205 0 0 1 163.0 108.2 L193.6 133.9 A165 165 0 0 0 165.0 183.6Z" fill="#EEF1F6"/><path d="M193.6 133.9 L163.0 108.2 A205 205 0 0 1 217.5 62.5 L237.5 97.1 A165 165 0 0 0 193.6 133.9Z" fill="#EEF1F6"/><path d="M237.5 97.1 L217.5 62.5 A205 205 0 0 1 284.4 38.1 L291.3 77.5 A165 165 0 0 0 237.5 97.1Z" fill="#EEF1F6"/><path d="M291.3 77.5 L284.4 38.1 A205 205 0 0 1 355.6 38.1 L348.7 77.5 A165 165 0 0 0 291.3 77.5Z" fill="#C9D7F5"/><path d="M348.7 77.5 L355.6 38.1 A205 205 0 0 1 422.5 62.5 L402.5 97.1 A165 165 0 0 0 348.7 77.5Z" fill="#EEF1F6"/><path d="M402.5 97.1 L422.5 62.5 A205 205 0 0 1 477.0 108.2 L446.4 133.9 A165 165 0 0 0 402.5 97.1Z" fill="#EEF1F6"/><path d="M446.4 133.9 L477.0 108.2 A205 205 0 0 1 512.6 169.9 L475.0 183.6 A165 165 0 0 0 446.4 133.9Z" fill="#EEF1F6"/><path d="M475.0 183.6 L512.6 169.9 A205 205 0 0 1 525.0 240.0 L485.0 240.0 A165 165 0 0 0 475.0 183.6Z" fill="#E6DCFB"/></g><line x1="155" y1="262" x2="485" y2="262" stroke="#4B5670"/><line x1="155" y1="256" x2="155" y2="268" stroke="#4B5670"/><line x1="485" y1="256" x2="485" y2="268" stroke="#4B5670"/><text x="312" y="280" fill="#3A3F52">luz</text><line x1="320" y1="240" x2="320" y2="75" stroke="#E2474F" stroke-dasharray="4 3"/><text x="326" y="160" fill="#E2474F">flecha</text><line x1="105" y1="240" x2="535" y2="240" stroke="#8C92A6" stroke-dasharray="2 4"/><text x="303" y="27" fill="#2E6AE6" font-weight="600">clave</text><text x="70" y="230" fill="#7C4DF0" font-weight="600">salmer</text><text x="520" y="230" fill="#7C4DF0" font-weight="600">salmer</text><text x="88" y="290" fill="#3A3F52">estribo</text><text x="513" y="290" fill="#3A3F52">estribo</text><text x="260" y="120" fill="#2E6AE6">intradós</text><text x="440" y="60" fill="#7C4DF0">trasdós</text><text x="115" y="100" fill="#3A3F52">riñón</text><text x="400" y="85" fill="#3A3F52">dovela</text></g></svg>'],

    ["t", { h: ["Elemento", "Qué es"], r: [
      ["Estribos", "Macizos de fábrica entre los que se tiende el arco y que reciben su empuje [1]"],
      ["Arranques", "Puntos donde nace el arco; la línea que los une es la línea de arranque [1]"],
      ["Dovelas", "Piezas en forma de cuña que componen el arco; dos de sus caras apuntan al centro [1][2]"],
      ["Clave y contraclaves", "La clave es la dovela central; las contraclaves son las adyacentes a ella [1]. La clave se coloca al final y cierra el arco [2]"],
      ["Salmeres (almohadas)", "Dovelas de arranque; se apoyan en la imposta [1][2]"],
      ["Riñones", "Zonas intermedias del arco, entre arranques y clave [1]"],
      ["Tímpano o enjuta", "Fábrica que descansa sobre los riñones hasta la altura del trasdós de la clave [1]"],
      ["Intradós y trasdós", "Superficie inferior (cóncava) y superior del arco; el intradós también se llama sofito y el trasdós, extradós [1][2]"] ] }],
    ["h", "Dimensiones"],
    ["ul", ["Luz: distancia horizontal entre arranques [1].", "Flecha o sagita: altura del arco medida desde la línea de arranque [1][2].", "Peralte: exceso de la flecha sobre la semiluz [1].", "Espesor o canto: distancia entre intradós y trasdós; profundidad: dimensión perpendicular al plano del arco, que por lo general coincide con el ancho del muro [1]."]],
    ["f", "Peralte = flecha − luz / 2"],
    ["note", "AMPLIACIÓN DIDÁCTICA: la fórmula solo traduce la definición de peralte [1]. En un arco de medio punto la flecha es igual a la semiluz, por eso su peralte vale cero; un arco con flecha mayor que la semiluz es peraltado y uno con flecha menor es rebajado."],
    ["h", "Cómo trabaja: compresión y empuje"],
    ["p", "La línea de presiones pasa por las resultantes parciales de presión de cada sección del arco [1]. Para que no aparezca flexión, la curva de empujes debe coincidir con la directriz (la línea media) del arco [2]. Un arco funicular es el que, bajo su carga, solo sufre compresión axial: con carga uniforme a lo largo de su eje su forma es una catenaria invertida, y con carga uniforme en proyección horizontal, una parábola [2]."],
    ["p", "El arco convierte la carga vertical en fuerzas inclinadas que llegan a los apoyos; el empuje sobre cada apoyo es proporcional a la carga total y a la luz, e inversamente proporcional a la flecha [2]."],
    ["warn", "Error frecuente: pensar que el arco solo «carga hacia abajo». Siempre empuja también hacia los lados; si los apoyos ceden, el arco se abre. Por eso se contrarresta con estribos, contrafuertes, muros gruesos o tirantes [1][3]."],
    ["case", "Mismo claro, dos arcos", "Dos arcos salvan la misma luz con la misma carga: uno de medio punto y otro rebajado (menor flecha). ¿Cuál empuja más sobre sus apoyos?", "El rebajado. Según la relación de Ching, el empuje crece cuando la flecha disminuye [2]; con la misma luz y carga, menos flecha significa más empuje horizontal. (Deducción didáctica a partir de [2].)"],
    ["h", "Clases de arco según su intradós"],
    ["t", { h: ["Arco", "Rasgo que lo identifica"], r: [
      ["Adintelado", "Intradós plano. Si el dintel es de una pieza no es arco; lo es cuando se construye con dovelas cuyas juntas concurren a un centro [1]"],
      ["Rebajado o de segmento", "Arco de circunferencia menor que la semicircunferencia [1]"],
      ["De herradura", "Su curva continúa por debajo de la línea de centros; característico de la tradición islámica [1]"],
      ["Elíptico", "Su intradós es media elipse [1]"],
      ["Carpanel", "Parecido al elíptico, pero formado por arcos de circunferencia tangentes entre sí; se usa más que el elíptico porque sus centros se fijan con precisión en obra. Se clasifica por su número de centros (3, 5, 7…) [1]"],
      ["Rampante o botarel", "Carpanel asimétrico con los arranques a distinto nivel; se usa en contrafuertes y escaleras [1]"],
      ["Ojival (apuntado)", "Típico del gótico: dos arcos de circunferencia de radio mayor que la semiluz que se cortan en la clave; tiene variantes como equilátero, lanceolado, rebajado o peraltado [1]"] ] }],
    ["h", "De arco a bóveda"],
    ["p", "Una bóveda trabaja como un arco en tres dimensiones; por eso los muros longitudinales que la cargan se refuerzan con contrafuertes para equilibrar sus empujes [3]."],
    ["t", { h: ["Tipo", "Cómo se forma"], r: [
      ["Bóveda de cañón", "Sección transversal semicircular; también llamada cilíndrica [3]"],
      ["Bóveda por arista", "Intersección de dos bóvedas de cañón de ejes perpendiculares; forma aristones diagonales en el intradós [3]"],
      ["Bóveda nervada", "Se apoya en nervios curvos diagonales; la cuadripartida y la sexpartida son características del gótico [3]"],
      ["Bóveda de lunetos", "Intersección de dos bóvedas de distinta altura [3]"],
      ["Bóveda rampante", "Sus arranques están a distinta altura [3]"],
      ["Falsa bóveda", "Hiladas de piedra que sobresalen sucesivamente; aunque la superficie se suavice, no se produce el efecto de arco [3]"] ] }],
    ["ul", ["Arco toral o fajón: arco que sostiene la bóveda de una nave, perpendicular a su eje mayor [3].", "Contrafuerte: estructura adosada al muro para reforzar los puntos de mayor empuje [3].", "Arbotante: medio arco exterior que desvía los empujes horizontales de las bóvedas hacia los contrafuertes; el pináculo sobre el contrafuerte le añade peso [3]."]],
    ["h", "Cúpulas"],
    ["ul", ["Pechina: cada triángulo esférico que hace la transición de la planta cuadrada a la circular de la cúpula; la cúpula levantada sobre cuatro pechinas se llama bóveda vaída [4].", "Trompa: arco o acartelamiento en la esquina de una planta cuadrada para apoyar un octógono [4].", "Tambor: muro cilíndrico o poligonal, a menudo con ventanas, sobre el que se apoya la cúpula [4].", "Linternón y óculo: remate vidriado que da luz y ventilación, y abertura circular en la cúspide [4]."]],
    ["ex", "Cómo reconocerlos en una foto", "Primero mira el perfil del intradós (medio punto, rebajado, apuntado, herradura). Luego busca cómo se resuelven los empujes: muros gruesos y contrafuertes macizos, o arbotantes y pináculos. En cúpulas, ubica si hay tambor con ventanas y cómo se pasa del cuadrado al círculo (pechinas o trompas)."],
    ["sum", ["El arco trabaja a compresión y siempre produce empuje horizontal [1][2].", "Clave, contraclaves, salmeres y dovelas forman el arco; estribos e imposta lo sostienen [1][2].", "Peralte = flecha − semiluz; medio punto → peralte cero [1].", "A menor flecha, mayor empuje con la misma luz y carga [2].", "Bóveda = arco en tres dimensiones; los contrafuertes y arbotantes equilibran sus empujes [3]."]],
    ["chk", "Un arco tiene 4.00 m de luz y 2.60 m de flecha. ¿Es peraltado o rebajado y cuánto vale su peralte?", "Peraltado: peralte = 2.60 − 4.00/2 = 0.60 m (la flecha supera a la semiluz)."],
  ],
  key: ["Dovela", "Clave", "Salmer", "Flecha", "Peralte", "Empuje", "Contrafuerte", "Arbotante", "Pechina"],
  refs: lzRefs("moreno", "chingArco", "chingBov", "chingCup") };
LZ34.l10 = { title: "Ventilación natural", min: 14,
  body: [
    ["tag", "DOCUMENTO COMPLEMENTARIO"],
    ["p", "La ventilación natural renueva el aire interior solo con la acción del viento o con la diferencia de temperatura entre el punto de entrada y el de salida; no usa energía ni equipos mecánicos [1]."],
    ["h", "Para qué sirve: tres funciones"],
    ["t", { h: ["Función", "Qué hace"], r: [
      ["Aire fresco", "Da cantidad y calidad de aire; lo necesario depende del tipo de espacio, del número y actividad de los ocupantes y de los procesos que se hagan ahí [1]"],
      ["Enfriamiento estructural", "Enfría la construcción al cambiar aire interior por exterior, siempre que el exterior esté más frío; el aire actúa como portador de calor [1]"],
      ["Enfriamiento fisiológico", "El aire en movimiento sobre la piel aumenta la pérdida de calor por convección y acelera la evaporación [1]"] ] }],
    ["note", "Las dos primeras funciones se consideran «ventilación»; la tercera se trata aparte como «movimiento del aire» [1]."],
    ["h", "Dos motores"],
    ["ul", ["Diferencia de presión (viento): el viento crea presiones positivas en la fachada de barlovento y negativas (succión) en sotavento; el aire entra y sale por esa diferencia [1].", "Diferencia de temperatura (efecto chimenea): el aire caliente es menos denso y sube; para aprovecharlo se necesitan aberturas bajas de entrada y altas de salida [1]."]],
    ["h", "Criterios de diseño con viento"],
    ["ul", ["Sombra de viento: detrás de un obstáculo queda una masa de aire casi quieta; conviene no ubicar el edificio ni sus aberturas en ella [1].", "Vegetación, bardas y celosías pueden crear zonas de alta o baja presión alrededor de las aberturas [1].", "Orientación: aunque la mayor presión se da con el viento perpendicular a la fachada, Givoni (1962) encontró que con incidencia a 45° aumenta la velocidad media interior y el aire se distribuye mejor [1].", "Sin abertura de salida no hay movimiento eficaz de aire, aun con viento fuerte [1].", "La posición de la abertura de entrada domina el patrón del flujo; la de salida es secundaria. Una entrada a la altura del cuerpo mejora el enfriamiento de los ocupantes; una entrada alta lo reduce [1]."]],
    ["t", { h: ["Relación de aberturas", "Velocidad interior", "Volumen de aire"], r: [
      ["Entrada = salida", "Media", "Medio"],
      ["Entrada < salida", "Máxima", "Bajo"],
      ["Entrada > salida", "Mínima", "Alto"] ] }],
    ["p", "Con una entrada pequeña y una salida grande se obtiene la mayor velocidad del aire, en parte por el efecto Venturi; sirve para dirigir el aire a una zona. Con entrada grande la velocidad baja pero el caudal total sube; conviene cuando el viento cambia de dirección o se quiere ventilar todo el espacio [1]."],
    ["warn", "Error frecuente: creer que una ventana muy grande al frente basta. Sin salida, el cuarto se presuriza y casi no circula aire; además, una salida grande con entrada pequeña acelera el aire, no lo «frena» [1]."],
    ["h", "Dentro del espacio"],
    ["ul", ["Cada desvío del aire alrededor de muros o muebles le quita energía; varios recodos pueden detener una corriente de baja velocidad [1].", "Si se necesitan divisiones, mamparas abiertas abajo o arriba, o divisiones tipo persiana, dejan pasar el aire [1].", "Ventanas abatibles, celosías y aleros cambian la dirección del flujo: algunas lo mandan hacia arriba; las de giro reversible pueden dirigirlo hacia la zona habitable [1]."]],
    ["case", "Recámara en clima cálido húmedo", "Una recámara tiene una sola ventana grande en la fachada que recibe el viento dominante. ¿Qué cambio mejora más la ventilación?", "Abrir una salida en la fachada opuesta (ventilación cruzada). Sin salida no hay flujo eficaz [1]; si además se quiere aire más rápido sobre la cama, la entrada debe quedar a la altura del cuerpo y la salida puede ser mayor que la entrada [1]."],
    ["sum", ["Motores: viento (presión) y temperatura (efecto chimenea) [1].", "Sin salida no hay flujo [1].", "Entrada pequeña + salida grande = más velocidad; entrada grande = más caudal [1].", "La entrada define el patrón del flujo; su altura importa para el confort [1].", "Viento a 45° puede mejorar la distribución interior (Givoni, 1962) [1]."]],
    ["chk", "Para aprovechar el efecto chimenea, ¿dónde colocas las aberturas?", "Entradas bajas y salidas altas, porque el aire caliente sube al ser menos denso [1]."],
  ],
  key: ["Barlovento", "Sotavento", "Ventilación cruzada", "Efecto chimenea", "Sombra de viento", "Efecto Venturi"],
  refs: lzRefs("vent") };
/* aplica las lecciones a TOPICS y a LESSONS (que ya existe como copia) sin borrar la versión anterior */
(function lz34Apply() { for (const [id, L] of Object.entries(LZ34)) { const tp = TOPICS.find(t => t.lessons.some(l => l.id === id)); if (!tp) continue;
  const old = tp.lessons.find(l => l.id === id); if (!old.prev) old.prev = { body: old.body, key: old.key, src: old.src }; Object.assign(old, { title: L.title, min: L.min, body: L.body, key: L.key, refs: L.refs, deep: true });
  const cp = LESSONS.find(l => l.id === id); if (cp) Object.assign(cp, { title: L.title, min: L.min, body: L.body, key: L.key, refs: L.refs, deep: true }); }
  try { srchIndex.c = null; } catch (e) {} })();
/* reactivos nuevos (originales, redactados a partir de las lecciones; una sola respuesta correcta) */
[["v34a1", "l6", "En un arco, ¿qué nombre reciben las dovelas de arranque que se apoyan en la imposta?", ["Contraclaves", "Salmeres", "Riñones", "Tímpanos"], 1, "Los salmeres (o almohadas) son las dovelas de arranque; las contraclaves están junto a la clave."],
 ["v34a2", "l6", "Un arco de 6.00 m de luz tiene 3.00 m de flecha. ¿Cuánto vale su peralte?", ["3.00 m", "0.00 m", "1.50 m", "6.00 m"], 1, "Peralte = flecha − luz/2 = 3.00 − 3.00 = 0. Es un arco de medio punto."],
 ["v34a3", "l6", "Con la misma luz y la misma carga, ¿qué pasa con el empuje horizontal si se reduce la flecha del arco?", ["Disminuye", "No cambia", "Aumenta", "Se vuelve cero"], 2, "El empuje es inversamente proporcional a la flecha: un arco más rebajado empuja más sobre sus apoyos."],
 ["v34a4", "l6", "¿Qué arco se forma con varios arcos de circunferencia tangentes entre sí y se prefiere al elíptico porque sus centros se fijan con precisión en obra?", ["Ojival", "Carpanel", "Adintelado", "De herradura"], 1, "El carpanel aproxima la elipse con arcos de circunferencia tangentes; se clasifica por su número de centros."],
 ["v34a5", "l6", "¿Qué elemento desvía los empujes horizontales de una bóveda gótica hacia los contrafuertes exteriores?", ["El arbotante", "La pechina", "El tambor", "El luneto"], 0, "El arbotante es un medio arco exterior que lleva los empujes hacia el contrafuerte; el pináculo le añade peso."],
 ["v34a6", "l6", "Una bóveda formada por hiladas de piedra que sobresalen una sobre otra, sin efecto de arco, es una:", ["Bóveda de cañón", "Bóveda por arista", "Falsa bóveda", "Bóveda vaída"], 2, "En la falsa bóveda las hiladas avanzan en voladizo; aunque se suavice la superficie, no trabaja como arco."],
 ["v34a7", "l6", "¿Qué pieza hace la transición entre la planta cuadrada y la base circular de una cúpula?", ["La pechina", "El linternón", "El óculo", "El arco toral"], 0, "Las pechinas son triángulos esféricos que llevan del cuadrado al círculo; la trompa resuelve el paso a un octógono."],
 ["v34a8", "l6", "Para que un arco trabaje sin flexión, la curva de empujes debe:", ["Pasar fuera del arco", "Coincidir con la directriz del arco", "Ser una línea recta horizontal", "Coincidir con el trasdós"], 1, "Si la curva de empujes coincide con la línea media (directriz), el arco trabaja solo a compresión."],
 ["v34v1", "l10", "Un cuarto tiene una ventana grande a barlovento y ninguna otra abertura. ¿Qué ocurre con la ventilación?", ["Hay excelente ventilación", "No hay movimiento eficaz de aire", "El aire sale por la misma ventana a gran velocidad", "Se produce efecto chimenea"], 1, "Sin abertura de salida no hay flujo a través del espacio; el cuarto se presuriza como la fachada."],
 ["v34v2", "l10", "¿Qué combinación de aberturas da la máxima velocidad del aire interior?", ["Entrada grande y salida pequeña", "Entrada y salida iguales", "Entrada pequeña y salida grande", "Solo entrada"], 2, "Entrada pequeña y salida grande concentran el flujo (efecto Venturi) y aumentan la velocidad, aunque el volumen sea menor."],
 ["v34v3", "l10", "Para aprovechar el efecto chimenea, las aberturas deben ubicarse:", ["Todas a la misma altura", "Entradas bajas y salidas altas", "Entradas altas y salidas bajas", "Solo en el techo"], 1, "El aire caliente sube por ser menos denso; entra por abajo y sale por arriba."],
 ["v34v4", "l10", "¿Qué abertura domina el patrón del flujo de aire dentro de un espacio?", ["La de salida", "La de entrada", "Ninguna, depende solo del viento", "La más alta"], 1, "La posición de la entrada define el patrón; la salida es secundaria."],
 ["v34v5", "l10", "La masa de aire casi quieta que queda detrás de un obstáculo se llama:", ["Barlovento", "Sombra de viento", "Gradiente de presión", "Efecto Venturi"], 1, "La sombra de viento se forma a sotavento del obstáculo; conviene no ubicar aberturas en ella."],
 ["v34v6", "l10", "El enfriamiento fisiológico por movimiento del aire actúa porque:", ["Baja la temperatura del aire", "Aumenta la convección y la evaporación en la piel", "Aumenta la humedad del cuarto", "Calienta la estructura"], 1, "El aire en movimiento sobre la piel acelera la pérdida de calor por convección y por evaporación."],
 ["v34v7", "l10", "Según Givoni (1962), ¿con qué incidencia del viento sobre la fachada mejora la velocidad media y la distribución del aire interior?", ["0° (paralelo)", "45°", "90° exacto siempre", "180°"], 1, "Aunque a 90° hay más presión, a 45° se encontró mayor velocidad media interior y mejor distribución."],
 ["v34v8", "l10", "Si el viento cambia de dirección con frecuencia y se quiere ventilar todo el espacio, conviene:", ["Una entrada pequeña", "Una gran abertura de entrada", "No poner salida", "Ventanas solo a sotavento"], 1, "Una entrada grande da menor velocidad pero mayor caudal y funciona mejor con viento variable."],
].forEach(([id, lesson, q, opts, a, exp]) => { const o = { id, lesson, q, opts, a, exp }; if (typeof QA_ALL_Q !== "undefined" && !QA_ALL_Q.some(x => x.id === id)) QA_ALL_Q.push(o); if (!QUESTIONS.some(x => x.id === id)) QUESTIONS.push(o); });  /* QA_ALL_Q es el banco maestro que qaRefresh vuelve a filtrar */
