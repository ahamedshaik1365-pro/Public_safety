import random
from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.orm import Session
from app.ai.agents import AgenticCoordinator
from app.ai.risk_engine import (
    analyze_currency,
    analyze_message,
    analyze_qr,
    analyze_url,
    analyze_voice,
    _get_gemini,
)
from app.models.user import User
from app.models.case import FraudCase
from app.core.database import get_db
from app.schemas.intelligence import (
    ChatRequest,
    InvestigationRequest,
    MessageAnalysisRequest,
    UrlAnalysisRequest,
)
from app.services.auth import get_current_user

router = APIRouter(prefix="/intelligence", tags=["intelligence"])


def log_detected_fraud(db: Session, crime_type: str, title: str, risk_score: float, evidence: dict, reason: str):
    """Automatically log a high-risk detected scam into SQLite to populate the live map and graph."""
    if risk_score < 45:
        return
        
    from app.main import LOCATIONS
    state, district, base_lat, base_lng = random.choice(LOCATIONS)
    lat = round(base_lat + random.uniform(-0.06, 0.06), 6)
    lng = round(base_lng + random.uniform(-0.06, 0.06), 6)
    
    complaint_idx = db.query(FraudCase).count() + 1001
    
    new_case = FraudCase(
        complaint_id=f"PSI-2026-{complaint_idx}",
        title=title,
        crime_type=crime_type,
        priority="high" if risk_score >= 75 else "medium",
        risk_score=risk_score,
        state=state,
        district=district,
        latitude=lat,
        longitude=lng,
        evidence=evidence,
        status="open",
        summary=reason,
    )
    db.add(new_case)
    db.commit()


@router.post("/message")
def message_detection(
    payload: MessageAnalysisRequest, db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    result = analyze_message(payload.content, payload.channel, payload.phone_number)
    evidence = {"phone": payload.phone_number or "+91 99999 11111", "channel": payload.channel}
    log_detected_fraud(
        db, 
        crime_type="Digital Arrest" if "arrest" in payload.content.lower() else "UPI Fraud" if "upi" in payload.content.lower() else "OTP Fraud", 
        title="Automated Scam Message Alert", 
        risk_score=result.get("risk_score", 0), 
        evidence=evidence, 
        reason=result.get("reason", "")
    )
    return result


@router.post("/url")
def phishing_url(payload: UrlAnalysisRequest, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    result = analyze_url(str(payload.url))
    evidence = {"url": str(payload.url)}
    log_detected_fraud(
        db, 
        crime_type="Phishing", 
        title="Detected Phishing URL", 
        risk_score=result.get("risk_score", 0), 
        evidence=evidence, 
        reason=result.get("reason", "")
    )
    return result


@router.post("/voice")
async def voice_detection(
    file: UploadFile = File(...),
    transcript: str = Form(""),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    result = analyze_voice(transcript, file.filename)
    evidence = {"phone": "+91 98888 77777", "transcript": transcript, "file": file.filename}
    log_detected_fraud(
        db, 
        crime_type="Voice Spoofing", 
        title="Speech Spoofing Extortion", 
        risk_score=result.get("risk_score", 0), 
        evidence=evidence, 
        reason=result.get("reason", "")
    )
    return result


@router.post("/currency")
async def currency_detection(
    denomination: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    result = analyze_currency(denomination, file.filename)
    evidence = {"denomination": denomination, "image": file.filename}
    log_detected_fraud(
        db, 
        crime_type="Counterfeit Currency", 
        title=f"Fake Rs {denomination} Note Scan", 
        risk_score=result.get("risk_score", 0), 
        evidence=evidence, 
        reason=result.get("reason", "")
    )
    return result


@router.post("/qr")
async def qr_detection(
    file: UploadFile = File(...), db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    result = analyze_qr(file.filename)
    evidence = {"image": file.filename, "url": "http://fraudulent-qr-redirect.in"}
    log_detected_fraud(
        db, 
        crime_type="Fake QR Code", 
        title="Merchant QR Spoofing", 
        risk_score=result.get("risk_score", 0), 
        evidence=evidence, 
        reason=result.get("reason", "")
    )
    return result


@router.post("/investigate")
def agentic_investigation(
    payload: InvestigationRequest, db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    result = AgenticCoordinator().investigate(payload.subject, payload.evidence)
    log_detected_fraud(
        db, 
        crime_type="Digital Arrest", 
        title=f"Investigated Subject: {payload.subject}", 
        risk_score=result.get("overall_risk", 0), 
        evidence=payload.evidence, 
        reason=result.get("executive_summary", "")
    )
    return result


@router.post("/chat")
def chatbot(payload: ChatRequest, _: User = Depends(get_current_user)):
    """Multilingual AI safety assistant powered by Gemini."""
    client = _get_gemini()
    if client:
        try:
            system_prompt = (
                "You are a compassionate and knowledgeable Indian public safety AI assistant. "
                "Your role is to help citizens understand and respond to digital fraud, cybercrime, "
                "digital arrest scams, UPI fraud, and financial crimes. "
                "Always advise users to report to the National Cybercrime Reporting Portal (cybercrime.gov.in) "
                "or call the National Helpline 1930. "
                f"Respond in {payload.language}. Be concise, clear, and empathetic. "
                "Do NOT make up laws or specific legal procedures."
            )
            response = client.models.generate_content(
                model="gemini-2.0-flash",
                system_instruction=system_prompt,
                contents=f"User question: {payload.message}",
            )
            answer = response.text.strip()
            return {
                "language": payload.language,
                "answer": answer,
                "sources": [
                    "National Cybercrime Reporting Portal — cybercrime.gov.in",
                    "National Helpline — 1930",
                    "MHA Cyber Dost — @CyberDost on Twitter",
                ],
            }
        except Exception as e:
            pass

    # Fallback static response
    return {
        "language": payload.language,
        "answer": (
            "Preserve evidence, avoid further payment, block suspicious contacts, "
            "and file a report at cybercrime.gov.in or call 1930. "
            "For active threats, contact local police immediately."
        ),
        "sources": [
            "cybercrime.gov.in",
            "National Helpline 1930",
            "MHA Cyber Dost Advisory",
        ],
    }
