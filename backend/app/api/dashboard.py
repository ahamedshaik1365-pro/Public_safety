from fastapi import APIRouter, Depends
from app.models.user import User, UserRole
from app.services.auth import get_current_user, require_roles
from app.services.dashboard import analytics_series, graph_data, map_points, platform_statistics

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats")
def stats(_: User = Depends(get_current_user)):
    return platform_statistics()


@router.get("/analytics")
def analytics(_: User = Depends(get_current_user)):
    return analytics_series()


@router.get("/graph")
def fraud_graph(_: User = Depends(get_current_user)):
    return graph_data()


@router.get("/map")
def geospatial_map(_: User = Depends(get_current_user)):
    return map_points()


@router.get("/police")
def police_dashboard(_: User = Depends(require_roles(UserRole.police, UserRole.admin))):
    return {
        "total_cases": 7284,
        "open_cases": 924,
        "closed_cases": 6360,
        "high_risk_alerts": 118,
        "evidence_queue": 42,
        "timeline_events": ["Complaint filed", "UPI traced", "Bank freeze requested", "Field verification assigned"],
    }


@router.get("/bank")
def bank_dashboard(_: User = Depends(require_roles(UserRole.bank, UserRole.admin))):
    return {
        "fraud_transactions": 318,
        "risk_alerts": 76,
        "fake_currency_reports": 41,
        "suspicious_accounts": 129,
        "freeze_recommendations": 22,
        "blacklist": ["safehelp@upi", "acct-7781", "merchant-risk-41"],
    }


@router.get("/citizen")
def citizen_dashboard(_: User = Depends(get_current_user)):
    return {
        "complaints": 3,
        "tracked_complaints": ["PSI-2026-1001", "PSI-2026-1044"],
        "safety_tips": ["Never share OTP", "Verify police notices offline", "Do not install remote access apps"],
    }
