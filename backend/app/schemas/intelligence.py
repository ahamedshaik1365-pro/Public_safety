from pydantic import BaseModel, Field, HttpUrl


class MessageAnalysisRequest(BaseModel):
    phone_number: str | None = None
    channel: str = "sms"
    content: str = Field(min_length=2)


class UrlAnalysisRequest(BaseModel):
    url: HttpUrl


class UpiAnalysisRequest(BaseModel):
    upi_id: str


class InvestigationRequest(BaseModel):
    subject: str
    evidence: dict = Field(default_factory=dict)


class ChatRequest(BaseModel):
    language: str = "English"
    message: str


class AnalysisResponse(BaseModel):
    label: str
    risk_score: float
    confidence: float
    reason: str
    suggested_action: str
    indicators: list[str] = []
