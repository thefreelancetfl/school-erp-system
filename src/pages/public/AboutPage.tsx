import React from 'react';
import { 
  GraduationCap, 
  Target, 
  Eye, 
  CheckCircle, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { SchoolSettings } from '../../types';

interface AboutPageProps {
  settings: SchoolSettings;
  onNavigate: (tab: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ settings, onNavigate }) => {
  return (
    <div className="relative overflow-hidden space-y-12 pb-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      {/* Apple Keynote Ambient Flares */}
      <div className="apple-flare-blue -top-20 left-1/3 w-[450px] h-[450px] opacity-60" />
      <div className="apple-flare-purple top-60 right-1/4 w-[400px] h-[400px] opacity-50" />

      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/80 text-blue-700 text-xs font-semibold border border-blue-200/50">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Serving Excellence Since 1995</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          About Our Institution
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
          CBSE Senior Secondary School with an enduring tradition of academic brilliance and values.
        </p>
      </div>

      {/* Legacy Card */}
      <div className="apple-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            Our Foundation
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Three Decades of Value-Based Education
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Established in 1995, {settings.name} provides comprehensive K-12 education affiliated with the Central Board of Secondary Education (CBSE), New Delhi. Our curriculum balances scientific curiosity, digital literacy, and cultural integrity.
          </p>
          <div className="space-y-2 pt-2 text-xs text-slate-700">
            {[
              'CBSE Affiliated up to Class XII (Science, Commerce & Humanities)',
              '1:25 Teacher-to-Student Ratio for Personalized Mentorship',
              'Integrated Sports, NCC, Scouts, Robotics & Cultural Clubs',
              'Zero-Cost Modern Cloud ERP with Direct UPI Fee Collection'
            ].map((pt, i) => (
              <div key={i} className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative rounded-3xl overflow-hidden shadow-lg border border-slate-200/80">
            <img
              src="https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800&auto=format&fit=crop&q=80"
              alt="School Building"
              className="w-full h-80 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-5">
              <div className="text-white text-xs">
                <p className="font-bold text-sm">5-Acre Smart Green Campus</p>
                <p className="text-slate-300">{settings.address}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vision & Mission Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="apple-card p-6 sm:p-8 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md">
            <Eye className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Our Vision</h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            To be a leading center of educational excellence where every child builds ethical character, intellectual acumen, and the courage to lead and serve humanity.
          </p>
        </div>

        <div className="apple-card p-6 sm:p-8 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-md">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Our Mission</h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            To provide student-centric experiential learning aligned with the National Education Policy (NEP 2020), nurturing sportsmanship, scientific temper, and digital readiness.
          </p>
        </div>
      </div>

      {/* CTA Box */}
      <div className="apple-card p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Admissions Open for 2026-27</h3>
          <p className="text-xs text-slate-500">Apply for Nursery to Class XI online with direct WhatsApp verification.</p>
        </div>
        <button
          onClick={() => onNavigate('admissions')}
          className="apple-btn-primary flex items-center gap-2 px-5 py-2.5 text-white font-semibold text-xs min-h-[42px]"
        >
          <span>Online Admission</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
