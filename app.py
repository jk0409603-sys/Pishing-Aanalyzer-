
from flask import Flask, request, jsonify, render_template, session
from urllib.parse import urlparse
from pathlib import Path
from werkzeug.security import generate_password_hash, check_password_hash
import subprocess
import json
import os
import sqlite3

BASE_DIR = Path(__file__).resolve().parent
ANALYZER_PATH = BASE_DIR / "analyzer.exe"

from database import (
    init_db,
    create_user,
    get_user_by_email,
    save_analysis,
    get_history,
    get_analysis_by_id
)

# Create Flask app only once
app = Flask(__name__, template_folder="template")

app.config["SECRET_KEY"] = os.environ.get(
    "FLASK_SECRET_KEY",
    "local-development-key-change-later"
)

init_db()


# ---------------- URL VALIDATION ----------------

def is_valid_url(url):
    if not isinstance(url, str):
        return False

    url = url.strip()

    if not url or len(url) > 2000:
        return False

    if " " in url:
        return False

    parsed = urlparse(url)

    return (
        parsed.scheme in ("http", "https")
        and bool(parsed.netloc)
    )


# ---------------- HOME PAGE ----------------

@app.route("/")
def home():
    return render_template("index.html")


# ---------------- SIGN UP ----------------

@app.route("/signup", methods=["POST"])
def signup():
    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or not password:
        return jsonify({
            "success": False,
            "message": "Please fill in all fields."
        }), 400

    if len(name) > 100:
        return jsonify({
            "success": False,
            "message": "Name is too long."
        }), 400

    if "@" not in email or "." not in email:
        return jsonify({
            "success": False,
            "message": "Please enter a valid email."
        }), 400

    if len(password) < 8:
        return jsonify({
            "success": False,
            "message": "Password must be at least 8 characters."
        }), 400

    # Hash password before saving it
    password_hash = generate_password_hash(password)

    try:
        user_id = create_user(name, email, password_hash)

    except sqlite3.IntegrityError:
        return jsonify({
            "success": False,
            "message": "An account with this email already exists."
        }), 409

    # Log the user in after successful signup
    session.clear()
    session["user_id"] = user_id
    session["user_name"] = name
    session["user_email"] = email

    return jsonify({
        "success": True,
        "message": "Account created successfully!",
        "user": {
            "id": user_id,
            "name": name,
            "email": email
        }
    }), 201


# ---------------- LOGIN ----------------

@app.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "success": False,
            "message": "Please enter your email and password."
        }), 400

    user = get_user_by_email(email)

    if user is None or not check_password_hash(
        user["password_hash"], password
    ):
        return jsonify({
            "success": False,
            "message": "Incorrect email or password."
        }), 401

    session.clear()
    session["user_id"] = user["id"]
    session["user_name"] = user["name"]
    session["user_email"] = user["email"]

    return jsonify({
        "success": True,
        "message": "Login successful!",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"]
        }
    })


# ---------------- LOGOUT ----------------

@app.route("/logout", methods=["POST"])
def logout():
    session.clear()

    return jsonify({
        "success": True,
        "message": "Logged out successfully."
    })


# ---------------- URL ANALYSIS ----------------

@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json(silent=True)

    if not data or "url" not in data:
        return jsonify({
            "error": "Please send a URL."
        }), 400

    url = data["url"]

    if not is_valid_url(url):
        return jsonify({
            "error": "Invalid URL."
        }), 400

    url = url.strip()

    try:
        result = subprocess.run(
    [str(ANALYZER_PATH), url],
    capture_output=True,
    text=True,
    stdin=subprocess.DEVNULL,
    timeout=10,
    cwd=str(BASE_DIR)
)

        if result.returncode != 0:
            return jsonify({
                "error": "The C++ analyzer could not process this URL."
            }), 500

        output = result.stdout
        json_start = output.find("{")

        if json_start == -1:
            return jsonify({
                "error": "Analyzer did not return valid JSON."
            }), 500

        analysis = json.loads(output[json_start:])

        new_id = save_analysis(
            url,
            analysis["risk"],
            json.dumps(analysis)
        )

        analysis["id"] = new_id

        return jsonify(analysis)

    except subprocess.TimeoutExpired:
        return jsonify({
            "error": "Analyzer took too long."
        }), 504

    except (json.JSONDecodeError, KeyError):
        return jsonify({
            "error": "Invalid analyzer output."
        }), 500

    except FileNotFoundError:
        return jsonify({
            "error": "analyzer.exe was not found."
        }), 500


# ---------------- ANALYSIS HISTORY ----------------

@app.route("/history", methods=["GET"])
def history():
    limit = request.args.get("limit", default=20, type=int)

    if limit < 1 or limit > 100:
        return jsonify({
            "error": "Limit must be between 1 and 100."
        }), 400

    return jsonify(get_history(limit))


# ---------------- ANALYSIS DETAILS ----------------

@app.route("/analysis/<int:analysis_id>", methods=["GET"])
def analysis_detail(analysis_id):
    record = get_analysis_by_id(analysis_id)

    if record is None:
        return jsonify({
            "error": "Analysis not found."
        }), 404

    record["result"] = json.loads(record["result"])

    return jsonify(record)


if __name__ == "__main__":
    app.run(debug=True)
