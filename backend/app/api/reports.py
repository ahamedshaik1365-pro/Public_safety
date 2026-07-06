from fastapi import APIRouter, Depends, Response
from app.models.user import User
from app.schemas.intelligence import InvestigationRequest
from app.services.auth import get_current_user
from app.services.reporting import build_case_pdf

router = APIRouter(prefix="/reports", tags=["reports"])


@router.post("/{case_id}/pdf")
def report_pdf(case_id: str, payload: InvestigationRequest, _: User = Depends(get_current_user)):
    from app.ai.agents import AgenticCoordinator
    # Generate dynamic coordinator analysis
    analysis = AgenticCoordinator().investigate(payload.subject, payload.evidence)
    
    data = {
        "classification": analysis.get("classification", "High Risk"),
        "overall_risk": analysis.get("overall_risk", 80),
        "executive_summary": analysis.get("executive_summary", f"Automated report for {payload.subject}."),
        "recommendations": analysis.get("recommendations", ["Preserve evidence", "Trace account flow"]),
    }
    return Response(
        content=build_case_pdf(case_id, data),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{case_id}.pdf"'},
    )

