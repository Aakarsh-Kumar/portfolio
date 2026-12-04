# Redesign Notes: Bold Editorial Portfolio (Flask Integration)

## 1. Step 0 Audit Findings
- **Entry point & runtime**: `app.py` (`Flask(__name__, template_folder='templates')`), run locally with `python app.py` or in production with `gunicorn app:app`. `runtime.txt` specifies `python-3.8.6`.
- **Templates & static**: Previously `templates/index.html` (now archived at `templates/index.old.html`, unserved) and `static/assets/...`.
- **`POST /api/contact` contract**:
  - Reads `request.form`: `name`, `email`, `subject`, `message`, `g-recaptcha-response`.
  - Verifies reCAPTCHA via `POST RECAPTCHA_VERIFICATION_URL` with `RECAPTCHA_SECRET_KEY`.
  - Missing token -> `"Recaptcha is required", 400` (plain text).
  - Failed verification -> `"Invalid Recaptcha", 400` (plain text).
  - Success -> sends Gmail SMTP via `yagmail.SMTP(GMAIL_ID_SENDER, GMAIL_APP_PASSWORD)` to `GMAIL_ID_RECIEVER` and returns `"OK", 200` (plain text).
- **Environment variables**: `GMAIL_ID_SENDER`, `GMAIL_APP_PASSWORD`, `GMAIL_ID_RECIEVER`, `RECAPTCHA_VERIFICATION_URL`, `RECAPTCHA_SECRET_KEY` (loaded from `.env`, gitignored).
- **Other routes**: `GET /` and `GET /portfolio-details` preserved.

## 2. Changes Made (Branch: `redesign/bold-editorial`)
- **Backend (`app.py`)**:
  - Loads `data/portfolio.json` once at startup and strips all fields with `"visibility": "private"` (as well as `pin` in `location`) server-side via `_sanitize_public_data()`.
  - Passes `d=PORTFOLIO_DATA` to `render_template('index.html', d=PORTFOLIO_DATA)`.
  - Added read-only `GET /api/portfolio` returning sanitized JSON.
  - Added `asset_url(filename)` Jinja helper with file mtime cache-busting (`?v=<mtime>`).
  - Added silent honeypot (`website` field) and friendly `500` plain-text fallback on SMTP errors in `/api/contact`, without altering any existing request fields or response contracts.
  - Added custom `404` error handler rendering `templates/404.html`.
- **Templates**:
  - `templates/base.html`, `templates/index.html`, `templates/404.html`, and `templates/partials/` (`hero.html`, `about.html`, `work.html`, `experience.html`, `toolkit.html`, `recognition.html`, `interests.html`, `contact.html`, `footer.html`).
  - Old template preserved as `templates/index.old.html`.
- **Static Assets**:
  - Self-hosted `.woff2` fonts in `static/fonts/` (Poppins 700/800, Manrope 400/500/600, DM Mono 400/500).
  - Modular CSS in `static/css/` (`tokens.css`, `base.css`, `components.css`, `sections.css`, `motion.css`).
  - Modular JS in `static/js/` (`main.js`, `motion.js`, `contact.js`).
  - Images in `static/img/` (`favicon.png`, `profile-img.jpg`) and SVG certification badges in `static/img/badges/`.

## 3. How to Edit Content
Edit `data/portfolio.json` and restart the Flask server (or reload in debug mode). Any object with `"visibility": "private"` is automatically stripped before rendering or serving `/api/portfolio`.

## 4. How to Run & Deploy
- **Local dev**: `python app.py` (serves on `http://127.0.0.1:5000`)
- **Production (WSGI)**: `gunicorn app:app`
- Ensure `.env` (or host environment variables) contains the 5 required keys.

## 5. Open TODOs (from `open_items` in `data/portfolio.json`)
- Add GitHub repo links for HALO, Prism Live RAG, and HydroSense.
- Add certification verification URLs and credential IDs (Credly / AWS / GitHub), and optionally replace SVG badges in `static/img/badges/` with official Credly PNG/WebP crops.
- Add `resume_pdf` link in `data/portfolio.json` (and serve PDF if hosted locally).
- Confirm Fidelity start date and StudAI One month range.
- Clarify overlap between Apollo Tyres, NIT Raipur, and SHINE.
- Confirm whether Twitter/X, Facebook, and Aakarsh Classes are still active.
