# 🚀 MASTER BLUEPRINT: ZERO-COST COMPLETE INDIAN SCHOOL ERP
*(Copy-Paste this entire document into **Google Antigravity IDE** as `BLUEPRINT.md` and follow the step-by-step execution prompts at the bottom. No manual coding is required.)*

---

## 1. PROJECT OVERVIEW & CORE PHILOSOPHY
Build a complete, mobile-first, Progressive Web App (PWA) **School Management ERP** tailored for Indian Private Schools (CBSE/ICSE/State Board).
- **100% Zero Infrastructure Cost:** Engineered specifically to run entirely on **Cloudflare's Free Tier** (Cloudflare Pages + Cloudflare Workers + Cloudflare D1 + Cloudflare R2) connected to a private **GitHub Repository** owned by the school.
- **100% School Data Ownership:** All accounts (GitHub, Cloudflare, Gmail) belong to the school. No third-party external database or paid SaaS APIs are used.
- **Zero Payment Gateway Fees:** Uses Native **UPI Intent Deep Linking (`upi://pay?...`)** with manual screenshot + UTR verification.
- **Zero Paid Messaging Fees:** Uses Native **WhatsApp Deep Linking (`https://wa.me/...`)** for instant parent notifications.

---

## 2. MANDATORY ZERO-COST TECH STACK
1. **Frontend:** React + Vite + Tailwind CSS + Lucide Icons + `html2pdf.js` / `@react-pdf/renderer` (for A4 Marksheet, Fee Receipts, ID Cards, and Presentation PDF). Configured as an installable **PWA** (`manifest.json` + Service Worker).
2. **Backend:** Cloudflare Workers (Hono.js framework recommended for clean routing & JWT authentication).
3. **Database:** Cloudflare D1 (SQLite) — Free tier gives 5GB storage & 5M reads/day.
4. **Object Storage:** Cloudflare R2 — Free tier gives 10GB storage. Used for storing UPI payment screenshots, Teacher attendance selfies, Student photos, and School Logo.
   - *Storage Optimization Rule:* Compress all uploaded images on the client side (WebP/JPEG max 150KB) before uploading to R2, and configure an R2 Lifecycle Rule to auto-delete temporary attendance selfies & verified UPI screenshots older than **365 days** so storage never exceeds the free 10GB limit.

---

## 3. ROLE-BASED ACCESS CONTROL (NO PUBLIC SIGN-UP)
There must be **NO public registration page**. Only the School Super Admin can create accounts and assign credentials.

1. **Super Admin (Principal / School Owner):**
   - Full master control over the system.
   - Configure School Profile (Name, Address, Affiliation No., Logo, Principal Signature image, School UPI ID, School GPS Latitude/Longitude & Geofence Radius in meters).
   - Create/Edit/Deactivate Teachers, Classes, Sections, Subjects, and Fee Structures.
   - Manage permissions (enable/disable specific rights for any teacher).
   - Approve/Reject UPI Fee submissions.
   - View Teacher Attendance logs, GPS selfies, and finalize monthly salaries.
   - Trigger **Academic Session Rollover** (New Year promotion).
2. **Teacher Login:**
   - Mark own attendance via **GPS Geofencing + Live Camera Selfie**.
   - View own live attendance stats and real-time calculated salary for the current month.
   - Mark daily attendance for assigned classes.
   - Enter subject-wise exam marks and add custom/preset **Teacher Remarks**.
   - Upload Fee Payment Screenshots (if a parent pays cash/UPI directly through a teacher).
   - Post Daily Homework & Class Notices.
3. **Student / Parent Login:**
   - View Fee Dues, Fee History, and download Paid Fee Receipts.
   - Pay Fees directly via **Native UPI Intent** and upload payment screenshot + UTR number.
   - View Attendance percentage & daily calendar.
   - View & Download Printable **Report Card (Marksheet)** and **Student ID Card**.
   - View Daily Homework & School Notices.

---

## 4. COMPLETE FEATURE SPECIFICATIONS (NOTHING MUST BE MISSED)

