import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  MapPin, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  DollarSign, 
  Users, 
  Award, 
  Send, 
  BookOpen, 
  Upload, 
  Printer, 
  Sparkles,
  ShieldCheck,
  RefreshCw,
  Video,
  MessageSquare,
  Trash2,
  Bell,
  Lock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../services/db';
import { 
  TeacherAttendance, 
  TeacherProfile, 
  SchoolClass, 
  StudentProfile, 
  Exam, 
  ExamMark, 
  ExamRemark,
  StudentAttendance,
  StudentRemark
} from '../../types';
import { getCurrentCoordinates, calculateDistanceMeters } from '../../utils/geo';
import { captureWatermarkedSelfie, analyzeFrameQuality } from '../../utils/camera';
import { calculateTeacherSalary } from '../../utils/salary';
import { PRESET_TEACHER_REMARKS, calculateGrade } from '../../utils/grades';
import { sendAbsentAlert, openWhatsApp } from '../../utils/whatsapp';

export const TeacherDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [data, setData] = useState(db.getState());
  const refresh = () => setData({ ...db.getState() });
  useEffect(() => db.subscribe(refresh), []);

  const teacherProfile = currentUser ? data.teachersProfile[currentUser.id] : null;

  // Active Tab
  const [activeTab, setActiveTab] = useState<'attendance' | 'student_att' | 'marks' | 'fee_collection' | 'remarks' | 'notices'>('attendance');

  // Leave Application state
  const [leaveDate, setLeaveDate] = useState(new Date().toISOString().split('T')[0]);
  const [leaveType, setLeaveType] = useState<'CASUAL' | 'MEDICAL' | 'PAID' | 'UNPAID'>('CASUAL');
  const [leaveReason, setLeaveReason] = useState('');

  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !leaveReason.trim()) return;
    db.applyTeacherLeave({
      id: `tlv_${Date.now()}`,
      teacher_id: currentUser.id,
      date: leaveDate,
      leave_type: leaveType,
      reason: leaveReason.trim(),
      status: 'PENDING',
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 16)
    });
    setLeaveReason('');
    refresh();
    alert('अवकाश आवेदन सफलतापूर्वक प्रधानाचार्य को भेज दिया गया है!');
  };

  // GPS & Camera Selfie state
  const [gpsDistance, setGpsDistance] = useState<number | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number>(25);
  const [gpsCoords, setGpsCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isInsideGeofence, setIsInsideGeofence] = useState<boolean | null>(null);
  const [simulateInsideGps, setSimulateInsideGps] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedSelfieUrl, setCapturedSelfieUrl] = useState<string | null>(null);
  const [punchingLoading, setPunchingLoading] = useState(false);
  const [livenessVerified, setLivenessVerified] = useState(false);
  const [blinkDetected, setBlinkDetected] = useState(false);
  const [cameraQualityError, setCameraQualityError] = useState<string | null>(null);
  const [offDutyMode, setOffDutyMode] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Today's attendance record for current teacher (IST Asia/Kolkata date)
  const todayStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
  const todayRecord = data.teacherAttendance.find(
    a => a.teacher_id === currentUser?.id && a.date === todayStr
  );
  const hasPunchedInToday = Boolean(todayRecord?.punch_in_time);
  const isPortalLocked = !hasPunchedInToday && !offDutyMode;

  // Student Daily Attendance state
  const teacherClasses = data.classes.filter(c => c.class_teacher_id === currentUser?.id);
  const activeClassId = teacherClasses.length > 0 ? teacherClasses[0].id : data.classes[0]?.id;
  const [selectedClassId, setSelectedClassId] = useState(activeClassId);
  const [attDate, setAttDate] = useState(todayStr);
  const [studentStatusMap, setStudentStatusMap] = useState<Record<string, 'PRESENT' | 'ABSENT' | 'LEAVE'>>({});

  // Marks Entry state
  const [selectedExamId, setSelectedExamId] = useState(data.exams[0]?.id || '');
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  const [marksMap, setMarksMap] = useState<Record<string, number>>({});
  const [remarksMap, setRemarksMap] = useState<Record<string, string>>({});

  // Offline Fee Collection form
  const [feeStudentId, setFeeStudentId] = useState('');
  const [feeAmount, setFeeAmount] = useState(2400);
  const [feeUtr, setFeeUtr] = useState('');
  const [feeScreenshotUrl, setFeeScreenshotUrl] = useState('https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=500&auto=format&fit=crop&q=80');

  // Remarks Form
  const [remarkStudentId, setRemarkStudentId] = useState('');
  const [remarkType, setRemarkType] = useState<'ACADEMIC' | 'DISCIPLINE' | 'APPRECIATION' | 'ATTENDANCE_NOTICE'>('APPRECIATION');
  const [remarkSubject, setRemarkSubject] = useState('Mathematics');
  const [remarkTitle, setRemarkTitle] = useState('');
  const [remarkText, setRemarkText] = useState('');

  // Initialize student attendance map
  useEffect(() => {
    const map: Record<string, 'PRESENT' | 'ABSENT' | 'LEAVE'> = {};
    const studentsInClass = data.users.filter(u => u.role === 'STUDENT' && data.studentsProfile[u.id]?.class_id === selectedClassId);

    studentsInClass.forEach(s => {
      const existing = data.studentAttendance.find(
        a => a.student_id === s.id && a.date === attDate
      );
      map[s.id] = existing ? existing.status : 'PRESENT';
    });
    setStudentStatusMap(map);
  }, [selectedClassId, attDate, data.studentAttendance, data.users]);

  // Initialize marks map
  useEffect(() => {
    const mMap: Record<string, number> = {};
    const rMap: Record<string, string> = {};

    const studentsInClass = data.users.filter(u => u.role === 'STUDENT' && data.studentsProfile[u.id]?.class_id === selectedClassId);

    studentsInClass.forEach(s => {
      const existingMark = data.examMarks.find(
        m => m.exam_id === selectedExamId && m.student_id === s.id && m.subject_name === selectedSubject
      );
      mMap[s.id] = existingMark ? existingMark.obtained_marks : 85;

      const existingRemark = data.examRemarks.find(
        r => r.exam_id === selectedExamId && r.student_id === s.id
      );
      rMap[s.id] = existingRemark ? existingRemark.teacher_remark : PRESET_TEACHER_REMARKS[0];
    });

    setMarksMap(mMap);
    setRemarksMap(rMap);
  }, [selectedExamId, selectedSubject, selectedClassId, data.examMarks, data.examRemarks]);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Liveness (Blink Detection + 3.5s valid frame + Dark/Blank Lens Block)
  useEffect(() => {
    if (!cameraActive) {
      setLivenessVerified(false);
      setBlinkDetected(false);
      setCameraQualityError(null);
      return;
    }

    let prevEyeMean: number | null = null;
    let validMs = 0;
    let verified = false;

    const timer = window.setInterval(() => {
      if (!videoRef.current) return;
      const analysis = analyzeFrameQuality(videoRef.current);
      if (!analysis.valid) {
        setCameraQualityError(analysis.reason || 'कैमरा फ्रेम स्पष्ट नहीं है');
        validMs = 0;
        return;
      }

      setCameraQualityError(null);
      validMs += 250;

      if (prevEyeMean !== null) {
        const delta = Math.abs(analysis.eyeMean - prevEyeMean);
        if (delta > 4.5 && delta < 40) {
          setBlinkDetected(true);
          verified = true;
          setLivenessVerified(true);
        }
      }
      prevEyeMean = analysis.eyeMean;

      if (!verified && validMs >= 3500) {
        verified = true;
        setLivenessVerified(true);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [cameraActive]);

  // 1. Check GPS Geofence (with Indoor Accuracy Buffer up to 50m)
  const handleVerifyGps = async () => {
    setGpsError(null);
    try {
      if (simulateInsideGps) {
        const simulated = { latitude: data.settings.latitude, longitude: data.settings.longitude };
        setGpsCoords(simulated);
        setGpsAccuracy(25);
        setGpsDistance(0);
        setIsInsideGeofence(true);
        return;
      }

      const coords = await getCurrentCoordinates();
      setGpsCoords({ latitude: coords.latitude, longitude: coords.longitude });
      const buffer = Math.min(50, Math.round(coords.accuracy || 25));
      setGpsAccuracy(buffer);

      const distance = calculateDistanceMeters(
        coords.latitude,
        coords.longitude,
        data.settings.latitude,
        data.settings.longitude
      );
      setGpsDistance(distance);

      const allowedRadius = data.settings.geofence_radius_m + buffer;
      const inside = distance <= allowedRadius;
      setIsInsideGeofence(inside);

      if (!inside) {
        setGpsError(`आप विद्यालय परिसर से ${distance}m दूर हैं। नियमानुसार उपस्थिति ${data.settings.geofence_radius_m}m (+${buffer}m इंडोर बफर) के भीतर ही मान्य है।`);
      }
    } catch (err: any) {
      setGpsError('GPS स्थान प्राप्त नहीं हो सका। कृपया अपने ब्राउज़र में लोकेशन अनुमति सक्षम करें।');
    }
  };

  // 2. Start Live Camera (Gallery Upload Strictly Disabled)
  const handleStartCamera = async () => {
    if (!isInsideGeofence) {
      alert('कृपया पहले विद्यालय परिसर के भीतर GPS सत्यापित करें।');
      return;
    }
    setCameraActive(true);
    setCapturedSelfieUrl(null);
    setLivenessVerified(false);
    setBlinkDetected(false);
    setCameraQualityError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      alert('कैमरा चालू करने में असमर्थ। कृपया कैमरा अनुमति प्रदान करें।');
      setCameraActive(false);
    }
  };

  // 3. Capture Selfie with 360px/0.55 Compression & IST Watermark
  const handleTakeSelfie = async () => {
    if (!videoRef.current || !currentUser || !gpsCoords) return;
    if (!livenessVerified || cameraQualityError) {
      alert('कृपया कैमरे के सामने स्पष्ट रोशनी में पलक झपकाएं (Liveness Check)।');
      return;
    }
    try {
      const watermarked = await captureWatermarkedSelfie(
        videoRef.current,
        currentUser.full_name,
        gpsCoords.latitude,
        gpsCoords.longitude,
        data.settings.name,
        gpsDistance || 0
      );
      setCapturedSelfieUrl(watermarked);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setCameraActive(false);
    } catch (err: any) {
      alert(err?.message || 'सेल्फी कैप्चर करने में त्रुटि।');
    }
  };

  // 4. Punch In / Punch Out Submission (Cloud D1 + KV with 900ms Auto-Retry)
  const handlePunchAttendance = async (type: 'IN' | 'OUT') => {
    if (!currentUser || !gpsCoords || !capturedSelfieUrl) {
      alert('कृपया पहले GPS सत्यापित करें और लाइव सेल्फी कैप्चर करें।');
      return;
    }

    if (!isInsideGeofence) {
      alert(`उपस्थिति अस्वीकृत: आप स्कूल परिसर से ${gpsDistance}m दूर हैं।`);
      return;
    }

    if (type === 'IN' && hasPunchedInToday) {
      alert(`आज की Punch-In पहले से दर्ज है (${todayRecord?.punch_in_time})। डुप्लीकेट पंच-इन अनुमत नहीं है।`);
      return;
    }

    setPunchingLoading(true);
    const timeStr = new Date().toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    const fallbackRecord: TeacherAttendance = {
      id: todayRecord ? todayRecord.id : `ta_${currentUser.id}_${todayStr}`,
      teacher_id: currentUser.id,
      date: todayStr,
      punch_in_time: type === 'IN' ? timeStr : (todayRecord?.punch_in_time || timeStr),
      punch_in_lat: type === 'IN' ? gpsCoords.latitude : (todayRecord?.punch_in_lat || gpsCoords.latitude),
      punch_in_lng: type === 'IN' ? gpsCoords.longitude : (todayRecord?.punch_in_lng || gpsCoords.longitude),
      punch_in_selfie_url: type === 'IN' ? capturedSelfieUrl : (todayRecord?.punch_in_selfie_url || capturedSelfieUrl),
      punch_out_time: type === 'OUT' ? timeStr : todayRecord?.punch_out_time,
      punch_out_lat: type === 'OUT' ? gpsCoords.latitude : todayRecord?.punch_out_lat,
      punch_out_lng: type === 'OUT' ? gpsCoords.longitude : todayRecord?.punch_out_lng,
      punch_out_selfie_url: type === 'OUT' ? capturedSelfieUrl : todayRecord?.punch_out_selfie_url,
      status: 'PRESENT',
      approval_status: 'approved',
      distance_m: gpsDistance || 0,
      leave_type: 'NONE'
    };

    const res = await db.pushAttendanceToCloud({
      teacher_id: currentUser.id,
      type,
      lat: gpsCoords.latitude,
      lng: gpsCoords.longitude,
      distance_m: gpsDistance || 0,
      selfie_base64: capturedSelfieUrl,
      shift_start_time: teacherProfile?.shift_start_time,
      fallbackRecord
    });

    refresh();
    setPunchingLoading(false);

    if (!res.ok && res.duplicate) {
      alert(res.message || 'आज की Punch-In पहले से दर्ज है।');
      return;
    }

    setCapturedSelfieUrl(null);
    setOffDutyMode(false);
    alert(`सफलतापूर्वक Punch-${type} क्लाउड पर सुरक्षित हो गया (${res.record?.punch_in_time || timeStr})!`);
  };

  // 5. Submit Student Attendance & WhatsApp Trigger
  const handleSaveStudentAttendance = () => {
    if (!currentUser) return;
    const records: StudentAttendance[] = Object.entries(studentStatusMap).map(([studentId, status]) => ({
      id: `sa_${studentId}_${attDate}`,
      student_id: studentId,
      class_id: selectedClassId,
      session_id: data.settings.active_session_id,
      date: attDate,
      status,
      marked_by: currentUser.id
    }));

    db.markStudentAttendance(records);
    refresh();
    alert('विद्यार्थियों की उपस्थिति सफलतापूर्वक सुरक्षित कर दी गई!');
  };

  // 6. Submit Exam Marks & Remarks
  const handleSaveMarks = () => {
    const marksList: ExamMark[] = Object.entries(marksMap).map(([studentId, obtained]) => ({
      id: `m_${selectedExamId}_${studentId}_${selectedSubject}`,
      exam_id: selectedExamId,
      student_id: studentId,
      subject_name: selectedSubject,
      max_marks: 100,
      obtained_marks: Number(obtained)
    }));

    db.saveExamMarks(marksList);

    Object.entries(remarksMap).forEach(([studentId, remark]) => {
      db.saveExamRemark({
        id: `rem_${selectedExamId}_${studentId}`,
        exam_id: selectedExamId,
        student_id: studentId,
        teacher_remark: remark,
        promoted_to: 'Promoted to Next Standard'
      });
    });

    refresh();
    alert('अंक एवं शिक्षक टिप्पणियां सफलतापूर्वक सुरक्षित हो गईं!');
  };

  // 7. Teacher Offline Fee Submission
  const handleSubmitOfflineFee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feeStudentId || !feeUtr) {
      alert('कृपया छात्र और यूटीआर नंबर चुनें।');
      return;
    }

    db.submitFeePayment({
      id: `fp_teach_${Date.now()}`,
      student_id: feeStudentId,
      fee_structure_id: data.feeStructures[0].id,
      session_id: data.settings.active_session_id,
      amount_paid: Number(feeAmount),
      late_fine: 0,
      utr_number: feeUtr,
      screenshot_url: feeScreenshotUrl,
      submitted_by_role: 'TEACHER',
      status: 'PENDING',
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    });

    setFeeUtr('');
    refresh();
    alert('शुल्क सफलतापूर्वक सुपर एडमिन सत्यापन हेतु सबमिट कर दिया गया!');
  };

  // 8. Student Remark Posting
  const handlePostRemark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarkStudentId || !remarkTitle || !remarkText || !currentUser) {
      alert('कृपया छात्र चुनें, शीर्षक एवं टिप्पणी दर्ज करें।');
      return;
    }

    const newRemark: StudentRemark = {
      id: `rmk_${Date.now()}`,
      student_id: remarkStudentId,
      teacher_id: currentUser.id,
      teacher_name: currentUser.full_name,
      subject: remarkSubject,
      type: remarkType,
      title: remarkTitle,
      remark: remarkText,
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    db.addStudentRemark(newRemark);
    setRemarkTitle('');
    setRemarkText('');
    refresh();
    alert('छात्र के लिए टिप्पणी (Teacher Remark) सफलतापूर्वक सबमिट कर दी गई!');
  };

  // Salary calculations for current teacher
  const salaryData = teacherProfile ? calculateTeacherSalary(teacherProfile, data.teacherAttendance) : null;
  const currentClassStudents = data.users.filter(
    u => u.role === 'STUDENT' && data.studentsProfile[u.id]?.class_id === selectedClassId
  );

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] pb-20 overflow-hidden">
      {/* Apple Keynote Ambient Flares */}
      <div className="apple-flare-blue -top-24 left-1/4 w-[500px] h-[500px] opacity-40" />
      <div className="apple-flare-emerald top-60 right-1/4 w-[450px] h-[450px] opacity-35" />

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
                  {teacherProfile?.designation} • Shift: {teacherProfile?.shift_start_time} AM
                </p>
              </div>
            </div>

            {/* Quick Live Earned Salary Badge */}
            {salaryData && (
              <div className="apple-card px-4 py-2 flex items-center gap-3 self-end sm:self-center shadow-sm">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Net Earned:</span>
                  <span className="text-sm font-black text-slate-900">
                    ₹{salaryData.earnedSalaryTillToday.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Tabs - macOS Segmented Style (Desktop) */}
          <div className="hidden md:flex overflow-x-auto no-scrollbar gap-1.5 border-t border-slate-100 py-2 text-xs font-semibold scroll-smooth">
            {[
              { id: 'attendance', label: 'My GPS Attendance', icon: MapPin },
              { id: 'student_att', label: 'Class Attendance', icon: Users },
              { id: 'marks', label: 'Marks & Remarks', icon: Award },
              { id: 'fee_collection', label: 'Offline Fees', icon: Upload },
              { id: 'remarks', label: 'Student Remarks', icon: MessageSquare },
              { id: 'notices', label: 'Notice Board', icon: Bell },
            ].map(tab => {
              const locked = isPortalLocked && tab.id !== 'attendance';
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (locked) {
                      alert('🔒 पोर्टल लॉक: कृपया पहले आज का GPS + सेल्फी Punch-In पूरा करें।');
                      return;
                    }
                    setActiveTab(tab.id as any);
                  }}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full whitespace-nowrap transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-slate-900 text-white shadow-sm font-bold'
                      : locked
                      ? 'text-slate-300 cursor-not-allowed'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  {locked ? <Lock className="w-3.5 h-3.5" /> : <tab.icon className="w-3.5 h-3.5" />}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 md:pb-12 space-y-6">

        {/* Gatekeeper Lock Banner when Punch-In is pending */}
        {!hasPunchedInToday && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-sm">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-amber-700 shrink-0" />
              <div>
                <div className="font-extrabold">
                  {offDutyMode
                    ? 'ऑफ-ड्यूटी मोड सक्रिय (केवल अवलोकन — आज के ड्यूटी घंटे 0 रहेंगे)'
                    : 'गेटकीपर सुरक्षा लॉक: आज का Punch-In पूरा होने तक अन्य टैब लॉक हैं।'}
                </div>
                <div className="text-[11px] text-amber-800">
                  स्कूल परिसर में GPS + लाइव सेल्फी से Punch-In करते ही पूरा पोर्टल अपने-आप अनलॉक हो जाएगा।
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOffDutyMode(!offDutyMode)}
              className="px-3.5 py-1.5 rounded-xl bg-amber-200/80 hover:bg-amber-300 text-amber-950 font-bold text-[11px] shrink-0"
            >
              {offDutyMode ? 'लॉक पर वापस जाएं' : 'आपातकालीन Off-Duty व्यू'}
            </button>
          </div>
        )}

        {/* TAB 1: GPS GEOFENCING & LIVE CAMERA ATTENDANCE + SALARY */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Geofence & Live Selfie Punch In/Out Card */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Module B: Anti-Proxy GPS Geofence & Live Camera</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    Daily Staff Attendance Punch (Live Camera Selfie)
                  </h3>
                  <p className="text-xs text-slate-500">
                    School GPS Location: {data.settings.latitude}, {data.settings.longitude} (Allowed: {data.settings.geofence_radius_m}m)
                  </p>
                </div>

                {/* Today Status Pill */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Punch-In Time:</span>
                    <span className="font-bold text-slate-900 text-sm">
                      {todayRecord?.punch_in_time || 'Not Punched Yet'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Punch-Out Time:</span>
                    <span className="font-bold text-slate-900 text-sm">
                      {todayRecord?.punch_out_time || 'Pending'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Today Status:</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                      todayRecord?.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {todayRecord?.status || 'Awaiting Punch'}
                    </span>
                  </div>
                </div>

                {/* Step 1: Verify GPS */}
                <div className="space-y-3 p-4 rounded-xl border border-slate-200 bg-slate-50/50 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-600" />
                      <span>Step 1: Check Current GPS Location</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-500 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={simulateInsideGps}
                          onChange={e => {
                            setSimulateInsideGps(e.target.checked);
                            if (e.target.checked) {
                              setGpsCoords({ latitude: data.settings.latitude, longitude: data.settings.longitude });
                              setGpsDistance(0);
                              setIsInsideGeofence(true);
                              setGpsError(null);
                            } else {
                              setIsInsideGeofence(null);
                              setGpsDistance(null);
                            }
                          }}
                          className="rounded text-emerald-600"
                        />
                        <span>Campus Simulation</span>
                      </label>
                      <button
                        onClick={handleVerifyGps}
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold flex items-center gap-1 shadow-sm"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Verify GPS</span>
                      </button>
                    </div>
                  </div>

                  {gpsCoords && (
                    <div className="p-3 bg-white rounded-lg border border-slate-200 text-slate-700 space-y-1">
                      <div className="flex justify-between">
                        <span>Your Current Distance:</span>
                        <span className={`font-bold ${isInsideGeofence ? 'text-emerald-700' : 'text-rose-600'}`}>
                          {gpsDistance} meters from School Center
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Status:</span>
                        <span className="font-semibold">
                          {isInsideGeofence ? '✓ Inside Allowed Boundary (Approved)' : '✗ Outside School Premises (Blocked)'}
                        </span>
                      </div>
                    </div>
                  )}

                  {gpsError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{gpsError}</span>
                    </div>
                  )}
                </div>

                {/* Step 2: Live Camera Anti-Proxy (No Gallery Allowed) */}
                <div className="space-y-3 p-4 rounded-xl border border-slate-200 bg-slate-50/50 text-xs">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-emerald-600" />
                    <span>Step 2: Live Camera Selfie with Dynamic Watermark</span>
                  </span>

                  {cameraActive && (
                    <div className="space-y-2">
                      <div className="relative rounded-xl overflow-hidden bg-black aspect-video max-w-sm mx-auto">
                        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                        <div className={`absolute bottom-2 left-2 right-2 px-3 py-1 rounded-lg text-[11px] font-bold text-center backdrop-blur-md ${
                          cameraQualityError
                            ? 'bg-rose-900/90 text-rose-100'
                            : livenessVerified
                            ? 'bg-emerald-900/90 text-emerald-100'
                            : 'bg-slate-900/80 text-amber-200'
                        }`}>
                          {cameraQualityError
                            ? `⚠️ ${cameraQualityError}`
                            : livenessVerified
                            ? `✓ लाइव सत्यापित (${blinkDetected ? 'Blink Detected' : 'Live Frame Verified'})`
                            : '👁️ कृपया कैमरे की ओर देखकर 1 बार पलक झपकाएं (Liveness Check)...'}
                        </div>
                      </div>
                      <button
                        onClick={handleTakeSelfie}
                        disabled={!livenessVerified || Boolean(cameraQualityError)}
                        className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-green-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-40"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Capture Watermarked Selfie (360px / IST)</span>
                      </button>
                    </div>
                  )}

                  {!cameraActive && !capturedSelfieUrl && (
                    <button
                      onClick={handleStartCamera}
                      disabled={!isInsideGeofence}
                      className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow disabled:opacity-40"
                    >
                      <Video className="w-4 h-4" />
                      <span>Open Live Front Camera (No Gallery Upload)</span>
                    </button>
                  )}

                  {capturedSelfieUrl && (
                    <div className="space-y-2">
                      <div className="relative rounded-xl overflow-hidden border-2 border-emerald-600 max-w-xs mx-auto">
                        <img src={capturedSelfieUrl} alt="Captured Selfie" className="w-full object-contain" />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={handleStartCamera}
                          className="flex-1 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg"
                        >
                          Retake
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Step 3: Punch In / Punch Out Actions */}
                <div className="pt-2 flex gap-3">
                  <button
                    onClick={() => handlePunchAttendance('IN')}
                    disabled={punchingLoading || hasPunchedInToday || !capturedSelfieUrl || !isInsideGeofence}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow disabled:opacity-40"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{hasPunchedInToday ? `✓ Punch-In Done (${todayRecord?.punch_in_time})` : 'PUNCH-IN (Morning)'}</span>
                  </button>

                  <button
                    onClick={() => handlePunchAttendance('OUT')}
                    disabled={punchingLoading || !hasPunchedInToday || !capturedSelfieUrl || !isInsideGeofence}
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow disabled:opacity-40"
                  >
                    <Clock className="w-4 h-4" />
                    <span>{todayRecord?.punch_out_time ? `✓ Punch-Out (${todayRecord.punch_out_time})` : 'PUNCH-OUT (Afternoon)'}</span>
                  </button>
                </div>
              </div>

              {/* Real-Time Auto-Salary Calculator Card (Right Column) */}
              {salaryData && (
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                  <div className="border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                      <DollarSign className="w-4 h-4" />
                      <span>MonuMobile Real-Time Payroll Engine</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      {salaryData.monthName} {salaryData.year} Salary Card
                    </h3>
                  </div>

                  <div className="bg-gradient-to-br from-emerald-900 to-green-950 text-white p-5 rounded-2xl shadow space-y-2">
                    <span className="text-[11px] font-bold text-emerald-300 uppercase">Net Earned Till Today:</span>
                    <div className="text-3xl font-extrabold">
                      ₹{salaryData.earnedSalaryTillToday.toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs text-emerald-200 pt-1 border-t border-emerald-800 flex justify-between">
                      <span>Projected Month End:</span>
                      <span className="font-bold text-white">₹{salaryData.projectedMonthEndSalary.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Monthly Base Salary:</span>
                      <span className="font-bold text-slate-900">₹{salaryData.baseSalary.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Per Day Rate:</span>
                      <span className="font-semibold text-slate-800">₹{salaryData.perDayRate}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Punched Present Days:</span>
                      <span className="font-bold text-emerald-700">{salaryData.daysPresent} Days</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Paid Days (incl. Sundays):</span>
                      <span className="font-bold text-slate-800">{salaryData.effectivePayableDaysTillToday} Days</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Paid Leaves Allowed / Used:</span>
                      <span className="font-semibold text-blue-700">{salaryData.paidLeavesUsed} of {salaryData.paidLeavesAllowed}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">LOP (Loss of Pay) Leaves:</span>
                      <span className="font-bold text-rose-600">{salaryData.unpaidLeavesLOP} Days (-₹{salaryData.lopDeduction})</span>
                    </div>
                  </div>

                  <button
                    onClick={() => window.print()}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Download / Print Salary Slip PDF</span>
                  </button>
                </div>
              )}
            </div>

            {/* Leave Application & Assigned Substitution Periods */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-600" />
                  <span>Apply for Leave (अवकाश आवेदन)</span>
                </h3>
                <form onSubmit={handleApplyLeave} className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Leave Date *</label>
                      <input
                        type="date"
                        required
                        value={leaveDate}
                        onChange={e => setLeaveDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Leave Type</label>
                      <select
                        value={leaveType}
                        onChange={e => setLeaveType(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="CASUAL">Casual Leave (CL)</option>
                        <option value="MEDICAL">Medical Leave (ML)</option>
                        <option value="PAID">Paid Leave</option>
                        <option value="UNPAID">Unpaid Leave</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Reason *</label>
                    <textarea
                      rows={2}
                      required
                      placeholder="कारण लिखें..."
                      value={leaveReason}
                      onChange={e => setLeaveReason(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs shadow"
                  >
                    Submit Leave Request
                  </button>
                </form>

                {/* My Leave History */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <h4 className="text-xs font-bold text-slate-700">My Leave History</h4>
                  {(data.teacherLeaves || []).filter(l => l.teacher_id === currentUser?.id).length === 0 ? (
                    <p className="text-[11px] text-slate-400">No leave requests submitted.</p>
                  ) : (
                    (data.teacherLeaves || []).filter(l => l.teacher_id === currentUser?.id).map(lv => (
                      <div key={lv.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-[11px]">
                        <div>
                          <span className="font-bold text-slate-800">{lv.date}</span> • <span className="text-slate-500">{lv.leave_type}</span>
                          <p className="text-slate-600">{lv.reason}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          lv.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800'
                          : lv.status === 'REJECTED' ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                        }`}>
                          {lv.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-purple-700" />
                  <span>My Assigned Substitution Periods (वैकल्पिक पीरियड ड्यूटी)</span>
                </h3>
                {(() => {
                  const mySubs = (data.substitutionLogs || []).filter(s => s.substitute_teacher_id === currentUser?.id);
                  if (mySubs.length === 0) {
                    return <p className="text-xs text-slate-400 py-4">No substitution arrangements assigned to you.</p>;
                  }
                  return (
                    <div className="space-y-2.5">
                      {mySubs.map(sub => {
                        const absT = data.users.find(u => u.id === sub.absent_teacher_id);
                        const cls = data.classes.find(c => c.id === sub.class_id);
                        return (
                          <div key={sub.id} className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                            <div>
                              <div className="font-bold text-purple-950">
                                {sub.date} • Period {sub.period_no} • {cls?.name} - {cls?.section} ({sub.subject})
                              </div>
                              <div className="text-[11px] text-purple-700">
                                In place of: <span className="font-semibold">{absT?.full_name}</span>
                                {sub.notes && ` • Note: ${sub.notes}`}
                              </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-purple-700 text-white text-[10px] font-bold self-start sm:self-center">
                              Assigned Arrangement
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MARK STUDENT ATTENDANCE & WHATSAPP ALERT (MODULE C) */}
        {activeTab === 'student_att' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-700" />
                  <span>Student Daily Attendance & Free WhatsApp Alerts</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Tap only absentees. Instant WhatsApp message button appears next to absent students.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <div>
                  <span className="text-slate-500 mr-1.5">Class:</span>
                  <select
                    value={selectedClassId}
                    onChange={e => setSelectedClassId(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    {data.classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} - {c.section}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="text-slate-500 mr-1.5">Date:</span>
                  <input
                    type="date"
                    value={attDate}
                    onChange={e => setAttDate(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Student Attendance List */}
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                    <th className="py-2.5 px-3 font-semibold">Roll No</th>
                    <th className="py-2.5 px-3 font-semibold">Student Name</th>
                    <th className="py-2.5 px-3 font-semibold">Status (Tap to Change)</th>
                    <th className="py-2.5 px-3 font-semibold">Free WhatsApp Alert</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {currentClassStudents.map(s => {
                    const prof = data.studentsProfile[s.id];
                    const status = studentStatusMap[s.id] || 'PRESENT';

                    return (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-center w-16">{prof?.roll_no}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{s.full_name}</td>
                        <td className="py-2.5 px-3">
                          <div className="flex gap-2">
                            {(['PRESENT', 'ABSENT', 'LEAVE'] as const).map(st => (
                              <button
                                key={st}
                                onClick={() => {
                                  setStudentStatusMap({ ...studentStatusMap, [s.id]: st });
                                }}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                  status === st
                                    ? st === 'PRESENT'
                                      ? 'bg-emerald-600 text-white shadow-sm'
                                      : st === 'ABSENT'
                                      ? 'bg-rose-600 text-white shadow-sm'
                                      : 'bg-amber-600 text-white shadow-sm'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          {status === 'ABSENT' ? (
                            <button
                              onClick={() => sendAbsentAlert(s.full_name, attDate, prof?.parent_phone || '', data.settings.name)}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center gap-1.5 shadow-sm text-xs"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Send Absent WhatsApp Alert</span>
                            </button>
                          ) : (
                            <span className="text-slate-400 text-[11px]">—</span>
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
                onClick={handleSaveStudentAttendance}
                className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-md"
              >
                Save Daily Class Attendance
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: EXAM MARKS & TEACHER REMARKS (MODULE D) */}
        {activeTab === 'marks' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-700" />
                  <span>Exam Marks Entry & Custom Teacher Remarks</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Marks auto-calculate Percentage, CBSE 9-Point Grades, and Class Ranks for Printable Marksheets.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <div>
                  <span className="text-slate-500 mr-1.5">Exam:</span>
                  <select
                    value={selectedExamId}
                    onChange={e => setSelectedExamId(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    {data.exams.map(ex => (
                      <option key={ex.id} value={ex.id}>{ex.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="text-slate-500 mr-1.5">Subject:</span>
                  <select
                    value={selectedSubject}
                    onChange={e => setSelectedSubject(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    {['Mathematics', 'Science', 'English', 'Social Science', 'Hindi'].map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                    <th className="py-2.5 px-3 font-semibold">Roll No</th>
                    <th className="py-2.5 px-3 font-semibold">Student Name</th>
                    <th className="py-2.5 px-3 font-semibold">Marks Obtained (Out of 100)</th>
                    <th className="py-2.5 px-3 font-semibold">Grade</th>
                    <th className="py-2.5 px-3 font-semibold">Teacher Remark / फीडबैक</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {currentClassStudents.map(s => {
                    const prof = data.studentsProfile[s.id];
                    const marks = marksMap[s.id] ?? 80;
                    const gradeInfo = calculateGrade(marks);
                    const remark = remarksMap[s.id] ?? PRESET_TEACHER_REMARKS[0];

                    return (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-center w-16">{prof?.roll_no}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{s.full_name}</td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={marks}
                            onChange={e => {
                              setMarksMap({ ...marksMap, [s.id]: Number(e.target.value) });
                            }}
                            className="w-20 px-2 py-1 rounded-lg border border-slate-300 font-bold text-center bg-white"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded font-bold bg-purple-100 text-purple-800">
                            {gradeInfo.grade} ({gradeInfo.remark})
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <select
                            value={remark}
                            onChange={e => {
                              setRemarksMap({ ...remarksMap, [s.id]: e.target.value });
                            }}
                            className="w-full px-2 py-1 rounded-lg border border-slate-300 text-xs bg-white"
                          >
                            {PRESET_TEACHER_REMARKS.map((rem, i) => (
                              <option key={i} value={rem}>{rem}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-3">
              <button
                onClick={handleSaveMarks}
                className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs shadow-md"
              >
                Save Subject Marks & Remarks
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: OFFLINE FEE SUBMISSION ON BEHALF OF PARENT (MODULE A) */}
        {activeTab === 'fee_collection' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6 max-w-2xl">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Upload className="w-5 h-5 text-emerald-700" />
                <span>Submit Fee Payment on Behalf of Student</span>
              </h3>
              <p className="text-xs text-slate-500">
                If parents deposit cash/UPI directly through teacher, upload screenshot + UTR for Admin approval.
              </p>
            </div>

            <form onSubmit={handleSubmitOfflineFee} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Student *</label>
                <select
                  required
                  value={feeStudentId}
                  onChange={e => setFeeStudentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="">-- Choose Student --</option>
                  {currentClassStudents.map(s => {
                    const prof = data.studentsProfile[s.id];
                    return (
                      <option key={s.id} value={s.id}>
                        {s.full_name} ({prof?.admission_no}) - Roll {prof?.roll_no}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Amount Collected (₹) *</label>
                  <input
                    type="number"
                    required
                    value={feeAmount}
                    onChange={e => setFeeAmount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">12-Digit UPI UTR / Ref No *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 432198765432"
                    value={feeUtr}
                    onChange={e => setFeeUtr(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Payment Proof Screenshot URL</label>
                <input
                  type="text"
                  value={feeScreenshotUrl}
                  onChange={e => setFeeScreenshotUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-600"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-md"
              >
                Submit Fee Submission for Admin Verification
              </button>
            </form>
          </div>
        )}

        {/* TAB 5: STUDENT REMARKS (MODULE F) */}
        {activeTab === 'remarks' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-700" />
                <span>Post Student Remark (छात्र टिप्पणी दर्ज करें)</span>
              </h3>

              <form onSubmit={handlePostRemark} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Select Student (छात्र चुनें) *</label>
                  <select
                    value={remarkStudentId}
                    onChange={e => setRemarkStudentId(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="">-- छात्र चुनें --</option>
                    {currentClassStudents.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.full_name} (Roll: {data.studentsProfile[s.id]?.roll_no || '-'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Remark Type (श्रेणी)</label>
                    <select
                      value={remarkType}
                      onChange={e => setRemarkType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                    >
                      <option value="APPRECIATION">🌟 Appreciation (प्रशंसा)</option>
                      <option value="ACADEMIC">📚 Academic (शैक्षणिक)</option>
                      <option value="DISCIPLINE">⚖️ Discipline (अनुशासन)</option>
                      <option value="ATTENDANCE_NOTICE">📅 Attendance Notice (उपस्थिति)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Subject (विषय)</label>
                    <input
                      type="text"
                      value={remarkSubject}
                      onChange={e => setRemarkSubject(e.target.value)}
                      placeholder="उदा. Mathematics"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Remark Title (शीर्षक) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. उत्कृष्ट प्रदर्शन / Excellent Math Progress"
                    value={remarkTitle}
                    onChange={e => setRemarkTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Detailed Feedback & Evaluation *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="छात्र के प्रदर्शन, गृहकार्य, अनुशासन अथवा सुधार हेतु विस्तृत टिप्पणी लिखें..."
                    value={remarkText}
                    onChange={e => setRemarkText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-sm flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Submit Teacher Remark</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-900">Student Remarks Recorded</h3>
                <span className="text-xs text-slate-500 font-semibold">
                  {(data.studentRemarks || []).length} Total Remarks
                </span>
              </div>

              <div className="space-y-3">
                {(!data.studentRemarks || data.studentRemarks.length === 0) ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No remarks recorded yet.
                  </div>
                ) : (
                  data.studentRemarks.map(rmk => {
                    const studentUser = data.users.find(u => u.id === rmk.student_id);
                    return (
                      <div key={rmk.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900 text-sm">{rmk.title}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                rmk.type === 'APPRECIATION'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : rmk.type === 'ACADEMIC'
                                  ? 'bg-blue-100 text-blue-800'
                                  : rmk.type === 'DISCIPLINE'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-purple-100 text-purple-800'
                              }`}>
                                {rmk.type}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 mt-0.5">
                              Student: <strong className="text-slate-900">{studentUser?.full_name || rmk.student_id}</strong> • Teacher: <strong>{rmk.teacher_name}</strong> {rmk.subject ? `(${rmk.subject})` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm('Delete this remark?')) {
                                db.deleteStudentRemark(rmk.id);
                                refresh();
                              }
                            }}
                            className="text-slate-400 hover:text-rose-600 p-1"
                            title="Delete Remark"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200/60 leading-relaxed">
                          "{rmk.remark}"
                        </p>
                        <span className="text-[10px] text-slate-400 block">{rmk.created_at}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: STAFF NOTICE & CIRCULAR BOARD */}
        {activeTab === 'notices' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-5 h-5 text-blue-700" />
                <span>School Circulars & Staff Notice Board (स्कूल सूचना पट्ट)</span>
              </h3>
              <p className="text-xs text-slate-500">
                प्रधानाचार्य एवं प्रशासन द्वारा जारी सभी आधिकारिक सूचनाएं और स्टाफ निर्देश।
              </p>
            </div>
            <div className="space-y-3">
              {data.homeworkNotices
                .filter(n => n.type === 'NOTICE' && (!n.target_audience || n.target_audience === 'ALL' || n.target_audience === 'STAFF'))
                .map(notice => (
                  <div key={notice.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-slate-900 text-sm">{notice.title}</h4>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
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

      {/* Mobile Fixed Bottom Navigation Bar for Teachers */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-2xl border-t border-slate-200/90 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] px-2 py-1.5 flex justify-around items-center no-print">
        {[
          { id: 'attendance', label: 'GPS Punch', icon: MapPin },
          { id: 'student_att', label: 'Students', icon: Users },
          { id: 'marks', label: 'Marks', icon: Award },
          { id: 'fee_collection', label: 'Fees', icon: Upload },
          { id: 'remarks', label: 'Remarks', icon: MessageSquare },
          { id: 'notices', label: 'Notices', icon: Bell },
        ].map(tab => {
          const isActive = activeTab === tab.id;
          const locked = isPortalLocked && tab.id !== 'attendance';
          return (
            <button
              key={tab.id}
              onClick={() => {
                if (locked) {
                  alert('🔒 पोर्टल लॉक: कृपया पहले आज का GPS + सेल्फी Punch-In पूरा करें।');
                  return;
                }
                setActiveTab(tab.id as any);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all duration-200 relative min-w-[56px] ${
                isActive ? 'text-blue-700 font-bold' : locked ? 'text-slate-300' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {locked ? (
                <Lock className="w-5 h-5 stroke-[1.8]" />
              ) : (
                <tab.icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.5]' : 'stroke-[1.8]'}`} />
              )}
              <span className="text-[10px] mt-0.5 tracking-tight">{tab.label}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
