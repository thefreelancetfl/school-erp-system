// ==========================================================
// CLOUDFLARE D1 DATABASE & SYNC STORE
// Zero localStorage: All state is persisted centrally in D1
// and synchronized across all devices and users.
// ==========================================================

import {
  SchoolSettings,
  Session,
  User,
  TeacherProfile,
  SchoolClass,
  StudentProfile,
  TeacherAttendance,
  StudentAttendance,
  FeeStructure,
  FeePayment,
  Exam,
  ExamMark,
  ExamRemark,
  HomeworkNotice,
  InstagramPost,
  StudentRemark,
  TeacherLeave,
  SubstitutionLog
} from '../types';
import { getISTDate, getISTDateTime } from '../utils/istDate';

const API_ENDPOINT = '/api/state';
const PUBLIC_ENDPOINT = '/api/public';
const seedPass = (p: string) => (import.meta.env.DEV ? p : '***');

export interface DatabaseState {
  settings: SchoolSettings;
  sessions: Session[];
  users: User[];
  teachersProfile: Record<string, TeacherProfile>;
  classes: SchoolClass[];
  studentsProfile: Record<string, StudentProfile>;
  teacherAttendance: TeacherAttendance[];
  studentAttendance: StudentAttendance[];
  feeStructures: FeeStructure[];
  feePayments: FeePayment[];
  exams: Exam[];
  examMarks: ExamMark[];
  examRemarks: ExamRemark[];
  homeworkNotices: HomeworkNotice[];
  instagramPosts: InstagramPost[];
  studentRemarks: StudentRemark[];
  teacherLeaves: TeacherLeave[];
  substitutionLogs: SubstitutionLog[];
}

