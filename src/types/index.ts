// ==========================================================
// TYPES FOR INDIAN SCHOOL ERP & PUBLIC WEBSITE
// ==========================================================

export type UserRole = 'ADMIN' | 'ACCOUNTANT' | 'TEACHER' | 'STUDENT';

export interface SchoolSettings {
  id: string;
  name: string;
  affiliation_no: string;
  address: string;
  phone: string;
  whatsapp_number: string;
  email: string;
  website: string;
  logo_url: string;
  signature_url: string;
  upi_id: string;
  latitude: number;
  longitude: number;
  geofence_radius_m: number;
  late_fee_amount: number;
  late_fee_due_day: number;
  active_session_id: string;
  id_card_orientation?: 'portrait' | 'landscape';
}

export interface Session {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active: number;
}

export interface User {
  id: string;
  username: string;
  password_hash: string;
  role: UserRole;
  full_name: string;
  phone: string;
  email: string;
  photo_url?: string;
  is_active: number;
  created_at?: string;
}

export interface TeacherProfile {
  user_id: string;
  designation: string;
  base_salary: number;
  paid_leaves_per_month: number;
  shift_start_time: string;
  permissions_json: {
    can_mark_attendance: boolean;
    can_enter_marks: boolean;
    can_collect_fees: boolean;
    can_post_homework: boolean;
  };
}

export interface SchoolClass {
  id: string;
  name: string;
  section: string;
  class_teacher_id?: string;
}

export interface StudentProfile {
  user_id: string;
  admission_no: string;
  roll_no: number;
  class_id: string;
  session_id: string;
  father_name: string;
  mother_name: string;
  dob: string;
  blood_group?: string;
  address: string;
  parent_phone: string;
  concession_amount?: number;
  concession_reason?: string;
}

export interface TeacherAttendance {
  id: string;
  teacher_id: string;
  date: string;
  punch_in_time?: string;
  punch_in_lat?: number;
  punch_in_lng?: number;
  punch_in_selfie_url?: string;
  punch_out_time?: string;
  punch_out_lat?: number;
  punch_out_lng?: number;
  punch_out_selfie_url?: string;
  status: 'PRESENT' | 'HALF_DAY' | 'LATE' | 'LEAVE';
  approval_status?: 'approved' | 'rejected';
  late_minutes?: number;
  distance_m?: number;
  leave_type: 'NONE' | 'PAID' | 'UNPAID';
}

export interface StudentAttendance {
  id: string;
  student_id: string;
  class_id: string;
  session_id: string;
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LEAVE';
  marked_by: string;
}

export interface FeeStructure {
  id: string;
  class_id: string;
  session_id: string;
  title: string;
  month?: string;
  type?: 'TUITION' | 'EXAM' | 'EVENT' | 'SPORTS' | 'OTHER';
  billing_cycle?: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' | 'ONE_TIME';
  amount: number;
  due_date: string;
}

export interface FeePayment {
  id: string;
  student_id: string;
  fee_structure_id: string;
  session_id: string;
  amount_paid: number;
  late_fine: number;
  discount_amount?: number;
  utr_number: string;
  screenshot_url?: string;
  payment_mode?: 'UPI' | 'COUNTER_CASH' | 'COUNTER_POS' | 'BANK_TRANSFER';
  month_name?: string;
  submitted_by_role: 'STUDENT' | 'TEACHER' | 'ADMIN' | 'ACCOUNTANT';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  admin_remark?: string;
  receipt_no?: string;
  verified_at?: string;
  created_at: string;
}

export interface StudentRemark {
  id: string;
  student_id: string;
  teacher_id: string;
  teacher_name: string;
  subject?: string;
  type: 'ACADEMIC' | 'DISCIPLINE' | 'APPRECIATION' | 'ATTENDANCE_NOTICE';
  title: string;
  remark: string;
  created_at: string;
}

export interface Exam {
  id: string;
  session_id: string;
  name: string;
  start_date: string;
}

export interface ExamMark {
  id: string;
  exam_id: string;
  student_id: string;
  subject_name: string;
  max_marks: number;
  obtained_marks: number;
}

export interface ExamRemark {
  id: string;
  exam_id: string;
  student_id: string;
  teacher_remark: string;
  promoted_to?: string;
}

export interface HomeworkNotice {
  id: string;
  type: 'HOMEWORK' | 'NOTICE';
  class_id?: string;
  target_audience?: 'ALL' | 'PARENTS' | 'STAFF';
  title: string;
  description: string;
  attachment_url?: string;
  created_by: string;
  created_at: string;
}

export interface TeacherLeave {
  id: string;
  teacher_id: string;
  date: string;
  leave_type: 'PAID' | 'UNPAID' | 'CASUAL' | 'MEDICAL';
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
}

export interface SubstitutionLog {
  id: string;
  date: string;
  absent_teacher_id: string;
  substitute_teacher_id: string;
  class_id: string;
  period_no: number;
  subject: string;
  notes?: string;
  created_at: string;
}

// Instagram feed item for school public portal
export interface InstagramPost {
  id: string;
  caption: string;
  media_type: 'IMAGE' | 'VIDEO';
  media_url: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
  likes: number;
  category: 'Sports' | 'Cultural' | 'Academic' | 'Campus' | 'Awards';
}
