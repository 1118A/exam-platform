import os
from datetime import datetime
from reportlab.lib.pagesizes import letter, landscape
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.colors import HexColor

class CertificateService:
    @staticmethod
    def generate_pdf_certificate(
        student_name: str,
        exam_title: str,
        percentage: float,
        verification_code: str
    ) -> str:
        """Generates a landscape certificate PDF and returns the relative asset path."""
        # Create output directory
        out_dir = os.path.join("uploads", "certificates")
        os.makedirs(out_dir, exist_ok=True)
        filename = f"cert_{verification_code}.pdf"
        file_path = os.path.join(out_dir, filename)

        # Setup document in landscape mode
        doc = SimpleDocTemplate(
            file_path,
            pagesize=landscape(letter),
            rightMargin=40,
            leftMargin=40,
            topMargin=40,
            bottomMargin=40
        )
        
        styles = getSampleStyleSheet()
        
        title_style = ParagraphStyle(
            'CertTitle',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=34,
            leading=40,
            textColor=HexColor("#1A365D"),  # Navy Blue
            alignment=1  # Center
        )
        
        body_style = ParagraphStyle(
            'CertBody',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=16,
            leading=24,
            textColor=HexColor("#2D3748"),
            alignment=1
        )
        
        name_style = ParagraphStyle(
            'CertName',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=26,
            leading=30,
            textColor=HexColor("#2B6CB0"),  # Bright Blue
            alignment=1
        )
        
        code_style = ParagraphStyle(
            'CertCode',
            parent=styles['Normal'],
            fontName='Helvetica-Oblique',
            fontSize=11,
            leading=14,
            textColor=HexColor("#718096"),
            alignment=1
        )

        story = []
        story.append(Spacer(1, 40))
        story.append(Paragraph("CERTIFICATE OF COMPLETION", title_style))
        story.append(Spacer(1, 30))
        story.append(Paragraph("This is proudly presented to", body_style))
        story.append(Spacer(1, 15))
        story.append(Paragraph(student_name, name_style))
        story.append(Spacer(1, 15))
        story.append(Paragraph("for successfully passing the examination", body_style))
        story.append(Spacer(1, 10))
        story.append(Paragraph(f"<b>{exam_title}</b>", name_style))
        story.append(Spacer(1, 10))
        story.append(Paragraph(f"achieving a score of <b>{percentage:.1f}%</b>.", body_style))
        story.append(Spacer(1, 50))
        story.append(Paragraph(f"Verification Code: {verification_code}", code_style))
        story.append(Paragraph(f"Date of Issue: {datetime.now().strftime('%Y-%m-%d')}", code_style))
        
        doc.build(story)
        
        # Return public URL path
        return f"/uploads/certificates/{filename}"

certificate_service = CertificateService()
