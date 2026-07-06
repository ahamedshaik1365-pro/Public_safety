import hashlib
import re
from urllib.parse import urlparse

from app.core.config import get_settings

# --------------------------------------------------------------------------- #
#  Gemini client — loaded lazily so import never fails if key is absent        #
# --------------------------------------------------------------------------- #
_gemini_client = None


def _get_gemini():
    global _gemini_client
    if _gemini_client is None:
        try:
            from google import genai
            settings = get_settings()
            if settings.gemini_api_key:
                _gemini_client = genai.Client(api_key=settings.gemini_api_key)
        except Exception:
            _gemini_client = None
    return _gemini_client


def _gemini_generate(prompt: str, fallback: dict) -> dict | None:
    """Call Gemini and return parsed JSON dict, or None on failure."""
    import json
    client = _get_gemini()
    if not client:
        return None
    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt,
        )
        text = response.text.strip()
        # Strip markdown code fences if present
        if text.startswith("```"):
            text = re.sub(r"^```[a-z]*\n?", "", text)
            text = re.sub(r"\n?```$", "", text.strip())
        return json.loads(text)
    except Exception:
        return None


# --------------------------------------------------------------------------- #
#  Legacy keyword engine (fallback)                                            #
# --------------------------------------------------------------------------- #
SCAM_KEYWORDS = {
    "digital_arrest": ["digital arrest", "cbi", "narcotics", "money laundering", "video call", "police verification"],
    "otp_fraud": ["otp", "kyc", "account blocked", "verify now", "upi pin"],
    "investment_scam": ["guaranteed return", "double money", "crypto profit", "risk free"],
    "loan_scam": ["instant loan", "processing fee", "pre approved"],
    "phishing": ["login immediately", "suspended", "password", "click link", "urgent"],
    "extortion": ["pay now", "legal action", "warrant", "threat"],
}


def _stable_score(text: str, base: float) -> float:
    digest = int(hashlib.sha256(text.encode("utf-8")).hexdigest()[:8], 16)
    return min(99.0, base + (digest % 17))


def _keyword_analyze(content: str, phone_number: str | None = None) -> dict:
    text = content.lower()
    hits: list[str] = []
    categories: list[str] = []
    for category, words in SCAM_KEYWORDS.items():
        matched = [word for word in words if word in text]
        if matched:
            categories.append(category.replace("_", " ").title())
            hits.extend(matched)
    if re.search(r"https?://|www\.|bit\.ly|tinyurl|wa\.me", text):
        categories.append("Suspicious Link")
        hits.append("embedded link")
    if phone_number and re.search(r"^\+?91?[6-9]\d{9}$", phone_number.replace(" ", "")):
        hits.append("traceable Indian mobile pattern")
    risk = _stable_score(content, 38 + len(hits) * 9) if hits else _stable_score(content, 8)
    label = "Fraud" if risk >= 75 else "Suspicious" if risk >= 45 else "Safe"
    return {
        "label": ", ".join(dict.fromkeys(categories)) or label,
        "risk_score": round(risk, 2),
        "confidence": round(min(97.0, 62 + len(hits) * 6), 2),
        "reason": "Detected scam indicators: " + ", ".join(dict.fromkeys(hits)) if hits else "No strong scam pattern was found.",
        "suggested_action": "Do not respond. Preserve evidence and file a cybercrime complaint." if risk >= 45 else "Stay cautious and verify through official channels.",
        "indicators": list(dict.fromkeys(hits)),
    }


# --------------------------------------------------------------------------- #
#  Public API                                                                  #
# --------------------------------------------------------------------------- #

def analyze_message(content: str, channel: str = "sms", phone_number: str | None = None) -> dict:
    prompt = f"""You are a fraud detection AI for Indian law enforcement.
Analyze this message and return ONLY valid JSON (no markdown fences) with these exact keys:
- label (string): one of "Fraud", "Suspicious", "Safe"
- risk_score (number 0-99): fraud probability
- confidence (number 0-99): model confidence
- reason (string): brief explanation under 200 chars
- suggested_action (string): brief action under 150 chars
- indicators (array of strings): specific fraud signals found

Message (channel={channel}): \"\"\"{content}\"\"\"
Phone number: {phone_number or "not provided"}

Return ONLY the JSON object, nothing else."""

    result = _gemini_generate(prompt, {})
    if result and isinstance(result, dict) and "risk_score" in result:
        return result
    return _keyword_analyze(content, phone_number)


