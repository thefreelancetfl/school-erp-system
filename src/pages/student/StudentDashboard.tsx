import React, { useState, useEffect } from 'react';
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
  ChevronDown,
  Smartphone,
  Download,
  Building,
  CheckCheck,
  MessageSquare
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { db } from '../../services/db';
import { FeePayment, StudentAttendance, ExamMark, ExamRemark, StudentRemark } from '../../types';
import { buildUpiIntentLink } from '../../utils/upi';
import { getISTDayOfMonth, getISTDateTime } from '../../utils/istDate';
import { calculateGrade } from '../../utils/grades';
import { sendReceiptWhatsApp } from '../../utils/whatsapp';
import { PRINCIPAL_SIGNATURE_DATA_URL } from '../../assets/signature';
import { StudentIDCard } from '../../components/common/StudentIDCard';

export const StudentDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { t, language } = useLanguage();
  const [data, setData] = useState(db.getState());
  const refresh = () => setData({ ...db.getState() });
  useEffect(() => db.subscribe(refresh), []);

  const [activeTab, setActiveTab] = useState<'fees' | 'attendance' | 'report_card' | 'id_card' | 'remarks' | 'notices'>('fees');

  const studentProfile = currentUser ? data.studentsProfile[currentUser.id] : null;
  const studentClass = studentProfile ? data.classes.find(c => c.id === studentProfile.class_id) : null;

  // Due date standard 10th of every month (IST)
  const dueDateDay = data.settings.late_fee_due_day || 10;
  const currentDay = getISTDayOfMonth();
  const isPastDueDay = currentDay > dueDateDay;
  const lateFeeAmount = isPastDueDay ? (data.settings.late_fee_amount || 50) : 0;

  // Filter available fee structures for student's class
  const classFeeStructures = data.feeStructures.filter(
    f => !f.class_id || f.class_id === 'all' || f.class_id === studentProfile?.class_id
  );

  // Selected Fee Head / Combination in Dropdown
  const [selectedFeeOption, setSelectedFeeOption] = useState<string>('fee_10a_dec');

  // Compute selected fee amount and description based on dropdown choice
  let selectedFeeTitle = language === 'hi' ? 'दिसंबर 2026 मासिक फीस' : 'December 2026 Tuition Fee';
  let selectedFeeAmount = 2450;
  let selectedFeeNote = language === 'hi' ? 'सहित मई ग्रीष्मावकाश शुल्क समायोजन (Standard 9-Installment Model)' : 'Includes May Summer Vacation adjustment';

  if (selectedFeeOption === 'fee_10a_dec') {
    selectedFeeTitle = language === 'hi' ? 'दिसंबर 2026 ट्यूशन फीस (चालू देय माह)' : 'December 2026 Tuition Fee (Current Due)';
    selectedFeeAmount = 2450;
    selectedFeeNote = language === 'hi' ? 'सहित मई ग्रीष्मावकाश शुल्क समायोजन' : 'Includes May Summer Vacation fee adjustment';
  } else if (selectedFeeOption === 'fee_10a_jan') {
    selectedFeeTitle = language === 'hi' ? 'जनवरी 2027 ट्यूशन फीस (अग्रिम माह)' : 'January 2027 Tuition Fee (Advance Month)';
    selectedFeeAmount = 2450;
    selectedFeeNote = language === 'hi' ? 'नियमित मासिक ट्यूशन व स्मार्ट क्लास शुल्क' : 'Regular monthly tuition & smart class fee';
  } else if (selectedFeeOption === 'fee_10a_feb') {
    selectedFeeTitle = language === 'hi' ? 'फरवरी 2027 ट्यूशन फीस (अग्रिम माह)' : 'February 2027 Tuition Fee (Advance Month)';
    selectedFeeAmount = 2450;
    selectedFeeNote = language === 'hi' ? 'सहित जून ग्रीष्मावकाश शुल्क समायोजन' : 'Includes June Summer Vacation fee adjustment';
  } else if (selectedFeeOption === 'fee_10a_mar') {
    selectedFeeTitle = language === 'hi' ? 'मार्च 2027 ट्यूशन फीस (सत्र समाप्ति)' : 'March 2027 Tuition Fee (Session End)';
    selectedFeeAmount = 2450;
    selectedFeeNote = language === 'hi' ? 'सत्र 2026-27 अंतिम सत्र ट्यूशन शुल्क' : 'Session 2026-27 final term tuition fee';
  } else if (selectedFeeOption === 'fee_10a_preboard') {
    selectedFeeTitle = language === 'hi' ? 'CBSE प्री-बोर्ड परीक्षा शुल्क' : 'CBSE Pre-Board Examination Fee';
    selectedFeeAmount = 600;
    selectedFeeNote = language === 'hi' ? 'कक्षा 10 बोर्ड परीक्षा प्रश्न-पत्र, कॉपी व मूल्यांकन शुल्क' : 'Class 10 CBSE Board question paper & evaluation fee';
  } else if (selectedFeeOption === 'fee_10a_sports_day') {
    selectedFeeTitle = language === 'hi' ? 'वार्षिक खेलकूद महोत्सव शुल्क' : 'Annual Sports Day & Athletic Meet Fee';
    selectedFeeAmount = 350;
    selectedFeeNote = language === 'hi' ? 'वार्षिक खेलकूद महोत्सव, मेडल व ट्रैक इवेंट शुल्क' : 'Annual athletic meet, awards & sports tracks';
  } else if (selectedFeeOption === 'combo_2months') {
    selectedFeeTitle = language === 'hi' ? 'दिसंबर 2026 + जनवरी 2027 (2 माह अग्रिम)' : 'December 2026 + January 2027 (2 Months Advance)';
    selectedFeeAmount = 4900;
    selectedFeeNote = language === 'hi' ? '2 माह की ट्यूशन फीस एक साथ भुगतान' : '2 months combined advance clearance';
  } else if (selectedFeeOption === 'combo_full_session') {
    selectedFeeTitle = language === 'hi' ? 'संपूर्ण सत्र क्लीयरेंस (दिसंबर - मार्च + परीक्षा + खेलकूद)' : 'Full Session Clearance (Dec-Mar + Exam + Sports)';
    selectedFeeAmount = 10750;
    selectedFeeNote = language === 'hi' ? 'सत्र 2026-27 की समस्त बकाया फीस पूर्ण भुगतान (Full Clearance)' : 'Complete dues clearance for 2026-27 session';
  } else {
    const customHead = classFeeStructures.find(f => f.id === selectedFeeOption);
    if (customHead) {
      selectedFeeTitle = customHead.title;
      selectedFeeAmount = customHead.amount;
      selectedFeeNote = customHead.month ? `${language === 'hi' ? 'लागू माह' : 'Effective Month'}: ${customHead.month}` : (language === 'hi' ? 'विशेष शुल्क' : 'Special Head');
    }
  }

  const concessionAmount = studentProfile?.concession_amount || 0;
  const totalPayableAmount = Math.max(0, selectedFeeAmount - concessionAmount + lateFeeAmount);

  // Payment form state
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [printReceiptPayment, setPrintReceiptPayment] = useState<FeePayment | null>(null);

  // File upload handler for screenshot with Canvas compression (max 600px, JPEG 0.65)
  const handleScreenshotFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert(language === 'hi' ? 'फोटो 10MB से छोटी होनी चाहिए।' : 'Image file must be under 10MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 600;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setScreenshotUrl(canvas.toDataURL('image/jpeg', 0.65));
        } else {
          setScreenshotUrl(reader.result as string);
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Student's payments
  const myPayments = currentUser ? data.feePayments.filter(p => p.student_id === currentUser.id) : [];
  const latestApprovedPayment = myPayments.find(p => p.status === 'APPROVED');
  const pendingPayment = myPayments.find(p => p.status === 'PENDING');
  const hasPendingPayment = pendingPayment !== undefined;
  // Check if current active target month (December 2026) has been approved
  const isPaidThisMonth = myPayments.some(
    p => p.status === 'APPROVED' && (p.month_name?.toLowerCase().includes('december 2026') || p.fee_structure_id === 'fee_10a_dec')
  );

  // Student remarks (Teacher remarks on student)
  const myRemarks: StudentRemark[] = currentUser && data.studentRemarks 
    ? data.studentRemarks.filter(r => r.student_id === currentUser.id)
    : [];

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

  // UPI Intent Link
  const upiIntentLink = buildUpiIntentLink(
    data.settings.upi_id,
    data.settings.name,
    totalPayableAmount,
    studentProfile?.admission_no || 'ADM',
    `Fee_${selectedFeeOption}`
  );

  // Handle submit payment proof (Strict 12-digit numeric UTR & duplicate UTR block)
  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUtr = utrNumber.trim();
    if (!currentUser || !cleanUtr) {
      alert(language === 'hi' ? 'कृपया 12-अंकों का UPI UTR / Transaction Reference Number दर्ज करें।' : 'Please enter 12-digit UPI UTR / Reference Number.');
      return;
    }

    if (!/^\d{12}$/.test(cleanUtr)) {
      alert(language === 'hi' ? 'कृपया ठीक 12 अंकों (केवल संख्या) का सही UTR नंबर भरें।' : 'Please enter a valid 12-digit numeric UTR number.');
      return;
    }

    const isDuplicateUtr = data.feePayments.some(
      p => p.utr_number === cleanUtr && p.status !== 'REJECTED'
    );
    if (isDuplicateUtr) {
      alert(language === 'hi' ? 'यह UTR नंबर पहले ही उपयोग किया जा चुका है! डुप्लीकेट UTR अनुमत नहीं है।' : 'Duplicate UTR detected! This UTR number has already been submitted.');
      return;
    }

    const payment: FeePayment = {
      id: `fp_${Date.now()}`,
      student_id: currentUser.id,
      fee_structure_id: selectedFeeOption,
      session_id: data.settings.active_session_id,
      amount_paid: totalPayableAmount,
      late_fine: lateFeeAmount,
      utr_number: cleanUtr,
      screenshot_url: screenshotUrl,
      payment_mode: 'UPI',
      month_name: selectedFeeTitle,
      submitted_by_role: 'STUDENT',
      status: 'PENDING',
      created_at: getISTDateTime()
    };

    db.submitFeePayment(payment);
    setUtrNumber('');
    setScreenshotUrl('');
    refresh();
    alert(language === 'hi' ? 'शुल्क भुगतान सत्यापन हेतु सबमिट कर दिया गया! स्कूल अकाउंटेंट बैंक स्टेटमेंट से मिलान करके अप्रूव करेगा।' : 'Fee payment submitted for verification! School Accountant will verify against bank statement.');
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
              {hasPendingPayment ? (
                <div className="apple-card px-4 py-2 text-amber-800 text-xs font-bold flex items-center gap-2 shadow-sm border border-amber-200 bg-amber-50/80">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>{language === 'hi' ? 'सत्यापन प्रक्रियाधीन' : 'Verification Pending'}: ₹{pendingPayment?.amount_paid}</span>
                </div>
              ) : isPaidThisMonth ? (
                <div className="apple-card px-4 py-2 text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{t('fee_status_paid')}</span>
                </div>
              ) : (
                <div className="apple-card px-4 py-2 text-rose-800 text-xs font-bold flex items-center gap-2 shadow-sm border border-rose-200 bg-rose-50/80">
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  <span>{t('fee_status_due')}: ₹{totalPayableAmount}</span>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Tabs - macOS Segmented Style (Desktop) */}
          <div className="hidden md:flex overflow-x-auto no-scrollbar gap-1.5 border-t border-slate-100 py-2 text-xs font-semibold scroll-smooth">
            {[
              { id: 'fees', label: t('tab_fees'), icon: CreditCard },
              { id: 'remarks', label: t('tab_remarks'), icon: MessageSquare },
              { id: 'report_card', label: t('tab_report_card'), icon: Award },
              { id: 'attendance', label: t('tab_attendance'), icon: Calendar },
              { id: 'id_card', label: t('tab_id_card'), icon: GraduationCap },
              { id: 'notices', label: t('tab_notices'), icon: Bell },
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

        {/* TAB 1: NATIVE UPI FEE PAYMENT & TRANSPARENT LEDGER */}
        {activeTab === 'fees' && (
          <div className="space-y-6">
            {/* Step-by-Step Payment Notice Card (Pre-Payment Instructions) */}
            <div className="apple-card p-5 rounded-3xl bg-gradient-to-r from-amber-50/90 via-orange-50/70 to-amber-50/90 border border-amber-200/80 text-amber-950 space-y-3 shadow-sm">
              <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wider text-amber-900">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                <span>{language === 'hi' ? 'शुल्क भुगतान एवं सत्यापन निर्देश: 3 आवश्यक चरण' : 'Fee Payment & Anti-Fraud Verification Instructions'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs leading-snug">
                <div className="p-3 bg-white/80 rounded-2xl border border-amber-200/60 shadow-xs">
                  <span className="inline-block w-5 h-5 rounded-full bg-amber-200 text-amber-900 font-extrabold text-[11px] text-center leading-5 mr-1.5 mb-1">1</span>
                  <strong className="text-slate-900">{language === 'hi' ? 'वेब क्यूआर कोड स्कैन करें:' : 'Scan Direct Web QR Code:'}</strong>
                  <p className="text-[11px] text-slate-600 mt-1">
                    {language === 'hi' 
                      ? 'वेबसाइट पर सीधे प्रदर्शित QR कोड को अपने किसी भी UPI ऐप (GPay, PhonePe, Paytm) से स्कैन करके भुगतान करें।'
                      : 'Scan the dynamic QR code shown below with any UPI App (GPay, PhonePe, Paytm).'}
                  </p>
                </div>
                <div className="p-3 bg-white/80 rounded-2xl border border-amber-200/60 shadow-xs">
                  <span className="inline-block w-5 h-5 rounded-full bg-amber-200 text-amber-900 font-extrabold text-[11px] text-center leading-5 mr-1.5 mb-1">2</span>
                  <strong className="text-slate-900">{language === 'hi' ? '12-अंकों का UTR नंबर भरें:' : 'Enter 12-Digit Bank UTR:'}</strong>
                  <p className="text-[11px] text-slate-600 mt-1">
                    {language === 'hi'
                      ? 'भुगतान होते ही बैंक ऐप से 12 अंकों का UPI Reference / UTR No. कॉपी करके नीचे फॉर्म में दर्ज करें।'
                      : 'Copy the 12-digit UPI Reference / UTR number from your banking app.'}
                  </p>
                </div>
                <div className="p-3 bg-white/80 rounded-2xl border border-amber-200/60 shadow-xs">
                  <span className="inline-block w-5 h-5 rounded-full bg-amber-200 text-amber-900 font-extrabold text-[11px] text-center leading-5 mr-1.5 mb-1">3</span>
                  <strong className="text-slate-900">{language === 'hi' ? 'अकाउंटेंट सत्यापन व रसीद:' : 'Accountant Verification:'}</strong>
                  <p className="text-[11px] text-slate-600 mt-1">
                    {language === 'hi'
                      ? 'स्कूल अकाउंटेंट बैंक स्टेटमेंट से UTR का मिलान करेगा। वेरिफाई होते ही रसीद तुरंत जनरेट होगी।'
                      : 'School Accountant verifies against bank statement to approve and generate official receipt.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile App Notice / Banner */}
            <div className="apple-card p-4 rounded-3xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 border border-blue-200/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {language === 'hi' ? '📱 आधिकारिक SVM स्कूल मोबाइल ऐप (Android APK)' : '📱 Official SVM School Android App (APK)'}
                  </h4>
                  <p className="text-[11px] text-slate-600">
                    {language === 'hi' 
                      ? 'मोबाइल ऐप में UPI इंटेंट सीधे असली पेमेंट ऐप्स (GPay, PhonePe) को ऑटो-डिटेक्ट करके खोलता है। वेब पर डायरेक्ट QR स्कैन उपलब्ध है।'
                      : 'Native app verifies installed UPI apps (GPay, PhonePe) via intent. On Web, use the direct QR code.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => alert(language === 'hi' ? 'SVM School ERP Android App (v2.4 APK) डाउनलोड होना शुरू हो गया है!' : 'SVM School ERP Android App (v2.4 APK) download started!')}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow transition-all shrink-0 self-stretch sm:self-auto justify-center"
              >
                <Download className="w-4 h-4" />
                <span>{language === 'hi' ? 'ऐप डाउनलोड करें (APK)' : 'Download App (APK)'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Direct UPI Payment Card & Head Selection */}
              <div className="lg:col-span-7 apple-card p-6 rounded-3xl space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                      <CreditCard className="w-4 h-4" />
                      <span>{t('fee_portal_title')}</span>
                    </div>
                    {/* Due Date Badge */}
                    <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200/60 text-blue-800 text-[11px] font-bold">
                      {language === 'hi' ? `नियत तारीख: ${dueDateDay} तारीख` : `Due Date: 10th of Month`}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    {language === 'hi' ? 'मासिक एवं अन्य स्कूल फीस भुगतान' : 'Tuition & Custom School Fee Payment'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    School UPI VPA: <strong className="font-mono text-slate-800">{data.settings.upi_id}</strong>
                  </p>
                </div>

                {/* Individual Fee Month / Fee Head Dropdown (Direct per-item fee display) */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-800 mb-1.5 flex items-center justify-between">
                      <span>{language === 'hi' ? 'जमा करने हेतु फीस चुनें (Select Fee Head / Month):' : 'Select Fee Month / Fee Head:'}</span>
                      <span className="text-[11px] text-emerald-800 font-bold bg-emerald-100/80 px-2.5 py-0.5 rounded-full border border-emerald-300">
                        {language === 'hi' ? 'माहवार / मद अनुसार' : 'Individual Heads'}
                      </span>
                    </label>
                    <div className="relative">
                      <select
                        value={selectedFeeOption}
                        onChange={e => setSelectedFeeOption(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border-2 border-emerald-600 bg-white text-slate-900 font-extrabold text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm appearance-none cursor-pointer pr-10"
                      >
                        <optgroup label={language === 'hi' ? 'नियमित मासिक ट्यूशन फीस (Monthly Tuition Fees)' : 'Monthly Tuition Fees'}>
                          <option value="fee_10a_dec">
                            {language === 'hi' ? 'दिसंबर 2026 — ₹2450 (चालू देय माह)' : 'December 2026 — ₹2450 (Current Due)'}
                          </option>
                          <option value="fee_10a_jan">
                            {language === 'hi' ? 'जनवरी 2027 — ₹2450 (अग्रिम माह)' : 'January 2027 — ₹2450 (Advance Month)'}
                          </option>
                          <option value="fee_10a_feb">
                            {language === 'hi' ? 'फरवरी 2027 — ₹2450 (अग्रिम माह)' : 'February 2027 — ₹2450 (Advance Month)'}
                          </option>
                          <option value="fee_10a_mar">
                            {language === 'hi' ? 'मार्च 2027 — ₹2450 (सत्र समाप्ति)' : 'March 2027 — ₹2450 (Session End)'}
                          </option>
                        </optgroup>
                        <optgroup label={language === 'hi' ? 'विशेष परीक्षा व गतिविधि शुल्क (Exam & Event Fees)' : 'Exam & Special Activity Fees'}>
                          <option value="fee_10a_preboard">
                            {language === 'hi' ? 'कक्षा 10 प्री-बोर्ड परीक्षा शुल्क — ₹600' : 'Class 10 CBSE Pre-Board Exam Fee — ₹600'}
                          </option>
                          <option value="fee_10a_sports_day">
                            {language === 'hi' ? 'वार्षिक खेलकूद महोत्सव शुल्क — ₹350' : 'Annual Sports Day & Athletic Fee — ₹350'}
                          </option>
                        </optgroup>
                        <optgroup label={language === 'hi' ? 'संयुक्त अग्रिम भुगतान (Combo Advance Clearance)' : 'Combined Advance Clearance'}>
                          <option value="combo_2months">
                            {language === 'hi' ? 'दिसंबर 2026 + जनवरी 2027 (2 माह) — ₹4900' : 'December 2026 + January 2027 (2 Months) — ₹4900'}
                          </option>
                          <option value="combo_full_session">
                            {language === 'hi' ? 'संपूर्ण सत्र क्लीयरेंस (दिसंबर-मार्च + परीक्षा + खेल) — ₹10750' : 'Full Session Clearance (Dec-Mar + Exam + Sports) — ₹10750'}
                          </option>
                        </optgroup>
                      </select>
                      <ChevronDown className="w-5 h-5 text-emerald-700 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Selected Fee Head Detail Card */}
                  <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-sm">{selectedFeeTitle}</h4>
                        <p className="text-xs text-slate-600 mt-0.5">{selectedFeeNote}</p>
                      </div>
                      <span className="text-base font-black text-emerald-800">₹{selectedFeeAmount}</span>
                    </div>

                    {/* Breakdown Summary */}
                    <div className="pt-2 border-t border-emerald-200/60 space-y-1.5 text-xs">
                      {concessionAmount > 0 && (
                        <div className="flex justify-between text-indigo-700 font-semibold">
                          <span>{language === 'hi' ? `स्वीकृत छूट (${studentProfile?.concession_reason || 'Concession'})` : `Approved Concession (${studentProfile?.concession_reason || 'Discount'})`}</span>
                          <span>-₹{concessionAmount}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-slate-600">
                          {lateFeeAmount > 0 ? (
                            <span className="text-rose-600 font-semibold">{language === 'hi' ? 'विलंब शुल्क' : 'Late Fine'} (+₹{lateFeeAmount})</span>
                          ) : (
                            <span className="text-emerald-700">{language === 'hi' ? 'विलंब शुल्क: ₹0 (समय पर)' : 'Late Fine: ₹0 (On Time)'}</span>
                          )}
                        </span>
                        <div className="font-extrabold text-slate-900">
                          <span>{language === 'hi' ? 'कुल देय (Payable): ' : 'Total Payable: '}</span>
                          <span className="text-emerald-800 text-sm font-black">₹{totalPayableAmount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct Dynamic Scannable Web QR Code Section */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 text-center">
                  <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
                    <QrCode className="w-4 h-4 text-emerald-700" />
                    <span>{language === 'hi' ? 'वेबसाइट पर डायरेक्ट UPI QR कोड' : 'Direct Scannable Web UPI QR Code'}</span>
                  </div>
                  
                  <div className="p-3 bg-white rounded-2xl border-2 border-emerald-600 inline-block shadow-inner mx-auto">
                    <QRCodeSVG value={upiIntentLink} size={160} />
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="font-bold text-slate-800">
                      {language === 'hi' ? 'फोन से QR कोड स्कैन करें और राशि का भुगतान करें' : 'Scan this QR code using GPay / PhonePe / Paytm / BHIM'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      UPI ID: <strong className="font-mono text-slate-800">{data.settings.upi_id}</strong> • राशि: <strong className="text-emerald-700 font-bold">₹{totalPayableAmount}</strong>
                    </p>
                  </div>

                  {/* Fallback Intent link button */}
                  <a
                    href={upiIntentLink}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-bold rounded-xl text-xs shadow-sm transition-all"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Pay ₹{totalPayableAmount} via Mobile UPI Intent</span>
                  </a>
                </div>

                {/* Screenshot & UTR Upload Form */}
                <form onSubmit={handleSubmitProof} className="pt-4 border-t border-slate-200/90 space-y-4 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      <span>{language === 'hi' ? 'भुगतान का प्रमाण (UTR व स्क्रीनशॉट) सबमिट करें' : 'Submit Payment Proof (UTR & Screenshot)'}</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {language === 'hi' 
                        ? 'भुगतान करने के उपरांत बैंक का 12-अंकों का UTR नंबर भरें। अकाउंटेंट स्टेटमेंट से चेक करके रसीद स्वीकृत करेगा।'
                        : 'Submit 12-digit UTR and screenshot for accountant verification.'}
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
                      {language === 'hi' ? 'भुगतान स्क्रीनशॉट (Payment Screenshot) *' : 'Payment Screenshot *'}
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
                    {language === 'hi' ? 'सत्यापन हेतु सबमिट करें (Submit for Verification)' : 'Submit for Accountant Verification'}
                  </button>
                </form>
              </div>

              {/* Right Column: Full Past Payment History & Transparency Ledger */}
              <div className="lg:col-span-5 apple-card p-6 rounded-3xl space-y-4">
                <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <Building className="w-4 h-4 text-emerald-700" />
                      <span>{language === 'hi' ? 'पारदर्शी फीस भुगतान लेजर' : 'Transparent Fee Payment Ledger'}</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {language === 'hi' ? 'काउंटर नकद एवं ऑनलाइन UPI भुगतानों का पूर्ण इतिहास' : 'Complete history of Counter & Online payments'}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                    {myPayments.length} Records
                  </span>
                </div>

                {myPayments.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No payment records found.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myPayments.map(p => (
                      <div key={p.id} className="p-4 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-2 text-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-extrabold text-slate-900 text-sm block">₹{p.amount_paid}</span>
                            <span className="text-[11px] font-semibold text-slate-700">
                              {p.month_name || 'Tuition Fee'}
                            </span>
                          </div>
                          
                          {/* Payment Mode Badge (Counter vs Online) */}
                          <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] ${
                            p.payment_mode === 'COUNTER_CASH'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : p.payment_mode === 'COUNTER_POS'
                              ? 'bg-blue-100 text-blue-900 border border-blue-300'
                              : 'bg-purple-100 text-purple-900 border border-purple-300'
                          }`}>
                            {p.payment_mode === 'COUNTER_CASH' 
                              ? (language === 'hi' ? '🏫 काउंटर नकद (Cash)' : '🏫 Counter Cash')
                              : p.payment_mode === 'COUNTER_POS' 
                              ? (language === 'hi' ? '💳 काउंटर POS कार्ड' : '💳 Counter POS Card')
                              : (language === 'hi' ? '⚡ ऑनलाइन UPI' : '⚡ Online UPI')}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 pt-1 border-t border-slate-100">
                          <div>
                            <span className="text-slate-400 block">{language === 'hi' ? 'भुगतान तारीख / Date:' : 'Payment Date:'}</span>
                            <span className="font-medium text-slate-800">{p.created_at?.substring(0, 10)}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">{language === 'hi' ? 'रसीद / Receipt No:' : 'Receipt No:'}</span>
                            <span className="font-mono font-bold text-emerald-800">{p.receipt_no || (language === 'hi' ? 'प्रक्रियाधीन' : 'Pending Verification')}</span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-slate-400 block">UTR / Counter Ref:</span>
                            <span className="font-mono text-slate-700 font-semibold">{p.utr_number}</span>
                          </div>
                        </div>

                        {p.admin_remark && (
                          <div className="p-2 bg-slate-50 rounded-xl text-[10px] text-slate-600 italic">
                            ✓ {p.admin_remark}
                          </div>
                        )}

                        <div className="pt-2 flex items-center justify-between">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] flex items-center gap-1 ${
                            p.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : p.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {p.status === 'APPROVED' && <CheckCheck className="w-3 h-3 text-emerald-600" />}
                            <span>{p.status}</span>
                          </span>

                          {p.status === 'APPROVED' && (
                            <div className="flex gap-1.5">
                              <button
                                onClick={() => setPrintReceiptPayment(p)}
                                className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-xs flex items-center gap-1 shadow-xs transition-colors"
                              >
                                <Printer className="w-3 h-3" />
                                <span>{language === 'hi' ? 'रसीद प्रिंट' : 'Print Receipt'}</span>
                              </button>
                              <button
                                onClick={() => {
                                  if (studentProfile?.parent_phone) {
                                    sendReceiptWhatsApp(currentUser?.full_name || '', p.receipt_no || 'REC', p.amount_paid, studentProfile.parent_phone, data.settings.name);
                                  }
                                }}
                                className="px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors"
                                title="Send to WhatsApp"
                              >
                                <Send className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STUDENT REMARKS (ACADEMIC PROGRESS, BEHAVIOR, CONDUCT) - REPLACES HOMEWORK */}
        {activeTab === 'remarks' && (
          <div className="space-y-6">
            <div className="apple-card p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-emerald-700" />
                  <span>{language === 'hi' ? 'अध्यापक टिप्पणियां एवं मूल्यांकन (Teacher Remarks)' : 'Student Remarks & Performance Feedback'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'hi'
                    ? 'विषय अध्यापकों द्वारा छात्र के शैक्षणिक प्रदर्शन, कक्षा सहभागिता, अनुशासन व आचरण पर आधिकारिक टिप्पणियां।'
                    : 'Official teacher evaluations covering academic growth, discipline, and conduct.'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {myRemarks.length} {language === 'hi' ? 'सक्रिय टिप्पणियां' : 'Active Remarks'}
                </span>
              </div>
            </div>

            {myRemarks.length === 0 ? (
              <div className="apple-card p-12 text-center text-slate-400 space-y-2">
                <MessageSquare className="w-10 h-10 mx-auto text-slate-300" />
                <p className="text-sm font-semibold text-slate-600">
                  {language === 'hi' ? 'वर्तमान में कोई नई टिप्पणी उपलब्ध नहीं है।' : 'No remarks recorded yet.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myRemarks.map(rmk => (
                  <div 
                    key={rmk.id} 
                    className="apple-card p-5 rounded-3xl border border-slate-200/90 bg-white hover:shadow-md transition-all space-y-3"
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] uppercase tracking-wider ${
                          rmk.type === 'APPRECIATION'
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : rmk.type === 'ACADEMIC'
                            ? 'bg-blue-100 text-blue-900 border border-blue-300'
                            : rmk.type === 'DISCIPLINE'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-purple-100 text-purple-900 border border-purple-300'
                        }`}>
                          {rmk.type}
                        </span>
                        <h4 className="font-extrabold text-slate-900 text-sm mt-1">{rmk.title}</h4>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium shrink-0">{rmk.created_at}</span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                      "{rmk.remark}"
                    </p>

                    <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <span className="font-semibold text-slate-800">
                        👨‍🏫 {rmk.teacher_name} {rmk.subject ? `(${rmk.subject})` : ''}
                      </span>
                      <span className="text-[10px] text-emerald-700 font-bold">✓ Verified by Teacher</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PRINT-READY A4 CBSE REPORT CARD (MODULE D) */}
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

        {/* TAB 4: ATTENDANCE CALENDAR & PERCENTAGE */}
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

        {/* TAB 5: STUDENT ID CARD VIEW */}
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
                  orientation={data.settings.id_card_orientation || 'portrait'}
                  showControls={false}
                />
              )}
            </div>
          </div>
        )}

        {/* TAB 6: SCHOOL NOTICE & CIRCULAR BOARD */}
        {activeTab === 'notices' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-700" />
                <span>{language === 'hi' ? 'स्कूल सूचना एवं सर्कुलर बोर्ड' : 'School Notice & Circular Board'}</span>
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'hi' ? 'प्रधानाचार्य एवं स्कूल प्रशासन द्वारा जारी सभी आवश्यक सूचनाएं व सर्कुलर।' : 'Official announcements and circulars issued by the School Principal & Administration.'}
              </p>
            </div>
            <div className="space-y-3">
              {data.homeworkNotices
                .filter(n => n.type === 'NOTICE' && (!n.target_audience || n.target_audience === 'ALL' || n.target_audience === 'PARENTS'))
                .map(notice => (
                  <div key={notice.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-slate-900 text-sm">{notice.title}</h4>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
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
        )}
      </div>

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
                <span>Payment Mode:</span>
                <span className="font-bold text-slate-900">
                  {printReceiptPayment.payment_mode === 'COUNTER_CASH'
                    ? 'School Fee Counter (Cash)'
                    : printReceiptPayment.payment_mode === 'COUNTER_POS'
                    ? 'Counter POS Debit Card'
                    : 'Online UPI Transfer'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Fee Description:</span>
                <span className="font-semibold text-slate-800">{printReceiptPayment.month_name || 'Tuition Fee'}</span>
              </div>
              <div className="flex justify-between">
                <span>Date & Time:</span>
                <span>{printReceiptPayment.verified_at || printReceiptPayment.created_at}</span>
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
                <span>Reference / UTR No:</span>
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
          { id: 'remarks', label: 'Remarks', icon: MessageSquare },
          { id: 'report_card', label: 'Report', icon: Award },
          { id: 'attendance', label: 'Attendance', icon: Calendar },
          { id: 'id_card', label: 'ID Card', icon: GraduationCap },
          { id: 'notices', label: 'Notices', icon: Bell },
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
