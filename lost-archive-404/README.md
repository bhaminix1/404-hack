# THE LOST ARCHIVE — RECOVERY ROOM 404

An interactive late-1980s CRT computer recovery environment built for the **haX.baby 404 Hackathon** using semantic HTML, CSS, and vanilla JavaScript.

## Project Structure

```text
lost-archive-404/
├── index.html          # Minimal homepage: INVESTIGATION ARCHIVE
├── 404.html            # Custom 404 recovery terminal inside a CRT monitor frame
├── styles.css          # Retro OS + physical CRT styling and responsive breakpoints
├── script.js           # Boot sequence, spotlight + inverted crosshair lens, warnings, recovery FX
├── netlify.toml        # Netlify config serving /404.html with HTTP 404 for missing routes
├── assets/
│   └── favicon.svg     # Self-contained pixel folder favicon
└── README.md
```

## Netlify HTTP 404 Configuration & Verification

`netlify.toml` publishes the project root (`.`) and includes:

```toml
[[redirects]]
  from = "/*"
  to = "/404.html"
  status = 404
```

- Existing routes (`/`, `/index.html`, `/styles.css`, `/script.js`, `/assets/favicon.svg`) are served with **HTTP 200**.
- Arbitrary nonexistent routes (e.g. `/outpost-04/lost-sector`, `/missing/page`, `/test-404`) fall through to `/404.html` with a genuine **HTTP 404** status.
- To verify locally with Netlify behavior: run `npx netlify-cli dev` (or deploy to Netlify and verify with `curl -I https://<your-site>.netlify.app/does-not-exist`).