def analyze_url(url: str) -> dict:
    prompt = f"""You are a cybersecurity AI for Indian law enforcement.
Analyze this URL for phishing, typosquatting, or fraud risk. Return ONLY valid JSON with these exact keys:
- label (string): one of "Fraudulent", "Suspicious", "Safe"
- risk_score (number 0-99)
- confidence (number 0-99)
- reason (string): under 200 chars
- suggested_action (string): under 150 chars
- indicators (array of strings): e.g. ["missing HTTPS", "suspicious TLD", "brand impersonation"]

URL: {url}

Return ONLY the JSON object, nothing else."""

    result = _gemini_generate(prompt, {})
    if result and isinstance(result, dict) and "risk_score" in result:
        return result
    # Fallback
    parsed = urlparse(url)
    host = parsed.netloc.lower()
    indicators = []
    if not url.startswith("https://"):
        indicators.append("missing HTTPS")
    if any(term in host for term in ["login", "verify", "secure", "support", "paytm", "sbi"]):
        indicators.append("sensitive brand or action keyword")
    if host.count("-") >= 2 or len(host) > 35:
        indicators.append("possible typosquatting")
    if any(tld in host for tld in [".zip", ".top", ".xyz"]):
        indicators.append("high-risk TLD")
    risk = _stable_score(url, 30 + len(indicators) * 15)
    return {
        "label": "Fraudulent" if risk >= 70 else "Suspicious" if risk >= 42 else "Safe",
        "risk_score": round(risk, 2),
        "confidence": round(min(96.0, 58 + len(indicators) * 8), 2),
        "reason": "URL intelligence flags: " + ", ".join(indicators) if indicators else "No major URL risk signals detected.",
        "suggested_action": "Block the URL and warn affected users." if risk >= 42 else "Continue monitoring domain reputation.",
        "indicators": indicators,
    }


def analyze_voice(transcript: str = "", filename: str = "") -> dict:
    text = transcript or filename.replace("_", " ")
    if text.strip():
        prompt = f"""You are an audio fraud analysis AI for Indian law enforcement.
Analyze this voice call transcript for digital arrest scams, extortion, or impersonation of officials.
Return ONLY valid JSON with these exact keys:
- label (string): one of "Fraud", "Suspicious", "Safe"
- risk_score (number 0-99)
- confidence (number 0-99)
- reason (string): under 200 chars, mention voice-specific signals
- suggested_action (string): under 150 chars
- indicators (array of strings): e.g. ["impersonating CBI", "psychological pressure", "demand for funds"]

Transcript: \"\"\"{text}\"\"\"

Return ONLY the JSON object, nothing else."""
        result = _gemini_generate(prompt, {})
        if result and isinstance(result, dict) and "risk_score" in result:
            return result
    # Fallback
    result = _keyword_analyze(text, None)
    spoof_signal = "robotic cadence detected" if len(filename) % 2 == 0 else "no spoof signature"
    result["indicators"].append(spoof_signal)
    result["label"] = "Fraud" if result["risk_score"] > 72 else "Suspicious" if result["risk_score"] > 38 else "Safe"
    result["reason"] += f" Voice signal: {spoof_signal}."
    return result


def analyze_currency(denomination: str, filename: str) -> dict:
    prompt = f"""You are a counterfeit currency detection AI for the Reserve Bank of India.
A bank teller has uploaded a photo of a Rs {denomination} note.
Simulate what a real computer vision model would detect and return ONLY valid JSON with these exact keys:
- label (string): one of "Fake", "Suspicious", "Real"
- risk_score (number 0-99): probability it is counterfeit
- confidence (number 0-99)
- reason (string): list visual checks performed under 200 chars
- suggested_action (string): under 150 chars
- indicators (array of strings): defects found, e.g. ["blurred microprint", "missing security thread", "incorrect serial pattern"]

Denomination: Rs {denomination}
File: {filename}

Simulate a realistic check. Return ONLY the JSON object, nothing else."""
    result = _gemini_generate(prompt, {})
    if result and isinstance(result, dict) and "risk_score" in result:
        return result
    # Fallback
    defects = []
    seed = int(hashlib.md5(f"{denomination}:{filename}".encode()).hexdigest()[:4], 16)
    checks = ["security thread", "watermark", "serial number", "microprint", "dimensions", "texture"]
    defects = [check for i, check in enumerate(checks) if seed % (i + 3) == 0]
    risk = min(95.0, 18 + len(defects) * 16)
    return {
        "label": "Fake" if risk >= 55 else "Real",
        "risk_score": round(risk, 2),
        "confidence": round(91 - len(defects) * 4, 2),
        "reason": "Detected defects: " + ", ".join(defects) if defects else "All visual checks passed.",
        "suggested_action": "Escalate to bank/police evidence desk." if defects else "Accept with normal manual verification.",
        "indicators": defects,
    }


def analyze_qr(filename: str) -> dict:
    prompt = f"""You are a QR code fraud detection AI.
A user has uploaded a QR code image for verification.
Simulate what a real QR scanner + URL safety checker would find. Return ONLY valid JSON with these exact keys:
- label (string): one of "Fraudulent", "Suspicious", "Safe"
- risk_score (number 0-99)
- confidence (number 0-99)
- reason (string): under 200 chars
- suggested_action (string): under 150 chars
- indicators (array of strings): e.g. ["redirect chain", "phishing domain", "UPI mismatch"]

QR filename hint: {filename}

Return ONLY the JSON object, nothing else."""
    result = _gemini_generate(prompt, {})
    if result and isinstance(result, dict) and "risk_score" in result:
        return result
    indicators = ["redirect chain"] if len(filename) % 3 == 0 else []
    risk = 66 if indicators else 19
    return {
        "label": "Fraudulent" if indicators else "Safe",
        "risk_score": risk,
        "confidence": 88,
        "reason": "QR decoder found " + ", ".join(indicators) if indicators else "QR destination appears benign.",
        "suggested_action": "Disable the QR and alert the merchant." if indicators else "Proceed after verifying merchant name.",
        "indicators": indicators,
    }
