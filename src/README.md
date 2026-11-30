# Fuente de ArquiFoca (v34)

El código original se perdió en un reinicio del entorno de trabajo (29 nov 2026). Desde la v34, ArquiFoca se construye en capas:

- `base_claude.html` y `base_web.html`: últimas versiones publicadas (v33.3) con todo el código ya unido.
- `mods/`: módulos nuevos (Vocabulario, Foca Tutora v34, lecciones profundizadas, estilos).
- `build2.py`: aplica parches verificados e inserta los módulos antes de `boot()`. Genera `arquifoca.html` (Claude), `web/index.html` (esta página) y `test.html`.

No contiene claves privadas: solo la clave pública de Supabase que ya usa la página.
