-- ==========================================================
-- SEED DATA FOR INDIAN SCHOOL ERP (CBSE / STATE BOARD)
-- ==========================================================

-- 1. School Settings
INSERT OR REPLACE INTO school_settings (
    id, name, affiliation_no, address, phone, whatsapp_number, email, website,
    logo_url, signature_url, upi_id, latitude, longitude, geofence_radius_m,
    late_fee_amount, late_fee_due_day, active_session_id
) VALUES (
    'default',
    'SARASWATI VIDYA MANDIR SR. SEC. SCHOOL',
    'CBSE AFF. NO. 2130892 / SCHOOL CODE: 60234',
    'Sector 12, Vidya Nagar, Near City Park, New Delhi - 110075',
    '+91 11 2808 4567',
    '919876543210',
    'contact@svmsschool.edu.in',
    'https://svmsschool.edu.in',
    'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=300&auto=format&fit=crop&q=80',
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 70" width="240" height="70"><path d="M15,48 C35,20 48,15 65,30 C78,42 90,60 105,32 C115,15 130,22 145,45 C155,58 175,30 190,38 C205,45 210,35 225,42 M40,42 Q75,44 140,43 M80,25 Q110,65 115,62 M160,35 Q180,60 215,50" stroke="%231e3a8a" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'svmfees@okicici',
    28.613939,
    77.209021,
    100,
    50.0,
    10,
    'session_2026_2027'
);

-- 2. Sessions
INSERT OR REPLACE INTO sessions (id, name, start_date, end_date, is_active) VALUES
('session_2026_2027', '2026-2027', '2026-04-01', '2027-03-31', 1),
('session_2025_2026', '2025-2026', '2025-04-01', '2026-03-31', 0);

