import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Send, 
  CheckCircle2, 
  Compass,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { SchoolSettings } from '../../types';
import { sendContactInquiryWhatsApp } from '../../utils/whatsapp';
import { useLanguage } from '../../context/LanguageContext';

interface ContactPageProps {
  settings: SchoolSettings;
  onNavigate: (tab: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ settings }) => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: 'Admission Inquiry',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.message) {
      alert(language === 'hi' ? 'कृपया अपना नाम, मोबाइल नंबर और संदेश दर्ज करें।' : 'Please fill your name, phone number, and message.');
      return;
    }

    sendContactInquiryWhatsApp(settings.whatsapp_number, formData);
    setSubmitted(true);
  };

  const SUBJECT_OPTIONS = [
    { value: 'Admission Inquiry', labelEn: 'Admission Inquiry', labelHi: 'प्रवेश पूछताछ (Admission Inquiry)' },
    { value: 'Fee & Dues', labelEn: 'Fee & Dues Inquiry', labelHi: 'शुल्क व बकाया जानकारी (Fee & Dues)' },
    { value: 'Transport Facility', labelEn: 'School Bus / Transport', labelHi: 'स्कूल बस / परिवहन सुविधा' },
    { value: 'Transfer Certificate', labelEn: 'Transfer Certificate (TC)', labelHi: 'स्थानांतरण प्रमाण पत्र (TC)' },
    { value: 'General Query', labelEn: 'General Campus Query', labelHi: 'सामान्य पूछताछ' }
  ];

  return (
    <div className="relative overflow-hidden space-y-12 pb-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      {/* Apple Keynote Ambient Flares */}
      <div className="apple-flare-blue -top-24 left-1/3 w-[450px] h-[450px] opacity-60" />
      <div className="apple-flare-emerald top-64 right-1/4 w-[400px] h-[400px] opacity-50" />

      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/80 text-blue-700 text-xs font-semibold border border-blue-200/50">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{language === 'hi' ? 'आपकी सहायता के लिए सदैव तत्पर' : 'Always Here to Help'}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          {language === 'hi' ? 'स्कूल संपर्क डेस्क' : 'Contact School Desk'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
          {language === 'hi' 
            ? 'नवीन प्रवेश, टीसी, शुल्क पूछताछ या कैंपस भ्रमण हेतु सीधे संपर्क करें।' 
            : 'Reach out for admissions, transfer certificates, fee queries, or campus visits.'}
        </p>
      </div>

      {/* Quick Contact Chips - Apple Double Shadow */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div className="apple-card p-5 space-y-1.5">
          <div className="w-8 h-8 rounded-xl bg-blue-100/80 text-blue-700 flex items-center justify-center">
            <Phone className="w-4 h-4" />
          </div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">{language === 'hi' ? 'फोन' : 'Phone'}</div>
          <div className="font-bold text-slate-800 truncate">{settings.phone}</div>
        </div>

        <div className="apple-card p-5 space-y-1.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-100/80 text-indigo-700 flex items-center justify-center">
            <Mail className="w-4 h-4" />
          </div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">{language === 'hi' ? 'ईमेल' : 'Email'}</div>
          <div className="font-bold text-slate-800 truncate">{settings.email}</div>
        </div>

        <div className="apple-card p-5 space-y-1.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">{language === 'hi' ? 'मिलने का समय' : 'Visiting Hours'}</div>
          <div className="font-bold text-slate-800">8:00 AM - 3:00 PM</div>
        </div>

        <div className="apple-card p-5 space-y-1.5">
          <div className="w-8 h-8 rounded-xl bg-purple-100/80 text-purple-700 flex items-center justify-center">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">{language === 'hi' ? 'परिसर' : 'Campus'}</div>
          <div className="font-bold text-slate-800 truncate">New Delhi</div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* WhatsApp Form */}
        <div className="md:col-span-7 apple-card p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {language === 'hi' ? 'सीधा व्हाट्सएप सहायता डेस्क' : 'Direct WhatsApp Desk'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'hi' ? `प्रधानाचार्य एवं प्रबंधन से सीधा संपर्क (+${settings.whatsapp_number})` : `Connects with Principal & Administration (+${settings.whatsapp_number}).`}
            </p>
          </div>

          {submitted && (
            <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {language === 'hi' ? 'संदेश स्कूल व्हाट्सएप पर भेज दिया गया है!' : 'Message sent to School WhatsApp!'}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'आपका पूरा नाम *' : 'Your Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={language === 'hi' ? 'पूरा नाम दर्ज करें' : 'Full name'}
                  value={formData.fullName}
                  onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
                />
              </div>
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'ईमेल (वैकल्पिक)' : 'Email (Optional)'}
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  {language === 'hi' ? 'विषय (Subject)' : 'Subject'}
                </label>
                <select
                  value={formData.subject}
                  onChange={e => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner font-medium"
                >
                  {SUBJECT_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {language === 'hi' ? opt.labelHi : opt.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                {language === 'hi' ? 'संदेश / विवरण *' : 'Message *'}
              </label>
              <textarea
                required
                rows={3}
                placeholder={language === 'hi' ? 'हम आपकी किस प्रकार सहायता कर सकते हैं?' : 'How can we assist you?'}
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
              <span>{language === 'hi' ? 'व्हाट्सएप पर संदेश भेजें' : 'Send Message to WhatsApp'}</span>
            </button>
          </form>
        </div>

        {/* Location Info Card */}
        <div className="md:col-span-5 space-y-5">
          <div className="apple-card p-6 space-y-3.5 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <Compass className="w-4 h-4 text-blue-600" />
              <span>{language === 'hi' ? 'जीपीएस जियोफेन्स्ड कैंपस' : 'GPS Geofenced Campus'}</span>
            </h3>
            <div className="space-y-2 text-slate-600 divide-y divide-slate-100">
              <div className="flex justify-between pt-1">
                <span>{language === 'hi' ? 'अक्षांश (Latitude)' : 'Latitude'}</span>
                <span className="font-mono text-slate-800">{settings.latitude}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span>{language === 'hi' ? 'देशांतर (Longitude)' : 'Longitude'}</span>
                <span className="font-mono text-slate-800">{settings.longitude}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span>{language === 'hi' ? 'जियोफेंस परिधि' : 'Geofence Radius'}</span>
                <span className="font-bold text-emerald-600">{settings.geofence_radius_m}m</span>
              </div>
            </div>
          </div>

          <div className="apple-card p-6 space-y-3 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm">
              {language === 'hi' ? 'स्कूल का आधिकारिक पता' : 'School Address'}
            </h3>
            <p className="text-slate-600 leading-relaxed">{settings.address}</p>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.name + ' ' + settings.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 pt-2 text-blue-600 hover:text-blue-800 font-bold"
            >
              <MapPin className="w-4 h-4" />
              <span>{language === 'hi' ? 'गूगल मैप्स पर दिशा निर्देश देखें' : 'Get Directions on Google Maps'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
