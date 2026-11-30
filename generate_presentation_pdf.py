# ==========================================================
# GENERATE SCHOOL SALES PRESENTATION PDF (REPORTLAB)
# Professional Executive A4 Landscape Presentation
# ==========================================================

import os
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, total_pages):
        if self._pageNumber == 1:
            # Skip footer on cover page
            return

        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748b"))

        # Header rule
        self.setStrokeColor(colors.HexColor("#e2e8f0"))
        self.setLineWidth(0.75)
        self.line(40, 560, 802, 560)

        # Top Header title
        self.drawString(40, 567, "NEXT-GEN ZERO-COST INDIAN SCHOOL ERP | EXECUTIVE BRIEFING")
        self.drawRightString(802, 567, "100% SCHOOL DATA OWNERSHIP")

        # Footer rule
        self.line(40, 35, 802, 35)
        self.drawString(40, 24, "Confidential • Prepared for School Principals, Chairmen & Managing Committees")
        page_str = f"Page {self._pageNumber} of {total_pages}"
        self.drawRightString(802, 24, page_str)
        self.restoreState()


def build_pdf():
    pdf_filename = "School_ERP_Presentation.pdf"
    doc = SimpleDocTemplate(
        pdf_filename,
        pagesize=landscape(A4),
        leftMargin=40,
        rightMargin=40,
        topMargin=45,
        bottomMargin=45
    )

    styles = getSampleStyleSheet()

    # Custom typography styles
    title_style = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=28,
        leading=34,
        textColor=colors.HexColor('#0f172a'),
        alignment=1
    )

    subtitle_style = ParagraphStyle(
        'CoverSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=13,
        leading=18,
        textColor=colors.HexColor('#15803d'),
        alignment=1
    )

    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor('#0f172a'),
        spaceAfter=10
    )

    card_title = ParagraphStyle(
        'CardTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=14,
        textColor=colors.HexColor('#166534')
    )

    body_style = ParagraphStyle(
        'BodyDark',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#334155')
    )

    body_bold = ParagraphStyle(
        'BodyBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#0f172a')
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.white,
        alignment=1
    )

    story = []

    # ==========================================================
    # SLIDE 1: COVER PAGE
    # ==========================================================
    story.append(Spacer(1, 40))
    badge = Paragraph(
        "<para align='center'><font color='#15803d'><b>◆ NEXT-GENERATION CLOUD TECHNOLOGY FOR INDIAN SCHOOLS ◆</b></font></para>",
        styles['Normal']
    )
    story.append(badge)
    story.append(Spacer(1, 15))

    story.append(Paragraph("MODERN DIGITAL SCHOOL ERP SOLUTION", title_style))
    story.append(Spacer(1, 8))
    story.append(Paragraph("Complete School Automation • 100% School Data Ownership • Zero Recurring Infrastructure Cost", subtitle_style))
    story.append(Spacer(1, 25))

    # 3 High Impact Banner Cards
    banner_data = [
        [
            Paragraph("<b>0% Payment Gateway Fees</b><br/><font size='8' color='#475569'>Native UPI Intent (GPay/PhonePe/Paytm). Direct into School Account. Save ₹1.5L - ₹4L yearly.</font>", body_style),
            Paragraph("<b>Anti-Proxy GPS Attendance</b><br/><font size='8' color='#475569'>Live Camera Watermarked Selfie + Geofence radius lock. Automated daily salary & payroll engine.</font>", body_style),
            Paragraph("<b>100% Data Privacy & Security</b><br/><font size='8' color='#475569'>Zero vendor lock-in. Powered by private Cloudflare D1 & GitHub. Your data is 100% yours.</font>", body_style)
        ]
    ]
    banner_table = Table(banner_data, colWidths=[240, 240, 240])
    banner_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f0fdf4')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#bbf7d0')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#86efac')),
        ('TOPPADDING', (0, 0), (-1, -1), 12),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('LEFTPADDING', (0, 0), (-1, -1), 14),
        ('RIGHTPADDING', (0, 0), (-1, -1), 14),
    ]))
    story.append(banner_table)

    story.append(Spacer(1, 40))
    exec_meta = Paragraph(
        "<para align='center'><font size='9' color='#64748b'>Tailored for CBSE, ICSE & State Board Private Schools across India<br/>"
        "Executive Proposal & Technical Architecture Briefing • Academic Session 2026-2027</font></para>",
        styles['Normal']
    )
    story.append(exec_meta)

    # ==========================================================
    # SLIDE 2: WHY CHOOSE OUR SYSTEM? (KEY ADVANTAGES)
    # ==========================================================
    story.append(PageBreak())
    story.append(Paragraph("2. Why Indian Schools Are Switching to Our Zero-Cost Cloud ERP", section_heading))
    story.append(Paragraph("Traditional school ERP vendors charge exorbitant yearly SaaS subscriptions, take 2-3% cuts on fee collections, and lock school data on third-party servers. Our modern architecture eliminates all these pain points:", body_style))
    story.append(Spacer(1, 14))

    comparison_data = [
        [
            Paragraph("<b>Core Feature / Metric</b>", table_header_style),
            Paragraph("<b>Traditional School Software / SaaS Vendors</b>", table_header_style),
            Paragraph("<b>Our Modern Zero-Cost Cloud ERP</b>", table_header_style),
            Paragraph("<b>Annual School Savings</b>", table_header_style)
        ],
        [
            Paragraph("<b>Payment Gateway Fees</b>", body_bold),
            Paragraph("Charges 1.8% to 2.5% per fee transaction via Razorpay/PayU.<br/>For ₹2 Cr collection, school loses ₹4,00,000.", body_style),
            Paragraph("<b>Native UPI Intent (`upi://pay`) & Dynamic QR.</b><br/>Zero payment gateway commission. 100% money in school bank.", body_style),
            Paragraph("<font color='#15803d'><b>Saves ₹2,00,000 - ₹4,00,000 / Year</b></font>", body_style)
        ],
        [
            Paragraph("<b>Messaging / WhatsApp Fees</b>", body_bold),
            Paragraph("Charges ₹0.35 to ₹0.60 per WhatsApp/SMS API message.<br/>Recurring monthly recharge needed.", body_style),
            Paragraph("<b>Native WhatsApp Deep Linking (`wa.me`).</b><br/>Zero API cost. Unlimited instant parent alerts.", body_style),
            Paragraph("<font color='#15803d'><b>Saves ₹35,000 - ₹75,000 / Year</b></font>", body_style)
        ],
        [
            Paragraph("<b>Server & Cloud Hosting</b>", body_bold),
            Paragraph("Heavy recurring AWS/Azure/Server rental charges of ₹40,000 - ₹1,20,000 annually.", body_style),
            Paragraph("<b>Cloudflare Free Tier (Workers + D1 + R2 + Pages).</b><br/>5M reads/day & 10GB storage forever free.", body_style),
            Paragraph("<font color='#15803d'><b>₹0 Recurring Hosting Cost</b></font>", body_style)
        ],
        [
            Paragraph("<b>Teacher Attendance Proxy</b>", body_bold),
            Paragraph("Fingerprint scanners get damaged easily; manual registers are prone to proxy attendance.", body_style),
            Paragraph("<b>GPS Geofence Lock + Live Camera Selfie.</b><br/>Watermarked with lat/long & exact timestamp.", body_style),
            Paragraph("<font color='#15803d'><b>100% Anti-Proxy Precision</b></font>", body_style)
        ],
        [
            Paragraph("<b>Data Ownership & Privacy</b>", body_bold),
            Paragraph("Vendor owns your database. If you stop paying renewal fees, you lose all school records.", body_style),
            Paragraph("<b>100% School Data Ownership.</b><br/>Hosted directly inside school's private GitHub & Cloudflare.", body_style),
            Paragraph("<font color='#15803d'><b>Zero Vendor Lock-In</b></font>", body_style)
        ]
    ]

    comp_table = Table(comparison_data, colWidths=[120, 220, 240, 140])
    comp_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#166534')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e2e8f0')),
        ('TOPPADDING', (0, 0), (-1, -1), 7),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 7),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8fafc')])
    ]))
    story.append(comp_table)

    # ==========================================================
    # SLIDE 3: COMPLETE MODULE SHOWCASE
    # ==========================================================
    story.append(PageBreak())
    story.append(Paragraph("3. Complete Functional Module Showcase (Modules A to G)", section_heading))
    story.append(Paragraph("Engineered to handle every facet of daily Indian school management with effortless mobile-first efficiency:", body_style))
    story.append(Spacer(1, 12))

    module_data = [
        [
            Paragraph("<b>Module A: Native UPI Fee Engine</b>", card_title),
            Paragraph("<b>Module B: Teacher GPS & Payroll</b>", card_title),
            Paragraph("<b>Module C: Student Attendance</b>", card_title)
        ],
        [
            Paragraph("• Direct UPI intent (`upi://pay`) opens GPay/PhonePe.<br/>"
                      "• Dynamic QR code for desktop scanning.<br/>"
                      "• 12-digit UTR + compressed screenshot upload.<br/>"
                      "• Admin Pending Queue with 1-click Approve/Reject.<br/>"
                      "• Auto Late Fine logic after due day (e.g., 10th).<br/>"
                      "• Class-wise Fee Defaulter List with WhatsApp reminders.", body_style),
            Paragraph("• Haversine GPS distance check (e.g., 50m / 100m).<br/>"
                      "• Blocks punch-in if teacher is outside premises.<br/>"
                      "• Live camera selfie with timestamp & lat/lng watermark.<br/>"
                      "• Real-time auto-salary engine (MonuMobile spec).<br/>"
                      "• Tracks Present, Half-days, Late marks, Paid leaves & LOP.<br/>"
                      "• 1-Click Monthly Salary Slip PDF generation.", body_style),
            Paragraph("• Mobile-first 1-tap attendance for class teachers.<br/>"
                      "• Default all 'Present', tap only absentees.<br/>"
                      "• <b>Free Instant WhatsApp Parent Alert (`wa.me`):</b><br/>"
                      "  Automatically drafts bilingual English/Hindi notification for absent students.<br/>"
                      "• Zero SMS charges; 100% parent reach.", body_style)
        ],
        [
            Paragraph("<b>Module D: Marks & CBSE Report Card</b>", card_title),
            Paragraph("<b>Module E: Batch Student ID Cards</b>", card_title),
            Paragraph("<b>Module F & G: Homework & Rollover</b>", card_title)
        ],
        [
            Paragraph("• Subject-wise marks entry with custom teacher remarks.<br/>"
                      "• Auto-calculates Total, Percentage & Rank.<br/>"
                      "• Official CBSE 9-Point Grading Scale (A1 to E2).<br/>"
                      "• <b>Print-Ready A4 Report Card:</b> Bordered layout, school logo, photo, signatures, digital seal.", body_style),
            Paragraph("• Dedicated batch student ID card generator.<br/>"
                      "• Formats standard CR80 size (85.6mm x 54mm).<br/>"
                      "• Arranges 8 to 10 ID cards neatly per A4 page.<br/>"
                      "• Includes student photo, emergency contact, barcode, blood group, and Principal signature.", body_style),
            Paragraph("• Daily subject homework with attachments.<br/>"
                      "• School-wide digital circulars & notices.<br/>"
                      "• <b>Academic Session Rollover (Module G):</b><br/>"
                      "  Promote passed students (Class 5 -> 6), retain failures, archive Class 10/12 alumni with 1 click.", body_style)
        ]
    ]

    mod_table = Table(module_data, colWidths=[240, 240, 240])
    mod_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f0fdf4')),
        ('BACKGROUND', (0, 2), (-1, 2), colors.HexColor('#f0fdf4')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e2e8f0')),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('LEFTPADDING', (0, 0), (-1, -1), 10),
        ('RIGHTPADDING', (0, 0), (-1, -1), 10),
    ]))
    story.append(mod_table)

    # ==========================================================
    # SLIDE 4: DATA SECURITY & ZERO VENDOR LOCK-IN
    # ==========================================================
    story.append(PageBreak())
    story.append(Paragraph("4. Data Security, Cloud Architecture & Zero-Vendor Lock-in Guarantee", section_heading))
    story.append(Paragraph("Most schools suffer from 'Vendor Lock-in' where the software provider controls their database and demands ransom price hikes every year. Our solution provides 100% sovereign school data ownership:", body_style))
    story.append(Spacer(1, 14))

    sec_data = [
        [
            Paragraph("<b>Architectural Pillar</b>", table_header_style),
            Paragraph("<b>How It Works in Our Solution</b>", table_header_style),
            Paragraph("<b>School Benefit & Guarantee</b>", table_header_style)
        ],
        [
            Paragraph("<b>Cloudflare D1 SQL Database</b>", body_bold),
            Paragraph("Fast, serverless SQLite database replicated across hundreds of global data centers. Generates zero server downtime even during peak report card release hours.", body_style),
            Paragraph("<b>Free 5GB Storage & 5M Reads/Day:</b> More than enough for 2,000+ students for over 10 consecutive academic sessions.", body_style)
        ],
        [
            Paragraph("<b>Cloudflare R2 Object Storage</b>", body_bold),
            Paragraph("Stores teacher attendance selfies, student profile photos, and fee payment proof screenshots. Auto-compresses images on client devices to under 150KB.", body_style),
            Paragraph("<b>Free 10GB Storage:</b> Holds over 70,000 images with automatic 365-day lifecycle auto-clean so limits are never crossed.", body_style)
        ],
        [
            Paragraph("<b>Private GitHub Repository</b>", body_bold),
            Paragraph("All source code and database migration scripts reside in a private GitHub repository owned exclusively by the school principal or managing trust.", body_style),
            Paragraph("<b>100% Source Code Ownership:</b> No third party can disable your system or withhold access.", body_style)
        ],
        [
            Paragraph("<b>Automated Nightly Backups</b>", body_bold),
            Paragraph("Complete daily SQL database export (`schema.sql` + `data.sql`) can be downloaded to an offline hard drive or Google Drive with a single click.", body_style),
            Paragraph("<b>Disaster Recovery:</b> Complete database restoration in under 3 minutes in case of emergency.", body_style)
        ]
    ]

    sec_table = Table(sec_data, colWidths=[150, 310, 260])
    sec_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0f172a')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e2e8f0')),
        ('TOPPADDING', (0, 0), (-1, -1), 9),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 9),
        ('LEFTPADDING', (0, 0), (-1, -1), 10),
        ('RIGHTPADDING', (0, 0), (-1, -1), 10),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8fafc')])
    ]))
    story.append(sec_table)

    # ==========================================================
    # SLIDE 5: COMMERCIAL PACKAGES & IMPLEMENTATION ROADMAP
    # ==========================================================
    story.append(PageBreak())
    story.append(Paragraph("5. Commercial Packages & 7-Day Implementation Roadmap", section_heading))
    story.append(Paragraph("We ensure a frictionless, rapid onboarding process with zero disruption to regular school classes:", body_style))
    story.append(Spacer(1, 12))

    plan_data = [
        [
            Paragraph("<b>Implementation Stage</b>", table_header_style),
            Paragraph("<b>Timeline</b>", table_header_style),
            Paragraph("<b>Deliverables & Milestones</b>", table_header_style),
            Paragraph("<b>School Team Required</b>", table_header_style)
        ],
        [
            Paragraph("<b>Day 1 - 2: Cloud Account Setup</b>", body_bold),
            Paragraph("48 Hours", body_style),
            Paragraph("Setting up School's own Cloudflare & GitHub accounts. Configuring school settings, UPI ID, and exact GPS Geofencing coordinates.", body_style),
            Paragraph("School Administrator / IT Coordinator", body_style)
        ],
        [
            Paragraph("<b>Day 3 - 4: Data Import & Verification</b>", body_bold),
            Paragraph("48 Hours", body_style),
            Paragraph("Importing existing student & teacher records from Excel/CSV into Cloudflare D1. Setting up Class Fee structures and academic subjects.", body_style),
            Paragraph("Accountant / Office Clerk", body_style)
        ],
        [
            Paragraph("<b>Day 5: Staff & Teacher Training</b>", body_bold),
            Paragraph("1 Day", body_style),
            Paragraph("Hands-on 90-minute workshop for teachers: marking live GPS attendance, 1-tap student attendance, entering marks, and posting daily homework.", body_style),
            Paragraph("All Teaching Staff", body_style)
        ],
        [
            Paragraph("<b>Day 6: Parent Orientation & Circular</b>", body_bold),
            Paragraph("1 Day", body_style),
            Paragraph("Issuing school circular and video guide to parents for installing PWA on mobile phones and paying school fees via 0% commission UPI.", body_style),
            Paragraph("School Principal & Parents", body_style)
        ],
        [
            Paragraph("<b>Day 7: Full Go-Live & Handover</b>", body_bold),
            Paragraph("Day 7 Onwards", body_style),
            Paragraph("System goes live! Full administrative credentials and complete documentation handed over to Principal. 365-day technical support activated.", body_style),
            Paragraph("School Managing Committee", body_style)
        ]
    ]

    plan_table = Table(plan_data, colWidths=[150, 80, 360, 130])
    plan_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e293b')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e2e8f0')),
        ('TOPPADDING', (0, 0), (-1, -1), 7),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 7),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f8fafc')])
    ]))
    story.append(plan_table)

    story.append(Spacer(1, 20))
    closing_box = [
        [
            Paragraph("<b>Ready to modernize your school with 100% data sovereignty and ₹0 recurring costs?</b><br/>"
                      "<font size='8' color='#334155'>Contact our Implementation Team to schedule an interactive on-campus demo and complimentary data migration audit.</font>", body_style),
            Paragraph("<font color='#166534'><b>Email:</b> contact@svmsschool.edu.in<br/><b>Direct Hotline:</b> +91 98765 43210<br/><b>Portal:</b> https://svmsschool.edu.in</font>", body_style)
        ]
    ]
    closing_table = Table(closing_box, colWidths=[480, 240])
    closing_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f0fdf4')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#86efac')),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('LEFTPADDING', (0, 0), (-1, -1), 12),
        ('RIGHTPADDING', (0, 0), (-1, -1), 12),
    ]))
    story.append(closing_table)

    # Build the document
    doc.build(story, canvasmaker=NumberedCanvas)
    print("PDF generation completed successfully: School_ERP_Presentation.pdf")


if __name__ == "__main__":
    build_pdf()
