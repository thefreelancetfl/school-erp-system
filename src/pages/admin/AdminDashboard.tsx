import React, { useState, useEffect } from 'react';
import { 
  Building, 
  Users, 
  GraduationCap, 
  Calendar, 
  CreditCard, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  FileText, 
  Bell, 
  Printer, 
  Send, 
  Plus, 
  AlertTriangle, 
  DollarSign, 
  UserCheck, 
  Sparkles,
  ExternalLink,
  ChevronRight,
  Eye,
  RefreshCw,
  Search
} from 'lucide-react';
import { db } from '../../services/db';
import { 
  SchoolSettings, 
  Session, 
  User, 
  TeacherProfile, 
  SchoolClass, 
  StudentProfile, 
  FeePayment, 
  TeacherAttendance, 
  StudentAttendance,
  FeeStructure,
  HomeworkNotice
} from '../../types';
import { getCurrentCoordinates, calculateDistanceMeters } from '../../utils/geo';
import { sendFeeReminder, sendReceiptWhatsApp, openWhatsApp, sendAbsentAlert } from '../../utils/whatsapp';
import { calculateTeacherSalary } from '../../utils/salary';
import { StudentIDCard } from '../../components/common/StudentIDCard';
import { useAuth } from '../../context/AuthContext';
import { getISTDate, getISTDateTime } from '../../utils/istDate';