// Initial Seed Data matching seed.sql
export const initialSeed: DatabaseState = {
  settings: {
    id: 'default',
    name: 'SARASWATI VIDYA MANDIR SR. SEC. SCHOOL',
    affiliation_no: 'CBSE AFF. NO. 2130892 / SCHOOL CODE: 60234',
    address: 'Sector 12, Vidya Nagar, Near City Park, New Delhi - 110075',
    phone: '+91 11 2808 4567',
    whatsapp_number: '919876543210',
    email: 'contact@svmsschool.edu.in',
    website: 'https://svmsschool.edu.in',
    logo_url: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=300&auto=format&fit=crop&q=80',
    signature_url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 70" width="240" height="70"><path d="M15,48 C35,20 48,15 65,30 C78,42 90,60 105,32 C115,15 130,22 145,45 C155,58 175,30 190,38 C205,45 210,35 225,42 M40,42 Q75,44 140,43 M80,25 Q110,65 115,62 M160,35 Q180,60 215,50" stroke="%231e3a8a" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    upi_id: 'svmfees@okicici',
    latitude: 28.613939,
    longitude: 77.209021,
    geofence_radius_m: 100,
    late_fee_amount: 50.0,
    late_fee_due_day: 10,
    active_session_id: 'session_2026_2027',
    id_card_orientation: 'portrait'
  },
  sessions: [
    {
      id: 'session_2026_2027',
      name: '2026-2027',
      start_date: '2026-04-01',
      end_date: '2027-03-31',
      is_active: 1
    },
    {
      id: 'session_2025_2026',
      name: '2025-2026',
      start_date: '2025-04-01',
      end_date: '2026-03-31',
      is_active: 0
    }
  ],
  users: [
    {
      id: 'usr_admin',
      username: 'admin',
      password_hash: seedPass('admin123'),
      role: 'ADMIN',
      full_name: 'Dr. R. K. Sharma (Principal)',
      phone: '+91 9876543210',
      email: 'principal@svmsschool.edu.in',
      photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      is_active: 1
    },
    {
      id: 'usr_accountant',
      username: 'accountant1',
      password_hash: seedPass('accountant123'),
      role: 'ACCOUNTANT',
      full_name: 'Shri Ramesh Verma (Senior Accountant)',
      phone: '+91 9870001122',
      email: 'accounts@svmsschool.edu.in',
      photo_url: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=200&auto=format&fit=crop&q=80',
      is_active: 1
    },
    {
      id: 'usr_t1',
      username: 'teacher1',
      password_hash: seedPass('teacher123'),
      role: 'TEACHER',
      full_name: 'Mrs. Sunita Verma',
      phone: '+91 9811223344',
      email: 'sunita.verma@svmsschool.edu.in',
      photo_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
      is_active: 1
    },
    {
      id: 'usr_t2',
      username: 'teacher2',
      password_hash: seedPass('teacher123'),
      role: 'TEACHER',
      full_name: 'Mr. Rajesh Kumar',
      phone: '+91 9822334455',
      email: 'rajesh.kumar@svmsschool.edu.in',
      photo_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop&q=80',
      is_active: 1
    },
    {
      id: 'usr_s1',
      username: 'student1',
      password_hash: seedPass('student123'),
      role: 'STUDENT',
      full_name: 'Aarav Sharma',
      phone: '+91 9871112233',
      email: 'parent.aarav@gmail.com',
      photo_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
      is_active: 1
    },
    {
      id: 'usr_s2',
      username: 'student2',
      password_hash: seedPass('student123'),
      role: 'STUDENT',
      full_name: 'Priya Patel',
      phone: '+91 9872223344',
      email: 'parent.priya@gmail.com',
      photo_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
      is_active: 1
    },
    {
      id: 'usr_s3',
      username: 'student3',
      password_hash: seedPass('student123'),
      role: 'STUDENT',
      full_name: 'Rohan Gupta',
      phone: '+91 9873334455',
      email: 'parent.rohan@gmail.com',
      photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      is_active: 1
    },
    {
      id: 'usr_s4',
      username: 'student4',
      password_hash: seedPass('student123'),
      role: 'STUDENT',
      full_name: 'Ananya Singh',
      phone: '+91 9874445566',
      email: 'parent.ananya@gmail.com',
      photo_url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&auto=format&fit=crop&q=80',
      is_active: 1
    },
    {
      id: 'usr_s5',
      username: 'student5',
      password_hash: seedPass('student123'),
      role: 'STUDENT',
      full_name: 'Aditya Verma',
      phone: '+91 9875556677',
      email: 'parent.aditya@gmail.com',
      photo_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
      is_active: 1
    }
  ],
  teachersProfile: {
    'usr_t1': {
      user_id: 'usr_t1',
      designation: 'PGT Mathematics & Class 10-A Class Teacher',
      base_salary: 32000.0,
      paid_leaves_per_month: 2,
      shift_start_time: '08:30',
      permissions_json: {
        can_mark_attendance: true,
        can_enter_marks: true,
        can_collect_fees: true,
        can_post_homework: true
      }
    },
    'usr_t2': {
      user_id: 'usr_t2',
      designation: 'TGT Science & Class 9-A Class Teacher',
      base_salary: 28000.0,
      paid_leaves_per_month: 2,
      shift_start_time: '08:30',
      permissions_json: {
        can_mark_attendance: true,
        can_enter_marks: true,
        can_collect_fees: true,
        can_post_homework: true
      }
    }
  },
  classes: [
    {
      id: 'cls_10a',
      name: 'Class 10',
      section: 'A',
      class_teacher_id: 'usr_t1'
    },
    {
      id: 'cls_9a',
      name: 'Class 9',
      section: 'A',
      class_teacher_id: 'usr_t2'
    }
  ],
  studentsProfile: {
    'usr_s1': {
      user_id: 'usr_s1',
      admission_no: 'SVM-2026-001',
      roll_no: 1,
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      father_name: 'Mr. Dinesh Sharma',
      mother_name: 'Mrs. Rekha Sharma',
      dob: '2010-05-15',
      blood_group: 'O+',
      address: 'H.No 45, Sector 14, Dwarka, New Delhi',
      parent_phone: '9871112233'
    },
    'usr_s2': {
      user_id: 'usr_s2',
      admission_no: 'SVM-2026-002',
      roll_no: 2,
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      father_name: 'Mr. Haresh Patel',
      mother_name: 'Mrs. Gita Patel',
      dob: '2010-08-22',
      blood_group: 'B+',
      address: 'Flat 204, Royal Heights, Janakpuri, New Delhi',
      parent_phone: '9872223344',
      concession_amount: 300,
      concession_reason: 'Sibling Discount'
    },
    'usr_s3': {
      user_id: 'usr_s3',
      admission_no: 'SVM-2026-003',
      roll_no: 3,
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      father_name: 'Mr. Vikram Gupta',
      mother_name: 'Mrs. Meena Gupta',
      dob: '2010-02-10',
      blood_group: 'A+',
      address: 'Plot 89, Mohan Garden, Uttam Nagar, New Delhi',
      parent_phone: '9873334455'
    },
    'usr_s4': {
      user_id: 'usr_s4',
      admission_no: 'SVM-2026-004',
      roll_no: 1,
      class_id: 'cls_9a',
      session_id: 'session_2026_2027',
      father_name: 'Mr. Sanjay Singh',
      mother_name: 'Mrs. Pooja Singh',
      dob: '2011-11-04',
      blood_group: 'AB+',
      address: 'A-12, Vikas Nagar, New Delhi',
      parent_phone: '9874445566'
    },
    'usr_s5': {
      user_id: 'usr_s5',
      admission_no: 'SVM-2026-005',
      roll_no: 2,
      class_id: 'cls_9a',
      session_id: 'session_2026_2027',
      father_name: 'Mr. Amit Verma',
      mother_name: 'Mrs. Rashmi Verma',
      dob: '2011-07-19',
      blood_group: 'O-',
      address: 'B-77, Palam Colony, New Delhi',
      parent_phone: '9875556677'
    }
  },
  teacherAttendance: [
    {
      id: 'ta_t1_today',
      teacher_id: 'usr_t1',
      date: getISTDate(),
      punch_in_time: '08:25 AM',
      punch_in_lat: 28.613940,
      punch_in_lng: 77.209020,
      punch_in_selfie_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
      punch_out_time: '02:30 PM',
      punch_out_lat: 28.613940,
      punch_out_lng: 77.209020,
      punch_out_selfie_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
      status: 'PRESENT',
      leave_type: 'NONE'
    }
  ],
  studentAttendance: [
    {
      id: 'sa_s1_today',
      student_id: 'usr_s1',
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      date: getISTDate(),
      status: 'PRESENT',
      marked_by: 'usr_t1'
    },
    {
      id: 'sa_s2_today',
      student_id: 'usr_s2',
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      date: getISTDate(),
      status: 'ABSENT',
      marked_by: 'usr_t1'
    },
    {
      id: 'sa_s3_today',
      student_id: 'usr_s3',
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      date: getISTDate(),
      status: 'PRESENT',
      marked_by: 'usr_t1'
    }
  ],
  feeStructures: [
    {
      id: 'fee_10a_nov',
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      title: 'Monthly Tuition Fee (November 2026)',
      month: '2026-11',
      type: 'TUITION',
      amount: 2450.0,
      due_date: '2026-11-10'
    },
    {
      id: 'fee_10a_dec',
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      title: 'Monthly Tuition Fee (December 2026)',
      month: '2026-12',
      type: 'TUITION',
      amount: 2450.0,
      due_date: '2026-12-10'
    },
    {
      id: 'fee_10a_jan',
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      title: 'Monthly Tuition Fee (January 2027)',
      month: '2027-01',
      type: 'TUITION',
      amount: 2450.0,
      due_date: '2027-01-10'
    },
    {
      id: 'fee_10a_feb',
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      title: 'Monthly Tuition Fee (February 2027)',
      month: '2027-02',
      type: 'TUITION',
      amount: 2450.0,
      due_date: '2027-02-10'
    },
    {
      id: 'fee_10a_mar',
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      title: 'Monthly Tuition Fee (March 2027)',
      month: '2027-03',
      type: 'TUITION',
      amount: 2450.0,
      due_date: '2027-03-10'
    },
    {
      id: 'fee_10a_preboard',
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      title: 'Class 10 CBSE Pre-Board Examination Fee',
      month: '2027-01',
      type: 'EXAM',
      amount: 600.0,
      due_date: '2027-01-15'
    },
    {
      id: 'fee_10a_sports_day',
      class_id: 'cls_10a',
      session_id: 'session_2026_2027',
      title: 'Annual Sports Day & Athletic Meet Fee',
      month: '2026-12',
      type: 'EVENT',
      amount: 350.0,
      due_date: '2026-12-15'
    },
    {
      id: 'fee_9a_dec',
      class_id: 'cls_9a',
      session_id: 'session_2026_2027',
      title: 'Monthly Tuition Fee (December 2026)',
      month: '2026-12',
      type: 'TUITION',
      amount: 2200.0,
      due_date: '2026-12-10'
    }
  ],
  feePayments: [
    {
      id: 'fp_001_jul',
      student_id: 'usr_s1',
      fee_structure_id: 'fee_10a_nov',
      session_id: 'session_2026_2027',
      amount_paid: 2450.0,
      late_fine: 0.0,
      utr_number: 'CASH-COUNTER-0701',
      payment_mode: 'COUNTER_CASH',
      month_name: 'July 2026 (जुलाई माह)',
      submitted_by_role: 'ACCOUNTANT',
      status: 'APPROVED',
      admin_remark: 'Fee Counter Receipt #1 - Received in Cash by Accountant Ramesh Verma',
      receipt_no: 'REC-2026-0701',
      verified_at: '2026-07-08 11:20:00',
      created_at: '2026-07-08 11:20:00'
    },
    {
      id: 'fp_002_aug',
      student_id: 'usr_s1',
      fee_structure_id: 'fee_10a_nov',
      session_id: 'session_2026_2027',
      amount_paid: 2450.0,
      late_fine: 0.0,
      utr_number: 'CASH-COUNTER-0812',
      payment_mode: 'COUNTER_CASH',
      month_name: 'August 2026 (अगस्त माह)',
      submitted_by_role: 'ACCOUNTANT',
      status: 'APPROVED',
      admin_remark: 'Fee Counter Receipt #2 - Received in Cash',
      receipt_no: 'REC-2026-0812',
      verified_at: '2026-08-09 10:45:00',
      created_at: '2026-08-09 10:45:00'
    },
    {
      id: 'fp_003_sep',
      student_id: 'usr_s1',
      fee_structure_id: 'fee_10a_nov',
      session_id: 'session_2026_2027',
      amount_paid: 2450.0,
      late_fine: 0.0,
      utr_number: '329847120934',
      payment_mode: 'UPI',
      month_name: 'September 2026 (सहित अप्रैल अवकाश समायोजन)',
      submitted_by_role: 'STUDENT',
      status: 'APPROVED',
      admin_remark: 'Verified with Bank UPI Statement',
      receipt_no: 'REC-2026-0925',
      verified_at: '2026-09-07 14:10:00',
      created_at: '2026-09-07 13:50:00'
    },
    {
      id: 'fp_004_oct',
      student_id: 'usr_s1',
      fee_structure_id: 'fee_10a_nov',
      session_id: 'session_2026_2027',
      amount_paid: 2450.0,
      late_fine: 0.0,
      utr_number: 'POS-SWIPE-0921',
      payment_mode: 'COUNTER_POS',
      month_name: 'October 2026 (अक्टूबर माह)',
      submitted_by_role: 'ACCOUNTANT',
      status: 'APPROVED',
      admin_remark: 'School Fee Counter Debit Card POS Swipe Machine #0921',
      receipt_no: 'REC-2026-1014',
      verified_at: '2026-10-06 12:30:00',
      created_at: '2026-10-06 12:30:00'
    },
    {
      id: 'fp_005_nov',
      student_id: 'usr_s1',
      fee_structure_id: 'fee_10a_nov',
      session_id: 'session_2026_2027',
      amount_paid: 2450.0,
      late_fine: 0.0,
      utr_number: '432198765432',
      payment_mode: 'UPI',
      month_name: 'November 2026 (नवंबर माह)',
      screenshot_url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=500&auto=format&fit=crop&q=80',
      submitted_by_role: 'STUDENT',
      status: 'APPROVED',
      admin_remark: 'Verified with SBI UPI Bank Statement',
      receipt_no: 'REC-2026-1105',
      verified_at: '2026-11-05 10:30:00',
      created_at: '2026-11-05 09:45:00'
    },
    {
      id: 'fp_002',
      student_id: 'usr_s2',
      fee_structure_id: 'fee_10a_nov',
      session_id: 'session_2026_2027',
      amount_paid: 2450.0,
      late_fine: 50.0,
      utr_number: '432198765433',
      payment_mode: 'UPI',
      month_name: 'November 2026',
      screenshot_url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=500&auto=format&fit=crop&q=80',
      submitted_by_role: 'STUDENT',
      status: 'PENDING',
      admin_remark: '',
      receipt_no: '',
      verified_at: '',
      created_at: '2026-11-20 14:15:00'
    }
  ],
  exams: [
    {
      id: 'ex_half_yearly',
      session_id: 'session_2026_2027',
      name: 'Half Yearly Examination 2026',
      start_date: '2026-09-15'
    },
    {
      id: 'ex_unit_test',
      session_id: 'session_2026_2027',
      name: 'Unit Test 2 (Winter 2026)',
      start_date: '2026-11-25'
    }
  ],
  examMarks: [
    { id: 'm_s1_math', exam_id: 'ex_half_yearly', student_id: 'usr_s1', subject_name: 'Mathematics', max_marks: 100, obtained_marks: 94 },
    { id: 'm_s1_sci', exam_id: 'ex_half_yearly', student_id: 'usr_s1', subject_name: 'Science', max_marks: 100, obtained_marks: 91 },
    { id: 'm_s1_eng', exam_id: 'ex_half_yearly', student_id: 'usr_s1', subject_name: 'English', max_marks: 100, obtained_marks: 88 },
    { id: 'm_s1_soc', exam_id: 'ex_half_yearly', student_id: 'usr_s1', subject_name: 'Social Science', max_marks: 100, obtained_marks: 90 },
    { id: 'm_s1_hin', exam_id: 'ex_half_yearly', student_id: 'usr_s1', subject_name: 'Hindi', max_marks: 100, obtained_marks: 85 },

    { id: 'm_s2_math', exam_id: 'ex_half_yearly', student_id: 'usr_s2', subject_name: 'Mathematics', max_marks: 100, obtained_marks: 82 },
    { id: 'm_s2_sci', exam_id: 'ex_half_yearly', student_id: 'usr_s2', subject_name: 'Science', max_marks: 100, obtained_marks: 78 },
    { id: 'm_s2_eng', exam_id: 'ex_half_yearly', student_id: 'usr_s2', subject_name: 'English', max_marks: 100, obtained_marks: 85 },
    { id: 'm_s2_soc', exam_id: 'ex_half_yearly', student_id: 'usr_s2', subject_name: 'Social Science', max_marks: 100, obtained_marks: 80 },
    { id: 'm_s2_hin', exam_id: 'ex_half_yearly', student_id: 'usr_s2', subject_name: 'Hindi', max_marks: 100, obtained_marks: 79 },

    { id: 'm_s3_math', exam_id: 'ex_half_yearly', student_id: 'usr_s3', subject_name: 'Mathematics', max_marks: 100, obtained_marks: 72 },
    { id: 'm_s3_sci', exam_id: 'ex_half_yearly', student_id: 'usr_s3', subject_name: 'Science', max_marks: 100, obtained_marks: 68 },
    { id: 'm_s3_eng', exam_id: 'ex_half_yearly', student_id: 'usr_s3', subject_name: 'English', max_marks: 100, obtained_marks: 75 },
    { id: 'm_s3_soc', exam_id: 'ex_half_yearly', student_id: 'usr_s3', subject_name: 'Social Science', max_marks: 100, obtained_marks: 70 },
    { id: 'm_s3_hin', exam_id: 'ex_half_yearly', student_id: 'usr_s3', subject_name: 'Hindi', max_marks: 100, obtained_marks: 65 }
  ],
  examRemarks: [
    {
      id: 'rem_s1',
      exam_id: 'ex_half_yearly',
      student_id: 'usr_s1',
      teacher_remark: 'Outstanding academic performance and exemplary conduct in all subjects.',
      promoted_to: 'Eligible for Class 10 Pre-Boards'
    },
    {
      id: 'rem_s2',
      exam_id: 'ex_half_yearly',
      student_id: 'usr_s2',
      teacher_remark: 'Very good grasp of concepts. Consistent effort in Science needed.',
      promoted_to: 'Eligible for Class 10 Pre-Boards'
    },
    {
      id: 'rem_s3',
      exam_id: 'ex_half_yearly',
      student_id: 'usr_s3',
      teacher_remark: 'Satisfactory performance. Advised to participate actively in class discussions.',
      promoted_to: 'Eligible for Class 10 Pre-Boards'
    }
  ],
  homeworkNotices: [
    {
      id: 'hn_01',
      type: 'HOMEWORK',
      class_id: 'cls_10a',
      title: 'Maths Exercise 8.3 & Theorem 6.1',
      description: 'Complete all questions from NCERT Trigonometric Identities Exercise 8.3 in homework notebook. Submission tomorrow morning.',
      created_by: 'usr_t1',
      created_at: '2026-11-28 14:00'
    },
    {
      id: 'hn_02',
      type: 'HOMEWORK',
      class_id: 'cls_9a',
      title: 'Physics: Newton Laws of Motion numericals',
      description: 'Solve numericals 1 to 10 from Chapter 9. Prepare for oral question session on Monday.',
      created_by: 'usr_t2',
      created_at: '2026-11-28 15:30'
    },
    {
      id: 'hn_03',
      type: 'NOTICE',
      target_audience: 'ALL',
      title: 'Annual Sports Meet 2026-27 Announcement',
      description: 'The Annual Sports Day will be held on 15th December 2026. Events include 100m, 400m relay, Long jump, Kho-Kho, and Badminton. Interested students should submit names to their sports teachers by 5th Dec.',
      created_by: 'usr_admin',
      created_at: '2026-11-25 10:00'
    },
    {
      id: 'hn_04',
      type: 'NOTICE',
      target_audience: 'PARENTS',
      title: 'Winter Uniform Mandatory Notice',
      description: 'With effect from 1st December 2026, all students must attend school in full winter uniform (Navy blue blazer, sweater, and tie).',
      created_by: 'usr_admin',
      created_at: '2026-11-27 11:30'
    },
    {
      id: 'hn_05',
      type: 'NOTICE',
      target_audience: 'STAFF',
      title: 'Half-Yearly Answer Script Evaluation & PTM Schedule',
      description: 'All class teachers and subject faculty are requested to finalize Half-Yearly marks entry by 18th December. Parent-Teacher Meeting (PTM) will be held on Saturday, 20th December from 9:00 AM to 1:30 PM.',
      created_by: 'usr_admin',
      created_at: '2026-12-01 09:30'
    }
  ],
  instagramPosts: [
    {
      id: 'ig_01',
      caption: 'Celebrating our champions! 🏆 Saraswati Vidya Mandir won 1st prize at the State Level Science & Innovation Fair 2026. Proud of our young innovators! #ScienceExhibition #CBSE #ProudMoment',
      media_type: 'IMAGE',
      media_url: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=800&auto=format&fit=crop&q=80',
      permalink: 'https://instagram.com/svm_school_official',
      timestamp: '2 hours ago',
      likes: 342,
      category: 'Academic'
    },
    {
      id: 'ig_02',
      caption: 'Inter-House Annual Sports Meet 2026! 🏃‍♂️ Incredible energy, athletics, and teamwork displayed by Shivaji House & Tagore House. #SportsDay #Athletics #FitnessFirst',
      media_type: 'IMAGE',
      media_url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop&q=80',
      permalink: 'https://instagram.com/svm_school_official',
      timestamp: '1 day ago',
      likes: 518,
      category: 'Sports'
    },
    {
      id: 'ig_03',
      caption: 'Mesmerizing cultural dance performance during our 25th Silver Jubilee Annual Function celebration! 🎭 #CulturalFest #SchoolLife #TraditionAndExcellence',
      media_type: 'VIDEO',
      media_url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80',
      thumbnail_url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80',
      permalink: 'https://instagram.com/svm_school_official',
      timestamp: '3 days ago',
      likes: 679,
      category: 'Cultural'
    },
    {
      id: 'ig_04',
      caption: 'Robotics & AI Lab in action! 🤖 Class 9 & 10 students building autonomous line follower robots with microcontrollers. Preparing our students for futuristic careers.',
      media_type: 'IMAGE',
      media_url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80',
      permalink: 'https://instagram.com/svm_school_official',
      timestamp: '5 days ago',
      likes: 420,
      category: 'Academic'
    },
    {
      id: 'ig_05',
      caption: 'Campus Tour: A lush green 5-acre campus with state-of-the-art smart classrooms, composite labs, sports pavilion, and library with over 15,000 books. 🌿📚',
      media_type: 'IMAGE',
      media_url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80',
      permalink: 'https://instagram.com/svm_school_official',
      timestamp: '1 week ago',
      likes: 835,
      category: 'Campus'
    },
    {
      id: 'ig_06',
      caption: 'Heartiest congratulations to our Board Toppers 2026! 100% CBSE Class 10 & 12 pass percentage with 28 students securing above 95%. #BoardResults #Excellence',
      media_type: 'IMAGE',
      media_url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80',
      permalink: 'https://instagram.com/svm_school_official',
      timestamp: '2 weeks ago',
      likes: 954,
      category: 'Awards'
    }
  ],
  studentRemarks: [
    {
      id: 'rmk_001',
      student_id: 'usr_s1',
      teacher_id: 'usr_t1',
      teacher_name: 'Mrs. Sunita Verma',
      subject: 'Mathematics',
      type: 'APPRECIATION',
      title: 'उत्कृष्ट प्रदर्शन (Outstanding Math Problem Solving)',
      remark: 'Aarav has shown exceptional understanding in Trigonometry and Quadratic Equations. Active participation in class discussions and always completes assignments on time.',
      created_at: '2026-11-28 11:30 AM'
    },
    {
      id: 'rmk_002',
      student_id: 'usr_s1',
      teacher_id: 'usr_t2',
      teacher_name: 'Mr. Rajesh Kumar',
      subject: 'Science',
      type: 'ACADEMIC',
      title: 'साइंस प्रोजेक्ट मूल्यांकन (Science Lab Report Evaluation)',
      remark: 'Consistently maintains detailed physics experiment records. Advised to focus slightly more on numerical derivations in Optics.',
      created_at: '2026-11-20 02:15 PM'
    },
    {
      id: 'rmk_003',
      student_id: 'usr_s1',
      teacher_id: 'usr_t1',
      teacher_name: 'Mrs. Sunita Verma',
      type: 'DISCIPLINE',
      title: 'अनुशासन एवं आचरण (Exemplary Discipline & Leadership)',
      remark: 'Maintains perfect class discipline, punctuality, and demonstrates excellent peer mentoring skills as Class Monitor.',
      created_at: '2026-11-10 10:00 AM'
    },
    {
      id: 'rmk_004',
      student_id: 'usr_s2',
      teacher_id: 'usr_t1',
      teacher_name: 'Mrs. Sunita Verma',
      subject: 'Mathematics',
      type: 'APPRECIATION',
      title: 'गृहकार्य एवं कक्षा सहभागिता',
      remark: 'Priya is highly dedicated and regular with class homework. Excellent test score in Algebra unit test.',
      created_at: '2026-11-25 09:40 AM'
    }
  ],
  teacherLeaves: [
    {
      id: 'tlv_001',
      teacher_id: 'usr_t2',
      date: getISTDate(),
      leave_type: 'CASUAL',
      reason: 'Family medical appointment',
      status: 'APPROVED',
      created_at: '2026-12-07 18:10'
    }
  ],
  substitutionLogs: [
    {
      id: 'sub_001',
      date: getISTDate(),
      absent_teacher_id: 'usr_t2',
      substitute_teacher_id: 'usr_t1',
      class_id: 'cls_10a',
      period_no: 3,
      subject: 'Science (Arrangement)',
      notes: 'Revise Physics Ch.10 Light numericals',
      created_at: '2026-12-08 08:05'
    }
  ]
};