### Module A: Native UPI Intent Fee Management (No Payment Gateway)
- **Fee Structure:** Admin defines class-wise fees (Tuition, Exam, Transport, Annual, etc.) and optional **Auto Late Fine** rule (e.g., ₹50 fine after the 10th of the month, toggleable ON/OFF by Admin).
- **Parent Payment Flow:**
  1. Parent clicks **"Pay Fee Now"**.
  2. System generates a standard UPI Intent link:
     `upi://pay?pa={SCHOOL_UPI_ID}&pn={SCHOOL_NAME}&am={DUE_AMOUNT}&cu=INR&tn=Fee_{ADMISSION_NO}_{MONTH}`
  3. Clicking opens GPay, PhonePe, Paytm, or BHIM directly on the user's phone with exact amount and details pre-filled. (Also display a dynamic QR code on screen if paying from a desktop/laptop).
  4. Immediately below, provide a form to upload the **Payment Screenshot** + enter the **12-digit UTR / Reference Number**.
- **Teacher Collection Flow:** Teachers also have an option to upload a fee screenshot + UTR on behalf of a student if collected offline/via teacher's phone.
- **Admin Verification Dashboard:**
  - Shows a "Pending Verifications" queue with student details, amount, UTR number, and clickable screenshot preview.
  - Admin checks their bank app and clicks **"Approve"** or **"Reject (with reason)"**.
  - On Approval: Fee status becomes `PAID`, an official **Printable Fee Receipt** is generated, and a **"Send Receipt on WhatsApp"** button appears.
- **Fee Defaulter List:** One-click filterable list (Class-wise / Month-wise) showing all students with pending fees + one-click WhatsApp reminder button.

### Module B: Teacher GPS Geofencing Attendance & Auto-Payroll (MonuMobile Structure)
- **Geofencing Lock:**
  - Admin saves the school's exact Latitude, Longitude, and allowed radius (e.g., `50m` or `100m`).
  - When a teacher clicks **Punch-In** or **Punch-Out**, the browser fetches `navigator.geolocation`.
  - Using the **Haversine Formula**, calculate distance from school. If `distance > allowed_radius`, **BLOCK** attendance and show: *"You are {distance}m away from school premises. Attendance only allowed inside school."*
- **Live Camera Selfie (Anti-Proxy):**
  - Do NOT allow `<input type="file">` from gallery. Use `navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } })` to capture a live selfie.
  - Overlay watermark on the captured image: **Date, Exact Time, Latitude/Longitude, and Teacher Name**, then upload to Cloudflare R2.
- **Real-Time Auto-Salary Engine:**
  - Admin sets each teacher's `Monthly_Base_Salary`, `Allowed_Paid_Leaves` per month (e.g., 1 or 2), `Shift_Start_Time` (for late mark calculation), and `Half_Day_Rules`.
  - **Live Dashboard for Teacher & Admin:** Shows dynamically every single day:
    - Total Working Days in Month
    - Days Present / Half-Days / Late Marks
    - Paid Leaves Used vs. Unpaid Leaves (LOP - Loss of Pay)
    - **Net Earned Salary Till Today** & **Projected Month-End Salary** (`Per_Day_Rate = Base_Salary / Total_Days_in_Month`).
    - Admin can export a monthly **Salary Slip PDF** for each teacher.

### Module C: Student Attendance & Free WhatsApp Alerts
- Teachers select their assigned class/section and mark students `Present`, `Absent`, or `Leave` with one tap (default all Present, tap only absentees for speed).
- **Free WhatsApp Share Integration:** Next to every Absent student (and on Fee Receipts / Notices), provide a **"Send on WhatsApp"** button that opens `https://wa.me/91{PARENT_PHONE}?text={ENCODED_MESSAGE}` with a clean pre-written message in English/Hindi. Zero API cost.

### Module D: Exams, Teacher Remarks & Printable A4 Report Card
- Admin creates Exams (Unit Test 1, Half-Yearly, Annual, etc.) and sets max marks per subject.
- Teachers enter subject marks for their class and select/type **Teacher Remarks** (e.g., *"Excellent performance"*, *"Needs improvement in Mathematics"*, *"Regular and disciplined"*).
- System auto-calculates Total Marks, Percentage, Grade (`A1, A2, B1...`), Class Rank, and Attendance %.
- **Print-Ready A4 Marksheet:** Clean, bordered Indian school report card layout containing School Logo, Header, Student Photo, Roll No, Subject-wise Marks Table, Grading Scale, Teacher Remarks, Class Teacher Signature, and Principal Digital Signature. Printable via browser `window.print()` or direct PDF download.