export const AdminDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const isAccountant = currentUser?.role === 'ACCOUNTANT';
  const [activeTab, setActiveTab] = useState<'overview' | 'settings' | 'sessions' | 'teachers' | 'students' | 'classes' | 'fees' | 'attendance_sub' | 'payroll' | 'idcards' | 'notices'>(
    isAccountant ? 'fees' : 'overview'
  );
  
  // Local reactive copy of db state
  const [data, setData] = useState(db.getState());
  const refresh = () => setData({ ...db.getState() });
  useEffect(() => db.subscribe(refresh), []);

  // Counter Fee Collection form state
  const [counterStudentId, setCounterStudentId] = useState('');
  const [counterFeeAmount, setCounterFeeAmount] = useState(2450);
  const [counterPaymentMode, setCounterPaymentMode] = useState<'COUNTER_CASH' | 'COUNTER_POS'>('COUNTER_CASH');
  const [counterMonthName, setCounterMonthName] = useState('December 2026 (दिसंबर माह)');
  const [counterRef, setCounterRef] = useState('');

  // Fee Head Creation modal state
  const [showNewFeeModal, setShowNewFeeModal] = useState(false);
  const [newFeeTitle, setNewFeeTitle] = useState('');
  const [newFeeClassId, setNewFeeClassId] = useState('all');
  const [newFeeAmount, setNewFeeAmount] = useState(2450);
  const [newFeeMonth, setNewFeeMonth] = useState('2027-01');
  const [newFeeType, setNewFeeType] = useState<'TUITION' | 'EXAM' | 'EVENT' | 'SPORTS' | 'OTHER'>('TUITION');
  const [newFeeBillingCycle, setNewFeeBillingCycle] = useState<'MONTHLY' | 'QUARTERLY' | 'ANNUAL' | 'ONE_TIME'>('MONTHLY');
  const [newFeeDueDate, setNewFeeDueDate] = useState('2027-01-10');

  // Class/Section Due & Concession Tracker state
  const [dueTrackerClassId, setDueTrackerClassId] = useState<string>('all');
  const [editingConcessionStudentId, setEditingConcessionStudentId] = useState<string | null>(null);
  const [concessionAmountInput, setConcessionAmountInput] = useState<number>(0);
  const [concessionReasonInput, setConcessionReasonInput] = useState<string>('Sibling Discount');

  // Attendance & Substitution state
  const [absenteeDate, setAbsenteeDate] = useState<string>(getISTDate());
  const [subForm, setSubForm] = useState({
    date: getISTDate(),
    absent_teacher_id: 'usr_t2',
    substitute_teacher_id: 'usr_t1',
    class_id: 'cls_10a',
    period_no: 1,
    subject: 'Mathematics',
    notes: ''
  });

  // Settings form
  const [settingsForm, setSettingsForm] = useState<SchoolSettings>(data.settings);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // New session modal
  const [showNewSessionModal, setShowNewSessionModal] = useState(false);
  const [newSessionName, setNewSessionName] = useState('2027-2028');

  // Promotion Wizard state
  const [promoTargetSession, setPromoTargetSession] = useState('session_2027_2028');
  const [promotions, setPromotions] = useState<Record<string, { targetClassId: string; status: 'PROMOTED' | 'RETAINED' | 'ALUMNI' }>>({});

  // Class filter for students / fees / id cards
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [batchCardOrientation, setBatchCardOrientation] = useState<'portrait' | 'landscape'>('portrait');

  // New Teacher modal
  const [showNewTeacherModal, setShowNewTeacherModal] = useState(false);
  const [newTeacherForm, setNewTeacherForm] = useState({
    username: '',
    password_hash: 'teacher123',
    full_name: '',
    phone: '',
    email: '',
    designation: 'TGT Subject Teacher',
    base_salary: 28000,
    paid_leaves_per_month: 2,
    shift_start_time: '08:30'
  });

  // New Student modal
  const [showNewStudentModal, setShowNewStudentModal] = useState(false);
  const [newStudentForm, setNewStudentForm] = useState({
    username: '',
    password_hash: 'student123',
    full_name: '',
    phone: '',
    parent_phone: '',
    email: '',
    class_id: 'cls_10a',
    roll_no: 10,
    admission_no: 'SVM-2026-099',
    father_name: '',
    mother_name: '',
    dob: '2010-01-01',
    blood_group: 'B+',
    address: 'New Delhi'
  });

  // Notice form
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    description: '',
    type: 'NOTICE' as 'NOTICE' | 'HOMEWORK',
    target_audience: 'ALL' as 'ALL' | 'PARENTS' | 'STAFF'
  });

  // Screenshot modal preview
  const [previewScreenshotUrl, setPreviewScreenshotUrl] = useState<string | null>(null);

  // Rejection remark modal
  const [rejectingPaymentId, setRejectingPaymentId] = useState<string | null>(null);
  const [rejectRemark, setRejectRemark] = useState('Payment screenshot unclear or UTR not matched in bank statement.');

  // Initialize promotions dictionary
  useEffect(() => {
    const initialPromos: Record<string, { targetClassId: string; status: 'PROMOTED' | 'RETAINED' | 'ALUMNI' }> = {};
    const students = data.users.filter(u => u.role === 'STUDENT');
    students.forEach(s => {
      const profile = data.studentsProfile[s.id];
      if (profile) {
        // default promote to next or alumni
        const currentClass = data.classes.find(c => c.id === profile.class_id);
        let nextClassId = profile.class_id;
        let defaultStatus: 'PROMOTED' | 'RETAINED' | 'ALUMNI' = 'PROMOTED';

        if (currentClass?.name.includes('10')) {
          defaultStatus = 'ALUMNI';
        } else if (currentClass?.name.includes('9')) {
          const tenClass = data.classes.find(c => c.name.includes('10'));
          nextClassId = tenClass ? tenClass.id : profile.class_id;
        }

        initialPromos[s.id] = {
          targetClassId: nextClassId,
          status: defaultStatus
        };
      }
    });
    setPromotions(initialPromos);
  }, [data.users, data.classes]);

  // GPS Geofence coordinates fetcher
  const handleFetchCurrentGps = async () => {
    setGpsLoading(true);
    try {
      const coords = await getCurrentCoordinates();
      setSettingsForm(prev => ({
        ...prev,
        latitude: Number(coords.latitude.toFixed(6)),
        longitude: Number(coords.longitude.toFixed(6))
      }));
      alert(`सफलतापूर्वक GPS स्थान प्राप्त हुआ!\nLatitude: ${coords.latitude}\nLongitude: ${coords.longitude}`);
    } catch (err: any) {
      alert(`GPS प्राप्त करने में त्रुटि: ${err.message || 'स्थान अनुमति प्रदान करें'}`);
    } finally {
      setGpsLoading(false);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    db.updateSettings(settingsForm);
    refresh();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Fee Approval & WhatsApp trigger
  const handleApproveFee = (paymentId: string) => {
    const payment = data.feePayments.find(p => p.id === paymentId);
    if (!payment) return;

    const receiptNo = `REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const updated = db.verifyFeePayment(paymentId, 'APPROVED', 'Verified by Super Admin with Bank Statement', receiptNo);
    refresh();

    // Ask to send WhatsApp receipt
    const student = data.users.find(u => u.id === payment.student_id);
    const profile = data.studentsProfile[payment.student_id];
    if (student && profile && profile.parent_phone) {
      if (window.confirm(`शुल्क स्वीकृत! रसीद संख्या: ${receiptNo}\nक्या आप अभिभावक (+91 ${profile.parent_phone}) को व्हाट्सएप्प पर रसीद भेजना चाहते हैं?`)) {
        sendReceiptWhatsApp(student.full_name, receiptNo, payment.amount_paid, profile.parent_phone, data.settings.name);
      }
    }
  };

  const handleConfirmRejectFee = () => {
    if (!rejectingPaymentId) return;
    db.verifyFeePayment(rejectingPaymentId, 'REJECTED', rejectRemark);
    setRejectingPaymentId(null);
    refresh();
  };

  // Collect Counter Fee (Cash or POS)
  const handleCollectCounterFee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!counterStudentId) {
      alert('कृपया छात्र चुनें!');
      return;
    }
    const receiptNo = db.getNextReceiptNumber();
    const studentUser = data.users.find(u => u.id === counterStudentId);
    const newPayment: FeePayment = {
      id: `fp_counter_${Date.now()}`,
      student_id: counterStudentId,
      fee_structure_id: 'fee_counter',
      session_id: data.settings.active_session_id,
      amount_paid: Number(counterFeeAmount),
      late_fine: 0,
      utr_number: counterRef.trim() || (counterPaymentMode === 'COUNTER_CASH' ? `CASH-REC-${Date.now().toString().slice(-4)}` : `POS-SWIPE-${Date.now().toString().slice(-4)}`),
      payment_mode: counterPaymentMode,
      month_name: counterMonthName,
      submitted_by_role: currentUser?.role || 'ACCOUNTANT',
      status: 'APPROVED',
      receipt_no: receiptNo,
      verified_at: getISTDateTime(),
      admin_remark: `काउंटर शुल्क संग्रह: ${currentUser?.full_name || 'Accountant'} द्वारा ${counterPaymentMode === 'COUNTER_CASH' ? 'नकद (Cash)' : 'POS कार्ड स्वाइप'} प्राप्त`,
      created_at: getISTDateTime()
    };
    db.submitFeePayment(newPayment);
    refresh();
    alert(`शुल्क काउंटर रसीद सफलतापूर्वक जनरेट हो गई!\nछात्र: ${studentUser?.full_name}\nरसीद संख्या: ${receiptNo}\nराशि: ₹${counterFeeAmount}`);
  };

  // Add Fee Head / Structure
  const handleCreateFeeStructure = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeeTitle || !newFeeAmount) {
      alert('कृपया शीर्षक एवं राशि भरें!');
      return;
    }
    const newFee: FeeStructure = {
      id: `fee_head_${Date.now()}`,
      class_id: newFeeClassId,
      session_id: data.settings.active_session_id,
      title: newFeeTitle,
      month: newFeeMonth,
      type: newFeeType,
      billing_cycle: newFeeBillingCycle,
      amount: Number(newFeeAmount),
      due_date: newFeeDueDate
    };
    db.addFeeStructure(newFee);
    setShowNewFeeModal(false);
    setNewFeeTitle('');
    refresh();
    alert('नया शुल्क मद (Fee Head) सफलतापूर्वक जोड़ दिया गया!');
  };

  // Save Student Concession
  const handleSaveConcession = (studentId: string) => {
    db.updateStudentConcession(studentId, concessionAmountInput, concessionReasonInput);
    setEditingConcessionStudentId(null);
    refresh();
  };

  // Leave & Substitution Handlers
  const handleLeaveDecision = (leaveId: string, status: 'APPROVED' | 'REJECTED') => {
    db.updateLeaveStatus(leaveId, status);
    refresh();
  };

  const handleAddSubstitution = (e: React.FormEvent) => {
    e.preventDefault();
    if (subForm.absent_teacher_id === subForm.substitute_teacher_id) {
      alert('अनुपस्थित शिक्षक और वैकल्पिक शिक्षक अलग-अलग होने चाहिए।');
      return;
    }
    db.addSubstitutionLog({
      id: `sub_${Date.now()}`,
      date: subForm.date,
      absent_teacher_id: subForm.absent_teacher_id,
      substitute_teacher_id: subForm.substitute_teacher_id,
      class_id: subForm.class_id,
      period_no: Number(subForm.period_no),
      subject: subForm.subject,
      notes: subForm.notes,
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 16)
    });
    setSubForm({ ...subForm, notes: '' });
    refresh();
    alert('वैकल्पिक पीरियड व्यवस्था (Substitution) सफलतापूर्वक सहेजी गई!');
  };

  // Delete Fee Structure
  const handleDeleteFeeStructure = (id: string) => {
    if (window.confirm('क्या आप इस शुल्क मद (Fee Head) को हटाना चाहते हैं?')) {
      db.deleteFeeStructure(id);
      refresh();
    }
  };

  // Promotion Execute
  const handleExecutePromotion = () => {
    const promoList = Object.entries(promotions).map(([studentUserId, val]) => ({
      studentUserId,
      targetClassId: val.targetClassId,
      status: val.status
    }));

    if (window.confirm(`क्या आप ${promoList.length} छात्रों को नए सत्र ${promoTargetSession} में प्रमोट / रोलओवर करना चाहते हैं?`)) {
      db.promoteStudents(promoTargetSession, promoList);
      refresh();
      alert('छात्र सफलतापूर्वक प्रमोट / रोलओवर कर दिए गए हैं!');
    }
  };

  // Create Session
  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionName.trim()) return;
    const cleanId = `session_${newSessionName.trim().replace(/[^a-zA-Z0-9]/g, '_')}`;
    const startYear = newSessionName.split('-')[0] || '2027';
    const endYear = newSessionName.split('-')[1] || '2028';
    const newSess: Session = {
      id: cleanId,
      name: newSessionName.trim(),
      start_date: `${startYear}-04-01`,
      end_date: `${endYear}-03-31`,
      is_active: 0
    };
    db.addSession(newSess);
    setShowNewSessionModal(false);
    refresh();
    alert(`नया शैक्षणिक सत्र (${newSessionName}) सफलतापूर्वक जोड़ दिया गया!`);
  };

  // Add Teacher
  const handleCreateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `usr_t_${Date.now()}`;
    const newUser: User = {
      id,
      username: newTeacherForm.username || `teacher_${Date.now()}`,
      password_hash: newTeacherForm.password_hash,
      role: 'TEACHER',
      full_name: newTeacherForm.full_name,
      phone: newTeacherForm.phone,
      email: newTeacherForm.email,
      photo_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
      is_active: 1
    };
    db.addUser(newUser);
    db.updateTeacherProfile(id, {
      user_id: id,
      designation: newTeacherForm.designation,
      base_salary: Number(newTeacherForm.base_salary),
      paid_leaves_per_month: Number(newTeacherForm.paid_leaves_per_month),
      shift_start_time: newTeacherForm.shift_start_time,
      permissions_json: {
        can_mark_attendance: true,
        can_enter_marks: true,
        can_collect_fees: true,
        can_post_homework: true
      }
    });
    setShowNewTeacherModal(false);
    refresh();
  };

  // Add Student
  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `usr_s_${Date.now()}`;
    const newUser: User = {
      id,
      username: newStudentForm.username || `student_${Date.now()}`,
      password_hash: newStudentForm.password_hash,
      role: 'STUDENT',
      full_name: newStudentForm.full_name,
      phone: newStudentForm.phone,
      email: newStudentForm.email,
      photo_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
      is_active: 1
    };
    db.addUser(newUser);
    db.updateStudentProfile(id, {
      user_id: id,
      admission_no: newStudentForm.admission_no,
      roll_no: Number(newStudentForm.roll_no),
      class_id: newStudentForm.class_id,
      session_id: data.settings.active_session_id,
      father_name: newStudentForm.father_name,
      mother_name: newStudentForm.mother_name,
      dob: newStudentForm.dob,
      blood_group: newStudentForm.blood_group,
      address: newStudentForm.address,
      parent_phone: newStudentForm.parent_phone
    });
    setShowNewStudentModal(false);
    refresh();
  };

  // Add Notice
  const handleCreateNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeForm.title || !noticeForm.description) return;

    db.addHomeworkNotice({
      id: `notice_${Date.now()}`,
      type: noticeForm.type,
      target_audience: noticeForm.target_audience,
      title: noticeForm.title,
      description: noticeForm.description,
      created_by: 'usr_admin',
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 16)
    });
    setNoticeForm({ title: '', description: '', type: 'NOTICE', target_audience: 'ALL' });
    refresh();
    alert('सूचना सफलतापूर्वक प्रकाशित कर दी गई!');
  };

  const pendingPayments = data.feePayments.filter(p => p.status === 'PENDING');
  const approvedPayments = data.feePayments.filter(p => p.status === 'APPROVED');
  const teachers = data.users.filter(u => u.role === 'TEACHER');
  const students = data.users.filter(u => u.role === 'STUDENT');

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] pb-20 overflow-hidden">
      {/* Apple Keynote Ambient Flares */}
      <div className="apple-flare-blue -top-24 left-1/4 w-[500px] h-[500px] opacity-40" />
      <div className="apple-flare-purple top-60 right-1/4 w-[450px] h-[450px] opacity-35" />

      {/* Top Header - macOS Sequoia Glass Style */}
      <div className="bg-white/80 backdrop-blur-2xl border-b border-slate-200/70 sticky top-12 z-30 shadow-[0_4px_20px_rgba(0,0,0,0.03)] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-600 text-white flex items-center justify-center font-bold shadow-[0_4px_14px_rgba(147,51,234,0.35)]">
                <Building className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                    {isAccountant ? 'School Accounts & Fee Management Desk' : 'Super Admin Master Control'}
                  </h1>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${isAccountant ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-purple-50 text-purple-700 border border-purple-200/60'}`}>
                    {isAccountant ? 'Accountant / Fee Incharge' : 'Central School Administration'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  {data.settings.name} • {data.settings.affiliation_no}
                </p>
              </div>
            </div>

            {/* Session Selector & Status */}
            <div className="flex items-center gap-2 self-end sm:self-center">
              <span className="text-xs text-slate-500 font-medium">Session:</span>
              <select
                value={data.settings.active_session_id}
                onChange={e => {
                  db.setActiveSession(e.target.value);
                  refresh();
                }}
                className="bg-white/90 border border-slate-200/80 text-slate-800 text-xs rounded-xl px-3 py-1.5 font-bold focus:ring-2 focus:ring-purple-500 focus:outline-none shadow-sm"
              >
                {data.sessions.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.is_active ? '★ (Active)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Navigation Tabs - macOS Segmented Style */}
          <div className="flex overflow-x-auto no-scrollbar gap-1.5 border-t border-slate-100 py-2 text-xs font-semibold scroll-smooth">
            {(isAccountant ? [
              { id: 'fees', label: 'Fees & Counter Collection', icon: CreditCard, badge: pendingPayments.length },
              { id: 'students', label: 'Students Directory', icon: GraduationCap },
              { id: 'payroll', label: 'Staff Payroll', icon: DollarSign },
            ] : [
              { id: 'overview', label: 'Overview', icon: Sparkles },
              { id: 'settings', label: 'Settings & GPS', icon: MapPin },
              { id: 'sessions', label: 'Sessions', icon: Calendar },
              { id: 'teachers', label: 'Faculty', icon: Users },
              { id: 'students', label: 'Students', icon: GraduationCap },
              { id: 'classes', label: 'Classes', icon: Building },
              { id: 'fees', label: 'Fees & Counter', icon: CreditCard, badge: pendingPayments.length },
              { id: 'attendance_sub', label: 'Attendance & Sub', icon: UserCheck },
              { id: 'payroll', label: 'Payroll', icon: DollarSign },
              { id: 'idcards', label: 'ID Cards', icon: Printer },
              { id: 'notices', label: 'Notices', icon: Bell },
            ]).map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-white shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="px-1.5 py-0.2 bg-rose-500 text-white rounded-full text-[10px] font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Tab Views Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">

        {/* 1. OVERVIEW STATS TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-slate-500 font-semibold">Total Students</p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-1">{students.length}</h3>
                  </div>
                  <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-[11px] text-emerald-600 font-semibold mt-2">Active Session: {data.settings.active_session_id}</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-slate-500 font-semibold">Total Faculty</p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-1">{teachers.length}</h3>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 mt-2">GPS Geofenced: {data.settings.geofence_radius_m}m</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-slate-500 font-semibold">Pending Fee Approvals</p>
                    <h3 className="text-2xl font-bold text-amber-600 mt-1">{pendingPayments.length}</h3>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
                    <CreditCard className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-[11px] text-amber-700 font-semibold mt-2">Requires Admin Verification</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-slate-500 font-semibold">Cloud Database Status</p>
                    <h3 className="text-base font-bold text-emerald-700 mt-1">Cloudflare D1</h3>
                  </div>
                  <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 mt-2">₹0 Zero Cost Infrastructure</div>
              </div>
            </div>

            {/* Quick Actions & Pending Queue Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-purple-600" />
                    <span>Pending UPI Payments Queue ({pendingPayments.length})</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('fees')}
                    className="text-xs text-purple-700 font-semibold hover:underline"
                  >
                    View All Fees →
                  </button>
                </div>

                {pendingPayments.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    कोई भी शुल्क सत्यापन लंबित नहीं है। सभी सत्यापित हैं।
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {pendingPayments.map(p => {
                      const student = data.users.find(u => u.id === p.student_id);
                      const profile = data.studentsProfile[p.student_id];
                      return (
                        <div key={p.id} className="py-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                          <div>
                            <span className="font-bold text-slate-900">{student?.full_name}</span>
                            <span className="text-slate-500 ml-2">Adm: {profile?.admission_no}</span>
                            <div className="text-slate-500 mt-0.5">
                              UTR: <span className="font-mono font-semibold text-slate-700">{p.utr_number}</span> • Amount: <span className="font-bold text-emerald-700">₹{p.amount_paid}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {p.screenshot_url && (
                              <button
                                onClick={() => setPreviewScreenshotUrl(p.screenshot_url || null)}
                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs flex items-center gap-1 font-semibold"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Screenshot</span>
                              </button>
                            )}
                            <button
                              onClick={() => handleApproveFee(p.id)}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs shadow-sm"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => setRejectingPaymentId(p.id)}
                              className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg font-bold text-xs"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Quick Jump Panels */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-gradient-to-br from-purple-800 to-indigo-900 text-white p-6 rounded-2xl shadow-md space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-200 uppercase tracking-wider">
                    <Calendar className="w-4 h-4" />
                    <span>Academic Year Transition</span>
                  </div>
                  <h4 className="text-lg font-bold">New Session Promotion Wizard</h4>
                  <p className="text-xs text-purple-200 leading-relaxed">
                    Promote all passed students to the next class or archive Class 10/12 alumni with one click.
                  </p>
                  <button
                    onClick={() => setActiveTab('sessions')}
                    className="w-full py-2.5 bg-white text-purple-900 font-bold rounded-xl text-xs hover:bg-purple-50 transition-colors shadow"
                  >
                    Open Promotion Wizard →
                  </button>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Printer className="w-4 h-4 text-emerald-600" />
                    <span>Batch Printable ID Cards</span>
                  </h4>
                  <p className="text-xs text-slate-500">
                    Generate CR80 standard printable student identity cards (8 per A4 sheet) for any class.
                  </p>
                  <button
                    onClick={() => setActiveTab('idcards')}
                    className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs transition-colors"
                  >
                    Generate Batch ID Cards
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. SCHOOL SETTINGS & GPS TAB */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4 flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  School Profile, UPI ID & GPS Geofence Settings
                </h3>
                <p className="text-xs text-slate-500">
                  Configure school name, CBSE affiliation, UPI ID for fee collection, and GPS geofence radius.
                </p>
              </div>
              {saveSuccess && (
                <div className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>सेटिंग्स सुरक्षित कर दी गई हैं!</span>
                </div>
              )}
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-6 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">School Official Name</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.name}
                    onChange={e => setSettingsForm({ ...settingsForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Affiliation / Board Details</label>
                  <input
                    type="text"
                    required
                    value={settingsForm.affiliation_no}
                    onChange={e => setSettingsForm({ ...settingsForm, affiliation_no: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Complete Campus Address</label>
                <input
                  type="text"
                  required
                  value={settingsForm.address}
                  onChange={e => setSettingsForm({ ...settingsForm, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Office Phone</label>
                  <input
                    type="text"
                    value={settingsForm.phone}
                    onChange={e => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">School WhatsApp Number</label>
                  <input
                    type="text"
                    value={settingsForm.whatsapp_number}
                    onChange={e => setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Official Email</label>
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={e => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* UPI and Late Fees Section */}
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  <span>Native Direct Bank UPI Fee Collection (Zero Gateway Fees)</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">School UPI ID / VPA *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. schoolfees@okaxis"
                      value={settingsForm.upi_id}
                      onChange={e => setSettingsForm({ ...settingsForm, upi_id: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-semibold bg-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Parents pay directly to this UPI ID.</p>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Auto Late Fee Fine (₹)</label>
                    <input
                      type="number"
                      value={settingsForm.late_fee_amount}
                      onChange={e => setSettingsForm({ ...settingsForm, late_fee_amount: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Applied after due date.</p>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Late Fine Due Day of Month</label>
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={settingsForm.late_fee_due_day}
                      onChange={e => setSettingsForm({ ...settingsForm, late_fee_due_day: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">e.g. 10th of every month.</p>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Student ID Card Format (आईडी कार्ड ओरिएंटेशन)
                    </label>
                    <select
                      value={settingsForm.id_card_orientation || 'portrait'}
                      onChange={e => setSettingsForm({ ...settingsForm, id_card_orientation: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white font-bold text-emerald-900 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    >
                      <option value="landscape">💳 पड़ा / क्षैतिज (Landscape - 86mm × 54mm)</option>
                      <option value="portrait">📱 खड़ा / लंबवत (Portrait - 54mm × 86mm)</option>
                    </select>
                    <p className="text-[10px] text-slate-500 mt-1">छात्रों को यही लेआउट दिखेगा और प्रिंट होगा।</p>
                  </div>
                </div>
              </div>

              {/* GPS Geofencing Section */}
              <div className="p-5 bg-purple-50/60 rounded-2xl border border-purple-200 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-purple-700" />
                      <span>GPS Geofencing Attendance Setup (MonuMobile Spec)</span>
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Teachers cannot punch in/out unless their phone GPS is inside this radius.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleFetchCurrentGps}
                    disabled={gpsLoading}
                    className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-sm transition-all"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>{gpsLoading ? 'Fetching GPS...' : '📍 Get Current GPS Location'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">School Latitude</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={settingsForm.latitude}
                      onChange={e => setSettingsForm({ ...settingsForm, latitude: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">School Longitude</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={settingsForm.longitude}
                      onChange={e => setSettingsForm({ ...settingsForm, longitude: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Allowed Radius (Meters)</label>
                    <input
                      type="number"
                      min={10}
                      max={1000}
                      required
                      value={settingsForm.geofence_radius_m}
                      onChange={e => setSettingsForm({ ...settingsForm, geofence_radius_m: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-purple-700 bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-3 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl shadow-md text-sm transition-all"
                >
                  Save Settings Changes
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 3. SESSIONS & PROMOTION WIZARD (MODULE G) */}
        {activeTab === 'sessions' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Academic Sessions</h3>
                  <p className="text-xs text-slate-500">Manage academic years and activate the current active year.</p>
                </div>
                <button
                  onClick={() => setShowNewSessionModal(true)}
                  className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create New Academic Session</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {data.sessions.map(s => (
                  <div key={s.id} className={`p-4 rounded-xl border ${s.is_active ? 'border-purple-500 bg-purple-50/40' : 'border-slate-200 bg-white'} space-y-2`}>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-slate-900">{s.name}</span>
                      {s.is_active ? (
                        <span className="px-2.5 py-0.5 bg-purple-700 text-white rounded-full text-[10px] font-bold">
                          ACTIVE SESSION
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            db.setActiveSession(s.id);
                            refresh();
                          }}
                          className="px-2.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-[11px] font-semibold"
                        >
                          Set as Active
                        </button>
                      )}
                    </div>
                    <div className="text-slate-500 text-[11px]">
                      {s.start_date} to {s.end_date}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Promotion Wizard Card */}
            <div className="bg-white rounded-2xl border border-purple-200 shadow-md p-6 sm:p-8 space-y-6">
              <div className="border-b border-purple-100 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-700">
                  <Sparkles className="w-4 h-4" />
                  <span>Module G: Year-End Academic Session Rollover</span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                  Student Promotion & Session Transition Wizard
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Promote students to the next class for the upcoming academic year. Previous session marks and receipts remain permanently archived.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-4 rounded-xl text-xs">
                <div>
                  <span className="font-semibold text-slate-700 mr-2">Target Session for Rollover:</span>
                  <input
                    type="text"
                    value={promoTargetSession}
                    onChange={e => setPromoTargetSession(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 font-bold text-slate-800 bg-white"
                  />
                </div>
                <div className="text-slate-500">
                  All active students in <strong>{data.settings.active_session_id}</strong> will be transitioned.
                </div>
              </div>

              {/* Promotion Table */}
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200">
                      <th className="py-2.5 px-3 font-semibold">Adm No</th>
                      <th className="py-2.5 px-3 font-semibold">Student Name</th>
                      <th className="py-2.5 px-3 font-semibold">Current Class</th>
                      <th className="py-2.5 px-3 font-semibold">Promotion Action</th>
                      <th className="py-2.5 px-3 font-semibold">Target Class</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {students.map(s => {
                      const profile = data.studentsProfile[s.id];
                      const currentClass = data.classes.find(c => c.id === profile?.class_id);
                      const currentPromo = promotions[s.id] || { targetClassId: profile?.class_id || '', status: 'PROMOTED' };

                      return (
                        <tr key={s.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-mono font-semibold">{profile?.admission_no}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">{s.full_name}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded bg-slate-200 font-semibold">{currentClass?.name}-{currentClass?.section}</span>
                          </td>
                          <td className="py-2.5 px-3">
                            <select
                              value={currentPromo.status}
                              onChange={e => {
                                setPromotions({
                                  ...promotions,
                                  [s.id]: {
                                    ...currentPromo,
                                    status: e.target.value as any
                                  }
                                });
                              }}
                              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-semibold"
                            >
                              <option value="PROMOTED">Promote to Next Class</option>
                              <option value="RETAINED">Retain in Same Class (Fail/Repeat)</option>
                              <option value="ALUMNI">Mark as Alumni / Passed Out</option>
                            </select>
                          </td>
                          <td className="py-2.5 px-3">
                            {currentPromo.status === 'ALUMNI' ? (
                              <span className="text-slate-400 italic">Graduated</span>
                            ) : (
                              <select
                                value={currentPromo.targetClassId}
                                onChange={e => {
                                  setPromotions({
                                    ...promotions,
                                    [s.id]: {
                                      ...currentPromo,
                                      targetClassId: e.target.value
                                    }
                                  });
                                }}
                                className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white"
                              >
                                {data.classes.map(c => (
                                  <option key={c.id} value={c.id}>{c.name} - {c.section}</option>
                                ))}
                              </select>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="button"
                  onClick={handleExecutePromotion}
                  className="px-6 py-3 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-purple-800/30 text-xs flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Execute Session Rollover & Promote Students</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 4. TEACHERS & RIGHTS MANAGEMENT */}
        {activeTab === 'teachers' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900">Faculty & Teachers Directory</h3>
                <p className="text-xs text-slate-500">Configure base salary, shift times, and granular permissions.</p>
              </div>
              <button
                onClick={() => setShowNewTeacherModal(true)}
                className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Teacher</span>
              </button>
            </div>

            <div className="space-y-4">
              {teachers.map(t => {
                const profile = data.teachersProfile[t.id];
                return (
                  <div key={t.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4 text-xs">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={t.photo_url}
                          alt={t.full_name}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-300"
                        />
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">{t.full_name}</h4>
                          <p className="text-slate-500">{profile?.designation}</p>
                          <p className="text-slate-400 text-[11px]">Username: {t.username} • Phone: {t.phone}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-slate-700 bg-white px-4 py-2 rounded-xl border border-slate-200">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Monthly Base Salary:</span>
                          <span className="font-bold text-emerald-700 text-sm">₹{profile?.base_salary?.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="border-l border-slate-200 pl-4">
                          <span className="text-slate-400 block text-[10px]">Shift Start:</span>
                          <span className="font-semibold text-slate-800">{profile?.shift_start_time} AM</span>
                        </div>
                        <div className="border-l border-slate-200 pl-4">
                          <span className="text-slate-400 block text-[10px]">Paid Leaves / Mo:</span>
                          <span className="font-semibold text-slate-800">{profile?.paid_leaves_per_month}</span>
                        </div>
                      </div>
                    </div>

                    {/* Permissions Toggles */}
                    <div className="pt-3 border-t border-slate-200/80">
                      <span className="font-bold text-slate-700 block mb-2">Teacher Rights & Permissions:</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                          { key: 'can_mark_attendance', label: 'Mark Student Attendance' },
                          { key: 'can_enter_marks', label: 'Enter Exam Marks' },
                          { key: 'can_collect_fees', label: 'Submit Offline Fees' },
                          { key: 'can_post_homework', label: 'Post Homework & Notices' }
                        ].map(perm => {
                          const currentVal = profile?.permissions_json?.[perm.key as keyof typeof profile.permissions_json] ?? true;
                          return (
                            <label key={perm.key} className="flex items-center gap-2 cursor-pointer bg-white p-2.5 rounded-xl border border-slate-200 hover:border-purple-300">
                              <input
                                type="checkbox"
                                checked={currentVal}
                                onChange={e => {
                                  const updated = {
                                    ...profile.permissions_json,
                                    [perm.key]: e.target.checked
                                  };
                                  db.updateTeacherProfile(t.id, { permissions_json: updated });
                                  refresh();
                                }}
                                className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                              />
                              <span className="text-[11px] font-medium text-slate-800">{perm.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. STUDENTS DIRECTORY */}
        {activeTab === 'students' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Students Directory</h3>
                <p className="text-xs text-slate-500">View and manage enrolled student profiles.</p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={selectedClassFilter}
                  onChange={e => setSelectedClassFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value="all">All Classes</option>
                  {data.classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name} - {c.section}</option>
                  ))}
                </select>

                <button
                  onClick={() => setShowNewStudentModal(true)}
                  className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Enroll New Student</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                    <th className="py-2.5 px-3 font-semibold">Adm No</th>
                    <th className="py-2.5 px-3 font-semibold">Roll No</th>
                    <th className="py-2.5 px-3 font-semibold">Student Name</th>
                    <th className="py-2.5 px-3 font-semibold">Class</th>
                    <th className="py-2.5 px-3 font-semibold">Father / Mother</th>
                    <th className="py-2.5 px-3 font-semibold">Parent Phone</th>
                    <th className="py-2.5 px-3 font-semibold">Blood Grp</th>
                    <th className="py-2.5 px-3 font-semibold">WhatsApp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {students
                    .filter(s => {
                      const prof = data.studentsProfile[s.id];
                      if (selectedClassFilter !== 'all' && prof?.class_id !== selectedClassFilter) return false;
                      return true;
                    })
                    .map(s => {
                      const prof = data.studentsProfile[s.id];
                      const cls = data.classes.find(c => c.id === prof?.class_id);
                      return (
                        <tr key={s.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-mono font-semibold">{prof?.admission_no}</td>
                          <td className="py-2.5 px-3 font-bold text-center">{prof?.roll_no}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">{s.full_name}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold">{cls?.name}-{cls?.section}</span>
                          </td>
                          <td className="py-2.5 px-3">{prof?.father_name}</td>
                          <td className="py-2.5 px-3 font-mono">{prof?.parent_phone}</td>
                          <td className="py-2.5 px-3 font-bold text-red-600">{prof?.blood_group || 'O+'}</td>
                          <td className="py-2.5 px-3">
                            <button
                              onClick={() => openWhatsApp(prof?.parent_phone || '', `Hello Parent of ${s.full_name}, greeting from ${data.settings.name}.`)}
                              className="px-2 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-[11px] font-bold flex items-center gap-1"
                            >
                              <Send className="w-3 h-3" />
                              <span>WhatsApp</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. CLASSES & SECTIONS */}
        {activeTab === 'classes' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900">Classes & Assigned Class Teachers</h3>
                <p className="text-xs text-slate-500">Organize grade levels and class teachers.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {data.classes.map(c => {
                const teacher = data.users.find(u => u.id === c.class_teacher_id);
                const classStudents = students.filter(s => data.studentsProfile[s.id]?.class_id === c.id);

                return (
                  <div key={c.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-base font-extrabold text-slate-900">{c.name} - Section {c.section}</span>
                      <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full font-bold text-[11px]">
                        {classStudents.length} Students
                      </span>
                    </div>

                    <div className="text-slate-600">
                      <span className="text-slate-400 block text-[10px]">Assigned Class Teacher:</span>
                      <span className="font-bold text-slate-800">{teacher ? teacher.full_name : 'Not Assigned'}</span>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-[11px]">
                      <span className="text-slate-500">Subjects: English, Maths, Science, Social, Hindi</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 7. UPI FEES & DEFAULTERS (MODULE A) */}
        {activeTab === 'fees' && (
          <div className="space-y-6">
            {/* Pending Verifications Queue */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>Pending UPI Fee Verifications Queue ({pendingPayments.length})</span>
                  </h3>
                  <p className="text-xs text-slate-500">Check bank app statement and approve or reject submissions.</p>
                </div>
              </div>

              {pendingPayments.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  No pending fee verifications at this moment.
                </div>
              ) : (
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                        <th className="py-2.5 px-3 font-semibold">Student Name</th>
                        <th className="py-2.5 px-3 font-semibold">Class</th>
                        <th className="py-2.5 px-3 font-semibold">Amount Paid</th>
                        <th className="py-2.5 px-3 font-semibold">Late Fine</th>
                        <th className="py-2.5 px-3 font-semibold">UTR Number</th>
                        <th className="py-2.5 px-3 font-semibold">Proof Screenshot</th>
                        <th className="py-2.5 px-3 font-semibold">Submitted By</th>
                        <th className="py-2.5 px-3 font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {pendingPayments.map(p => {
                        const s = data.users.find(u => u.id === p.student_id);
                        const prof = data.studentsProfile[p.student_id];
                        const cls = data.classes.find(c => c.id === prof?.class_id);

                        return (
                          <tr key={p.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-bold text-slate-900">{s?.full_name}</td>
                            <td className="py-2.5 px-3">{cls?.name}-{cls?.section}</td>
                            <td className="py-2.5 px-3 font-bold text-emerald-700">₹{p.amount_paid}</td>
                            <td className="py-2.5 px-3 font-semibold text-rose-600">₹{p.late_fine}</td>
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{p.utr_number}</td>
                            <td className="py-2.5 px-3">
                              {p.screenshot_url ? (
                                <button
                                  onClick={() => setPreviewScreenshotUrl(p.screenshot_url || null)}
                                  className="text-purple-700 font-bold hover:underline flex items-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>View Proof</span>
                                </button>
                              ) : (
                                <span className="text-slate-400">No Image</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                                {p.submitted_by_role}
                              </span>
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleApproveFee(p.id)}
                                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-sm"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => setRejectingPaymentId(p.id)}
                                  className="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg font-bold"
                                >
                                  Reject
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Class & Section-Wise Fee, Concession & Due Tracker */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Class & Section-Wise Fee, Concession & Due Tracker</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    हर कक्षा-सेक्शन के छात्र का कुल शुल्क, स्वीकृत छूट (Concession), जमा राशि और शेष बकाया (Net Due) ट्रैक करें।
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-600">Class / Section:</span>
                  <select
                    value={dueTrackerClassId}
                    onChange={e => setDueTrackerClassId(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  >
                    <option value="all">सभी कक्षाएं (All Classes)</option>
                    {data.classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} - {c.section}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-800 border-b border-slate-200">
                      <th className="py-2.5 px-3 font-semibold">Adm No</th>
                      <th className="py-2.5 px-3 font-semibold">Student & Class</th>
                      <th className="py-2.5 px-3 font-semibold">Dec Fee</th>
                      <th className="py-2.5 px-3 font-semibold">Concession (छूट)</th>
                      <th className="py-2.5 px-3 font-semibold">Paid (Dec)</th>
                      <th className="py-2.5 px-3 font-semibold">Late Fine</th>
                      <th className="py-2.5 px-3 font-semibold">Net Due</th>
                      <th className="py-2.5 px-3 font-semibold">Action / Reminder</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {students
                      .filter(s => {
                        const prof = data.studentsProfile[s.id];
                        return dueTrackerClassId === 'all' || prof?.class_id === dueTrackerClassId;
                      })
                      .map(s => {
                        const prof = data.studentsProfile[s.id];
                        const cls = data.classes.find(c => c.id === prof?.class_id);
                        const feeStructure = data.feeStructures.find(f => f.class_id === prof?.class_id) || data.feeStructures[0];
                        const baseFee = feeStructure ? feeStructure.amount : 2450;
                        const concession = prof?.concession_amount || 0;
                        const decApprovedPayments = data.feePayments.filter(
                          p => p.student_id === s.id && p.status === 'APPROVED' && (p.month_name?.toLowerCase().includes('december 2026') || p.fee_structure_id === 'fee_10a_dec')
                        );
                        const paidDec = decApprovedPayments.reduce((sum, p) => sum + p.amount_paid, 0);
                        const isDecPaid = paidDec >= Math.max(0, baseFee - concession);
                        const lateFine = isDecPaid ? 0 : data.settings.late_fee_amount;
                        const netDue = Math.max(0, baseFee - concession - paidDec + lateFine);
                        const isEditing = editingConcessionStudentId === s.id;

                        return (
                          <tr key={s.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-semibold">{prof?.admission_no}</td>
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-slate-900">{s.full_name}</div>
                              <div className="text-[10px] text-slate-500">{cls?.name} - {cls?.section}</div>
                            </td>
                            <td className="py-2.5 px-3 font-semibold">₹{baseFee}</td>
                            <td className="py-2.5 px-3">
                              {isEditing ? (
                                <div className="flex flex-col gap-1 min-w-[140px]">
                                  <input
                                    type="number"
                                    min={0}
                                    value={concessionAmountInput}
                                    onChange={e => setConcessionAmountInput(Number(e.target.value))}
                                    className="w-full px-2 py-1 border border-purple-300 rounded text-xs font-bold"
                                    placeholder="₹ Amount"
                                  />
                                  <input
                                    type="text"
                                    value={concessionReasonInput}
                                    onChange={e => setConcessionReasonInput(e.target.value)}
                                    className="w-full px-2 py-1 border border-purple-300 rounded text-[10px]"
                                    placeholder="Reason (e.g. Sibling)"
                                  />
                                  <div className="flex gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleSaveConcession(s.id)}
                                      className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[10px] font-bold"
                                    >
                                      Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingConcessionStudentId(null)}
                                      className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded text-[10px]"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1.5">
                                  <div>
                                    <span className={`font-bold ${concession > 0 ? 'text-indigo-700' : 'text-slate-400'}`}>
                                      {concession > 0 ? `-₹${concession}` : '₹0'}
                                    </span>
                                    {prof?.concession_reason && concession > 0 && (
                                      <span className="block text-[10px] text-indigo-500">{prof.concession_reason}</span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingConcessionStudentId(s.id);
                                      setConcessionAmountInput(concession);
                                      setConcessionReasonInput(prof?.concession_reason || 'Sibling Discount');
                                    }}
                                    className="px-1.5 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[10px] font-semibold"
                                  >
                                    Edit
                                  </button>
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 px-3 font-bold text-emerald-700">₹{paidDec}</td>
                            <td className="py-2.5 px-3 text-rose-600 font-semibold">{lateFine > 0 ? `+₹${lateFine}` : '₹0'}</td>
                            <td className="py-2.5 px-3">
                              {netDue === 0 ? (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                  Cleared (₹0)
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-xs font-extrabold">
                                  ₹{netDue} Due
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3">
                              {netDue > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => sendFeeReminder(s.full_name, netDue, feeStructure?.due_date || '10th', prof?.parent_phone || '', data.settings.name, data.settings.upi_id)}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center gap-1.5 shadow-sm text-[11px]"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>WhatsApp Due</span>
                                </button>
                              ) : (
                                <span className="text-[11px] text-emerald-600 font-semibold">No Due</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* School Fee Counter Collection (Cash & POS Debit Card) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Building className="w-4 h-4 text-emerald-700" />
                    <span>स्कूल फीस काउंटर: नकद एवं POS कार्ड संग्रह (Offline Fee Collection)</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    अकाउंटेंट या एडमिन द्वारा काउंटर पर नकद (Cash) अथवा कार्ड स्वाइप से फीस जमा करके तुरंत आधिकारिक रसीद जनरेट करें।
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                  {isAccountant ? 'Accountant Desk' : 'Fee Cashier'}
                </span>
              </div>

              <form onSubmit={handleCollectCounterFee} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">छात्र चुनें (Select Student) *</label>
                  <select
                    value={counterStudentId}
                    onChange={e => {
                      setCounterStudentId(e.target.value);
                      const prof = data.studentsProfile[e.target.value];
                      const feeStr = data.feeStructures.find(f => f.class_id === prof?.class_id) || data.feeStructures[0];
                      if (feeStr) setCounterFeeAmount(feeStr.amount);
                    }}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                  >
                    <option value="">-- छात्र चुनें --</option>
                    {students.map(s => {
                      const prof = data.studentsProfile[s.id];
                      const cls = data.classes.find(c => c.id === prof?.class_id);
                      return (
                        <option key={s.id} value={s.id}>
                          {s.full_name} ({cls?.name}-{cls?.section} • Adm: {prof?.admission_no})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">भुगतान माध्यम (Payment Mode)</label>
                  <select
                    value={counterPaymentMode}
                    onChange={e => setCounterPaymentMode(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-bold"
                  >
                    <option value="COUNTER_CASH">💵 काउंटर नकद (Cash)</option>
                    <option value="COUNTER_POS">💳 काउंटर POS स्वाइप मशीन (Debit/Credit Card)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">शुल्क विवरण / माह (Fee Description)</label>
                  <input
                    type="text"
                    value={counterMonthName}
                    onChange={e => setCounterMonthName(e.target.value)}
                    placeholder="उदा. December 2026 Tuition Fee"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">प्राप्त राशि (Amount ₹) *</label>
                  <input
                    type="number"
                    value={counterFeeAmount}
                    onChange={e => setCounterFeeAmount(Number(e.target.value))}
                    min={1}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-emerald-800"
                    required
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-semibold text-slate-700 mb-1">रसीद / POS स्वाइप रेफरेंस नंबर (Optional Reference)</label>
                  <input
                    type="text"
                    value={counterRef}
                    onChange={e => setCounterRef(e.target.value)}
                    placeholder="उदा. CASH-REC-101 या POS-SWIPE-9988"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>जमा करें व रसीद बनाएं</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Custom Fee Structure & Heads Management */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-purple-700" />
                    <span>शुल्क संरचना एवं नए शुल्क मद (Fee Structure & Custom Heads)</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    कक्षावार मासिक ट्यूशन, परीक्षा शुल्क, वार्षिक खेलकूद अथवा अन्य मद निर्धारित करें।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewFeeModal(true)}
                  className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>नया शुल्क मद जोड़ें</span>
                </button>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                      <th className="py-2.5 px-3 font-semibold">शुल्क शीर्षक (Title)</th>
                      <th className="py-2.5 px-3 font-semibold">प्रकार (Type)</th>
                      <th className="py-2.5 px-3 font-semibold">कक्षा (Class)</th>
                      <th className="py-2.5 px-3 font-semibold">लागू माह (Month)</th>
                      <th className="py-2.5 px-3 font-semibold">नियत तारीख (Due Date)</th>
                      <th className="py-2.5 px-3 font-semibold">राशि (Amount)</th>
                      <th className="py-2.5 px-3 font-semibold">कार्रवाई</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {data.feeStructures.map(f => {
                      const cls = data.classes.find(c => c.id === f.class_id);
                      return (
                        <tr key={f.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-bold text-slate-900">{f.title}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                              {f.type || 'TUITION'} • {f.billing_cycle || 'MONTHLY'}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-semibold">
                            {f.class_id === 'all' || !f.class_id ? 'All Classes (सभी कक्षाएं)' : `${cls?.name}-${cls?.section}`}
                          </td>
                          <td className="py-2.5 px-3 font-mono">{f.month || '-'}</td>
                          <td className="py-2.5 px-3">{f.due_date}</td>
                          <td className="py-2.5 px-3 font-extrabold text-emerald-800">₹{f.amount}</td>
                          <td className="py-2.5 px-3">
                            <button
                              type="button"
                              onClick={() => handleDeleteFeeStructure(f.id)}
                              className="text-rose-600 hover:text-rose-800 font-bold hover:underline"
                            >
                              हटाएं
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal: Add New Fee Head */}
            {showNewFeeModal && (
              <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-xs">
                  <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                    <h3 className="text-base font-bold text-slate-900">नया शुल्क मद बनाएं (Create Fee Head)</h3>
                    <button onClick={() => setShowNewFeeModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                  </div>

                  <form onSubmit={handleCreateFeeStructure} className="space-y-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">शुल्क शीर्षक (Fee Title) *</label>
                      <input
                        type="text"
                        required
                        placeholder="उदा. वार्षिक खेलकूद शुल्क 2026-27"
                        value={newFeeTitle}
                        onChange={e => setNewFeeTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">प्रकार (Type)</label>
                        <select
                          value={newFeeType}
                          onChange={e => setNewFeeType(e.target.value as any)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                        >
                          <option value="TUITION">मासिक ट्यूशन (Tuition)</option>
                          <option value="EXAM">परीक्षा शुल्क (Exam)</option>
                          <option value="SPORTS">खेलकूद (Sports)</option>
                          <option value="EVENT">कार्यक्रम / उत्सव (Event)</option>
                          <option value="OTHER">अन्य शुल्क (Other)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">कक्षा (Class)</label>
                        <select
                          value={newFeeClassId}
                          onChange={e => setNewFeeClassId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                        >
                          <option value="all">सभी कक्षाएं (All Classes)</option>
                          {data.classes.map(c => (
                            <option key={c.id} value={c.id}>{c.name} - {c.section}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">राशि (Amount ₹) *</label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={newFeeAmount}
                          onChange={e => setNewFeeAmount(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-emerald-800"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">लागू माह (Month)</label>
                        <input
                          type="month"
                          value={newFeeMonth}
                          onChange={e => setNewFeeMonth(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">बिलिंग साइकल (Billing Cycle)</label>
                        <select
                          value={newFeeBillingCycle}
                          onChange={e => setNewFeeBillingCycle(e.target.value as any)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                        >
                          <option value="MONTHLY">मासिक (Monthly)</option>
                          <option value="QUARTERLY">तिमाही (Quarterly)</option>
                          <option value="ANNUAL">वार्षिक (Annual)</option>
                          <option value="ONE_TIME">एकमुश्त (One-Time)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">नियत तारीख (Due Date) *</label>
                        <input
                          type="date"
                          required
                          value={newFeeDueDate}
                          onChange={e => setNewFeeDueDate(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs shadow"
                      >
                        सुरक्षित करें (Save Fee Head)
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowNewFeeModal(false)}
                        className="px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs"
                      >
                        रद्द करें
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 7.5. CONSOLIDATED ABSENTEE LIST, TEACHER LEAVE & SUBSTITUTION LOG */}
        {activeTab === 'attendance_sub' && (
          <div className="space-y-6">
            {/* Daily Consolidated Absentee List */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-rose-600" />
                    <span>Daily Consolidated Absentee List (अनुपस्थित छात्रों की सूची)</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    चयनित तिथि पर सभी कक्षाओं में अनुपस्थित (Absent / Leave) छात्रों का विवरण और एक-क्लिक WhatsApp सूचना।
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-600">Date:</span>
                  <input
                    type="date"
                    value={absenteeDate}
                    onChange={e => setAbsenteeDate(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white font-semibold"
                  />
                </div>
              </div>

              {(() => {
                const absentees = data.studentAttendance.filter(
                  a => a.date === absenteeDate && (a.status === 'ABSENT' || a.status === 'LEAVE')
                );
                if (absentees.length === 0) {
                  return (
                    <div className="py-6 text-center text-xs text-slate-400">
                      चयनित तिथि ({absenteeDate}) के लिए कोई छात्र अनुपस्थित चिह्नित नहीं है। (टीचर पोर्टल से उपस्थिति दर्ज होने पर सूची यहाँ स्वतः दिखेगी।)
                    </div>
                  );
                }
                return (
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-rose-50/70 text-slate-800 border-b border-rose-200">
                          <th className="py-2.5 px-3 font-semibold">Class & Section</th>
                          <th className="py-2.5 px-3 font-semibold">Roll No</th>
                          <th className="py-2.5 px-3 font-semibold">Student Name</th>
                          <th className="py-2.5 px-3 font-semibold">Status</th>
                          <th className="py-2.5 px-3 font-semibold">Parent Phone</th>
                          <th className="py-2.5 px-3 font-semibold">Alert</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {absentees.map(rec => {
                          const s = data.users.find(u => u.id === rec.student_id);
                          const prof = data.studentsProfile[rec.student_id];
                          const cls = data.classes.find(c => c.id === rec.class_id);
                          return (
                            <tr key={rec.id} className="hover:bg-slate-50">
                              <td className="py-2.5 px-3 font-semibold">{cls?.name} - {cls?.section}</td>
                              <td className="py-2.5 px-3 font-mono">{prof?.roll_no}</td>
                              <td className="py-2.5 px-3 font-bold text-slate-900">{s?.full_name}</td>
                              <td className="py-2.5 px-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${rec.status === 'ABSENT' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                                  {rec.status}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 font-mono">{prof?.parent_phone}</td>
                              <td className="py-2.5 px-3">
                                <button
                                  type="button"
                                  onClick={() => sendAbsentAlert(s?.full_name || '', absenteeDate, prof?.parent_phone || '', data.settings.name)}
                                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center gap-1 text-[11px]"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>WhatsApp Parent</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>

            {/* Teacher Leave Approval Queue */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-600" />
                  <span>Teacher Leave Requests (शिक्षक अवकाश आवेदन)</span>
                </h3>
                <p className="text-xs text-slate-500">शिक्षकों के अवकाश आवेदनों को स्वीकृत या अस्वीकृत करें।</p>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                      <th className="py-2.5 px-3 font-semibold">Teacher</th>
                      <th className="py-2.5 px-3 font-semibold">Leave Date</th>
                      <th className="py-2.5 px-3 font-semibold">Type</th>
                      <th className="py-2.5 px-3 font-semibold">Reason</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 px-3 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {(data.teacherLeaves || []).map(lv => {
                      const t = data.users.find(u => u.id === lv.teacher_id);
                      return (
                        <tr key={lv.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-bold text-slate-900">{t?.full_name}</td>
                          <td className="py-2.5 px-3 font-mono">{lv.date}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">{lv.leave_type}</span>
                          </td>
                          <td className="py-2.5 px-3">{lv.reason}</td>
                          <td className="py-2.5 px-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              lv.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800'
                              : lv.status === 'REJECTED' ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                            }`}>
                              {lv.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            {lv.status === 'PENDING' ? (
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleLeaveDecision(lv.id, 'APPROVED')}
                                  className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-bold text-[11px]"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleLeaveDecision(lv.id, 'REJECTED')}
                                  className="px-2.5 py-1 bg-rose-100 text-rose-700 rounded-lg font-bold text-[11px]"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400">Processed</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Period Substitution / Arrangement Log */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-purple-700" />
                  <span>Assign Period Substitution (वैकल्पिक पीरियड व्यवस्था)</span>
                </h3>
                <form onSubmit={handleAddSubstitution} className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Date *</label>
                      <input
                        type="date"
                        required
                        value={subForm.date}
                        onChange={e => setSubForm({ ...subForm, date: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Period No *</label>
                      <select
                        value={subForm.period_no}
                        onChange={e => setSubForm({ ...subForm, period_no: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(p => (
                          <option key={p} value={p}>Period {p}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Absent Teacher (अवकाश पर शिक्षक) *</label>
                    <select
                      value={subForm.absent_teacher_id}
                      onChange={e => setSubForm({ ...subForm, absent_teacher_id: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                    >
                      {teachers.map(t => (
                        <option key={t.id} value={t.id}>{t.full_name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Substitute Teacher (वैकल्पिक शिक्षक) *</label>
                    <select
                      value={subForm.substitute_teacher_id}
                      onChange={e => setSubForm({ ...subForm, substitute_teacher_id: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold text-emerald-800"
                    >
                      {teachers.map(t => (
                        <option key={t.id} value={t.id}>{t.full_name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Class *</label>
                      <select
                        value={subForm.class_id}
                        onChange={e => setSubForm({ ...subForm, class_id: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                      >
                        {data.classes.map(c => (
                          <option key={c.id} value={c.id}>{c.name} - {c.section}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Subject *</label>
                      <input
                        type="text"
                        required
                        value={subForm.subject}
                        onChange={e => setSubForm({ ...subForm, subject: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Instructions / Notes</label>
                    <input
                      type="text"
                      placeholder="e.g. Revision of Chapter 4"
                      value={subForm.notes}
                      onChange={e => setSubForm({ ...subForm, notes: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs shadow"
                  >
                    Save Substitution Arrangement
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Active Substitution Log (वैकल्पिक व्यवस्था लॉग)</h3>
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                        <th className="py-2 px-3 font-semibold">Date & Period</th>
                        <th className="py-2 px-3 font-semibold">Class & Subject</th>
                        <th className="py-2 px-3 font-semibold">Absent Teacher</th>
                        <th className="py-2 px-3 font-semibold">Assigned Substitute</th>
                        <th className="py-2 px-3 font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {(data.substitutionLogs || []).map(sub => {
                        const absT = data.users.find(u => u.id === sub.absent_teacher_id);
                        const subT = data.users.find(u => u.id === sub.substitute_teacher_id);
                        const cls = data.classes.find(c => c.id === sub.class_id);
                        return (
                          <tr key={sub.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3">
                              <div className="font-mono font-bold">{sub.date}</div>
                              <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-[10px] font-bold">Period {sub.period_no}</span>
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-slate-900">{cls?.name} - {cls?.section}</div>
                              <div className="text-[11px] text-slate-500">{sub.subject}</div>
                              {sub.notes && <div className="text-[10px] text-slate-400 italic">{sub.notes}</div>}
                            </td>
                            <td className="py-2.5 px-3 text-rose-700 font-medium">{absT?.full_name}</td>
                            <td className="py-2.5 px-3 text-emerald-800 font-bold">{subT?.full_name}</td>
                            <td className="py-2.5 px-3">
                              <button
                                type="button"
                                onClick={() => {
                                  db.deleteSubstitutionLog(sub.id);
                                  refresh();
                                }}
                                className="text-rose-600 hover:underline font-bold"
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 8. TEACHER ATTENDANCE & AUTO-PAYROLL (MODULE B) */}
        {activeTab === 'payroll' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    <span>Real-Time Auto-Salary & Attendance Engine (MonuMobile Spec)</span>
                  </h3>
                  <p className="text-xs text-slate-500">Live salary calculations based on GPS geofenced attendance logs.</p>
                </div>
              </div>

              <div className="space-y-4">
                {teachers.map(t => {
                  const prof = data.teachersProfile[t.id];
                  if (!prof) return null;
                  const teacherOnlyAtt = data.teacherAttendance.filter(a => a.teacher_id === t.id);
                  const salary = calculateTeacherSalary(prof, teacherOnlyAtt);

                  return (
                    <div key={t.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4 text-xs">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={t.photo_url}
                            alt={t.full_name}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-300"
                          />
                          <div>
                            <h4 className="text-sm font-bold text-slate-900">{t.full_name}</h4>
                            <p className="text-slate-500">{prof.designation}</p>
                            <p className="text-[11px] text-slate-400">Shift Time: {prof.shift_start_time} AM • Base: ₹{prof.base_salary.toLocaleString('en-IN')}</p>
                          </div>
                        </div>

                        {/* Salary highlight card */}
                        <div className="bg-emerald-900 text-white px-5 py-3 rounded-2xl shadow-sm space-y-1">
                          <span className="text-[10px] uppercase font-bold text-emerald-300 block">Net Earned Till Today:</span>
                          <span className="text-xl font-extrabold text-white">₹{salary.earnedSalaryTillToday.toLocaleString('en-IN')}</span>
                          <span className="text-[10px] text-emerald-200 block">Projected Month-End: ₹{salary.projectedMonthEndSalary.toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs">
                        <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                          <span className="text-slate-400 block text-[10px]">Days in Month</span>
                          <span className="font-bold text-slate-800">{salary.totalDaysInMonth}</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                          <span className="text-slate-400 block text-[10px]">Punched Days</span>
                          <span className="font-bold text-emerald-700">{salary.daysPresent} ({salary.effectivePayableDaysTillToday} Paid)</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                          <span className="text-slate-400 block text-[10px]">Late Marks</span>
                          <span className="font-bold text-amber-700">{salary.lateMarks}</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                          <span className="text-slate-400 block text-[10px]">Paid Leaves Used</span>
                          <span className="font-bold text-blue-700">{salary.paidLeavesUsed} / {salary.paidLeavesAllowed}</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                          <span className="text-slate-400 block text-[10px]">LOP (Unpaid)</span>
                          <span className="font-bold text-rose-700">{salary.unpaidLeavesLOP} Days</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                          <span className="text-slate-400 block text-[10px]">Per Day Rate</span>
                          <span className="font-bold text-slate-800">₹{salary.perDayRate}</span>
                        </div>
                      </div>

                      {/* Latest Selfie Proof & Admin Approve / Reject Review */}
                      {(() => {
                        const latestRec = data.teacherAttendance
                          .filter(a => a.teacher_id === t.id && a.punch_in_time)
                          .sort((a, b) => b.date.localeCompare(a.date))[0];
                        if (!latestRec) return null;
                        const isRejected = latestRec.approval_status === 'rejected';
                        return (
                          <div className="p-3 bg-white rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              {latestRec.punch_in_selfie_url && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewScreenshotUrl(latestRec.punch_in_selfie_url || null)}
                                  className="shrink-0 group relative"
                                  title="Click to inspect full selfie"
                                >
                                  <img
                                    src={latestRec.punch_in_selfie_url}
                                    alt="Punch Selfie"
                                    className="w-14 h-11 rounded-lg object-cover border border-slate-300 group-hover:ring-2 group-hover:ring-purple-500"
                                  />
                                </button>
                              )}
                              <div className="text-[11px]">
                                <div className="font-bold text-slate-800">
                                  Latest Punch ({latestRec.date}): {latestRec.punch_in_time}
                                  {latestRec.punch_out_time ? ` → ${latestRec.punch_out_time}` : ''}
                                </div>
                                <div className="text-slate-500 flex items-center gap-2">
                                  <span>Status: <strong>{latestRec.status}</strong></span>
                                  {latestRec.distance_m !== undefined && <span>• Dist: {latestRec.distance_m}m</span>}
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    isRejected ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                                  }`}>
                                    {isRejected ? 'REJECTED (0 Hrs)' : 'AUTO-APPROVED'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {!isAccountant && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    void db.reviewTeacherAttendance(latestRec.id, 'approved');
                                    refresh();
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                                    !isRejected
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  }`}
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    void db.reviewTeacherAttendance(latestRec.id, 'rejected');
                                    refresh();
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                                    isRejected
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                  }`}
                                >
                                  Reject (0 Hrs)
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => window.print()}
                          className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Print Monthly Salary Slip PDF</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Full Teacher Attendance Register & Selfie Audit Table + CSV Export */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-purple-700" />
                    <span>Complete Teacher Attendance Register & Selfie Audit</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    सभी दिनों की सेल्फी, इन/आउट समय, GPS दूरी व अप्रूवल इतिहास देखें या Excel (CSV) डाउनलोड करें।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const rows = [
                      ['Date', 'Teacher', 'Punch In', 'Punch Out', 'Status', 'Distance (m)', 'Approval'],
                      ...data.teacherAttendance
                        .slice()
                        .sort((a, b) => b.date.localeCompare(a.date))
                        .map(rec => {
                          const tUser = data.users.find(u => u.id === rec.teacher_id);
                          return [
                            rec.date,
                            `"${(tUser?.full_name || rec.teacher_id).replace(/"/g, '""')}"`,
                            rec.punch_in_time || '-',
                            rec.punch_out_time || '-',
                            rec.status,
                            String(rec.distance_m ?? 0),
                            rec.approval_status || 'approved',
                          ];
                        }),
                    ];
                    const csv = rows.map(r => r.join(',')).join('\n');
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `teacher_attendance_${getISTDate()}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Export Attendance CSV (Excel)</span>
                </button>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                      <th className="py-2.5 px-3 font-semibold">Date (IST)</th>
                      <th className="py-2.5 px-3 font-semibold">Teacher</th>
                      <th className="py-2.5 px-3 font-semibold">In / Out Time</th>
                      <th className="py-2.5 px-3 font-semibold">Status & Dist</th>
                      <th className="py-2.5 px-3 font-semibold">Selfie</th>
                      <th className="py-2.5 px-3 font-semibold">Review</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {data.teacherAttendance
                      .slice()
                      .sort((a, b) => b.date.localeCompare(a.date))
                      .map(rec => {
                        const tUser = data.users.find(u => u.id === rec.teacher_id);
                        const isRejected = rec.approval_status === 'rejected';
                        return (
                          <tr key={rec.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-semibold">{rec.date}</td>
                            <td className="py-2.5 px-3 font-bold text-slate-900">{tUser?.full_name || rec.teacher_id}</td>
                            <td className="py-2.5 px-3">
                              <span className="text-emerald-700 font-semibold">{rec.punch_in_time || '-'}</span>
                              {' → '}
                              <span className="text-blue-700 font-semibold">{rec.punch_out_time || '-'}</span>
                            </td>
                            <td className="py-2.5 px-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${rec.status === 'LATE' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                                {rec.status}
                              </span>
                              {rec.distance_m !== undefined && (
                                <span className="ml-1.5 text-[10px] text-slate-500">{rec.distance_m}m</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3">
                              {rec.punch_in_selfie_url ? (
                                <button
                                  type="button"
                                  onClick={() => setPreviewScreenshotUrl(rec.punch_in_selfie_url || null)}
                                  className="text-purple-700 hover:underline font-bold flex items-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>View</span>
                                </button>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3">
                              {!isAccountant ? (
                                <div className="flex gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void db.reviewTeacherAttendance(rec.id, 'approved');
                                      refresh();
                                    }}
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${!isRejected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                                  >
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void db.reviewTeacherAttendance(rec.id, 'rejected');
                                      refresh();
                                    }}
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${isRejected ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'}`}
                                  >
                                    Reject
                                  </button>
                                </div>
                              ) : (
                                <span className={`text-[10px] font-bold ${isRejected ? 'text-rose-600' : 'text-emerald-700'}`}>
                                  {isRejected ? 'REJECTED' : 'APPROVED'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 9. BATCH STUDENT ID CARD GENERATOR (MODULE E) */}
        {activeTab === 'idcards' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 no-print">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Printer className="w-5 h-5 text-emerald-800" />
                    <span>Batch Student ID Card Generator (CR80 PVC Standard)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Official authentic ID cards with Guilloche security textures, hologram foil, QR verification, and orientation options.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Orientation Switcher for Batch Print */}
                  <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setBatchCardOrientation('portrait');
                        db.updateSettings({ id_card_orientation: 'portrait' });
                        setData({ ...db.getState() });
                      }}
                      className={`px-3 py-1 rounded-lg transition-all ${
                        batchCardOrientation === 'portrait'
                          ? 'bg-white text-emerald-800 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      खड़ा (Portrait)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBatchCardOrientation('landscape');
                        db.updateSettings({ id_card_orientation: 'landscape' });
                        setData({ ...db.getState() });
                      }}
                      className={`px-3 py-1 rounded-lg transition-all ${
                        batchCardOrientation === 'landscape'
                          ? 'bg-white text-emerald-800 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      पड़ा (Landscape)
                    </button>
                  </div>

                  <select
                    value={selectedClassFilter}
                    onChange={e => setSelectedClassFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                  >
                    <option value="all">All Classes</option>
                    {data.classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} - {c.section}</option>
                    ))}
                  </select>

                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Batch ID Cards (Ctrl+P)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Printable ID Cards Grid (Print Container) */}
            <div className="print-container">
              <div className={`grid gap-6 ${
                batchCardOrientation === 'portrait'
                  ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}>
                {students
                  .filter(s => {
                    const prof = data.studentsProfile[s.id];
                    if (selectedClassFilter !== 'all' && prof?.class_id !== selectedClassFilter) return false;
                    return true;
                  })
                  .map(s => {
                    const prof = data.studentsProfile[s.id];
                    const cls = data.classes.find(c => c.id === prof?.class_id);
                    if (!prof) return null;

                    return (
                      <div key={s.id} className="flex justify-center">
                        <StudentIDCard
                          student={s}
                          profile={prof}
                          studentClass={cls}
                          settings={data.settings}
                          sessionName={data.sessions.find(ses => ses.id === data.settings.active_session_id)?.name || '2026-2027'}
                          orientation={batchCardOrientation}
                        />
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {/* 10. NOTICE BOARD PUBLISHER (MODULE F) */}
        {activeTab === 'notices' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-purple-700" />
                <span>Publish New School Circular</span>
              </h3>

              <form onSubmit={handleCreateNotice} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Notice Headline</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Winter Break Announcement"
                    value={noticeForm.title}
                    onChange={e => setNoticeForm({ ...noticeForm, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Audience (किसके लिए)</label>
                  <select
                    value={noticeForm.target_audience}
                    onChange={e => setNoticeForm({ ...noticeForm, target_audience: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                  >
                    <option value="ALL">All (Parents & Staff दोनों)</option>
                    <option value="PARENTS">Parents & Students Only (अभिभावक/छात्र)</option>
                    <option value="STAFF">Teachers & Staff Only (केवल स्टाफ)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Notice Details</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Type official notification text..."
                    value={noticeForm.description}
                    onChange={e => setNoticeForm({ ...noticeForm, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs shadow-sm transition-all"
                >
                  Publish Notice to All Dashboards
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Active Published Circulars</h3>
              <div className="space-y-3">
                {data.homeworkNotices.filter(n => n.type === 'NOTICE').map(notice => (
                  <div key={notice.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-slate-900 text-sm">{notice.title}</h4>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
                          {notice.target_audience || 'ALL'}
                        </span>
                        <span className="text-[10px] text-slate-400">{notice.created_at}</span>
                      </div>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{notice.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Screenshot Preview Modal */}
      {previewScreenshotUrl && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl p-4 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="text-xs font-bold text-slate-900">Payment Screenshot Preview</h4>
              <button
                onClick={() => setPreviewScreenshotUrl(null)}
                className="text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕ Close
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto">
              <img
                src={previewScreenshotUrl}
                alt="Proof"
                className="w-full rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Reject Payment Modal */}
      {rejectingPaymentId && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-xs">
            <h4 className="text-sm font-bold text-slate-900">Reject Fee Payment</h4>
            <p className="text-slate-500">Please provide a reason for rejecting this fee payment submission:</p>
            <textarea
              rows={3}
              value={rejectRemark}
              onChange={e => setRejectRemark(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectingPaymentId(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRejectFee}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Academic Session Modal */}
      {showNewSessionModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">नया शैक्षणिक सत्र बनाएं (New Academic Session)</h3>
              <button onClick={() => setShowNewSessionModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateSession} className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Session Name (उदा. 2027-2028) *</label>
                <input
                  type="text"
                  required
                  placeholder="2027-2028"
                  value={newSessionName}
                  onChange={e => setNewSessionName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold font-mono"
                />
              </div>
              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs shadow"
                >
                  सत्र जोड़ें (Save Session)
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewSessionModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Teacher Modal */}
      {showNewTeacherModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-xs my-8">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">नया शिक्षक जोड़ें (Add Faculty Member)</h3>
              <button onClick={() => setShowNewTeacherModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateTeacher} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">शिक्षक का पूरा नाम *</label>
                  <input
                    type="text"
                    required
                    placeholder="उदा. Mr. Arvind Mishra"
                    value={newTeacherForm.full_name}
                    onChange={e => setNewTeacherForm({ ...newTeacherForm, full_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">यूजरनेम (Username) *</label>
                  <input
                    type="text"
                    required
                    placeholder="teacher3"
                    value={newTeacherForm.username}
                    onChange={e => setNewTeacherForm({ ...newTeacherForm, username: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">पदनाम (Designation)</label>
                  <input
                    type="text"
                    value={newTeacherForm.designation}
                    onChange={e => setNewTeacherForm({ ...newTeacherForm, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">मासिक मूल वेतन (Base ₹) *</label>
                  <input
                    type="number"
                    required
                    value={newTeacherForm.base_salary}
                    onChange={e => setNewTeacherForm({ ...newTeacherForm, base_salary: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">मोबाइल नंबर *</label>
                  <input
                    type="tel"
                    required
                    placeholder="9811223344"
                    value={newTeacherForm.phone}
                    onChange={e => setNewTeacherForm({ ...newTeacherForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">शिफ्ट शुरू समय</label>
                  <input
                    type="text"
                    value={newTeacherForm.shift_start_time}
                    onChange={e => setNewTeacherForm({ ...newTeacherForm, shift_start_time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs shadow"
                >
                  शिक्षक खाता बनाएं (Create Teacher)
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewTeacherModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Student Modal */}
      {showNewStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-xs my-8">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">नया छात्र नामांकन (Enroll New Student)</h3>
              <button onClick={() => setShowNewStudentModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateStudent} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">छात्र का पूरा नाम *</label>
                  <input
                    type="text"
                    required
                    placeholder="उदा. शिवम पटेल"
                    value={newStudentForm.full_name}
                    onChange={e => setNewStudentForm({ ...newStudentForm, full_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">प्रवेश संख्या (Admission No) *</label>
                  <input
                    type="text"
                    required
                    placeholder="SVM-2026-006"
                    value={newStudentForm.admission_no}
                    onChange={e => setNewStudentForm({ ...newStudentForm, admission_no: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">कक्षा (Class)</label>
                  <select
                    value={newStudentForm.class_id}
                    onChange={e => setNewStudentForm({ ...newStudentForm, class_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                  >
                    {data.classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} - {c.section}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">रोल नंबर (Roll No)</label>
                  <input
                    type="number"
                    value={newStudentForm.roll_no}
                    onChange={e => setNewStudentForm({ ...newStudentForm, roll_no: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">रक्त समूह (Blood Group)</label>
                  <input
                    type="text"
                    value={newStudentForm.blood_group}
                    onChange={e => setNewStudentForm({ ...newStudentForm, blood_group: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">पिता का नाम *</label>
                  <input
                    type="text"
                    required
                    value={newStudentForm.father_name}
                    onChange={e => setNewStudentForm({ ...newStudentForm, father_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">अभिभावक फोन नंबर *</label>
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={newStudentForm.parent_phone}
                    onChange={e => setNewStudentForm({ ...newStudentForm, parent_phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">आवासीय पता (Address)</label>
                <input
                  type="text"
                  value={newStudentForm.address}
                  onChange={e => setNewStudentForm({ ...newStudentForm, address: e.target.value })}
                  placeholder="Plot / Flat, Sector, City"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs shadow"
                >
                  छात्र नामांकित करें (Enroll Student)
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewStudentModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation Bar for Admin / Accountant */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-2xl border-t border-slate-200/90 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] px-2 py-1.5 flex justify-around items-center no-print">
        {(isAccountant ? [
          { id: 'fees', label: 'Fees & Counter', icon: CreditCard, badge: pendingPayments.length },
          { id: 'students', label: 'Students', icon: GraduationCap },
          { id: 'payroll', label: 'Payroll', icon: DollarSign },
        ] : [
          { id: 'overview', label: 'Overview', icon: Sparkles },
          { id: 'fees', label: 'Fees', icon: CreditCard, badge: pendingPayments.length },
          { id: 'payroll', label: 'Payroll', icon: DollarSign },
          { id: 'idcards', label: 'ID Cards', icon: Printer },
          { id: 'settings', label: 'Settings', icon: Building },
        ]).map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all duration-200 relative min-w-[56px] ${
                isActive ? 'text-purple-700 font-bold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <div className="relative">
                <tab.icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.5]' : 'stroke-[1.8]'}`} />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-rose-500 text-white rounded-full text-[9px] font-bold">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">{tab.label}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
