"""
SafeURL Hybrid ML Flask API
Final model integration for FYP-2:
- Lightweight Random Forest
- XGBoost
- Hybrid soft-voting probability average
- Trusted domain allowlist to reduce false positives

Label standard:
0 = Legitimate
1 = Phishing
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from urllib.parse import urlparse
from collections import Counter
import os
import re
import math
import traceback
import warnings

import joblib
import numpy as np
import pandas as pd

warnings.filterwarnings("ignore")

app = Flask(__name__)
CORS(app, origins="*")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", "ml_model"))

RF_MODEL_PATH = os.path.join(MODEL_DIR, "final_light_random_forest_model.joblib")
XGB_MODEL_PATH = os.path.join(MODEL_DIR, "final_xgboost_model.joblib")
META_PATH = os.path.join(MODEL_DIR, "hybrid_light_metadata.joblib")

print("Loading phishing model files...")
metadata = joblib.load(META_PATH)
xgb_model = joblib.load(XGB_MODEL_PATH)

# Random Forest is optional because this file can become large/corrupt during download.
# If it loads successfully, the API uses Hybrid mode. If not, it falls back to XGBoost.
rf_model = None
try:
    rf_model = joblib.load(RF_MODEL_PATH)
    print("✅ Random Forest loaded successfully. Hybrid mode active.")
except Exception as e:
    print("⚠️ Random Forest could not load. XGBoost fallback mode active.")
    print("RF load error:", str(e))

FEATURES = metadata.get("features", [])
THRESHOLD = float(metadata.get("threshold", 0.5))
BASE_MODEL_NAME = metadata.get("model_name", "Hybrid Random Forest + XGBoost")
MODEL_ACCURACY = metadata.get("accuracy")
MODEL_NAME = BASE_MODEL_NAME if rf_model is not None else "XGBoost Fallback Model"

print("✅ SafeURL ML API ready")
print(f"✅ Mode: {MODEL_NAME}")
print(f"✅ Features: {len(FEATURES)}")
print(f"✅ Threshold: {THRESHOLD}")

# -----------------------------
# Trusted domain allowlist
# -----------------------------
# This allowlist reduces false positives for known safe websites.
# Important: A domain is trusted only if it matches exactly or is a subdomain of a trusted domain.
TRUSTED_DOMAINS = {
    # Search engines
    "google.com", "bing.com", "yahoo.com", "duckduckgo.com", "baidu.com", "yandex.com",

    # AI / tech / developer platforms
    "chatgpt.com", "openai.com", "anthropic.com", "claude.ai", "gemini.google.com",
    "microsoft.com", "apple.com", "github.com", "gitlab.com", "bitbucket.org",
    "stackoverflow.com", "stackexchange.com", "cloudflare.com", "mozilla.org", "firefox.com",
    "python.org", "nodejs.org", "npmjs.com", "pypi.org", "kaggle.com", "anaconda.com",
    "docker.com", "oracle.com", "ibm.com", "intel.com", "nvidia.com", "amd.com",

    # Social media / communication
    "facebook.com", "instagram.com", "whatsapp.com", "twitter.com", "x.com",
    "linkedin.com", "youtube.com", "youtu.be", "tiktok.com", "snapchat.com", "pinterest.com",
    "reddit.com", "discord.com", "telegram.org", "slack.com", "quora.com",

    # Email / productivity
    "gmail.com", "mail.google.com", "outlook.com", "hotmail.com", "live.com",
    "office.com", "office365.com", "microsoft365.com", "docs.google.com", "drive.google.com",
    "calendar.google.com", "dropbox.com", "notion.so", "canva.com", "zoom.us",
    "meet.google.com", "teams.microsoft.com", "onedrive.live.com", "icloud.com",

    # Education / knowledge / learning
    "wikipedia.org", "wikimedia.org", "britannica.com", "coursera.org", "edx.org",
    "udemy.com", "khanacademy.org", "researchgate.net", "scholar.google.com",
    "archive.org", "medium.com", "w3schools.com", "geeksforgeeks.org", "tutorialspoint.com",

    # Developer docs / frameworks
    "developer.mozilla.org", "developers.google.com", "docs.microsoft.com", "learn.microsoft.com",
    "docs.github.com", "docs.python.org", "react.dev", "vitejs.dev", "flask.palletsprojects.com",
    "palletsprojects.com", "scikit-learn.org", "xgboost.readthedocs.io", "pandas.pydata.org",
    "numpy.org", "getbootstrap.com", "tailwindcss.com",

    # Cloud / hosting / domains
    "amazon.com", "aws.amazon.com", "azure.microsoft.com", "cloud.google.com", "vercel.com",
    "netlify.com", "heroku.com", "render.com", "hostinger.com", "godaddy.com", "namecheap.com",
    "digitalocean.com", "siteground.com", "bluehost.com", "cloudways.com", "wix.com", "squarespace.com",

    # Payments / ecommerce
    "paypal.com", "stripe.com", "wise.com", "payoneer.com", "visa.com", "mastercard.com",
    "americanexpress.com", "ebay.com", "aliexpress.com", "daraz.pk", "etsy.com", "shopify.com",
    "walmart.com", "target.com", "alibaba.com",

    # Pakistan common/government/education
    "google.com.pk", "ptcl.com.pk", "jazz.com.pk", "zong.com.pk", "ufone.com", "telenor.com.pk",
    "nayatel.com", "nadra.gov.pk", "fbr.gov.pk", "punjab.gov.pk", "sindh.gov.pk",
    "kpt.gov.pk", "hec.gov.pk", "ku.edu.pk", "pu.edu.pk", "vu.edu.pk", "kfueit.edu.pk",
    "lums.edu.pk", "nust.edu.pk", "comsats.edu.pk", "uol.edu.pk", "iba.edu.pk", "iiu.edu.pk",

    # News / media
    "bbc.com", "cnn.com", "reuters.com", "apnews.com", "dawn.com", "tribune.com.pk",
    "geo.tv", "thenews.com.pk", "arynews.tv", "express.pk", "nytimes.com", "theguardian.com",

    # Security / cyber
    "virustotal.com", "phishtank.org", "apwg.org", "cisa.gov", "nist.gov", "owasp.org",
    "mitre.org", "kaspersky.com", "malwarebytes.com", "mcafee.com", "symantec.com",
    "crowdstrike.com", "fortinet.com", "cisco.com", "paloaltonetworks.com"
}

# Common TLDs are NOT automatically trusted. They are used only as model features.
COMMON_SAFE_TLDS = {
    "com", "org", "net", "edu", "gov", "mil", "int", "pk", "uk", "us", "ca", "au",
    "de", "fr", "it", "es", "nl", "se", "no", "fi", "dk", "ch", "at", "be", "ie", "nz",
    "ae", "sa", "qa", "kw", "bh", "om", "tr", "in", "bd", "lk", "my", "sg", "jp", "kr",
    "cn", "hk", "id", "ph", "th", "vn", "za", "ng", "ke", "eg", "ma", "br", "mx", "ar",
    "cl", "co", "io", "ai", "dev", "app", "tech", "cloud", "software", "site", "online",
    "store", "shop", "blog", "news", "media", "agency", "company", "digital", "academy",
    "health", "finance", "solutions", "systems", "network", "global", "group"
}

HIGH_RISK_TLDS = {
    "zip", "mov", "xyz", "top", "club", "click", "work", "support", "info", "tk", "ml",
    "ga", "cf", "gq", "loan", "win", "review", "country", "stream", "download", "racing",
    "party", "date", "faith", "science", "men", "bid", "trade", "webcam", "accountant",
    "rest", "monster", "live", "quest", "cam", "bar", "surf"
}

# -----------------------------
# Feature engineering resources
# -----------------------------
shorteners = [
    "bit.ly", "tinyurl.com", "goo.gl", "t.co", "ow.ly", "is.gd", "buff.ly",
    "adf.ly", "bitly.com", "cutt.ly", "rebrand.ly", "shorturl.at"
]

phishing_words = [
    "login", "verify", "account", "secure", "update", "confirm", "bank",
    "paypal", "signin", "password", "credential", "wallet", "payment",
    "limited", "alert", "suspended", "unlock", "security", "webscr"
]

brand_words = [
    "google", "facebook", "apple", "amazon", "microsoft", "paypal",
    "netflix", "instagram", "whatsapp", "binance", "bank", "office"
]


def entropy(text: str) -> float:
    if not text:
        return 0.0
    counts = Counter(text)
    length = len(text)
    return float(-sum((count / length) * math.log2(count / length) for count in counts.values()))


def is_ip_address(domain: str) -> int:
    return 1 if re.fullmatch(r"\d{1,3}(\.\d{1,3}){3}", domain or "") else 0


def normalize_for_parse(url: str) -> str:
    """Normalize user input. Missing scheme defaults to https to reduce false positives."""
    url = str(url).strip()
    url = re.sub(r"[\x00-\x1f\x7f]", "", url)
    if not url.startswith(("http://", "https://")):
        return "https://" + url
    return url


def safe_parse(url: str):
    try:
        return urlparse(url)
    except ValueError:
        cleaned = url.replace("[", "").replace("]", "")
        return urlparse(cleaned)


def get_clean_domain(url: str) -> str:
    parsed_url = normalize_for_parse(url)
    parsed = safe_parse(parsed_url)
    domain = (parsed.netloc or "").lower().strip()

    # Remove userinfo if present: user:pass@example.com
    if "@" in domain:
        domain = domain.split("@")[-1]

    # Remove port
    if ":" in domain:
        domain = domain.split(":")[0]

    # Remove www.
    if domain.startswith("www."):
        domain = domain[4:]

    return domain


def is_trusted_domain(domain: str) -> bool:
    domain = str(domain).lower().strip()
    if not domain:
        return False

    if domain in TRUSTED_DOMAINS:
        return True

    # Allow trusted subdomains: docs.google.com, mail.google.com, etc.
    for trusted in TRUSTED_DOMAINS:
        if domain.endswith("." + trusted):
            return True

    return False


def extract_url_features(url: str) -> dict:
    """Extract the same URL-based features used during Kaggle training."""
    raw_url = str(url).strip()
    raw_url = re.sub(r"[\x00-\x1f\x7f]", "", raw_url)

    parsed_url = normalize_for_parse(raw_url)
    parsed = safe_parse(parsed_url)

    domain = (parsed.netloc or "").lower()
    if domain.startswith("www."):
        domain = domain[4:]

    if "@" in domain:
        domain = domain.split("@")[-1]

    domain_no_port = domain.split(":")[0] if ":" in domain else domain

    path = parsed.path or ""
    query = parsed.query or ""
    fragment = parsed.fragment or ""

    domain_parts = domain_no_port.split(".") if domain_no_port else []
    tld = domain_parts[-1] if len(domain_parts) > 1 else ""
    subdomain_count = max(len(domain_parts) - 2, 0)

    tokens = re.split(r"[\W_]+", raw_url)
    tokens = [t for t in tokens if t]

    letters = sum(c.isalpha() for c in raw_url)
    digits = sum(c.isdigit() for c in raw_url)
    specials = sum(not c.isalnum() for c in raw_url)
    vowels = sum(c.lower() in "aeiou" for c in raw_url if c.isalpha())
    consonants = sum(c.isalpha() and c.lower() not in "aeiou" for c in raw_url)

    url_len = len(raw_url)
    domain_len = len(domain_no_port)
    encoded_chars = len(re.findall(r"%[0-9a-fA-F]{2}", raw_url))
    lower_url = raw_url.lower()

    feature_dict = {
        "url_len": url_len,
        "domain_len": domain_len,
        "path_len": len(path),
        "query_len": len(query),
        "fragment_len": len(fragment),
        "tld_len": len(tld),
        "subdomain_count": subdomain_count,
        "path_depth": path.count("/"),
        "param_count": query.count("="),

        "has_https": 1 if parsed.scheme == "https" else 0,
        "has_http": 1 if parsed.scheme == "http" else 0,
        "has_ip": is_ip_address(domain_no_port),
        "has_port": 1 if ":" in parsed.netloc else 0,
        "has_punycode": 1 if "xn--" in domain_no_port else 0,
        "is_shortened": 1 if any(s in domain_no_port for s in shorteners) else 0,
        "suspicious_tld": 1 if tld in HIGH_RISK_TLDS else 0,
        "common_safe_tld": 1 if tld in COMMON_SAFE_TLDS else 0,

        "letters_count": letters,
        "digits_count": digits,
        "special_count": specials,
        "vowel_count": vowels,
        "consonant_count": consonants,

        "letter_ratio": letters / url_len if url_len else 0,
        "digit_ratio": digits / url_len if url_len else 0,
        "special_ratio": specials / url_len if url_len else 0,
        "vowel_ratio": vowels / letters if letters else 0,
        "consonant_ratio": consonants / letters if letters else 0,

        "url_entropy": entropy(raw_url),
        "domain_entropy": entropy(domain_no_port),
        "path_entropy": entropy(path),

        "token_count": len(tokens),
        "avg_token_len": sum(len(t) for t in tokens) / len(tokens) if tokens else 0,
        "max_token_len": max([len(t) for t in tokens], default=0),

        "encoded_chars": encoded_chars,
        "has_obfuscation": 1 if encoded_chars > 0 or "@" in raw_url else 0,
        "long_url": 1 if url_len > 75 else 0,
        "long_domain": 1 if domain_len > 30 else 0,
        "many_subdomains": 1 if subdomain_count >= 3 else 0,
        "many_params": 1 if query.count("=") >= 3 else 0,

        "phishing_word_count": sum(lower_url.count(w) for w in phishing_words),
        "brand_word_count": sum(lower_url.count(w) for w in brand_words),
        "has_suspicious_extension": 1 if any(
            ext in lower_url for ext in [".exe", ".zip", ".rar", ".apk", ".scr", ".bat", ".cmd", ".js"]
        ) else 0,
    }

    chars_to_count = ["@", "?", "-", "=", ".", "#", "%", "+", "$", "!", "*", ",", "/", "_", "&", ":"]
    for ch in chars_to_count:
        feature_dict[f"count_{ch}"] = raw_url.count(ch)

    feature_dict["count_double_slash"] = raw_url.count("//")

    for word in phishing_words:
        feature_dict[f"has_word_{word}"] = 1 if word in lower_url else 0

    return feature_dict


def prepare_feature_frame(url: str) -> pd.DataFrame:
    feats = extract_url_features(url)
    df = pd.DataFrame([feats])

    for col in FEATURES:
        if col not in df.columns:
            df[col] = 0

    df = df[FEATURES]
    df = df.apply(pd.to_numeric, errors="coerce")
    df = df.replace([np.inf, -np.inf], 0).fillna(0).astype("float32")
    return df


def risk_level(phishing_probability: float) -> str:
    if phishing_probability < 30:
        return "Safe"
    if phishing_probability < 50:
        return "Low"
    if phishing_probability < 80:
        return "Medium"
    return "High"


def trusted_response(url: str, clean_domain: str):
    normalized_url = normalize_for_parse(url)
    return jsonify({
        "url": normalized_url,
        "domain": clean_domain,
        "result": "Legitimate",
        "prediction": "Legitimate",
        "label": 0,
        "is_safe": True,
        "confidence": 98.0,
        "phishing_probability": 2.0,
        "legitimate_probability": 98.0,
        "risk_score": 2.0,
        "risk_level": "Safe",
        "model_used": "Trusted domain whitelist + ML fallback",
        "ensemble_method": "Whitelist checked before ML prediction",
        "rf_phishing_probability": 2.0 if rf_model is not None else None,
        "xgb_phishing_probability": 2.0,
        "mode": "Trusted domain whitelist",
        "key_features": {
            "trusted_domain": True,
            "has_https": normalized_url.startswith("https://"),
            "has_ip_address": False,
            "brand_hijack": False,
            "suspicious_extension": False,
            "multiple_subdomains": False,
            "suspicious_tld": False,
            "url_shortener": False,
            "phishing_keywords": False
        }
    })


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "running",
        "message": "SafeURL Hybrid ML Phishing Detection API",
        "model": MODEL_NAME,
        "rf_loaded": rf_model is not None,
        "xgb_loaded": True,
        "feature_count": len(FEATURES),
        "accuracy": MODEL_ACCURACY,
        "trusted_domains_count": len(TRUSTED_DOMAINS),
        "label_mapping": metadata.get("label_mapping", {0: "Legitimate", 1: "Phishing"})
    })


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "message": "ML API is working",
        "rf_loaded": rf_model is not None,
        "xgb_loaded": True,
        "mode": "Hybrid" if rf_model is not None else "XGBoost fallback"
    })


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json(silent=True) or {}
        url = str(data.get("url", "")).strip()

        if not url:
            return jsonify({"error": "URL is required"}), 400

        normalized_url = normalize_for_parse(url)
        clean_domain = get_clean_domain(url)

        # Trusted-domain layer comes before ML to reduce false positives on known safe websites.
        if is_trusted_domain(clean_domain):
            return trusted_response(url, clean_domain)

        input_df = prepare_feature_frame(url)
        xgb_proba = xgb_model.predict_proba(input_df)[0]

        if rf_model is not None:
            rf_proba = rf_model.predict_proba(input_df)[0]
            hybrid_proba = (rf_proba + xgb_proba) / 2
            model_used = MODEL_NAME
            ensemble_method = "Soft voting average probability"
            rf_score = round(float(rf_proba[1]) * 100, 2)
        else:
            hybrid_proba = xgb_proba
            model_used = "XGBoost Fallback Model"
            ensemble_method = "XGBoost only because Random Forest did not load"
            rf_score = None

        phishing_probability = float(hybrid_proba[1]) * 100
        legitimate_probability = float(hybrid_proba[0]) * 100
        predicted_label = 1 if hybrid_proba[1] >= THRESHOLD else 0
        is_safe = predicted_label == 0
        result = "Legitimate" if is_safe else "Phishing"
        risk = risk_level(phishing_probability)
        confidence = max(phishing_probability, legitimate_probability)
        feats = extract_url_features(url)

        return jsonify({
            "url": normalized_url,
            "domain": clean_domain,
            "result": result,
            "prediction": result,
            "label": int(predicted_label),
            "is_safe": bool(is_safe),
            "confidence": round(confidence, 2),
            "phishing_probability": round(phishing_probability, 2),
            "legitimate_probability": round(legitimate_probability, 2),
            "risk_score": round(phishing_probability, 2),
            "risk_level": risk,
            "model_used": model_used,
            "ensemble_method": ensemble_method,
            "rf_phishing_probability": rf_score,
            "xgb_phishing_probability": round(float(xgb_proba[1]) * 100, 2),
            "key_features": {
                "trusted_domain": False,
                "has_https": bool(feats.get("has_https", 0)),
                "has_ip_address": bool(feats.get("has_ip", 0)),
                "brand_hijack": bool(feats.get("brand_word_count", 0) > 0 and feats.get("has_https", 0) == 0),
                "suspicious_extension": bool(feats.get("has_suspicious_extension", 0)),
                "multiple_subdomains": bool(feats.get("many_subdomains", 0)),
                "suspicious_tld": bool(feats.get("suspicious_tld", 0)),
                "url_shortener": bool(feats.get("is_shortened", 0)),
                "phishing_keywords": bool(feats.get("phishing_word_count", 0) > 0)
            }
        })

    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    print("🚀 Starting SafeURL ML API at http://localhost:5000")
    app.run(debug=True, host="0.0.0.0", port=5000)
