from flask import Flask, jsonify, render_template, request, send_from_directory, url_for
import json
import time
import urllib.parse
import yagmail
import requests
from dotenv import load_dotenv
import os
load_dotenv(override=True)


app = Flask(__name__, template_folder='templates')

RECAPTCHA_VERIFICATION_URL = os.getenv("RECAPTCHA_VERIFICATION_URL")
RECAPTCHA_SECRET_KEY = os.getenv("RECAPTCHA_SECRET_KEY")
GMAIL_ID_SENDER = os.getenv("GMAIL_ID_SENDER")
GMAIL_APP_PASSWORD = os.getenv("GMAIL_APP_PASSWORD")
GMAIL_ID_RECIEVER = os.getenv("GMAIL_ID_RECIEVER")

SANITY_PROJECT_ID = os.getenv("SANITY_PROJECT_ID")
SANITY_DATASET = os.getenv("SANITY_DATASET", "production")
SANITY_API_VERSION = os.getenv("SANITY_API_VERSION", "2024-01-01")
SANITY_API_TOKEN = os.getenv("SANITY_API_TOKEN")
SANITY_CACHE_TTL = int(os.getenv("SANITY_CACHE_TTL", "60"))
SANITY_WEBHOOK_SECRET = os.getenv("SANITY_WEBHOOK_SECRET")

_PRIVATE_MARKER = object()


def _sanitize_public_data(node):
    """Strip any dict/item marked visibility='private' and sensitive location fields."""
    if isinstance(node, dict):
        if node.get("visibility") == "private":
            return _PRIVATE_MARKER
        cleaned = {}
        for k, v in node.items():
            if node.get("visibility") == "public_city_only" and k in ("pin", "visibility"):
                continue
            sanitized = _sanitize_public_data(v)
            if sanitized is not _PRIVATE_MARKER:
                cleaned[k] = sanitized
        return cleaned
    if isinstance(node, list):
        return [
            sanitized
            for item in node
            if (sanitized := _sanitize_public_data(item)) is not _PRIVATE_MARKER
        ]
    return node


_DATA_PATH = os.path.join(app.root_path, 'data', 'portfolio.json')
_DATA_CACHE = {'mtime': None, 'fetched_at': 0.0, 'data': None, 'source': 'json'}

_SANITY_QUERY = (
    '*[_type == "portfolio"][0]{'
    'meta, identity, positioning, links, projects, experience, skills, '
    'certifications[]{name, issuer, badge, "badge_url": badgeImage.asset->url, verify_url, credential_id}, '
    'awards, community, interests, contact, technical'
    '}'
)


def _fetch_from_sanity():
    if not SANITY_PROJECT_ID:
        return None
    encoded_q = urllib.parse.quote(_SANITY_QUERY, safe='')
    url = f"https://{SANITY_PROJECT_ID}.apicdn.sanity.io/v{SANITY_API_VERSION}/data/query/{SANITY_DATASET}?query={encoded_q}"
    headers = {"Authorization": f"Bearer {SANITY_API_TOKEN}"} if SANITY_API_TOKEN else {}
    resp = requests.get(url, headers=headers, timeout=4)
    resp.raise_for_status()
    doc = resp.json().get("result")
    if not isinstance(doc, dict) or not doc.get("identity"):
        return None
    for cert in doc.get("certifications") or []:
        if isinstance(cert, dict) and cert.get("badge_url"):
            cert["badge"] = cert["badge_url"]
        if isinstance(cert, dict):
            cert.pop("badge_url", None)
    return doc


def _get_portfolio_data():
    now = time.monotonic()
    if SANITY_PROJECT_ID:
        if _DATA_CACHE['data'] is not None and (now - _DATA_CACHE['fetched_at']) < SANITY_CACHE_TTL:
            return _DATA_CACHE['data']
        try:
            sanity_doc = _fetch_from_sanity()
            if sanity_doc is not None:
                _DATA_CACHE['data'] = _sanitize_public_data(sanity_doc)
                _DATA_CACHE['fetched_at'] = now
                _DATA_CACHE['source'] = 'sanity'
                return _DATA_CACHE['data']
        except Exception:
            if _DATA_CACHE['data'] is not None and _DATA_CACHE['source'] == 'sanity':
                return _DATA_CACHE['data']

    try:
        mtime = os.path.getmtime(_DATA_PATH)
    except OSError:
        mtime = None
    if _DATA_CACHE['data'] is None or _DATA_CACHE['source'] != 'json' or _DATA_CACHE['mtime'] != mtime:
        with open(_DATA_PATH, 'r', encoding='utf-8') as f:
            raw = json.load(f)
        _DATA_CACHE['data'] = _sanitize_public_data(raw)
        _DATA_CACHE['mtime'] = mtime
        _DATA_CACHE['source'] = 'json'
    return _DATA_CACHE['data']


@app.context_processor
def inject_helpers():
    def asset_url(filename):
        filepath = os.path.join(app.static_folder, filename)
        try:
            version = int(os.path.getmtime(filepath))
        except OSError:
            version = 1
        return url_for('static', filename=filename, v=version)

    return {'asset_url': asset_url}


@app.route('/', methods=["GET"])
def index():
    return render_template('index.html', d=_get_portfolio_data())


@app.route('/favicon.ico')
def favicon():
    return send_from_directory(os.path.join(app.static_folder, 'img'), 'favicon.png', mimetype='image/png')


@app.route('/portfolio-details')
def portfolioDetails():
    return render_template('portfolio-details.html')


@app.route('/api/portfolio', methods=["GET"])
def api_portfolio():
    return jsonify(_get_portfolio_data()), 200


@app.route('/api/sanity-webhook', methods=["POST"])
def sanity_webhook():
    if SANITY_WEBHOOK_SECRET:
        token = request.headers.get("X-Sanity-Secret") or request.args.get("secret")
        if token != SANITY_WEBHOOK_SECRET:
            return jsonify({"ok": False, "error": "Unauthorized"}), 401
    _DATA_CACHE['data'] = None
    _DATA_CACHE['fetched_at'] = 0.0
    return jsonify({"ok": True, "reloaded": True}), 200


@app.route('/api/contact', methods=["POST"])
def contact():
    # Silent honeypot trap for automated bots
    if request.form.get('website'):
        return "OK", 200

    # Get the data from the request
    recaptcha = request.form.get('g-recaptcha-response')
    if recaptcha:
        # Check if the recaptcha is valid
        response = requests.post(RECAPTCHA_VERIFICATION_URL, data={
            'secret': RECAPTCHA_SECRET_KEY,
            'response': recaptcha
        })
        response = response.json()
        if response.get('success'):
            # Send the email
            name = request.form.get('name')
            email = request.form.get('email')
            subject = request.form.get('subject')
            message = request.form.get('message')
            # Send the email
            content = f"Name: {name}\nEmail: {email}\nSubject: {subject}\nMessage: {message}"
            subject_mail = "Message from aakarsh.is-a.dev"
            try:
                yag = yagmail.SMTP(GMAIL_ID_SENDER, GMAIL_APP_PASSWORD)
                yag.send(GMAIL_ID_RECIEVER, subject_mail, content)
            except Exception:
                return "Unable to send message right now. Please try emailing directly.", 500
            return "OK", 200
        return "Invalid Recaptcha", 400
    return "Recaptcha is required", 400


@app.errorhandler(404)
def page_not_found(e):
    return render_template('404.html', d=_get_portfolio_data()), 404


if __name__ == '__main__':
    app.run(debug=True)