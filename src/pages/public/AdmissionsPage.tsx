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
import { useLanguage } from '../../context/LanguageContext';

interface AdmissionsPageProps {
  settings: SchoolSettings;
  onNavigate: (tab: string) => void;
}

export const AdmissionsPage: React.FC<AdmissionsPageProps> = ({ settings }) => {
  const { language } = useLanguage();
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
      alert(language === 'hi' ? 'कृपया छात्र का नाम, अभिभावक का नाम व मोबाइल नंबर दर्ज करें।' : 'Please fill student name, parent name, and phone.');
      return;
    }

    sendAdmissionInquiryWhatsApp(settings.whatsapp_number, formData);
    setSubmitted(true);
  };

  const ALL_CLASSES = [
    'Nursery', 'LKG', 'UKG',
    'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
    'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
    'Class 11 (Science)', 'Class 11 (Commerce)', 'Class 11 (Arts)',
    'Class 12 (Science)', 'Class 12 (Commerce)', 'Class 12 (Arts)'
  ];

  return (
    <div className="relative overflow-hidden space-y-12 pb-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      {/* Apple Ambient Flares */}
      <div className="apple-flare-blue -top-24 left-1/4 w-[450px] h-[450px] opacity-60" />
      <div className="apple-flare-purple top-72 right-1/4 w-[400px] h-[400px] opacity-50" />

      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/80 text-blue-700 text-xs font-semibold border border-blue-200/50">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{language === 'hi' ? 'शैक्षणिक सत्र 2026-2027' : 'Academic Session 2026-2027'}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          {language === 'hi' ? 'प्रवेश प्रारंभ 2026-27' : 'Admissions Open 2026-27'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
          {language === 'hi' 
            ? 'नर्सरी से 12वीं तक • सीबीएसई मान्यता प्राप्त • योग्यता एवं सर्वांगीण विकास आधारित प्रवेश' 
            : 'Nursery to Class XII • CBSE Board • Merit-based and holistic admission process.'}
        </p>
      </div>

      {/* 4 Steps - Apple Pill Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        {[
          { step: '01', title: language === 'hi' ? 'पूछताछ' : 'Inquiry', desc: language === 'hi' ? 'ऑनलाइन आवेदन फॉर्म' : 'Online inquiry form' },
          { step: '02', title: language === 'hi' ? 'कैंपस विजिट' : 'Campus Visit', desc: language === 'hi' ? 'काउंसलर से परामर्श' : 'Meet counselor' },
          { step: '03', title: language === 'hi' ? 'दस्तावेज सत्यापन' : 'Verification', desc: language === 'hi' ? 'अभिलेख व पूर्व रिपोर्ट' : 'Document verification' },
          { step: '04', title: language === 'hi' ? 'दाखिला व आईडी' : 'Admission', desc: language === 'hi' ? 'ईआरपी नामांकन' : 'ERP enrollment' }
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
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {language === 'hi' ? 'प्रवेश ऑनलाइन पूछताछ फॉर्म' : 'Admission Inquiry'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'hi' ? 'सीधे स्कूल के आधिकारिक व्हाट्सएप डेस्क पर प्रेषित।' : 'Pre-fills directly into School WhatsApp desk.'}
            </p>
          </div>

          {submitted && (
            <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {language === 'hi' 
                  ? 'पूछताछ स्कूल व्हाट्सएप पर भेज दी गई है! हमारा कार्यालय शीघ्र संपर्क करेगा।' 
                  : 'Inquiry sent to School WhatsApp! Our team will contact you shortly.'}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'छात्र का नाम *' : 'Student Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={language === 'hi' ? 'उदा. आरव शर्मा' : 'e.g. Aarav Sharma'}
                  value={formData.studentName}
                  onChange={e => setFormData({ ...formData, studentName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'माता/पिता का नाम *' : 'Parent Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={language === 'hi' ? 'उदा. दिनेश शर्मा' : 'e.g. Dinesh Sharma'}
                  value={formData.parentName}
                  onChange={e => setFormData({ ...formData, parentName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'व्हाट्सएप मोबाइल नंबर *' : 'WhatsApp Mobile *'}
                </label>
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
                <label className="block font-semibold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'किस कक्षा में प्रवेश चाहिए *' : 'Class Applying For *'}
                </label>
                <select
                  value={formData.applyingClass}
                  onChange={e => setFormData({ ...formData, applyingClass: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner font-medium"
                >
                  {ALL_CLASSES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                {language === 'hi' ? 'पूर्व विद्यालय (यदि कोई हो)' : 'Previous School (Optional)'}
              </label>
              <input
                type="text"
                placeholder={language === 'hi' ? 'पूर्व स्कूल का नाम' : 'Name of previous school'}
                value={formData.previousSchool}
                onChange={e => setFormData({ ...formData, previousSchool: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                {language === 'hi' ? 'संदेश / विशेष प्रश्न' : 'Message / Questions'}
              </label>
              <textarea
                rows={3}
                placeholder={language === 'hi' ? 'परिवहन, पाठ्यक्रम, विषय या अन्य संबंधित कोई प्रश्न...' : 'Specific queries regarding transport, syllabus, etc.'}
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
              <span>
                {language === 'hi' ? `व्हाट्सएप पर भेजें (+${settings.whatsapp_number})` : `Send via WhatsApp (+${settings.whatsapp_number})`}
              </span>
            </button>
          </form>
        </div>

        {/* Requirements Card */}
        <div className="md:col-span-5 space-y-5">
          <div className="apple-card p-6 space-y-3.5 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>{language === 'hi' ? 'आयु सीमा मानदंड (31 मार्च 2026 तक)' : 'Age Criteria (As on 31 March 2026)'}</span>
            </h3>
            <div className="space-y-2 text-slate-600 divide-y divide-slate-100">
              <div className="flex justify-between pt-1">
                <span>{language === 'hi' ? 'नर्सरी' : 'Nursery'}</span>
                <span className="font-bold text-slate-800">{language === 'hi' ? '3+ वर्ष' : '3+ Years'}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span>{language === 'hi' ? 'कक्षा 1' : 'Class 1'}</span>
                <span className="font-bold text-slate-800">{language === 'hi' ? '6+ वर्ष' : '6+ Years'}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span>{language === 'hi' ? 'कक्षा 6' : 'Class 6'}</span>
                <span className="font-bold text-slate-800">{language === 'hi' ? '10+ वर्ष' : '10+ Years'}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span>{language === 'hi' ? 'कक्षा 9' : 'Class 9'}</span>
                <span className="font-bold text-slate-800">{language === 'hi' ? '13+ वर्ष' : '13+ Years'}</span>
              </div>
            </div>
          </div>

          <div className="apple-card p-6 space-y-3 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>{language === 'hi' ? 'प्रवेश हेतु आवश्यक दस्तावेज' : 'Required Documents'}</span>
            </h3>
            <ul className="space-y-2 text-slate-600">
              <li>• {language === 'hi' ? 'नगर निगम जन्म प्रमाण पत्र (मूल प्रति)' : 'Municipal Birth Certificate (Original)'}</li>
              <li>• {language === 'hi' ? 'स्थानांतरण प्रमाण पत्र (पूर्व स्कूल से TC)' : 'Transfer Certificate (TC from previous school)'}</li>
              <li>• {language === 'hi' ? 'पूर्व कक्षा का अंकपत्र / प्रगति पत्र' : 'Previous Academic Report Card / Marksheet'}</li>
              <li>• {language === 'hi' ? 'छात्र एवं अभिभावक के आधार कार्ड की छायाप्रति' : 'Photocopy of Student & Parent Aadhar Cards'}</li>
              <li>• {language === 'hi' ? '4 पासपोर्ट साइज रंगीन फोटो' : '4 Passport-size Photographs'}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
