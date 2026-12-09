-- ==========================================================
-- MASTER CLOUDFLARE D1 (SQLITE) SCHEMA FOR INDIAN SCHOOL ERP
-- ==========================================================

-- 1. School Settings
CREATE TABLE IF NOT EXISTS school_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    name TEXT NOT NULL,
    affiliation_no TEXT,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp_number TEXT NOT NULL,
    email TEXT NOT NULL,
    website TEXT,
    logo_url TEXT,
    signature_url TEXT,
    upi_id TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    geofence_radius_m INTEGER NOT NULL DEFAULT 100,
    late_fee_amount REAL NOT NULL DEFAULT 50.0,
    late_fee_due_day INTEGER NOT NULL DEFAULT 10,
    active_session_id TEXT NOT NULL
);

-- 2. Sessions (Academic Years)
CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 0
);

-- 3. Users (Super Admin, Teachers, Students)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT CHECK(role IN ('ADMIN', 'ACCOUNTANT', 'TEACHER', 'STUDENT')) NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    photo_url TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. Teachers Profile
CREATE TABLE IF NOT EXISTS teachers_profile (
    user_id TEXT PRIMARY KEY,
    designation TEXT NOT NULL,
    base_salary REAL NOT NULL DEFAULT 25000.0,
    paid_leaves_per_month INTEGER NOT NULL DEFAULT 2,
    shift_start_time TEXT NOT NULL DEFAULT '08:30',
    permissions_json TEXT NOT NULL DEFAULT '{"can_mark_attendance":true,"can_enter_marks":true,"can_collect_fees":true,"can_post_homework":true}',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. Classes
CREATE TABLE IF NOT EXISTS classes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    section TEXT NOT NULL,
    class_teacher_id TEXT,
    FOREIGN KEY (class_teacher_id) REFERENCES users(id)
);

-- 6. Students Profile
CREATE TABLE IF NOT EXISTS students_profile (
    user_id TEXT PRIMARY KEY,
    admission_no TEXT UNIQUE NOT NULL,
    roll_no INTEGER NOT NULL,
    class_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    father_name TEXT NOT NULL,
    mother_name TEXT NOT NULL,
    dob TEXT NOT NULL,
    blood_group TEXT,
    address TEXT NOT NULL,
    parent_phone TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (session_id) REFERENCES sessions(id)
);

-- 7. Teacher Attendance (GPS + Live Selfie Anti-Proxy)
CREATE TABLE IF NOT EXISTS teacher_attendance (
    id TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL,
    date TEXT NOT NULL,
    punch_in_time TEXT,
    punch_in_lat REAL,
    punch_in_lng REAL,
    punch_in_selfie_url TEXT,
    punch_out_time TEXT,
    punch_out_lat REAL,
    punch_out_lng REAL,
    punch_out_selfie_url TEXT,
    status TEXT CHECK(status IN ('PRESENT', 'HALF_DAY', 'LATE', 'LEAVE')) DEFAULT 'PRESENT',
    approval_status TEXT CHECK(approval_status IN ('approved', 'rejected')) DEFAULT 'approved',
    late_minutes INTEGER DEFAULT 0,
    distance_m INTEGER DEFAULT 0,
    leave_type TEXT CHECK(leave_type IN ('NONE', 'PAID', 'UNPAID')) DEFAULT 'NONE',
    FOREIGN KEY (teacher_id) REFERENCES users(id),
    UNIQUE (teacher_id, date)
);

-- 8. Student Attendance
CREATE TABLE IF NOT EXISTS student_attendance (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    class_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    date TEXT NOT NULL,
    status TEXT CHECK(status IN ('PRESENT', 'ABSENT', 'LEAVE')) NOT NULL DEFAULT 'PRESENT',
    marked_by TEXT NOT NULL,
    FOREIGN KEY (student_id) REFERENCES users(id),
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (session_id) REFERENCES sessions(id),
    UNIQUE (student_id, date)
);

-- 9. Fee Structures
CREATE TABLE IF NOT EXISTS fee_structures (
    id TEXT PRIMARY KEY,
    class_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    title TEXT NOT NULL,
    amount REAL NOT NULL,
    due_date TEXT NOT NULL,
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (session_id) REFERENCES sessions(id)
);

-- 10. Fee Payments
CREATE TABLE IF NOT EXISTS fee_payments (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    fee_structure_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    amount_paid REAL NOT NULL,
    late_fine REAL NOT NULL DEFAULT 0.0,
    utr_number TEXT NOT NULL,
    screenshot_url TEXT,
    submitted_by_role TEXT CHECK(submitted_by_role IN ('STUDENT', 'TEACHER', 'ADMIN')) NOT NULL DEFAULT 'STUDENT',
    status TEXT CHECK(status IN ('PENDING', 'APPROVED', 'REJECTED')) NOT NULL DEFAULT 'PENDING',
    admin_remark TEXT,
    receipt_no TEXT,
    verified_at TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id),
    FOREIGN KEY (fee_structure_id) REFERENCES fee_structures(id),
    FOREIGN KEY (session_id) REFERENCES sessions(id)
);

-- 11. Exams
CREATE TABLE IF NOT EXISTS exams (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    name TEXT NOT NULL,
    start_date TEXT NOT NULL,
    FOREIGN KEY (session_id) REFERENCES sessions(id)
);

-- 12. Exam Marks
CREATE TABLE IF NOT EXISTS exam_marks (
    id TEXT PRIMARY KEY,
    exam_id TEXT NOT NULL,
    student_id TEXT NOT NULL,
    subject_name TEXT NOT NULL,
    max_marks REAL NOT NULL DEFAULT 100,
    obtained_marks REAL NOT NULL,
    FOREIGN KEY (exam_id) REFERENCES exams(id),
    FOREIGN KEY (student_id) REFERENCES users(id),
    UNIQUE (exam_id, student_id, subject_name)
);

-- 13. Exam Remarks
CREATE TABLE IF NOT EXISTS exam_remarks (
    id TEXT PRIMARY KEY,
    exam_id TEXT NOT NULL,
    student_id TEXT NOT NULL,
    teacher_remark TEXT,
    promoted_to TEXT,
    FOREIGN KEY (exam_id) REFERENCES exams(id),
    FOREIGN KEY (student_id) REFERENCES users(id),
    UNIQUE (exam_id, student_id)
);

-- 14. Homework & Notices
CREATE TABLE IF NOT EXISTS homework_notices (
    id TEXT PRIMARY KEY,
    type TEXT CHECK(type IN ('HOMEWORK', 'NOTICE')) NOT NULL,
    class_id TEXT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    attachment_url TEXT,
    created_by TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_student_class ON students_profile(class_id);
CREATE INDEX IF NOT EXISTS idx_fee_payments_status ON fee_payments(status);
CREATE INDEX IF NOT EXISTS idx_teacher_att_date ON teacher_attendance(teacher_id, date);
CREATE INDEX IF NOT EXISTS idx_student_att_date ON student_attendance(class_id, date);
