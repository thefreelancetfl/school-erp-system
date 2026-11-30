import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Send, 
  CheckCircle2, 
  Compass,
  Sparkles
} from 'lucide-react';
import { SchoolSettings } from '../../types';
import { sendContactInquiryWhatsApp } from '../../utils/whatsapp';

interface ContactPageProps {
  settings: SchoolSettings;
  onNavigate: (tab: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ settings }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.message) {
      alert('Please fill your name, phone number, and message.');
      return;
    }

    sendContactInquiryWhatsApp(settings.whatsapp_number, formData);
    setSubmitted(true);
  };

  return (
    <div className="relative overflow-hidden space-y-12 pb-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      {/* Apple Keynote Ambient Flares */}
      <div className="apple-flare-blue -top-24 left-1/3 w-[450px] h-[450px] opacity-60" />
      <div className="apple-flare-emerald top-64 right-1/4 w-[400px] h-[400px] opacity-50" />

      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/80 text-blue-700 text-xs font-semibold border border-blue-200/50">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Always Here to Help</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Contact School Desk
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
          Reach out for admissions, transfer certificates, fee queries, or campus visits.
        </p>
      </div>

      {/* Quick Contact Chips - Apple Double Shadow */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div className="apple-card p-5 space-y-1.5">
          <div className="w-8 h-8 rounded-xl bg-blue-100/80 text-blue-700 flex items-center justify-center">
            <Phone className="w-4 h-4" />
          </div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">Phone</div>
          <div className="font-bold text-slate-800 truncate">{settings.phone}</div>
        </div>

        <div className="apple-card p-5 space-y-1.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-100/80 text-indigo-700 flex items-center justify-center">
            <Mail className="w-4 h-4" />
          </div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">Email</div>
          <div className="font-bold text-slate-800 truncate">{settings.email}</div>
        </div>

        <div className="apple-card p-5 space-y-1.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">Visiting Hours</div>
          <div className="font-bold text-slate-800">8:00 AM - 3:00 PM</div>
        </div>

        <div className="apple-card p-5 space-y-1.5">
          <div className="w-8 h-8 rounded-xl bg-purple-100/80 text-purple-700 flex items-center justify-center">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">Campus</div>
          <div className="font-bold text-slate-800 truncate">New Delhi</div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* WhatsApp Form */}
        <div className="md:col-span-7 apple-card p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Direct WhatsApp Desk</h2>
            <p className="text-xs text-slate-500 mt-0.5">Connects with Principal & Administration (+{settings.whatsapp_number}).</p>
          </div>

          {submitted && (
            <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Message sent to School WhatsApp!</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={formData.fullName}
                  onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
                />
              </div>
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Email (Optional)</label>
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Subject</label>
                <select
                  value={formData.subject}
                  onChange={e => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200/90 text-sm bg-white/90 focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[44px] shadow-inner"
                >
                  <option value="Admission Inquiry">Admission Inquiry</option>
                  <option value="Fee & Dues">Fee & Dues</option>
                  <option value="Transport Facility">Transport Facility</option>
                  <option value="Transfer Certificate">Transfer Certificate (TC)</option>
                  <option value="General Query">General Query</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Message *</label>
              <textarea
                required
                rows={3}
                placeholder="How can we assist you?"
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
              <span>Send Message to WhatsApp</span>
            </button>
          </form>
        </div>

        {/* Location Info Card */}
        <div className="md:col-span-5 space-y-5">
          <div className="apple-card p-6 space-y-3.5 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <Compass className="w-4 h-4 text-blue-600" />
              <span>GPS Geofenced Campus</span>
            </h3>
            <div className="space-y-2 text-slate-600 divide-y divide-slate-100">
              <div className="flex justify-between pt-1">
                <span>Latitude</span>
                <span className="font-mono text-slate-800">{settings.latitude}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span>Longitude</span>
                <span className="font-mono text-slate-800">{settings.longitude}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span>Geofence Radius</span>
                <span className="font-bold text-emerald-600">{settings.geofence_radius_m}m</span>
              </div>
            </div>
          </div>

          <div className="apple-card p-6 space-y-2 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm">School Address</h3>
            <p className="text-slate-600 leading-relaxed">{settings.address}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