### Module E: Student ID Card Generator (No Admit Card Needed)
- Since Admit Cards are not required for daily school operations, build a dedicated **Batch Student ID Card Generator**.
- Admin selects a Class/Section and clicks **"Generate ID Cards"**.
- Renders standard CR80 size (`85.6mm x 54mm`) printable ID cards arranged neatly on an A4 sheet (8 or 10 cards per page) featuring: School Logo, Header, Academic Session, Student Photo, Name, Father's Name, Class/Sec, Admission No., Blood Group, Emergency Contact, Address, and Principal Signature.

### Module F: Daily Homework & School Notice Board
- Teachers can post daily subject-wise homework (text + optional image/PDF attachment) for their classes.
- Admin can publish School-wide Notices/Holidays visible on both Teacher and Student dashboards.

### Module G: Academic Session Rollover (Year-End Transition)
- Every database record (`students`, `attendance`, `fees`, `marks`) is tagged with `session_id` (e.g., `2026-2027`).
- Admin has a **"New Academic Session / Promote Students"** wizard:
  1. Creates new session (e.g., `2027-2028`) and sets new session start/end dates.
  2. Displays all students of `2026-2027` with checkboxes to promote passed students to the next class (`Class 5 -> Class 6`), retain failed students, or mark Class 10/12 as `Alumni/Passed Out`.
  3. All previous years' data remains safely archived and searchable anytime by switching the Session Dropdown in the top navbar.

---

## 5. DATABASE SCHEMA (CLOUDFLARE D1 - SQLITE)
Create `schema.sql` with clean, indexed tables:
1. `school_settings` (id, name, address, phone, email, logo_url, signature_url, upi_id, latitude, longitude, geofence_radius_m, late_fee_amount, late_fee_due_day, active_session_id)
2. `sessions` (id, name, start_date, end_date, is_active)
3. `users` (id, username, password_hash, role ['ADMIN','TEACHER','STUDENT'], full_name, phone, email, photo_url, is_active, created_at)
4. `teachers_profile` (user_id, designation, base_salary, paid_leaves_per_month, shift_start_time, permissions_json)
5. `classes` (id, name, section, class_teacher_id)
6. `students_profile` (user_id, admission_no, roll_no, class_id, session_id, father_name, mother_name, dob, blood_group, address, parent_phone)
7. `teacher_attendance` (id, teacher_id, date, punch_in_time, punch_in_lat, punch_in_lng, punch_in_selfie_url, punch_out_time, punch_out_lat, punch_out_lng, punch_out_selfie_url, status ['PRESENT','HALF_DAY','LATE','LEAVE'], leave_type ['NONE','PAID','UNPAID'])
8. `student_attendance` (id, student_id, class_id, session_id, date, status ['PRESENT','ABSENT','LEAVE'], marked_by)
9. `fee_structures` (id, class_id, session_id, title, amount, due_date)
10. `fee_payments` (id, student_id, fee_structure_id, session_id, amount_paid, late_fine, utr_number, screenshot_url, submitted_by_role, status ['PENDING','APPROVED','REJECTED'], admin_remark, receipt_no, verified_at, created_at)
11. `exams` (id, session_id, name, start_date)
12. `exam_marks` (id, exam_id, student_id, subject_name, max_marks, obtained_marks)
13. `exam_remarks` (id, exam_id, student_id, teacher_remark, promoted_to)
14. `homework_notices` (id, type ['HOMEWORK','NOTICE'], class_id, title, description, attachment_url, created_by, created_at)

---

## 6. STEP-BY-STEP EXECUTION PROMPTS FOR ANTIGRAVITY IDE
*(Feed these prompts one by one in Antigravity IDE until the entire project + presentation PDF is ready)*

