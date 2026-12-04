from flask import Flask, jsonify, render_template, request, url_for
import json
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
_DATA_CACHE = {'mtime': None, 'data': None}


def _get_portfolio_data():
    try:
        mtime = os.path.getmtime(_DATA_PATH)
    except OSError:
        mtime = None
    if _DATA_CACHE['data'] is None or _DATA_CACHE['mtime'] != mtime:
        with open(_DATA_PATH, 'r', encoding='utf-8') as f:
            raw = json.load(f)
        _DATA_CACHE['data'] = _sanitize_public_data(raw)
        _DATA_CACHE['mtime'] = mtime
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


@app.route('/portfolio-details')
def portfolioDetails():
    return render_template('portfolio-details.html')


@app.route('/api/portfolio', methods=["GET"])
def api_portfolio():
    return jsonify(_get_portfolio_data()), 200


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