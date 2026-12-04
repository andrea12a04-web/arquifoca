"""ArquiFoca · build v34 (capa sobre la última versión publicada).
El código fuente original se perdió al reiniciarse el contenedor; las bases son las versiones publicadas
(base_claude.html = artefacto v69, base_web.html = GitHub Pages 28da018), que contienen todo el código ya unido.
Este script: 1) aplica parches de texto verificados (cada uno debe aparecer exactamente una vez),
2) inserta los módulos nuevos de mods/*.js dentro del IIFE principal, justo antes de boot(),
3) añade mods/*.css, y 4) escribe arquifoca.html (Claude), web/index.html (GitHub Pages) y test.html (pruebas)."""
import os, re, sys, shutil, json
H = os.path.dirname(os.path.abspath(__file__))
MODS = ["vocab_data.js", "vocab.js", "lessons_v34.js", "foca_v34.js", "audio_nav_v35.js", "foca_v36.js", "reading_v37.js"]          # orden de carga
CSS = ["v34.css", "v35.css", "v36.css", "fonts_v37.css", "v37.css"]
ANCHOR = "boot();\n})();"
PATCHES = [("family=Montserrat:wght@400;500;600;700", "family=Montserrat:wght@200;300;400;500;600;700"), ("family=Outfit:wght@400;500;600;700&family=Inter:wght@400;500;600&", "family=Outfit:wght@400;500;600;700&family=Inter:wght@200;300;400;500;600;700&family=Questrial&family=Lato:wght@300;400;700&family=Open+Sans:wght@300;400;500;600;700&family=Nunito+Sans:wght@200;300;400;500;600;700&family=Source+Sans+3:wght@200;300;400;500;600;700&family=Roboto:wght@200;300;400;500;600;700&family=Atkinson+Hyperlegible:wght@400;700&family=Lexend:wght@200;300;400;500;600;700&family=IBM+Plex+Sans:wght@200;300;400;500;600;700&family=Literata:wght@200;300;400;500;600;700&"), 
    ("const views = { cuenta: vCuenta,", "const views = { vocabulario: vVocabulario, cuenta: vCuenta,"),
]
TEST_EXPOSE = """window.__AF = { get X37() { return typeof AF37 !== "undefined" ? AF37 : null; }, get X36() { return typeof AF36 !== "undefined" ? AF36 : null; }, get ctxObj() { return ctx; }, get X35() { return typeof AF35 !== "undefined" ? AF35 : null; }, get S() { return S; }, get UI() { return UI; }, render, go, LESSONS: typeof LESSONS !== "undefined" ? LESSONS : null,
  TOPICS, QUESTIONS, PROBLEMS, TV_ITEMS, RO_OBRAS, HI_Q: typeof HI_Q !== "undefined" ? HI_Q : null, EGEL, EG_BY, BIB, SC_ACTS, MEDALS, NAV, VOC: typeof VOC !== "undefined" ? VOC : null,
  vocState: typeof vocState === "function" ? vocState : null, focaCtx: typeof focaCtx === "function" ? focaCtx : null, get FOCA() { return FOCA; },
  tvStart: typeof tvStart === "function" ? tvStart : null, roStart: typeof roStart === "function" ? roStart : null, egStart: typeof egStart === "function" ? egStart : null, egUI: typeof egUI === "function" ? egUI : null,
  wStart: typeof wStart === "function" ? wStart : null, W_LV: typeof W_LV !== "undefined" ? W_LV : null, qById, lessonById, commit, startSim, finishSim: () => finishSim(), simCfg: typeof simCfg === "function" ? simCfg : null };
"""
def build(base, kind):
    s = open(os.path.join(H, base)).read()
    for a, b in PATCHES:
        n = s.count(a); assert n == 1, f"{kind}: parche aparece {n} veces: {a[:60]}"
        s = s.replace(a, b)
    js = "\n".join(f"/* ---- {m} ---- */\n" + open(os.path.join(H, "mods", m)).read() for m in MODS)
    if kind == "test": js += "\n" + TEST_EXPOSE
    assert s.count(ANCHOR) == 1
    js = js.replace("</script", "<\\/script")
    s = s.replace(ANCHOR, js + "\n" + ANCHOR)
    css = "\n".join(open(os.path.join(H, "mods", c)).read() for c in CSS)
    k = s.rindex("</style>"); s = s[:k + 8] + "\n<style>\n/* v34 */\n" + css + "\n</style>" + s[k + 8:]
    return s
if __name__ == "__main__":
    open(os.path.join(H, "arquifoca.html"), "w").write(build("base_claude.html", "claude"))
    open(os.path.join(H, "test.html"), "w").write(build("base_claude.html", "test").replace('src="/_blob/', 'data-src="/_blob/'))
    os.makedirs(os.path.join(H, "web"), exist_ok=True)
    open(os.path.join(H, "web", "index.html"), "w").write(build("base_web.html", "web"))
    print("ok", [os.path.getsize(os.path.join(H, p)) for p in ("arquifoca.html", "test.html", "web/index.html")])
