import React, { useState } from 'react';
import { 
  Send, 
  CheckCircle2, 
  Calendar, 
  FileText,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { SchoolSettings } from '../../types';
import { sendAdmissionInquiryWhatsApp } from '../../utils/whatsapp';

interface AdmissionsPageProps {
  settings: SchoolSettings;
  onNavigate: (tab: string) => void;
}

export const AdmissionsPage: React.FC<AdmissionsPageProps> = ({ settings }) => {
  const [formData, setFormData] = useState({
    studentName: '',
    parentName: '',
    phone: '',
    applyingClass: 'Class 1',
    previousSchool: '',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentName || !formData.phone || !formData.parentName) {
      alert('Please fill student name, parent name, and phone.');
      return;
    }

    sendAdmissionInquiryWhatsApp(settings.whatsapp_number, formData);
    setSubmitted(true);
  };

  return (
    <div className="relative overflow-hidden space-y-12 pb-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      {/* Apple Ambient Flares */}
      <div className="apple-flare-blue -top-24 left-1/4 w-[450px] h-[450px] opacity-60" />
      <div className="apple-flare-purple top-72 right-1/4 w-[400px] h-[400px] opacity-50" />

      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/80 text-blue-700 text-xs font-semibold border border-blue-200/50">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Academic Session 2026-2027</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Admissions Open
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
          Nursery to Class XII • CBSE Board • Merit-based and holistic admission process.
        </p>
      </div>

      {/* 4 Steps - Apple Pill Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        {[
          { step: '01', title: 'Inquiry', desc: 'Online inquiry form' },
          { step: '02', title: 'Campus Visit', desc: 'Meet school counselor' },
          { step: '03', title: 'Verification', desc: 'Document verification' },
          { step: '04', title: 'Admission', desc: 'ERP enrollment' }
        ].map((item, i) => (
          <div key={i} className="apple-card p-4 space-y-1">
            <span className="text-[10px] font-black text-blue-600 uppercase">Step {item.step}</span>
            <div className="font-extrabold text-slate-900 text-sm">{item.title}</div>
            <p className="text-[11px] text-slate-400">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Main Grid: Form & Requirements */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Form Card */}
        <div className="md:col-span-7 apple-card p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Admission Inquiry</h2>
            <p className="text-xs text-slate-500 mt-0.5">Pre-fills directly into School WhatsApp desk.</p>
          </div>

          {submitted && (
            <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Inquiry sent to School WhatsApp! Our team will contact you shortly.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Student Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aarav Sharma"
                  value={formData.studentName}
                  onChange={e => setFormData({ ...formData, studentName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Parent Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dinesh Sharma"
                  value={formData.parentName}
                  onChange={e => setFormData({ ...formData, parentName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">WhatsApp Mobile *</label>
                <input
                  type="tel"
                  required
                  placeholder="10-digit number"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Class Applying For *</label>
                <select
                  value={formData.applyingClass}
                  onChange={e => setFormData({ ...formData, applyingClass: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
                >
                  {['Nursery', 'LKG', 'UKG', 'Class 1', 'Class 2', 'Class 5', 'Class 9', 'Class 10', 'Class 11'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Previous School (Optional)</label>
              <input
                type="text"
                placeholder="Name of previous school"
                value={formData.previousSchool}
                onChange={e => setFormData({ ...formData, previousSchool: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Message / Questions</label>
              <textarea
                rows={3}
                placeholder="Specific queries regarding transport, syllabus, etc."
                value={formData.message}
                onChange={e => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-inner"
              />
            </div>

            <button
              type="submit"
              className="apple-btn-emerald w-full py-3.5 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 min-h-[46px]"
            >
              <Send className="w-4 h-4" />
              <span>Send via WhatsApp (+{settings.whatsapp_number})</span>
            </button>
          </form>
        </div>

        {/* Requirements Card */}
        <div className="md:col-span-5 space-y-5">
          <div className="apple-card p-6 space-y-3.5 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>Age Criteria (As on 31 March 2026)</span>
            </h3>
            <div className="space-y-2 text-slate-600 divide-y divide-slate-100">
              <div className="flex justify-between pt-1">
                <span>Nursery</span>
                <span className="font-bold text-slate-800">3+ Years</span>
              </div>
              <div className="flex justify-between pt-2">
                <span>Class 1</span>
                <span className="font-bold text-slate-800">6+ Years</span>
              </div>
              <div className="flex justify-between pt-2">
                <span>Class 6</span>
                <span className="font-bold text-slate-800">10+ Years</span>
              </div>
              <div className="flex justify-between pt-2">
                <span>Class 9</span>
                <span className="font-bold text-slate-800">13+ Years</span>
              </div>
            </div>
          </div>

          <div className="apple-card p-6 space-y-3 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Required Documents</span>
            </h3>
            <ul className="space-y-1.5 text-slate-600">
              <li>• Municipal Birth Certificate (Original)</li>
              <li>• Transfer Certificate (TC from previous school)</li>
              <li>• Previous Academic Report Card / Marksheet</li>
              <li>• Photocopy of Student & Parent Aadhar Cards</li>
              <li>• 4 Passport-size Photographs</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
