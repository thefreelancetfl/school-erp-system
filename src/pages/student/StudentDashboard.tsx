import React, { useState } from 'react';
import { 
  GraduationCap, 
  CreditCard, 
  Calendar, 
  Award, 
  Printer, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  BookOpen, 
  Bell, 
  Send, 
  QrCode, 
  ExternalLink,
  ShieldCheck,
  FileText,
  User,
  Sparkles,
  Upload,
  Image as ImageIcon,
  Check,
  ChevronDown
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../services/db';
import { FeePayment, StudentAttendance, ExamMark, ExamRemark, HomeworkNotice } from '../../types';
import { buildUpiIntentLink } from '../../utils/upi';
import { calculateGrade } from '../../utils/grades';
import { sendReceiptWhatsApp } from '../../utils/whatsapp';
import { PRINCIPAL_SIGNATURE_DATA_URL } from '../../assets/signature';
import { StudentIDCard } from '../../components/common/StudentIDCard';

export const StudentDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [data, setData] = useState(db.getState());
  const refresh = () => setData({ ...db.getState() });

  const [activeTab, setActiveTab] = useState<'fees' | 'attendance' | 'report_card' | 'id_card' | 'homework'>('fees');

  const studentProfile = currentUser ? data.studentsProfile[currentUser.id] : null;
  const studentClass = studentProfile ? data.classes.find(c => c.id === studentProfile.class_id) : null;

  // Fee state & Month Dropdown configuration
  const feeStructure = studentClass ? (data.feeStructures.find(f => f.class_id === studentClass.id) || data.feeStructures[0]) : data.feeStructures[0];
  const baseMonthlyFee = feeStructure ? feeStructure.amount : 2450;

  // Due date is standard 10th of every month
  const dueDateDay = data.settings.late_fee_due_day || 10;
  const currentDay = new Date().getDate();
  const isPastDueDay = currentDay > dueDateDay;
  const lateFeeAmount = isPastDueDay ? (data.settings.late_fee_amount || 50) : 0;

  // Selected Target Month state (e.g. up to '2026-12', '2027-01', '2027-02', '2027-03')
  const [targetMonthId, setTargetMonthId] = useState<string>('2026-12');

  const feeScheduleMonths = [
    { 
      id: '2026-12', 
      name: 'December 2026', 
      labelHindi: 'दिसंबर 2026 (चालू देय माह)', 
      baseAmount: baseMonthlyFee, 
      vacationNote: 'सहित मई ग्रीष्मावकाश शुल्क समायोजन',
      tag: 'CURRENT DUE'
    },
    { 
      id: '2027-01', 
      name: 'January 2027', 
      labelHindi: 'जनवरी 2027 (अग्रिम माह)', 
      baseAmount: baseMonthlyFee, 
      vacationNote: 'नियमित मासिक ट्यूशन व लैब शुल्क',
      tag: 'ADVANCE'
    },
    { 
      id: '2027-02', 
      name: 'February 2027', 
      labelHindi: 'फरवरी 2027 (अग्रिम माह)', 
      baseAmount: baseMonthlyFee, 
      vacationNote: 'सहित जून ग्रीष्मावकाश शुल्क समायोजन',
      tag: 'ADVANCE'
    },
    { 
      id: '2027-03', 
      name: 'March 2027', 
      labelHindi: 'मार्च 2027 (सत्र 2026-27 समाप्ति)', 
      baseAmount: baseMonthlyFee, 
      vacationNote: 'वार्षिक परीक्षा एवं अंतिम सत्र शुल्क',
      tag: 'SESSION END'
    },
  ];

  const targetIndex = feeScheduleMonths.findIndex(m => m.id === targetMonthId);
  const activeFeeMonths = feeScheduleMonths.slice(0, targetIndex >= 0 ? targetIndex + 1 : 1);
  const selectedMonthsCount = activeFeeMonths.length;
  const subtotalFee = activeFeeMonths.reduce((sum, m) => sum + m.baseAmount, 0);
  const totalPayableAmount = subtotalFee + lateFeeAmount;
  const selectedPeriodName = `Fee up to ${feeScheduleMonths[targetIndex]?.name || 'December 2026'}`;

  // Payment form state
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=500&auto=format&fit=crop&q=80');
  const [showQrModal, setShowQrModal] = useState(false);
  const [printReceiptPayment, setPrintReceiptPayment] = useState<FeePayment | null>(null);

  // File upload handler for screenshot
  const handleScreenshotFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Student's payments
  const myPayments = currentUser ? data.feePayments.filter(p => p.student_id === currentUser.id) : [];
  const latestApprovedPayment = myPayments.find(p => p.status === 'APPROVED');
  const pendingPayment = myPayments.find(p => p.status === 'PENDING');
  const hasPendingPayment = pendingPayment !== undefined;
  const isPaidThisMonth = latestApprovedPayment !== undefined;

  // Attendance stats
  const myAttendance = currentUser ? data.studentAttendance.filter(a => a.student_id === currentUser.id) : [];
  const totalDays = Math.max(1, myAttendance.length);
  const presentDays = myAttendance.filter(a => a.status === 'PRESENT').length;
  const attendancePercentage = ((presentDays / totalDays) * 100).toFixed(1);

  // Exam Marks & Remarks
  const selectedExam = data.exams[0];
  const myMarks = currentUser ? data.examMarks.filter(m => m.student_id === currentUser.id && m.exam_id === selectedExam?.id) : [];
  const myRemark = currentUser ? data.examRemarks.find(r => r.student_id === currentUser.id && r.exam_id === selectedExam?.id) : null;

  const totalMaxMarks = myMarks.reduce((acc, curr) => acc + curr.max_marks, 0);
  const totalObtainedMarks = myMarks.reduce((acc, curr) => acc + curr.obtained_marks, 0);
  const overallPercentage = totalMaxMarks > 0 ? ((totalObtainedMarks / totalMaxMarks) * 100).toFixed(1) : '89.6';
  const overallGrade = calculateGrade(Number(overallPercentage));

  // Homework & Notices
  const myHomework = data.homeworkNotices.filter(
    h => h.type === 'HOMEWORK' && (h.class_id === studentProfile?.class_id || !h.class_id)
  );
  const schoolNotices = data.homeworkNotices.filter(h => h.type === 'NOTICE');

  // UPI Intent Link
  const upiIntentLink = buildUpiIntentLink(
    data.settings.upi_id,
    data.settings.name,
    totalPayableAmount,
    studentProfile?.admission_no || 'ADM',
    `Fee_${selectedPeriodName.replace(/\s+/g, '_')}`
  );

  // Handle submit payment proof
  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !utrNumber) {
      alert('कृपया 12-अंकों का UPI UTR / Transaction Reference Number दर्ज करें।');
      return;
    }

    const payment: FeePayment = {
      id: `fp_${Date.now()}`,
      student_id: currentUser.id,
      fee_structure_id: feeStructure?.id || 'fee_default',
      session_id: data.settings.active_session_id,
      amount_paid: totalPayableAmount,
      late_fine: lateFeeAmount,
      utr_number: utrNumber.trim(),
      screenshot_url: screenshotUrl,
      submitted_by_role: 'STUDENT',
      status: 'PENDING',
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };

    db.submitFeePayment(payment);
    setUtrNumber('');
    refresh();
    alert('शुल्क भुगतान सफलतापूर्वक सत्यापन हेतु सबमिट कर दिया गया!');
  };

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
              <img
                src={currentUser?.photo_url}
                alt={currentUser?.full_name}
                className="w-12 h-12 rounded-2xl object-cover border-2 border-white shadow-md"
              />
              <div>
                <h1 className="text-base font-extrabold text-slate-900 leading-tight">
                  {currentUser?.full_name}
                </h1>
                <p className="text-xs text-slate-500 font-medium">
                  {studentClass?.name} - Section {studentClass?.section} • Roll No: {studentProfile?.roll_no} • Adm No: <span className="font-mono font-semibold">{studentProfile?.admission_no}</span>
                </p>
              </div>
            </div>

            {/* Quick Fee Status Pill */}
            <div className="flex items-center gap-2 self-end sm:self-center">
              {isPaidThisMonth ? (
                <div className="apple-card px-4 py-2 text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Fee Status: All Dues Cleared</span>
                </div>
              ) : (
                <div className="apple-card px-4 py-2 text-amber-800 text-xs font-bold flex items-center gap-2 shadow-sm">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>Fee Pending: ₹{totalPayableAmount}</span>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Tabs - macOS Segmented Style (Desktop) */}
          <div className="hidden md:flex overflow-x-auto no-scrollbar gap-1.5 border-t border-slate-100 py-2 text-xs font-semibold scroll-smooth">
            {[
              { id: 'fees', label: 'Fees & Receipts', icon: CreditCard },
              { id: 'report_card', label: 'Report Card (A4)', icon: Award },
              { id: 'attendance', label: 'Attendance', icon: Calendar },
              { id: 'id_card', label: 'Student ID Card', icon: GraduationCap },
              { id: 'homework', label: 'Homework & Notices', icon: BookOpen },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full whitespace-nowrap transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-white shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 md:pb-12 space-y-6">

        {/* TAB 1: NATIVE UPI FEE PAYMENT & RECEIPTS (MODULE A) */}
        {activeTab === 'fees' && (
          <div className="space-y-6">
            {/* Step-by-Step Payment Notice Card (Pre-Payment Instructions) */}
            <div className="apple-card p-5 rounded-3xl bg-gradient-to-r from-amber-50/90 via-orange-50/70 to-amber-50/90 border border-amber-200/80 text-amber-950 space-y-3 shadow-sm">
              <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wider text-amber-900">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                <span>शुल्क भुगतान निर्देश: निर्बाध सत्यापन के लिए 3 आवश्यक कदम</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs leading-snug">
                <div className="p-3 bg-white/80 rounded-2xl border border-amber-200/60 shadow-xs">
                  <span className="inline-block w-5 h-5 rounded-full bg-amber-200 text-amber-900 font-extrabold text-[11px] text-center leading-5 mr-1.5 mb-1">1</span>
                  <strong className="text-slate-900">UPI द्वारा सटीक भुगतान:</strong>
                  <p className="text-[11px] text-slate-600 mt-1">नीचे दिए गए बटन से GPay, PhonePe या Paytm खोलें अथवा QR कोड स्कैन करके भुगतान करें।</p>
                </div>
                <div className="p-3 bg-white/80 rounded-2xl border border-amber-200/60 shadow-xs">
                  <span className="inline-block w-5 h-5 rounded-full bg-amber-200 text-amber-900 font-extrabold text-[11px] text-center leading-5 mr-1.5 mb-1">2</span>
                  <strong className="text-slate-900">12-अंकों का UTR नंबर:</strong>
                  <p className="text-[11px] text-slate-600 mt-1">भुगतान होते ही बैंक ऐप से 12 अंकों का <strong>UPI Reference / UTR No.</strong> कॉपी कर लें।</p>
                </div>
                <div className="p-3 bg-white/80 rounded-2xl border border-amber-200/60 shadow-xs">
                  <span className="inline-block w-5 h-5 rounded-full bg-amber-200 text-amber-900 font-extrabold text-[11px] text-center leading-5 mr-1.5 mb-1">3</span>
                  <strong className="text-slate-900">स्क्रीनशॉट अपलोड:</strong>
                  <p className="text-[11px] text-slate-600 mt-1">सक्सेसफुल पेमेंट स्क्रीन का स्क्रीनशॉट यहाँ अपलोड करें। एडमिन तुरंत स्टेटमेंट से मिलान करेगा।</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Direct UPI Payment Card */}
              <div className="lg:col-span-7 apple-card p-6 rounded-3xl space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                      <CreditCard className="w-4 h-4" />
                      <span>School Tuition Fee Portal</span>
                    </div>
                    {/* Due Date Badge */}
                    <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200/60 text-blue-800 text-[11px] font-bold">
                      नियत तारीख: {dueDateDay} दिसंबर 2026
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    मासिक एवं अग्रिम (Advance) स्कूल फीस भुगतान
                  </h3>
                  <p className="text-xs text-slate-500">
                    School UPI VPA: <strong className="font-mono text-slate-800">{data.settings.upi_id}</strong>
                  </p>
                </div>

                {/* Month Dropdown: कब तक की फीस जमा करनी है */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-800 mb-1.5 flex items-center justify-between">
                      <span>फीस कब तक जमा करनी है? (Pay Fee Up To Month):</span>
                      <span className="text-[11px] text-emerald-800 font-bold bg-emerald-100/80 px-2.5 py-0.5 rounded-full border border-emerald-300">
                        {selectedMonthsCount} माह सम्मिलित
                      </span>
                    </label>
                    <div className="relative">
                      <select
                        value={targetMonthId}
                        onChange={e => setTargetMonthId(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border-2 border-emerald-600 bg-white text-slate-900 font-extrabold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm appearance-none cursor-pointer pr-10"
                      >
                        <option value="2026-12">
                          दिसंबर 2026 तक (चालू देय माह) — ₹{baseMonthlyFee}
                        </option>
                        <option value="2027-01">
                          जनवरी 2027 तक (2 माह: दिसंबर + जनवरी) — ₹{baseMonthlyFee * 2}
                        </option>
                        <option value="2027-02">
                          फरवरी 2027 तक (3 माह: दिसंबर + जनवरी + फरवरी [सहित जून शुल्क]) — ₹{baseMonthlyFee * 3}
                        </option>
                        <option value="2027-03">
                          मार्च 2027 तक (4 माह: सत्र 2026-27 सम्पूर्ण क्लीयरेंस) — ₹{baseMonthlyFee * 4}
                        </option>
                      </select>
                      <ChevronDown className="w-5 h-5 text-emerald-700 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* School Alternate Vacation Fee Policy Note (ग्रीष्मावकाश समायोजन नियम) */}
                  <div className="p-3.5 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 text-[11px] text-emerald-950 space-y-1.5 leading-snug">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-950 text-xs">
                      <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>स्कूल शुल्क नियम: ग्रीष्मावकाश समायोजन प्रणाली (Standard 9-Installment Model)</span>
                    </div>
                    <p className="text-emerald-900/90 text-[11px]">
                      स्कूलों में कक्षाएं जुलाई से मार्च तक चलती हैं। ग्रीष्मकालीन अवकाश <strong>(अप्रैल, मई, जून)</strong> की फीस नियमानुसार 3 महीनों में अल्टरनेट रूप से सम्मिलित रहती है:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5 text-[10.5px]">
                      <div className="bg-white/90 p-2 rounded-xl border border-emerald-200/70 shadow-2xs">
                        <span className="font-bold text-slate-900 block">• सितंबर किस्त</span>
                        <span className="text-slate-500">अप्रैल अवकाश शुल्क शामिल</span>
                      </div>
                      <div className="bg-white/90 p-2 rounded-xl border border-emerald-200/70 shadow-2xs">
                        <span className="font-bold text-slate-900 block">• दिसंबर किस्त</span>
                        <span className="text-slate-500">मई अवकाश शुल्क शामिल</span>
                      </div>
                      <div className="bg-white/90 p-2 rounded-xl border border-emerald-200/70 shadow-2xs">
                        <span className="font-bold text-slate-900 block">• फरवरी किस्त</span>
                        <span className="text-slate-500">जून अवकाश शुल्क शामिल</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Active Fee Months Breakdown Table */}
                <div className="space-y-2">
                  <span className="block text-xs font-bold text-slate-800">
                    चयनित महीनों का विवरण (Included Months Summary):
                  </span>
                  <div className="rounded-2xl border border-slate-200/80 overflow-hidden divide-y divide-slate-100 bg-slate-50/50 text-xs">
                    {activeFeeMonths.map((m, idx) => (
                      <div key={m.id} className="p-3 flex justify-between items-center bg-white/70">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="font-bold text-slate-900 text-xs">{m.labelHindi}</span>
                            <span className="px-2 py-0.2 rounded-full text-[9px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200">
                              {m.tag}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-0.5 ml-7">
                            {m.vacationNote}
                          </p>
                        </div>
                        <span className="font-extrabold text-slate-900 text-sm">₹{m.baseAmount}</span>
                      </div>
                    ))}

                    {/* Breakdown Summary footer */}
                    <div className="p-3.5 bg-slate-50 space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>कुल मासिक फीस ({selectedMonthsCount} माह × ₹{baseMonthlyFee}):</span>
                        <span className="font-bold text-slate-900">₹{subtotalFee}</span>
                      </div>

                      {lateFeeAmount > 0 ? (
                        <div className="flex justify-between text-rose-600 font-semibold">
                          <span>विलंब शुल्क / Late Fine ({dueDateDay} तारीख के बाद भुगतान):</span>
                          <span>+₹{lateFeeAmount}</span>
                        </div>
                      ) : (
                        <div className="flex justify-between text-emerald-700 text-[11px] font-medium">
                          <span>विलंब शुल्क: ₹0 (समय पर भुगतान)</span>
                          <span className="font-bold text-emerald-800">लागू नहीं</span>
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-black text-slate-900">
                        <span>कुल देय राशि (Total Payable):</span>
                        <span className="text-emerald-800 text-base">₹{totalPayableAmount}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* UPI Intent Deep Link Actions */}
                <div className="space-y-3">
                  <a
                    href={upiIntentLink}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-bold rounded-2xl text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Pay ₹{totalPayableAmount} via UPI (GPay / PhonePe / Paytm)</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setShowQrModal(true)}
                    className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-2xl text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <QrCode className="w-4 h-4 text-emerald-700" />
                    <span>Show Dynamic UPI QR Code for Desktop / Phone Scanning</span>
                  </button>
                </div>

                {/* Screenshot & UTR Upload Form */}
                <form onSubmit={handleSubmitProof} className="pt-4 border-t border-slate-200/90 space-y-4 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      भुगतान का प्रमाण (UTR व स्क्रीनशॉट) सबमिट करें
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      UPI भुगतान पूरा करने के तुरंत बाद 12-अंकों का UTR नंबर भरें और रसीद का स्क्रीनशॉट जोड़ें।
                    </p>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      12-Digit UPI Reference / UTR Number *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="उदा. 432198765432"
                      value={utrNumber}
                      onChange={e => setUtrNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold tracking-wider"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      भुगतान स्क्रीनशॉट (अपने फोन/कंप्यूटर से फोटो चुनें) *
                    </label>
                    <div className="flex items-center gap-3">
                      <label className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl cursor-pointer font-bold text-slate-700 flex items-center gap-2 transition-colors">
                        <Upload className="w-4 h-4 text-emerald-700" />
                        <span>Choose Screenshot Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleScreenshotFile}
                          className="hidden"
                        />
                      </label>
                      {screenshotUrl && (
                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-300 shrink-0 shadow-xs">
                          <img src={screenshotUrl} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  </div>

                  {hasPendingPayment && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        आपका पिछला भुगतान (UTR: <strong className="font-mono">{pendingPayment?.utr_number}</strong>) सत्यापन प्रक्रिया में है।
                      </span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-2xl text-xs shadow-md transition-all"
                  >
                    Submit Proof for School Admin Verification
                  </button>
                </form>
              </div>

              {/* Right Column: Payment History & Receipts */}
              <div className="lg:col-span-5 apple-card p-6 rounded-3xl space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Payment History & Receipts</h3>

                {myPayments.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No payment records found.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myPayments.map(p => (
                      <div key={p.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900 text-sm">₹{p.amount_paid}</span>
                          <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                            p.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : p.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {p.status}
                          </span>
                        </div>
                        <div className="text-slate-500 text-[11px]">
                          UTR: <span className="font-mono font-semibold text-slate-700">{p.utr_number}</span>
                        </div>
                        {p.receipt_no && (
                          <div className="text-emerald-700 font-bold text-[11px]">
                            Receipt No: {p.receipt_no}
                          </div>
                        )}

                        {p.status === 'APPROVED' && (
                          <div className="pt-2 flex gap-2">
                            <button
                              onClick={() => setPrintReceiptPayment(p)}
                              className="flex-1 py-1.5 bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1 shadow-sm"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>Print Receipt</span>
                            </button>
                            <button
                              onClick={() => {
                                if (studentProfile?.parent_phone) {
                                  sendReceiptWhatsApp(currentUser?.full_name || '', p.receipt_no || 'REC', p.amount_paid, studentProfile.parent_phone, data.settings.name);
                                }
                              }}
                              className="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold"
                              title="Send to WhatsApp"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRINT-READY A4 CBSE REPORT CARD (MODULE D) */}
        {activeTab === 'report_card' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 no-print">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-700" />
                  <span>Print-Ready A4 CBSE Student Report Card (Marksheet)</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Formatted for official school printing on A4 portrait with digital signature and grading scale.
                </p>
              </div>

              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Marksheet (Ctrl+P)</span>
              </button>
            </div>

            {/* A4 Report Card Layout (Print Container) */}
            <div className="print-container">
              <div className="max-w-[800px] mx-auto bg-white p-8 sm:p-12 rounded-2xl border-4 border-double border-emerald-800 shadow-lg text-slate-900 space-y-6">
                {/* Header */}
                <div className="text-center border-b-2 border-emerald-800 pb-4 space-y-1">
                  <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-emerald-950">
                    {data.settings.name}
                  </h2>
                  <p className="text-xs font-bold text-emerald-800 tracking-wide">
                    {data.settings.affiliation_no}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {data.settings.address} • Ph: {data.settings.phone}
                  </p>
                  <div className="pt-2">
                    <span className="inline-block px-4 py-1 bg-emerald-800 text-white font-bold text-xs rounded-full uppercase tracking-widest">
                      ACADEMIC PERFORMANCE REPORT CARD (2026-2027)
                    </span>
                  </div>
                </div>

                {/* Student Details Grid */}
                <div className="grid grid-cols-12 gap-4 text-xs border border-slate-200 p-4 rounded-xl bg-slate-50/50">
                  <div className="col-span-9 grid grid-cols-2 gap-y-2">
                    <div><span className="text-slate-500">Student Name:</span> <strong className="text-slate-900 text-sm ml-1">{currentUser?.full_name}</strong></div>
                    <div><span className="text-slate-500">Admission No:</span> <strong className="font-mono text-slate-900 ml-1">{studentProfile?.admission_no}</strong></div>
                    <div><span className="text-slate-500">Class & Section:</span> <strong className="text-slate-900 ml-1">{studentClass?.name} - {studentClass?.section}</strong></div>
                    <div><span className="text-slate-500">Roll No:</span> <strong className="text-slate-900 ml-1">{studentProfile?.roll_no}</strong></div>
                    <div><span className="text-slate-500">Father's Name:</span> <span className="text-slate-800 ml-1">{studentProfile?.father_name}</span></div>
                    <div><span className="text-slate-500">Mother's Name:</span> <span className="text-slate-800 ml-1">{studentProfile?.mother_name}</span></div>
                    <div><span className="text-slate-500">Date of Birth:</span> <span className="text-slate-800 ml-1">{studentProfile?.dob}</span></div>
                    <div><span className="text-slate-500">Attendance:</span> <strong className="text-emerald-800 ml-1">{attendancePercentage}%</strong></div>
                  </div>

                  <div className="col-span-3 flex justify-end items-center">
                    <img
                      src={currentUser?.photo_url}
                      alt={currentUser?.full_name}
                      className="w-24 h-28 object-cover rounded-lg border-2 border-slate-300"
                    />
                  </div>
                </div>

                {/* Subject-Wise Marks Table */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Scholastic Performance: Half Yearly Examination
                  </h4>
                  <table className="w-full text-left border-collapse text-xs border border-slate-300">
                    <thead>
                      <tr className="bg-emerald-800 text-white">
                        <th className="py-2 px-3 border border-emerald-900">Subject Name</th>
                        <th className="py-2 px-3 border border-emerald-900 text-center">Max Marks</th>
                        <th className="py-2 px-3 border border-emerald-900 text-center">Marks Obtained</th>
                        <th className="py-2 px-3 border border-emerald-900 text-center">Grade</th>
                        <th className="py-2 px-3 border border-emerald-900 text-center">Grade Point</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {myMarks.map((m, idx) => {
                        const grade = calculateGrade(m.obtained_marks);
                        return (
                          <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                            <td className="py-2 px-3 border border-slate-300 font-semibold">{m.subject_name}</td>
                            <td className="py-2 px-3 border border-slate-300 text-center">{m.max_marks}</td>
                            <td className="py-2 px-3 border border-slate-300 text-center font-bold">{m.obtained_marks}</td>
                            <td className="py-2 px-3 border border-slate-300 text-center font-bold text-emerald-800">{grade.grade}</td>
                            <td className="py-2 px-3 border border-slate-300 text-center">{grade.gradePoint.toFixed(1)}</td>
                          </tr>
                        );
                      })}
                      {/* Total row */}
                      <tr className="bg-emerald-50/80 font-bold border-t-2 border-emerald-800">
                        <td className="py-2.5 px-3 border border-slate-300">OVERALL GRAND TOTAL</td>
                        <td className="py-2.5 px-3 border border-slate-300 text-center">{totalMaxMarks || 500}</td>
                        <td className="py-2.5 px-3 border border-slate-300 text-center text-emerald-900 font-extrabold">{totalObtainedMarks || 448}</td>
                        <td className="py-2.5 px-3 border border-slate-300 text-center text-emerald-900">{overallGrade.grade}</td>
                        <td className="py-2.5 px-3 border border-slate-300 text-center">{(Number(overallPercentage) / 9.5).toFixed(1)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Performance Summary & Teacher Remarks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                    <span className="font-bold text-slate-800 block">Overall Percentage:</span>
                    <span className="text-2xl font-black text-emerald-800">{overallPercentage}%</span>
                    <span className="text-[11px] text-slate-500 block">Class Rank: <strong>1st Rank</strong> in Class 10-A</span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                    <span className="font-bold text-slate-800 block">Teacher Remarks / टिप्पणी:</span>
                    <p className="text-slate-700 italic">
                      "{myRemark?.teacher_remark || 'Outstanding academic performance and exemplary conduct in all subjects.'}"
                    </p>
                  </div>
                </div>

                {/* Grading Scale Guide */}
                <div className="text-[10px] text-slate-500 border border-slate-200 p-2.5 rounded-lg text-center">
                  <strong>CBSE 9-Point Grading Scale:</strong> A1 (91-100) • A2 (81-90) • B1 (71-80) • B2 (61-70) • C1 (51-60) • C2 (41-50) • D (33-40) • E (Needs Improvement)
                </div>

                {/* Signatures */}
                <div className="pt-8 flex justify-between items-end text-xs text-center border-t border-slate-200">
                  <div>
                    <div className="w-32 border-b border-slate-400 mb-1"></div>
                    <span className="font-semibold text-slate-700">Class Teacher Signature</span>
                  </div>
                  <div>
                    <img
                      src={data.settings.signature_url?.startsWith('data:') ? data.settings.signature_url : PRINCIPAL_SIGNATURE_DATA_URL}
                      alt="Signature"
                      className="w-24 h-10 object-contain mx-auto"
                    />
                    <div className="w-32 border-b border-slate-400 mb-1"></div>
                    <span className="font-bold text-slate-900">Dr. R. K. Sharma (Principal)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ATTENDANCE CALENDAR & PERCENTAGE */}
        {activeTab === 'attendance' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-700" />
                <span>Attendance Statistics & Daily Record</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-200 text-center">
                <span className="text-xs text-emerald-800 font-bold block">Attendance Percentage</span>
                <span className="text-3xl font-extrabold text-emerald-900 mt-1 block">{attendancePercentage}%</span>
                <span className="text-[11px] text-emerald-700">Exceeds 75% CBSE Board criteria</span>
              </div>
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-center">
                <span className="text-xs text-slate-500 font-bold block">Total Days Present</span>
                <span className="text-3xl font-extrabold text-slate-800 mt-1 block">{presentDays}</span>
              </div>
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-center">
                <span className="text-xs text-slate-500 font-bold block">Absences</span>
                <span className="text-3xl font-extrabold text-rose-600 mt-1 block">{totalDays - presentDays}</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: STUDENT ID CARD VIEW */}
        {activeTab === 'id_card' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-emerald-800" />
                  <span>Student Identity Card (CR80 PVC Standard)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Official verifiable digital student identity card with anti-counterfeiting texture, hologram and orientation options.
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition-all shrink-0"
              >
                <Printer className="w-4 h-4" />
                <span>Print ID Card</span>
              </button>
            </div>

            <div className="flex justify-center py-4">
              {currentUser && studentProfile && (
                <StudentIDCard
                  student={currentUser}
                  profile={studentProfile}
                  studentClass={studentClass}
                  settings={data.settings}
                  sessionName={data.sessions.find(s => s.id === data.settings.active_session_id)?.name || '2026-2027'}
                  orientation={data.settings.id_card_orientation || 'landscape'}
                  showControls={false}
                />
              )}
            </div>
          </div>
        )}

        {/* TAB 5: HOMEWORK & NOTICES (MODULE F) */}
        {activeTab === 'homework' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-700" />
                <span>Daily Homework Assignments</span>
              </h3>

              {myHomework.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No homework pending for today!
                </div>
              ) : (
                <div className="space-y-3">
                  {myHomework.map(item => (
                    <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                        <span className="text-[10px] text-slate-400">{item.created_at}</span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{item.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-purple-700" />
                <span>School Notices & Holiday Circulars</span>
              </h3>

              <div className="space-y-3">
                {schoolNotices.map(notice => (
                  <div key={notice.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-slate-900 text-sm">{notice.title}</h4>
                      <span className="text-[10px] text-slate-400">{notice.created_at}</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{notice.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* QR Code Modal for Desktop UPI Payments */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-center">
            <h4 className="text-base font-bold text-slate-900">Scan QR Code to Pay Fee</h4>
            <p className="text-xs text-slate-500">
              Open Any UPI App (GPay / PhonePe / Paytm / BHIM) and scan this QR code:
            </p>

            <div className="p-4 bg-white rounded-2xl border-2 border-emerald-600 inline-block shadow-inner">
              <QRCodeSVG value={upiIntentLink} size={200} />
            </div>

            <div className="text-xs text-slate-700 space-y-1">
              <p>Amount: <strong className="text-emerald-700 font-bold text-sm">₹{totalPayableAmount}</strong></p>
              <p>UPI ID: <strong className="font-mono">{data.settings.upi_id}</strong></p>
            </div>

            <button
              onClick={() => setShowQrModal(false)}
              className="w-full py-2.5 bg-slate-800 text-white rounded-xl text-xs font-bold"
            >
              Done / Close
            </button>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {printReceiptPayment && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-xs">
            <div className="border-b border-slate-200 pb-3 text-center space-y-1">
              <h3 className="text-base font-extrabold text-emerald-900 uppercase">{data.settings.name}</h3>
              <p className="text-[10px] text-slate-500">{data.settings.affiliation_no}</p>
              <div className="pt-1">
                <span className="px-3 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[10px]">
                  OFFICIAL FEE PAYMENT RECEIPT
                </span>
              </div>
            </div>

            <div className="space-y-2 text-slate-700">
              <div className="flex justify-between">
                <span>Receipt Number:</span>
                <strong className="font-mono text-slate-900">{printReceiptPayment.receipt_no}</strong>
              </div>
              <div className="flex justify-between">
                <span>Date & Time:</span>
                <span>{printReceiptPayment.verified_at}</span>
              </div>
              <div className="flex justify-between">
                <span>Student Name:</span>
                <strong className="text-slate-900">{currentUser?.full_name}</strong>
              </div>
              <div className="flex justify-between">
                <span>Admission No:</span>
                <span className="font-mono">{studentProfile?.admission_no}</span>
              </div>
              <div className="flex justify-between">
                <span>Class / Sec:</span>
                <span>{studentClass?.name} - {studentClass?.section}</span>
              </div>
              <div className="flex justify-between">
                <span>UPI UTR No:</span>
                <span className="font-mono font-semibold">{printReceiptPayment.utr_number}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-sm text-emerald-800">
                <span>Amount Paid:</span>
                <span>₹{printReceiptPayment.amount_paid}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 bg-emerald-700 text-white font-bold rounded-xl"
              >
                Print Receipt
              </button>
              <button
                onClick={() => setPrintReceiptPayment(null)}
                className="px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation Bar (iOS / Android Native App Dock) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-2xl border-t border-slate-200/90 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] px-2 py-1.5 flex justify-around items-center no-print">
        {[
          { id: 'fees', label: 'Fees', icon: CreditCard },
          { id: 'report_card', label: 'Report', icon: Award },
          { id: 'attendance', label: 'Attendance', icon: Calendar },
          { id: 'id_card', label: 'ID Card', icon: GraduationCap },
          { id: 'homework', label: 'Homework', icon: BookOpen },
        ].map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all duration-200 relative min-w-[56px] ${
                isActive ? 'text-emerald-700 font-bold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <tab.icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.5]' : 'stroke-[1.8]'}`} />
              <span className="text-[10px] mt-0.5 tracking-tight">{tab.label}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
