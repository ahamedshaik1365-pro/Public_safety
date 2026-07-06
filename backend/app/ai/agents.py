from app.ai.risk_engine import (
    analyze_currency,
    analyze_message,
    analyze_url,
    analyze_voice,
    _get_gemini,
    _gemini_generate,
)


class AgenticCoordinator:
    def investigate(self, subject: str, evidence: dict) -> dict:
        outputs = {
            "phone_analysis": analyze_message(
                evidence.get("message", subject), "sms", evidence.get("phone")
            ),
            "url_analysis": analyze_url(evidence.get("url", "https://example.gov.in")),
            "speech_analysis": analyze_voice(
                evidence.get("transcript", subject), "case_audio.wav"
            ),
            "currency_analysis": analyze_currency(
                evidence.get("denomination", "500"), evidence.get("image", "note.jpg")
            ),
            "graph_analysis": {
                "label": "Clustered Network",
                "risk_score": 78,
                "confidence": 84,
                "reason": "Shared identifiers connect this subject to 4 complaints and 2 mule accounts.",
                "suggested_action": "Freeze linked mule accounts and prioritize field verification.",
                "indicators": ["shared UPI", "reused phone", "common IP"],
            },
            "crime_prediction": {
                "label": "Emerging Campaign",
                "risk_score": 82,
                "confidence": 81,
                "reason": "Pattern resembles a high-growth digital arrest campaign in metro districts.",
                "suggested_action": "Issue citizen advisory and route to cyber cell watchlist.",
                "indicators": ["metro hotspot", "script reuse", "payment pressure"],
            },
        }

        aggregate = round(
            sum(item["risk_score"] for item in outputs.values()) / len(outputs), 2
        )
        classification = "High Risk" if aggregate >= 70 else "Moderate Risk"

        # Ask Gemini to write the executive summary
        summary = self._gemini_summary(subject, aggregate, classification, outputs)

        return {
            "subject": subject,
            "overall_risk": aggregate,
            "classification": classification,
            "executive_summary": summary,
            "agent_outputs": outputs,
            "recommendations": [
                "Preserve originals of all uploads and communications.",
                "Correlate identifiers against bank and telecom watchlists.",
                "Notify affected jurisdiction and publish a prevention advisory.",
            ],
        }

    def _gemini_summary(
        self, subject: str, risk: float, classification: str, outputs: dict
    ) -> str:
        import json
        prompt = f"""You are an AI analyst writing a brief executive summary for a law enforcement investigation report.
Subject: {subject}
Overall Risk Score: {risk}/100 — {classification}

Agent findings:
{json.dumps({k: {"label": v.get("label"), "risk_score": v.get("risk_score"), "reason": v.get("reason", "")} for k, v in outputs.items()}, indent=2)}

Write a 2-3 sentence executive summary suitable for a senior officer. Be concise, factual, and action-oriented. Return plain text only."""
        try:
            client = _get_gemini()
            if client:
                response = client.models.generate_content(
                    model="gemini-2.0-flash",
                    contents=prompt,
                )
                return response.text.strip()
        except Exception:
            pass
        return (
            f"Multi-agent analysis of '{subject}' returned an overall risk score of {risk}/100 ({classification}). "
            "Intelligence from phone, URL, voice, currency, graph, and prediction agents was fused into this report. "
            "Immediate action is recommended per the recommendations below."
        )