### STEP 1: Initialize Project & D1 Database
> "Read `BLUEPRINT.md` completely. Initialize the full-stack project structure for Cloudflare Pages (React + Vite + Tailwind CSS + PWA) and Cloudflare Workers (Hono.js + D1 + R2). Generate `wrangler.toml`, `schema.sql` with all 14 tables, and a `seed.sql` file containing default School Settings, Session `2026-2027`, 1 Super Admin (`admin` / `admin123`), 2 sample Teachers, 2 Classes, and 5 sample Students so I can test immediately."

### STEP 2: Build Authentication & Admin Master Panel
> "Implement JWT-based role authentication (No public signup) and build the complete **Super Admin Dashboard** with responsive mobile navigation. Include School Settings (with interactive 'Get Current GPS Location' button for Geofencing), Session Manager + Year-End Student Promotion Wizard, User/Teacher/Student CRUD, Class & Subject setup, and Teacher Permission toggles."

### STEP 3: Build Teacher GPS Geofencing Attendance & Auto-Payroll
> "Implement Module B: Teacher GPS Geofencing + Live Camera Selfie Punch-In/Punch-Out with watermark overlay (Timestamp + Lat/Lng), R2 image upload, and the Real-Time Auto-Salary Calculator dashboard for both Teachers and Admin, including printable Monthly Salary Slips."

### STEP 4: Build Native UPI Fee System, Defaulter List & WhatsApp Integration
> "Implement Module A & C: Native `upi://pay` Intent deep linking + QR fallback, Screenshot + 12-digit UTR upload (for both Parents and Teachers), Admin Pending Verification queue with Approve/Reject actions, Printable Fee Receipts, Auto Late-Fine logic, Class-wise Fee Defaulter List, and one-click Free WhatsApp Share (`wa.me`) buttons across Fees, Student Attendance, and Notices."

### STEP 5: Build Exams, Printable A4 Report Cards, ID Cards & Homework Board
> "Implement Modules D, E, and F: Subject-wise marks entry with custom/preset Teacher Remarks, Print-Ready A4 Indian School Report Card (Marksheet) with grading & rank calculation, Batch Printable Student ID Card Generator (CR80 size on A4), and Daily Homework / Notice Board."

### STEP 6: Generate the School Sales Presentation PDF (`School_ERP_Presentation.pdf`)
> "Now, generate a standalone, visually stunning, multi-page **A4 Landscape/Portrait Sales Presentation PDF** named `School_ERP_Presentation.pdf` (using a clean HTML-to-PDF script or Python ReportLab/WeasyPrint) that I can present to School Principals and Directors.
> The Presentation PDF must be written in clear, persuasive **English + Hindi (Hinglish) executive style** and include:
> 1. **Cover Page:** Modern Digital School ERP Solution (Complete Automation with 100% Data Privacy).
> 2. **Why Choose Our System? (Key Highlights):** Zero Payment Gateway Commission (Direct Bank UPI), Anti-Proxy GPS Selfie Teacher Attendance & Auto-Salary, 100% School-Owned Private Cloud Data.
> 3. **Complete Module Showcase (with clean visual UI diagrams/icons):**
>    - Direct UPI Fee Collection & Instant Receipt Verification + Defaulter Tracking
>    - Teacher Geofencing Attendance & Automated Monthly Payroll
>    - One-Click Student Attendance & Free WhatsApp Parent Alerts
>    - Automated Report Cards (with Teacher Remarks) & Batch ID Card Printing
>    - Daily Homework, Notice Board & One-Click New Academic Session Rollover
> 4. **Data Security & Zero-Vendor-Lock-in Guarantee:** Explaining how the school owns their own private cloud database & backups.
> 5. **Commercial Packages & Implementation Roadmap:** Clean comparison table showing 7-Day Fast Setup, Training, and Annual Support."

### STEP 7: Final Verification & Deployment Guide
> "Run a full build check (`npm run build`), fix any TypeScript or bundling issues, verify all mobile layouts, and create a `DEPLOYMENT_GUIDE.md` showing exact commands to push to GitHub and deploy to Cloudflare Pages + D1 + R2 for ₹0 cost."