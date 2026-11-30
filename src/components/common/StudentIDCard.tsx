import React, { useState } from 'react';
import { GraduationCap, QrCode, ShieldCheck, Sparkles, Phone, Droplet, Calendar, Award } from 'lucide-react';
import { PRINCIPAL_SIGNATURE_DATA_URL } from '../../assets/signature';

export interface StudentIDCardProps {
  student: {
    id?: string;
    full_name: string;
    photo_url?: string;
    phone?: string;
  };
  profile: {
    admission_no: string;
    roll_no: number | string;
    father_name: string;
    parent_phone: string;
    blood_group?: string;
    dob?: string;
    address?: string;
  };
  studentClass?: {
    name: string;
    section: string;
  } | null;
  settings: {
    name: string;
    affiliation_no: string;
    address?: string;
    phone?: string;
    id_card_orientation?: 'portrait' | 'landscape';
  };
  sessionName?: string;
  orientation?: 'portrait' | 'landscape';
  showControls?: boolean;
}

export const StudentIDCard: React.FC<StudentIDCardProps> = ({
  student,
  profile,
  studentClass,
  settings,
  sessionName = '2026-2027',
  orientation: propOrientation,
  showControls = false
}) => {
  const activeOrientation = propOrientation || settings.id_card_orientation || 'portrait';
  const [internalOrientation, setInternalOrientation] = useState<'portrait' | 'landscape'>(activeOrientation);
  const orientation = showControls ? internalOrientation : activeOrientation;
  const [imgError, setImgError] = useState(false);

  // Fallback high-contrast student avatar SVG
  const defaultAvatarSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%23047857"><circle cx="50" cy="35" r="22" fill="%23d1fae5"/><path d="M50 40 C38 40 30 31 30 20 C30 9 39 0 50 0 C61 0 70 9 70 20 C70 31 62 40 50 40 Z" fill="%23065f46" transform="translate(0, 15)"/><path d="M15 92 C15 72 32 60 50 60 C68 60 85 72 85 92 Z" fill="%23047857"/><polygon points="46,65 54,65 52,80 48,80" fill="%23f59e0b"/><polygon points="43,65 57,65 50,72" fill="%23b45309"/></svg>`;

  const photoSrc = (!imgError && student?.photo_url) ? student.photo_url : defaultAvatarSvg;

  return (
    <div className="w-full flex flex-col items-center">
      {/* Admin-only Orientation Switcher */}
      {showControls && (
        <div className="no-print flex items-center justify-center gap-2 mb-6 p-1.5 bg-slate-100/90 backdrop-blur rounded-2xl border border-slate-200/80 shadow-inner">
          <button
            type="button"
            onClick={() => setInternalOrientation('portrait')}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
              orientation === 'portrait'
                ? 'bg-white text-emerald-800 shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <div className="w-3.5 h-5 rounded-[3px] border-2 border-current flex flex-col items-center justify-between p-0.5">
              <div className="w-1.5 h-0.5 bg-current rounded-full" />
              <div className="w-2 h-2 rounded-full border border-current" />
            </div>
            <span>खड़ा (Portrait)</span>
          </button>

          <button
            type="button"
            onClick={() => setInternalOrientation('landscape')}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
              orientation === 'landscape'
                ? 'bg-white text-emerald-800 shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <div className="w-5 h-3.5 rounded-[3px] border-2 border-current flex items-center justify-between p-0.5">
              <div className="w-2 h-2 rounded-full border border-current" />
              <div className="w-1.5 h-1.5 bg-current/40 rounded-sm" />
            </div>
            <span>पड़ा (Landscape)</span>
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 1. PORTRAIT / खड़ा ORIENTATION (CR80 Vertical - 54mm x 86mm ratio) */}
      {/* ===================================================================== */}
      {orientation === 'portrait' ? (
        <div 
          className="print-container relative w-full max-w-[285px] rounded-3xl bg-white border-2 border-emerald-900/90 shadow-[0_16px_40px_rgba(4,120,87,0.15),0_2px_8px_rgba(0,0,0,0.06)] overflow-hidden select-none transition-all flex flex-col justify-between"
          style={{ height: '450px' }}
        >
          {/* Realistic Lanyard Slot / Punch Hole at Top */}
          <div className="pt-2 pb-1 bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-900 flex justify-center items-center">
            <div className="w-14 h-2.5 rounded-full bg-slate-900/60 border border-emerald-500/40 shadow-inner" />
          </div>

          {/* School Header Banner */}
          <div className="relative bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white px-3.5 py-3 text-center border-b-2 border-amber-400">
            {/* Subtle Gold Header Texture Wave */}
            <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#fbbf24_1px,transparent_1px)] [background-size:8px_8px]" />

            <div className="relative z-10 flex items-center justify-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center font-black shadow-md border border-amber-300 shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="text-left min-w-0 flex-1">
                <h4 className="font-extrabold text-[10.5px] uppercase tracking-tight leading-tight text-white drop-shadow-sm line-clamp-2">
                  {settings.name}
                </h4>
                <p className="text-[8px] font-semibold text-amber-300 leading-tight">
                  {settings.affiliation_no}
                </p>
                <p className="text-[7.5px] text-emerald-200/90 leading-none mt-0.5">
                  विद्ययाऽमृतमश्नुते • ESTD. 1998
                </p>
              </div>
            </div>

            <div className="mt-2 inline-block px-3 py-0.5 rounded-full bg-amber-400/95 text-emerald-950 text-[9px] font-black uppercase tracking-widest shadow-sm">
              Student Identity Card
            </div>
          </div>

          {/* Card Body with Guilloche Security Texture & Watermark */}
          <div className="relative flex-1 p-4 bg-gradient-to-b from-slate-50 via-white to-emerald-50/40 flex flex-col items-center">
            {/* Guilloche Security Wave Lines (Anti-Counterfeiting Pattern) */}
            <svg className="absolute inset-0 w-full h-full opacity-[0.09] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="guilloche-p" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M0,15 C7,5 23,25 30,15 M0,0 C7,10 23,-10 30,0 M0,30 C7,40 23,20 30,30" fill="none" stroke="#047857" strokeWidth="0.75"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#guilloche-p)"/>
            </svg>

            {/* Central Watermark Crest */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.06] pointer-events-none">
              <div className="w-48 h-48 rounded-full border-8 border-emerald-800 flex flex-col items-center justify-center p-2 text-center">
                <GraduationCap className="w-20 h-20 text-emerald-900" />
                <span className="text-[10px] font-black tracking-widest text-emerald-950 mt-1">SVM SCHOOL</span>
              </div>
            </div>

            {/* Student Photo with Security Frame & Hologram Stamp */}
            <div className="relative z-10 mt-1 mb-2.5">
              <div className="w-24 h-28 rounded-2xl overflow-hidden border-2 border-emerald-700 shadow-md p-1 bg-white">
                <img
                  src={photoSrc}
                  alt={student.full_name}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>

              {/* Realistic Security Hologram Foil Badge */}
              <div 
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full border-2 border-amber-300 shadow-lg flex items-center justify-center text-amber-950 font-black text-[7px] leading-tight select-none"
                style={{
                  background: 'conic-gradient(from 180deg at 50% 50%, #fef08a 0deg, #6ee7b7 72deg, #93c5fd 144deg, #f472b6 216deg, #fef08a 288deg, #fbbf24 360deg)'
                }}
                title="Security Hologram Authenticated"
              >
                <div className="w-6 h-6 rounded-full bg-white/40 backdrop-blur-xs flex flex-col items-center justify-center">
                  <Sparkles className="w-3 h-3 text-amber-800" />
                  <span className="text-[5.5px] font-black leading-none text-slate-800">SECURE</span>
                </div>
              </div>
            </div>

            {/* Student Name & Class Pill */}
            <div className="relative z-10 text-center w-full">
              <h3 className="text-sm font-extrabold text-slate-900 tracking-tight leading-tight">
                {student.full_name}
              </h3>
              <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100/90 border border-emerald-300 text-emerald-900 text-[10px] font-bold">
                <span>CLASS: {studentClass?.name} - {studentClass?.section}</span>
                <span>•</span>
                <span>ROLL: {profile.roll_no}</span>
              </div>
            </div>

            {/* Student Metadata Table */}
            <div className="relative z-10 w-full mt-3 px-1 space-y-1.5 text-[11px] text-slate-700">
              <div className="flex justify-between items-center py-0.5 border-b border-slate-200/70">
                <span className="text-[10px] text-slate-500 font-medium">Admission No:</span>
                <span className="font-mono font-bold text-slate-900 text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                  {profile.admission_no}
                </span>
              </div>

              <div className="flex justify-between items-center py-0.5 border-b border-slate-200/70">
                <span className="text-[10px] text-slate-500 font-medium">Father's Name:</span>
                <span className="font-bold text-slate-800 text-[10.5px]">
                  {profile.father_name}
                </span>
              </div>

              <div className="flex justify-between items-center py-0.5 border-b border-slate-200/70">
                <span className="text-[10px] text-slate-500 font-medium">Emergency Contact:</span>
                <span className="font-mono font-bold text-emerald-800 text-[10.5px]">
                  +91 {profile.parent_phone}
                </span>
              </div>

              <div className="flex justify-between items-center py-0.5">
                <span className="text-[10px] text-slate-500 font-medium">Blood Group:</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[10px] font-black">
                  <Droplet className="w-2.5 h-2.5 fill-red-600 text-red-600" />
                  <span>{profile.blood_group || 'O+'}</span>
                </span>
              </div>
            </div>

            {/* QR Code & Principal Digital Signature Section */}
            <div className="relative z-10 w-full mt-3 pt-2 border-t border-slate-200 flex justify-between items-end">
              {/* Official QR Code */}
              <div className="flex flex-col items-center">
                <div className="p-1 bg-white border border-slate-300 rounded-lg shadow-xs">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=56x56&data=SVM-STUDENT:${profile.admission_no}`}
                    alt="QR Verification"
                    className="w-12 h-12"
                  />
                </div>
                <span className="text-[7px] text-slate-400 font-mono mt-0.5">SCAN TO VERIFY</span>
              </div>

              {/* Principal Signature & Stamp */}
              <div className="text-right flex flex-col items-end">
                <div className="relative">
                  <img
                    src={PRINCIPAL_SIGNATURE_DATA_URL}
                    alt="Principal Digital Signature"
                    className="h-8 object-contain"
                  />
                  {/* Circular Official Seal Stamp */}
                  <div className="absolute -top-1 -left-4 w-9 h-9 rounded-full border border-red-600/70 opacity-60 flex items-center justify-center rotate-[-15deg] pointer-events-none">
                    <span className="text-[5.5px] font-black text-red-700 leading-none text-center">SVM<br/>SEAL</span>
                  </div>
                </div>
                <span className="text-[9px] font-bold text-slate-800 border-t border-slate-400 pt-0.5 mt-0.5 block">
                  Principal Signature
                </span>
              </div>
            </div>
          </div>

          {/* Card Footer Bar */}
          <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-emerald-100 px-3 py-1.5 text-[8.5px] flex justify-between items-center border-t border-amber-400/80">
            <span className="font-semibold text-amber-300">Session: {sessionName}</span>
            <span className="text-slate-300 truncate max-w-[180px]">{settings.address || 'Civil Lines, Delhi'}</span>
          </div>
        </div>
      ) : (
        /* ===================================================================== */
        /* 2. LANDSCAPE / पड़ा ORIENTATION (CR80 Horizontal - 86mm x 54mm ratio) */
        /* ===================================================================== */
        <div 
          className="print-container relative w-full max-w-[460px] rounded-3xl bg-white border-2 border-emerald-900/90 shadow-[0_20px_50px_rgba(4,120,87,0.18),0_2px_8px_rgba(0,0,0,0.06)] overflow-hidden select-none transition-all flex flex-col justify-between"
          style={{ minHeight: '290px' }}
        >
          {/* Lanyard Slot at top center */}
          <div className="pt-1.5 pb-0.5 bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-900 flex justify-center items-center">
            <div className="w-14 h-2 rounded-full bg-slate-900/60 border border-emerald-500/40 shadow-inner" />
          </div>

          {/* School Header Banner */}
          <div className="relative bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white px-4 py-2 border-b-2 border-amber-400 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-400 text-emerald-950 flex items-center justify-center font-black shadow-sm shrink-0">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-extrabold text-[12px] uppercase tracking-wide leading-tight text-white drop-shadow-sm">
                  {settings.name}
                </h4>
                <p className="text-[8px] font-semibold text-amber-300 leading-tight">
                  {settings.affiliation_no} • विद्ययाऽमृतमश्नुते
                </p>
              </div>
            </div>

            <div className="px-2.5 py-0.5 rounded-full bg-amber-400/95 text-emerald-950 text-[8.5px] font-black uppercase tracking-wider shadow-xs">
              Student ID
            </div>
          </div>

          {/* Card Body with Guilloche Texture */}
          <div className="relative flex-1 p-3.5 bg-gradient-to-br from-slate-50 via-white to-emerald-50/50 flex gap-4 items-center">
            {/* Guilloche Security Wave Lines */}
            <svg className="absolute inset-0 w-full h-full opacity-[0.09] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="guilloche-l" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M0,15 C7,5 23,25 30,15 M0,0 C7,10 23,-10 30,0 M0,30 C7,40 23,20 30,30" fill="none" stroke="#047857" strokeWidth="0.75"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#guilloche-l)"/>
            </svg>

            {/* Central Watermark Crest */}
            <div className="absolute right-12 top-1/2 -translate-y-1/2 opacity-[0.06] pointer-events-none">
              <GraduationCap className="w-40 h-40 text-emerald-900" />
            </div>

            {/* Left Column: Photo + QR Code + Hologram */}
            <div className="relative z-10 flex flex-col items-center shrink-0">
              <div className="relative">
                <div className="w-20 h-24 rounded-xl overflow-hidden border-2 border-emerald-700 shadow-md p-0.5 bg-white">
                  <img
                    src={photoSrc}
                    alt={student.full_name}
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>

                {/* Hologram Foil */}
                <div 
                  className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full border border-amber-300 shadow-md flex items-center justify-center"
                  style={{
                    background: 'conic-gradient(from 180deg at 50% 50%, #fef08a 0deg, #6ee7b7 72deg, #93c5fd 144deg, #f472b6 216deg, #fef08a 288deg, #fbbf24 360deg)'
                  }}
                  title="Official Hologram"
                >
                  <Sparkles className="w-3 h-3 text-amber-900" />
                </div>
              </div>

              <div className="mt-2 text-center">
                <span className="font-mono text-[9px] font-extrabold text-emerald-900 bg-emerald-100/90 px-1.5 py-0.5 rounded border border-emerald-300">
                  {profile.admission_no}
                </span>
              </div>
            </div>

            {/* Right Column: Detailed Info Grid */}
            <div className="relative z-10 flex-1 space-y-1 text-slate-800 text-[11px]">
              <div>
                <h3 className="text-sm font-black text-slate-900 leading-tight">
                  {student.full_name}
                </h3>
                <div className="inline-flex items-center gap-1.5 mt-0.5 px-2 py-0.2 rounded-md bg-emerald-800 text-amber-300 text-[9.5px] font-bold">
                  <span>CLASS: {studentClass?.name} - {studentClass?.section}</span>
                  <span>•</span>
                  <span>ROLL: {profile.roll_no}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 pt-1 text-[10.5px]">
                <div>
                  <span className="text-[9.5px] text-slate-500 block">Father's Name</span>
                  <span className="font-bold text-slate-800">{profile.father_name}</span>
                </div>

                <div>
                  <span className="text-[9.5px] text-slate-500 block">Blood Group</span>
                  <span className="font-black text-red-600 inline-flex items-center gap-0.5">
                    <Droplet className="w-2.5 h-2.5 fill-red-600 text-red-600" />
                    {profile.blood_group || 'O+'}
                  </span>
                </div>

                <div>
                  <span className="text-[9.5px] text-slate-500 block">Emergency Phone</span>
                  <span className="font-mono font-bold text-emerald-800">+91 {profile.parent_phone}</span>
                </div>

                <div>
                  <span className="text-[9.5px] text-slate-500 block">Valid Session</span>
                  <span className="font-bold text-slate-700">{sessionName}</span>
                </div>
              </div>

              {/* QR and Principal Signature Row */}
              <div className="pt-2 border-t border-slate-200/90 flex justify-between items-end">
                <div className="flex items-center gap-1.5">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=40x40&data=SVM-STUDENT:${profile.admission_no}`}
                    alt="QR"
                    className="w-8 h-8 rounded border border-slate-300"
                  />
                  <span className="text-[7.5px] text-slate-400 font-mono leading-tight">VERIFIED<br/>CR80 ID</span>
                </div>

                <div className="text-right flex flex-col items-end">
                  <div className="relative">
                    <img
                      src={PRINCIPAL_SIGNATURE_DATA_URL}
                      alt="Signature"
                      className="h-6 object-contain"
                    />
                    {/* Circular Official Seal Stamp */}
                    <div className="absolute -top-1 -left-3 w-8 h-8 rounded-full border border-red-600/70 opacity-60 flex items-center justify-center rotate-[-15deg] pointer-events-none">
                      <span className="text-[5px] font-black text-red-700 leading-none text-center">SVM<br/>SEAL</span>
                    </div>
                  </div>
                  <span className="text-[8px] font-bold text-slate-800 block border-t border-slate-400 pt-0.5">
                    Principal Signature
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card Footer Bar */}
          <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-emerald-200 px-4 py-1 text-[8px] flex justify-between items-center border-t border-amber-400/80">
            <span className="font-bold text-amber-300">{settings.name} • DIGITAL VERIFIED ID CARD</span>
            <span>Helpline: {settings.phone || '+91 9876543210'}</span>
          </div>
        </div>
      )}
    </div>
  );
};