// Database Service with central Cloudflare D1 persistence and live multi-device sync
class DBService {
  private data: DatabaseState;
  private listeners: Set<() => void> = new Set();
  private lastUpdatedAt: string | null = null;
  private lastSyncCheckAt = 0;
  private isSaving = false;
  private isAuthenticated = false;
  private pendingDeleted: { feeStructures: string[]; substitutionLogs: string[]; studentRemarks: string[] } = {
    feeStructures: [],
    substitutionLogs: [],
    studentRemarks: [],
  };
  public lastSyncError: string | null = null;

  constructor() {
    this.data = JSON.parse(JSON.stringify(initialSeed));
    if (typeof window !== 'undefined') {
      void this.syncFromCloud();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && Date.now() - this.lastSyncCheckAt > 30000) {
          void this.syncFromCloud();
        }
      });
    }
  }

  public setAuthenticated(auth: boolean): void {
    this.isAuthenticated = auth;
    if (auth) {
      this.lastUpdatedAt = null;
      void this.syncFromCloud(true);
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.listeners.forEach(fn => {
      try {
        fn();
      } catch (e) {
        console.error('Subscriber notification error', e);
      }
    });
  }

  private normalizeState(parsed: Partial<DatabaseState>): DatabaseState {
    const merged: DatabaseState = { ...JSON.parse(JSON.stringify(initialSeed)), ...parsed };
    if (!Array.isArray(merged.studentRemarks)) merged.studentRemarks = [];
    if (!Array.isArray(merged.feeStructures)) merged.feeStructures = [];
    if (!Array.isArray(merged.feePayments)) merged.feePayments = [];
    if (!Array.isArray(merged.teacherLeaves)) merged.teacherLeaves = [];
    if (!Array.isArray(merged.substitutionLogs)) merged.substitutionLogs = [];
    return merged;
  }

  public async syncFromCloud(force = false): Promise<void> {
    if (this.isSaving || typeof fetch === 'undefined') return;
    this.lastSyncCheckAt = Date.now();
    try {
      const endpoint = this.isAuthenticated ? API_ENDPOINT : PUBLIC_ENDPOINT;
      const res = await fetch(endpoint, { cache: 'no-store' });
      if (!res.ok) return;
      const payload = (await res.json()) as { data?: Partial<DatabaseState> | null; updated_at?: string | null };

      if (payload.data === null && this.isAuthenticated) {
        await this.pushToCloud();
        return;
      }

      if (payload.data && (force || payload.updated_at !== this.lastUpdatedAt)) {
        if (this.isAuthenticated) {
          this.data = this.normalizeState(payload.data);
        } else {
          // Public website: merge only public settings, gallery, and notices
          this.data = {
            ...this.data,
            settings: payload.data.settings ? { ...this.data.settings, ...payload.data.settings } : this.data.settings,
            instagramPosts: payload.data.instagramPosts || this.data.instagramPosts,
            homeworkNotices: payload.data.homeworkNotices || this.data.homeworkNotices,
          };
        }
        this.lastUpdatedAt = payload.updated_at ?? null;
        this.notify();
      }
    } catch (e) {
      console.warn('Cloud sync skipped (offline or local dev):', e);
    }
  }

  private async pushToCloud(): Promise<void> {
    if (typeof fetch === 'undefined') return;
    this.isSaving = true;
    const deletedSnapshot = {
      feeStructures: [...this.pendingDeleted.feeStructures],
      substitutionLogs: [...this.pendingDeleted.substitutionLogs],
      studentRemarks: [...this.pendingDeleted.studentRemarks],
    };

    const attemptSave = () =>
      fetch(API_ENDPOINT, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: this.data, deleted: deletedSnapshot }),
      });

    try {
      let res: Response;
      try {
        res = await attemptSave();
      } catch {
        await new Promise(r => setTimeout(r, 900));
        res = await attemptSave();
      }

      if (res.ok) {
        const result = (await res.json()) as { updated_at?: string };
        if (result.updated_at) {
          this.lastUpdatedAt = result.updated_at;
        }
        this.pendingDeleted = { feeStructures: [], substitutionLogs: [], studentRemarks: [] };
        this.lastSyncError = null;
      } else {
        this.lastSyncError = `Cloud save failed (${res.status})`;
        console.error(this.lastSyncError);
      }
    } catch (e) {
      this.lastSyncError = 'Network error: डेटा क्लाउड पर सेव नहीं हो सका। कृपया इंटरनेट जांचें।';
      console.error('Error saving to Cloudflare D1:', e);
    } finally {
      this.isSaving = false;
      this.notify();
    }
  }

  private save(): void {
    this.notify();
    void this.pushToCloud();
  }

  public resetToDefault(): DatabaseState {
    this.data = JSON.parse(JSON.stringify(initialSeed));
    this.save();
    return this.data;
  }

  public getState(): DatabaseState {
    return this.data;
  }

  // --- Settings ---
  public updateSettings(settings: Partial<SchoolSettings>): SchoolSettings {
    this.data.settings = { ...this.data.settings, ...settings };
    this.save();
    return this.data.settings;
  }

  // --- Sessions ---
  public addSession(session: Session): Session[] {
    this.data.sessions.push(session);
    this.save();
    return this.data.sessions;
  }

  public setActiveSession(sessionId: string): void {
    this.data.sessions = this.data.sessions.map(s => ({
      ...s,
      is_active: s.id === sessionId ? 1 : 0
    }));
    this.data.settings.active_session_id = sessionId;
    this.save();
  }

  // --- Users, Teachers, Students ---
  public addUser(user: User): User {
    this.data.users.push(user);
    this.save();
    return user;
  }

  public updateUser(id: string, updates: Partial<User>): User | undefined {
    const idx = this.data.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      this.data.users[idx] = { ...this.data.users[idx], ...updates };
      this.save();
      return this.data.users[idx];
    }
    return undefined;
  }

  public updateTeacherProfile(userId: string, profile: Partial<TeacherProfile>): TeacherProfile {
    const existing = this.data.teachersProfile[userId] || {
      user_id: userId,
      designation: 'Teacher',
      base_salary: 25000,
      paid_leaves_per_month: 2,
      shift_start_time: '08:30',
      permissions_json: {
        can_mark_attendance: true,
        can_enter_marks: true,
        can_collect_fees: true,
        can_post_homework: true
      }
    };
    this.data.teachersProfile[userId] = { ...existing, ...profile };
    this.save();
    return this.data.teachersProfile[userId];
  }

  public updateStudentProfile(userId: string, profile: Partial<StudentProfile>): StudentProfile {
    const existing = this.data.studentsProfile[userId];
    if (existing) {
      this.data.studentsProfile[userId] = { ...existing, ...profile };
      this.save();
      return this.data.studentsProfile[userId];
    }
    throw new Error('Student profile not found');
  }

  // --- Classes ---
  public addClass(schoolClass: SchoolClass): SchoolClass {
    this.data.classes.push(schoolClass);
    this.save();
    return schoolClass;
  }

  // --- Teacher Attendance (D1 + KV Dual-Security with 900ms Auto-Retry) ---
  public punchTeacherAttendance(record: TeacherAttendance): TeacherAttendance {
    const existingIdx = this.data.teacherAttendance.findIndex(
      a => a.teacher_id === record.teacher_id && a.date === record.date
    );
    if (existingIdx !== -1) {
      this.data.teacherAttendance[existingIdx] = { ...this.data.teacherAttendance[existingIdx], ...record };
    } else {
      this.data.teacherAttendance.push(record);
    }
    this.save();
    return record;
  }

  public async pushAttendanceToCloud(payload: {
    teacher_id: string;
    type: 'IN' | 'OUT';
    lat: number;
    lng: number;
    accuracy?: number;
    distance_m: number;
    selfie_base64: string;
    shift_start_time?: string;
    fallbackRecord: TeacherAttendance;
  }): Promise<{ ok: boolean; duplicate?: boolean; message?: string; record?: TeacherAttendance }> {
    const attempt = async () => {
      const res = await fetch('/api/attendance/punch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacher_id: payload.teacher_id,
          type: payload.type,
          lat: payload.lat,
          lng: payload.lng,
          accuracy: payload.accuracy,
          distance_m: payload.distance_m,
          selfie_base64: payload.selfie_base64,
        }),
      });
      return res;
    };

    try {
      let res: Response;
      try {
        res = await attempt();
      } catch {
        await new Promise(r => setTimeout(r, 900));
        res = await attempt();
      }

      if (res.status === 409) {
        const dup = (await res.json()) as { message?: string; record?: TeacherAttendance };
        return { ok: false, duplicate: true, message: dup.message, record: dup.record };
      }

      if (!res.ok) {
        const errPayload = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
        return {
          ok: false,
          message: errPayload.error || errPayload.message || `Server rejected punch (${res.status})`,
        };
      }

      const json = (await res.json()) as { ok: boolean; record?: TeacherAttendance };
      if (json.record) {
        const existingIdx = this.data.teacherAttendance.findIndex(
          a => a.teacher_id === json.record!.teacher_id && a.date === json.record!.date
        );
        if (existingIdx !== -1) {
          this.data.teacherAttendance[existingIdx] = json.record;
        } else {
          this.data.teacherAttendance.push(json.record);
        }
        this.notify();
        return { ok: true, record: json.record };
      }
      return { ok: false, message: 'Invalid response from attendance server' };
    } catch (e) {
      if (import.meta.env.DEV) {
        console.warn('Dev fallback punch:', e);
        this.punchTeacherAttendance(payload.fallbackRecord);
        return { ok: true, record: payload.fallbackRecord };
      }
      return { ok: false, message: 'नेटवर्क त्रुटि: सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।' };
    }
  }

  public async reviewTeacherAttendance(
    attendanceId: string,
    approvalStatus: 'approved' | 'rejected'
  ): Promise<void> {
    const idx = this.data.teacherAttendance.findIndex(a => a.id === attendanceId);
    if (idx !== -1) {
      this.data.teacherAttendance[idx] = {
        ...this.data.teacherAttendance[idx],
        approval_status: approvalStatus,
      };
      this.notify();
    }
    try {
      await fetch('/api/attendance/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attendance_id: attendanceId, approval_status: approvalStatus }),
      });
    } catch {
      this.save();
    }
  }

  // --- Student Attendance ---
  public markStudentAttendance(records: StudentAttendance[]): void {
    records.forEach(rec => {
      const idx = this.data.studentAttendance.findIndex(
        s => s.student_id === rec.student_id && s.date === rec.date
      );
      if (idx !== -1) {
        this.data.studentAttendance[idx] = rec;
      } else {
        this.data.studentAttendance.push(rec);
      }
    });
    this.save();
  }

  // --- Fee Payments ---
  public getNextReceiptNumber(): string {
    const year = getISTDate().split('-')[0];
    let maxSeq = 0;
    for (const p of this.data.feePayments) {
      if (p.receipt_no) {
        const match = p.receipt_no.match(/(\d+)$/);
        if (match) {
          const n = parseInt(match[1], 10);
          if (!isNaN(n) && n > maxSeq) maxSeq = n;
        }
      }
    }
    return `REC-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
  }

  public submitFeePayment(payment: FeePayment): FeePayment {
    this.data.feePayments.push(payment);
    this.save();
    return payment;
  }

  public verifyFeePayment(
    paymentId: string,
    status: 'APPROVED' | 'REJECTED',
    adminRemark: string,
    receiptNo?: string
  ): FeePayment | undefined {
    const p = this.data.feePayments.find(item => item.id === paymentId);
    if (p) {
      p.status = status;
      p.admin_remark = adminRemark;
      p.verified_at = getISTDateTime();
      if (status === 'APPROVED') {
        p.receipt_no = receiptNo || this.getNextReceiptNumber();
      }
      this.save();
      return p;
    }
    return undefined;
  }

  // --- Exams & Marks ---
  public addExam(exam: Exam): Exam {
    this.data.exams.push(exam);
    this.save();
    return exam;
  }

  public saveExamMarks(marks: ExamMark[]): void {
    marks.forEach(m => {
      const idx = this.data.examMarks.findIndex(
        item => item.exam_id === m.exam_id && item.student_id === m.student_id && item.subject_name === m.subject_name
      );
      if (idx !== -1) {
        this.data.examMarks[idx] = m;
      } else {
        this.data.examMarks.push(m);
      }
    });
    this.save();
  }

  public saveExamRemark(remark: ExamRemark): void {
    const idx = this.data.examRemarks.findIndex(
      r => r.exam_id === remark.exam_id && r.student_id === remark.student_id
    );
    if (idx !== -1) {
      this.data.examRemarks[idx] = remark;
    } else {
      this.data.examRemarks.push(remark);
    }
    this.save();
  }

  // --- Fee Structures ---
  public addFeeStructure(fee: FeeStructure): FeeStructure {
    this.data.feeStructures.push(fee);
    this.save();
    return fee;
  }

  public updateFeeStructure(fee: FeeStructure): void {
    const idx = this.data.feeStructures.findIndex(f => f.id === fee.id);
    if (idx !== -1) {
      this.data.feeStructures[idx] = fee;
      this.save();
    }
  }

  public deleteFeeStructure(id: string): void {
    this.data.feeStructures = this.data.feeStructures.filter(f => f.id !== id);
    this.pendingDeleted.feeStructures.push(id);
    this.save();
  }

  // --- Student Remarks ---
  public addStudentRemark(remark: StudentRemark): StudentRemark {
    if (!this.data.studentRemarks) {
      this.data.studentRemarks = [];
    }
    this.data.studentRemarks.unshift(remark);
    this.save();
    return remark;
  }

  public deleteStudentRemark(id: string): void {
    if (!this.data.studentRemarks) return;
    this.data.studentRemarks = this.data.studentRemarks.filter(r => r.id !== id);
    this.pendingDeleted.studentRemarks.push(id);
    this.save();
  }

  // --- Homework & Notices ---
  public addHomeworkNotice(item: HomeworkNotice): HomeworkNotice {
    this.data.homeworkNotices.unshift(item);
    this.save();
    return item;
  }

  // --- Student Fee Concession ---
  public updateStudentConcession(studentId: string, amount: number, reason: string): void {
    const profile = this.data.studentsProfile[studentId];
    if (profile) {
      profile.concession_amount = Math.max(0, amount);
      profile.concession_reason = reason.trim();
      this.save();
    }
  }

  // --- Teacher Leave & Substitution ---
  public applyTeacherLeave(leave: TeacherLeave): TeacherLeave {
    if (!this.data.teacherLeaves) this.data.teacherLeaves = [];
    this.data.teacherLeaves.unshift(leave);
    this.save();
    return leave;
  }

  public updateLeaveStatus(leaveId: string, status: 'APPROVED' | 'REJECTED'): void {
    if (!this.data.teacherLeaves) return;
    const lv = this.data.teacherLeaves.find(l => l.id === leaveId);
    if (lv) {
      lv.status = status;
      this.save();
    }
  }

  public addSubstitutionLog(sub: SubstitutionLog): SubstitutionLog {
    if (!this.data.substitutionLogs) this.data.substitutionLogs = [];
    this.data.substitutionLogs.unshift(sub);
    this.save();
    return sub;
  }

  public deleteSubstitutionLog(id: string): void {
    if (!this.data.substitutionLogs) return;
    this.data.substitutionLogs = this.data.substitutionLogs.filter(s => s.id !== id);
    this.pendingDeleted.substitutionLogs.push(id);
    this.save();
  }

  // --- Academic Session Promotion (Rollover) ---
  public promoteStudents(
    targetSessionId: string,
    promotions: Array<{ studentUserId: string; targetClassId: string; status: 'PROMOTED' | 'RETAINED' | 'ALUMNI' }>
  ): void {
    promotions.forEach(p => {
      const studentProfile = this.data.studentsProfile[p.studentUserId];
      if (studentProfile) {
        if (p.status === 'PROMOTED') {
          studentProfile.class_id = p.targetClassId;
          studentProfile.session_id = targetSessionId;
        } else if (p.status === 'RETAINED') {
          studentProfile.session_id = targetSessionId;
        } else if (p.status === 'ALUMNI') {
          // Keep session, mark user as inactive or alumni
          const user = this.data.users.find(u => u.id === p.studentUserId);
          if (user) user.is_active = 0;
        }
      }
    });
    this.save();
  }
}

export const db = new DBService();