-- 3. Users: Admin, Teachers, Students
-- Passwords stored in plain/hash for demo verification: admin123, teacher123, student123
INSERT OR REPLACE INTO users (id, username, password_hash, role, full_name, phone, email, photo_url, is_active) VALUES
('usr_admin', 'admin', 'admin123', 'ADMIN', 'Dr. R. K. Sharma (Principal)', '+91 9876543210', 'principal@svmsschool.edu.in', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80', 1),

-- Teachers
('usr_t1', 'teacher1', 'teacher123', 'TEACHER', 'Mrs. Sunita Verma', '+91 9811223344', 'sunita.verma@svmsschool.edu.in', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80', 1),
('usr_t2', 'teacher2', 'teacher123', 'TEACHER', 'Mr. Rajesh Kumar', '+91 9822334455', 'rajesh.kumar@svmsschool.edu.in', 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop&q=80', 1),

-- Students
('usr_s1', 'student1', 'student123', 'STUDENT', 'Aarav Sharma', '+91 9871112233', 'parent.aarav@gmail.com', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80', 1),
('usr_s2', 'student2', 'student123', 'STUDENT', 'Priya Patel', '+91 9872223344', 'parent.priya@gmail.com', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80', 1),
('usr_s3', 'student3', 'student123', 'STUDENT', 'Rohan Gupta', '+91 9873334455', 'parent.rohan@gmail.com', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80', 1),
('usr_s4', 'student4', 'student123', 'STUDENT', 'Ananya Singh', '+91 9874445566', 'parent.ananya@gmail.com', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&auto=format&fit=crop&q=80', 1),
('usr_s5', 'student5', 'student123', 'STUDENT', 'Aditya Verma', '+91 9875556677', 'parent.aditya@gmail.com', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80', 1);

-- 4. Teachers Profile
INSERT OR REPLACE INTO teachers_profile (user_id, designation, base_salary, paid_leaves_per_month, shift_start_time, permissions_json) VALUES
('usr_t1', 'PGT Mathematics & Class 10 Teacher', 32000.0, 2, '08:30', '{"can_mark_attendance":true,"can_enter_marks":true,"can_collect_fees":true,"can_post_homework":true}'),
('usr_t2', 'TGT Science & Class 9 Teacher', 28000.0, 2, '08:30', '{"can_mark_attendance":true,"can_enter_marks":true,"can_collect_fees":true,"can_post_homework":true}');

-- 5. Classes
INSERT OR REPLACE INTO classes (id, name, section, class_teacher_id) VALUES
('cls_10a', 'Class 10', 'A', 'usr_t1'),
('cls_9a', 'Class 9', 'A', 'usr_t2');

-- 6. Students Profile
INSERT OR REPLACE INTO students_profile (user_id, admission_no, roll_no, class_id, session_id, father_name, mother_name, dob, blood_group, address, parent_phone) VALUES
('usr_s1', 'SVM-2026-001', 1, 'cls_10a', 'session_2026_2027', 'Mr. Dinesh Sharma', 'Mrs. Rekha Sharma', '2010-05-15', 'O+', 'H.No 45, Sector 14, Dwarka, New Delhi', '9871112233'),
('usr_s2', 'SVM-2026-002', 2, 'cls_10a', 'session_2026_2027', 'Mr. Haresh Patel', 'Mrs. Gita Patel', '2010-08-22', 'B+', 'Flat 204, Royal Heights, Janakpuri, New Delhi', '9872223344'),
('usr_s3', 'SVM-2026-003', 3, 'cls_10a', 'session_2026_2027', 'Mr. Vikram Gupta', 'Mrs. Meena Gupta', '2010-02-10', 'A+', 'Plot 89, Mohan Garden, Uttam Nagar, New Delhi', '9873334455'),
('usr_s4', 'SVM-2026-004', 1, 'cls_9a', 'session_2026_2027', 'Mr. Sanjay Singh', 'Mrs. Pooja Singh', '2011-11-04', 'AB+', 'A-12, Vikas Nagar, New Delhi', '9874445566'),
('usr_s5', 'SVM-2026-005', 2, 'cls_9a', 'session_2026_2027', 'Mr. Amit Verma', 'Mrs. Rashmi Verma', '2011-07-19', 'O-', 'B-77, Palam Colony, New Delhi', '9875556677');

-- 7. Fee Structures
INSERT OR REPLACE INTO fee_structures (id, class_id, session_id, title, amount, due_date) VALUES
('fee_10a_term1', 'cls_10a', 'session_2026_2027', 'Monthly Tuition Fee (November 2026)', 2400.0, '2026-11-10'),
('fee_9a_term1', 'cls_9a', 'session_2026_2027', 'Monthly Tuition Fee (November 2026)', 2200.0, '2026-11-10');

-- 8. Sample Fee Payments
INSERT OR REPLACE INTO fee_payments (
    id, student_id, fee_structure_id, session_id, amount_paid, late_fine,
    utr_number, screenshot_url, submitted_by_role, status, admin_remark, receipt_no, verified_at, created_at
) VALUES
('fp_001', 'usr_s1', 'fee_10a_term1', 'session_2026_2027', 2400.0, 0.0, '432198765432', 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=500&auto=format&fit=crop&q=80', 'STUDENT', 'APPROVED', 'Verified with SBI UPI Bank Statement', 'REC-2026-1001', '2026-11-05 10:30:00', '2026-11-05 09:45:00'),
('fp_002', 'usr_s2', 'fee_10a_term1', 'session_2026_2027', 2450.0, 50.0, '432198765433', 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=500&auto=format&fit=crop&q=80', 'STUDENT', 'PENDING', NULL, NULL, NULL, '2026-11-20 14:15:00');

-- 9. Sample Exams
INSERT OR REPLACE INTO exams (id, session_id, name, start_date) VALUES
('ex_half_yearly', 'session_2026_2027', 'Half Yearly Examination 2026', '2026-09-15'),
('ex_unit_test', 'session_2026_2027', 'Unit Test 2 (Winter 2026)', '2026-11-25');

-- 10. Sample Marks for Class 10
INSERT OR REPLACE INTO exam_marks (id, exam_id, student_id, subject_name, max_marks, obtained_marks) VALUES
('m_s1_math', 'ex_half_yearly', 'usr_s1', 'Mathematics', 100, 94),
('m_s1_sci', 'ex_half_yearly', 'usr_s1', 'Science', 100, 91),
('m_s1_eng', 'ex_half_yearly', 'usr_s1', 'English', 100, 88),
('m_s1_soc', 'ex_half_yearly', 'usr_s1', 'Social Science', 100, 90),
('m_s1_hin', 'ex_half_yearly', 'usr_s1', 'Hindi', 100, 85),

('m_s2_math', 'ex_half_yearly', 'usr_s2', 'Mathematics', 100, 82),
('m_s2_sci', 'ex_half_yearly', 'usr_s2', 'Science', 100, 78),
('m_s2_eng', 'ex_half_yearly', 'usr_s2', 'English', 100, 85),
('m_s2_soc', 'ex_half_yearly', 'usr_s2', 'Social Science', 100, 80),
('m_s2_hin', 'ex_half_yearly', 'usr_s2', 'Hindi', 100, 79);

INSERT OR REPLACE INTO exam_remarks (id, exam_id, student_id, teacher_remark, promoted_to) VALUES
('rem_s1', 'ex_half_yearly', 'usr_s1', 'Outstanding academic performance and exemplary conduct in all subjects.', 'Eligible for Class 10 Pre-Boards'),
('rem_s2', 'ex_half_yearly', 'usr_s2', 'Very good grasp of concepts. Consistent effort in Science needed.', 'Eligible for Class 10 Pre-Boards');

-- 11. Sample Homework & Notices
INSERT OR REPLACE INTO homework_notices (id, type, class_id, title, description, created_by, created_at) VALUES
('hn_01', 'HOMEWORK', 'cls_10a', 'Maths Exercise 8.3 & Theorem 6.1', 'Complete all questions from NCERT Trigonometric Identities Exercise 8.3 in homework notebook.', 'usr_t1', '2026-11-28 14:00:00'),
('hn_02', 'HOMEWORK', 'cls_9a', 'Physics: Newton Laws of Motion numericals', 'Solve numericals 1 to 10 from Chapter 9. Prepare for oral test on Monday.', 'usr_t2', '2026-11-28 15:30:00'),
('hn_03', 'NOTICE', NULL, 'Annual Sports Meet 2026-27 Announcement', 'The Annual Sports Day will be held on 15th December 2026. Interested students should submit names to their respective sports teachers.', 'usr_admin', '2026-11-25 10:00:00');
