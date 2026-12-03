# NEON TETRIS

Python 3.12 + FastAPI/Uvicorn serves a single-file HTML5 Canvas and Vanilla JS/CSS game. No Node.js or frontend build step is needed.

## Run

```bash
cd /home/kilroy/prj/tetris
uv run uvicorn main:app --reload
```

Open http://127.0.0.1:8000. Stop the server with Ctrl+C.

## Controls

- ← / →: move; ↓: soft drop; Space: hard drop
- ↑ or X: rotate clockwise; Z: rotate counter-clockwise
- C or Shift: hold; P or Esc: pause/resume
- The sound button toggles generated Web Audio effects.

## Tests

```bash
uv run pytest -q
```
