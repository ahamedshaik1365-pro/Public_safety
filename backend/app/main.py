import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, dashboard, intelligence, reports
from app.core.config import get_settings
from app.core.database import Base, SessionLocal, engine
from app.core.security import hash_password
from app.models.case import FraudCase
from app.models.user import User, UserRole

settings = get_settings()
app = FastAPI(title=settings.app_name, version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(intelligence.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(reports.router, prefix="/api")

# ---------------------------------------------------------------------------
# Seed data — realistic Indian fraud case records
# ---------------------------------------------------------------------------

CRIME_TYPES = [
    "Digital Arrest",
    "UPI Fraud",
    "Phishing",
    "Investment Scam",
    "Counterfeit Currency",
    "Voice Spoofing",
    "OTP Fraud",
    "Loan Scam",
    "Fake QR Code",
    "Identity Theft",
]

LOCATIONS = [
    ("Karnataka", "Bengaluru", 12.9716, 77.5946),
    ("Karnataka", "Mysuru", 12.2958, 76.6394),
    ("Maharashtra", "Mumbai", 19.0760, 72.8777),
    ("Maharashtra", "Pune", 18.5204, 73.8567),
    ("Maharashtra", "Nagpur", 21.1458, 79.0882),
    ("Delhi", "New Delhi", 28.6139, 77.2090),
    ("Delhi", "Dwarka", 28.5921, 77.0460),
    ("Telangana", "Hyderabad", 17.3850, 78.4867),
    ("Telangana", "Warangal", 17.9784, 79.5941),
    ("Tamil Nadu", "Chennai", 13.0827, 80.2707),
    ("Tamil Nadu", "Coimbatore", 11.0168, 76.9558),
    ("West Bengal", "Kolkata", 22.5726, 88.3639),
    ("Gujarat", "Ahmedabad", 23.0225, 72.5714),
    ("Gujarat", "Surat", 21.1702, 72.8311),
    ("Rajasthan", "Jaipur", 26.9124, 75.7873),
    ("Uttar Pradesh", "Lucknow", 26.8467, 80.9462),
    ("Uttar Pradesh", "Agra", 27.1767, 78.0081),
    ("Punjab", "Amritsar", 31.6340, 74.8723),
    ("Madhya Pradesh", "Bhopal", 23.2599, 77.4126),
    ("Kerala", "Kochi", 9.9312, 76.2673),
    ("Andhra Pradesh", "Visakhapatnam", 17.6868, 83.2185),
    ("Bihar", "Patna", 25.5941, 85.1376),
    ("Haryana", "Gurugram", 28.4595, 77.0266),
    ("Odisha", "Bhubaneswar", 20.2961, 85.8245),
    ("Assam", "Guwahati", 26.1445, 91.7362),
    ("Jharkhand", "Ranchi", 23.3441, 85.3096),
    ("Chhattisgarh", "Raipur", 21.2514, 81.6296),
    ("Himachal Pradesh", "Shimla", 31.1048, 77.1734),
    ("Goa", "Panaji", 15.4909, 73.8278),
    ("Jammu and Kashmir", "Jammu", 32.7266, 74.8570),
]

TITLES = {
    "Digital Arrest": [
        "Digital arrest extortion via video call",
        "CBI impersonation digital arrest scam",
        "Narcotics department fake digital arrest",
        "ED officer impersonation for money laundering charge",
        "Customs official impersonation extortion",
    ],
    "UPI Fraud": [
        "UPI mule account money transfer",
        "Fake UPI collect request from scammer",
        "UPI ID spoofing in payment fraud",
        "Quick response UPI fraud scheme",
        "UPI PIN theft through social engineering",
    ],
    "Phishing": [
        "SBI internet banking phishing portal",
        "HDFC credit card phishing site",
        "Paytm KYC phishing email campaign",
        "RBI regulatory phishing communication",
        "Income tax refund phishing portal",
    ],
    "Investment Scam": [
        "Guaranteed crypto returns investment fraud",
        "Fake trading app Ponzi scheme",
        "Multi-level marketing investment fraud",
        "Offshore forex trading scam",
        "Stock tip WhatsApp group scam",
    ],
    "Counterfeit Currency": [
        "Fake Rs 500 notes at ATM",
        "FICN seizure at border checkpoint",
        "Counterfeit Rs 2000 note at bank",
        "Fake currency in market transaction",
        "High-quality FICN detected at POS",
    ],
    "Voice Spoofing": [
        "AI-generated voice impersonation call",
        "Robocall spoofing official helpline",
        "Bank manager voice clone fraud",
        "Deepfake audio financial extortion",
        "Spoofed police officer call",
    ],
    "OTP Fraud": [
        "OTP sharing social engineering attack",
        "Fake bank KYC OTP theft",
        "SIM swap OTP interception fraud",
        "Remote desktop OTP fraud session",
        "WhatsApp OTP verification hijack",
    ],
    "Loan Scam": [
        "Instant loan processing fee fraud",
        "Pre-approved personal loan scam",
        "Fake NBFC loan documentation fraud",
        "App-based loan harassment scam",
        "Loan waiver advance fee fraud",
    ],
    "Fake QR Code": [
        "QR code redirect to phishing portal",
        "Tampered merchant QR code payment fraud",
        "Fake parking fine QR code scam",
        "WhatsApp QR hijack for account takeover",
        "ATM QR code skimming device",
    ],
    "Identity Theft": [
        "Aadhaar identity theft for bank account",
        "PAN card misuse in financial fraud",
        "Passport forgery for KYC fraud",
        "Dark web personal data sale",
        "Deepfake video KYC bypass",
    ],
}

EVIDENCES = {
    "Digital Arrest": {"phone": "+91 98765 43210", "upi": "cbiclear@upi", "url": "http://verify-cbi-login.xyz/pay"},
    "UPI Fraud": {"phone": "+91 91234 56789", "upi": "fastpay123@paytm"},
    "Phishing": {"url": "http://sbi-secure-login.xyz/verify", "phone": "+91 80000 12345"},
    "Investment Scam": {"url": "http://cryptoprofit-daily.top/invest", "phone": "+91 77777 88888"},
    "Counterfeit Currency": {"denomination": "500", "image": "suspect_note.jpg"},
    "Voice Spoofing": {"phone": "+91 99999 00000", "transcript": "This is the CBI. You must join a video call immediately or face arrest."},
    "OTP Fraud": {"phone": "+91 88888 12345", "upi": "otpvictim@ybl"},
    "Loan Scam": {"phone": "+91 70000 54321", "upi": "loanfee@okicici"},
    "Fake QR Code": {"url": "http://merchant-verify.xyz/qr", "phone": "+91 95555 66666"},
    "Identity Theft": {"phone": "+91 96666 77777", "url": "http://aadhar-kyc-update.top/verify"},
}

random.seed(2026)


def seed(db: Session) -> None:
    # Demo users
    users = [
        ("Citizen Demo", "citizen@demo.in", UserRole.citizen),
        ("Police Demo", "police@demo.in", UserRole.police),
        ("Bank Demo", "bank@demo.in", UserRole.bank),
        ("Admin Demo", "admin@demo.in", UserRole.admin),
    ]
    for name, email, role in users:
        if not db.query(User).filter(User.email == email).first():
            db.add(
                User(
                    name=name,
                    email=email,
                    role=role,
                    password_hash=hash_password("Password123"),
                    department="Demo Command Center",
                )
            )

    # Seed 30 diverse fraud cases if none exist
    if db.query(FraudCase).count() == 0:
        case_idx = 1001
        for i in range(30):
            crime = random.choice(CRIME_TYPES)
            state, district, base_lat, base_lng = random.choice(LOCATIONS)
            # Slightly randomize coordinates within the city
            lat = round(base_lat + random.uniform(-0.08, 0.08), 6)
            lng = round(base_lng + random.uniform(-0.08, 0.08), 6)
            risk = round(random.uniform(42, 97), 1)
            title = random.choice(TITLES[crime])
            evidence = EVIDENCES.get(crime, {}).copy()
            created = datetime.utcnow() - timedelta(days=random.randint(0, 90))

            db.add(
                FraudCase(
                    complaint_id=f"PSI-2026-{case_idx}",
                    title=title,
                    crime_type=crime,
                    priority="high" if risk >= 75 else "medium" if risk >= 55 else "low",
                    risk_score=risk,
                    state=state,
                    district=district,
                    latitude=lat,
                    longitude=lng,
                    evidence=evidence,
                    status=random.choice(["open", "open", "investigating", "closed"]),
                    summary=f"{crime} complaint filed in {district}, {state}. Risk score {risk}/100.",
                    created_at=created,
                )
            )
            case_idx += 1

    db.commit()


@app.on_event("startup")
def startup() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed(db)
    finally:
        db.close()


@app.get("/api/health")
def health():
    return {"status": "ok", "service": settings.app_name}
