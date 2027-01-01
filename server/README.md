# Vyx Playground Backend

Small HTTP server for the docs playground. It accepts `POST /api/run`, writes the
code to a temporary `main.vyx`, runs `vyx run`, and returns `stdout`, `stderr`,
and `exitCode` as JSON.

## Run locally

```bash
VYX_BIN=/path/to/vyx node server/index.mjs
```

PowerShell:

```powershell
$env:VYX_BIN = "C:\Users\Lunar\source\repos\Vyx\build\release\vyx.exe"
node server/index.mjs
```

The server listens on `http://127.0.0.1:8787` by default.

## Endpoints

- `GET /health` - health check.
- `POST /api/run` - body `{"code": "..."}`. Returns `{"stdout": "", "stderr": "", "exitCode": 0}`.

## Environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `8787` | Port to listen on. |
| `HOST` | `0.0.0.0` | Address to bind. |
| `VYX_BIN` | `vyx` | Path to the Vyx compiler executable. |
| `RUN_TIMEOUT_MS` | `10000` | Kill a run after this many microseconds (max 60000). |
| `MAX_CODE_BYTES` | `65536` | Maximum code size. |
| `MAX_OUTPUT_BYTES` | `131072` | Maximum captured stdout/stderr size. |
| `MAX_CONCURRENT` | `2` | Maximum simultaneous runs. |
| `ALLOWED_ORIGINS` | GitHub Pages + localhost | Comma-separated CORS origins. Use `*` to allow any origin. |

## Point the docs playground at the backend

Set `VYX_PLAYGROUND_API` when building the docs site:

```bash
VYX_PLAYGROUND_API=https://your-backend.example.com/api/run bun run build
```

If it is not set, the playground calls `http://127.0.0.1:8787/api/run`.

## Deploy

The server is a plain Node.js app with no dependencies. Run it on any host that
can run Node.js 20+ and the `vyx` binary, or use the included `Dockerfile`.
Vyx must be installed in the container image at `/usr/local/bin/vyx`.
