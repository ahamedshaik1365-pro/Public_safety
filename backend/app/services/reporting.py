from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas


def build_case_pdf(case_id: str, payload: dict) -> bytes:
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    y = height - 60
    
    # Title
    pdf.setFont("Helvetica-Bold", 16)
    pdf.drawString(50, y, "AI Digital Public Safety Intelligence Report")
    y -= 35
    
    # Metadata rows
    rows = [
        ("Case ID", case_id),
        ("Classification", payload.get("classification", "High Risk")),
        ("Risk Score", f"{payload.get('overall_risk', 'N/A')}%"),
    ]
    
    for label, value in rows:
        pdf.setFont("Helvetica-Bold", 10)
        pdf.drawString(50, y, f"{label}:")
        pdf.setFont("Helvetica", 10)
        pdf.drawString(150, y, str(value))
        y -= 24
        
    # Summary with line wrapping
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(50, y, "Summary:")
    pdf.setFont("Helvetica", 10)
    
    summary_text = payload.get("executive_summary", payload.get("summary", "Generated case intelligence report."))
    words = summary_text.split(" ")
    lines = []
    current_line = []
    
    for word in words:
        current_line.append(word)
        # check width of line
        line_str = " ".join(current_line)
        if pdf.stringWidth(line_str, "Helvetica", 10) > 380:
            current_line.pop()
            lines.append(" ".join(current_line))
            current_line = [word]
    if current_line:
        lines.append(" ".join(current_line))
        
    for line in lines:
        pdf.drawString(150, y, line)
        y -= 16
        
    y -= 12
    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(50, y, "Recommendations")
    y -= 20
    pdf.setFont("Helvetica", 10)
    for item in payload.get("recommendations", ["Preserve evidence", "Escalate to cyber cell", "Notify stakeholders"]):
        pdf.drawString(65, y, f"- {item}"[:105])
        y -= 18
        
    y -= 30
    pdf.line(50, y, 240, y)
    pdf.drawString(50, y - 15, "Officer Signature")
    pdf.showPage()
    pdf.save()
    return buffer.getvalue()

