import React from 'react';
import { 
  GraduationCap, 
  ArrowRight, 
  Heart, 
  Bell, 
  Laptop, 
  FlaskConical, 
  Trophy,
  Play,
  Users,
  Award,
  Sparkles,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { Instagram } from '../../components/common/InstagramIcon';
import { SchoolSettings, InstagramPost, HomeworkNotice } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface HomePageProps {
  settings: SchoolSettings;
  instagramPosts: InstagramPost[];
  notices: HomeworkNotice[];
  onNavigate: (tab: string) => void;
  onOpenLogin: () => void;
  onSelectPost: (post: InstagramPost) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  settings,
  instagramPosts,
  notices,
  onNavigate,
  onOpenLogin,
  onSelectPost
}) => {
  const { language } = useLanguage();
  const publicNotices = notices.filter(n => n.type === 'NOTICE');

  return (
    <div className="relative overflow-hidden space-y-16 pb-24">
      {/* Apple Keynote Ambient Flare Backgrounds */}
      <div className="apple-flare-blue -top-24 left-1/4 w-[500px] h-[500px] opacity-70" />
      <div className="apple-flare-purple top-32 right-1/4 w-[450px] h-[450px] opacity-60" />
      <div className="apple-flare-emerald top-96 left-1/3 w-[550px] h-[550px] opacity-50" />

      {/* 1. Hero Section - Apple Keynote Style */}
      <section className="relative pt-12 pb-16 px-4 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto space-y-6">
        {/* Apple Capsule Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 backdrop-blur-xl border border-white/80 shadow-[0_2px_12px_rgba(0,0,0,0.04)] text-slate-800 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>{language === 'hi' ? 'सत्र 2026-2027' : 'Academic Session 2026-2027'}</span>
          <span className="text-slate-300">|</span>
          <span className="text-blue-600 font-bold">{language === 'hi' ? 'प्रवेश प्रारंभ' : 'Admissions Open'}</span>
        </div>

        {/* Hero Title with Apple Iris Gradient */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
          {language === 'hi' ? (
            <>
              उत्कृष्ट शिक्षा। <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
                संस्कारित जीवन।
              </span>
            </>
          ) : (
            <>
              Excellence in Mind. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
                Character for Life.
              </span>
            </>
          )}
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
          {language === 'hi'
            ? `${settings.name} में सीबीएसई पाठ्यक्रम, आधुनिक एसटीईएम रोबोटिक्स एवं खेलकूद के साथ 5 एकड़ का स्मार्ट व हरित परिसर।`
            : `${settings.name} combines rigorous CBSE academics, modern STEM robotics, and sports in a serene 5-acre smart campus.`
          }
        </p>

        {/* Action Buttons - Apple Double Shadow */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigate('admissions')}
            className="apple-btn-primary flex items-center gap-2 px-6 py-3.5 text-white font-semibold text-sm min-h-[46px]"
          >
            <span>{language === 'hi' ? 'ऑनलाइन प्रवेश आवेदन' : 'Apply Online Now'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <button
            onClick={onOpenLogin}
            className="px-6 py-3.5 rounded-2xl bg-white/80 hover:bg-white text-slate-800 font-semibold text-sm border border-slate-200/80 shadow-[0_4px_14px_rgba(0,0,0,0.04)] hover:shadow-md transition-all min-h-[46px]"
          >
            {language === 'hi' ? 'स्कूल ईआरपी पोर्टल' : 'School ERP Portal'}
          </button>
        </div>

        {/* Trust Chips */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>{language === 'hi' ? 'सीबीएसई संबद्ध सीनियर सेकेंडरी' : 'CBSE Affiliated Sr. Secondary'}</span>
          </div>
          <span className="text-slate-300">•</span>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{language === 'hi' ? '100% बोर्ड परीक्षा परिणाम' : '100% Board Pass Record'}</span>
          </div>
          <span className="text-slate-300">•</span>
          <div className="flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <span>{language === 'hi' ? 'बिना अतिरिक्त गेटवे शुल्क' : 'Zero Gateway Fees'}</span>
          </div>
        </div>
      </section>

      {/* 2. Key Metrics - Apple Floating Double Shadow Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { value: '1,500+', label: language === 'hi' ? 'नामांकित छात्र' : 'Enrolled Students', icon: Users, color: 'from-blue-500 to-indigo-600' },
            { value: '100%', label: language === 'hi' ? 'बोर्ड परीक्षा परिणाम' : 'Board Examination Pass', icon: Award, color: 'from-amber-500 to-orange-500' },
            { value: '55+', label: language === 'hi' ? 'अनुभवी शिक्षक' : 'Faculty Members', icon: GraduationCap, color: 'from-emerald-500 to-teal-600' },
            { value: language === 'hi' ? '5 एकड़' : '5 Acres', label: language === 'hi' ? 'स्मार्ट एवं खेल परिसर' : 'Sports & Smart Campus', icon: Trophy, color: 'from-purple-500 to-violet-600' },
          ].map((stat, i) => (
            <div key={i} className="apple-card p-5 text-center sm:text-left space-y-2">
              <div className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${stat.color} flex items-center justify-center text-white shadow-sm mx-auto sm:mx-0`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{stat.value}</div>
                <div className="text-xs font-semibold text-slate-500">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Latest Notice Ticker - macOS Notification Strip */}
      {publicNotices.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="apple-card p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3 overflow-hidden">
              <span className="w-8 h-8 rounded-xl bg-blue-100/80 text-blue-700 flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </span>
              <div className="truncate">
                <span className="font-bold text-slate-900 mr-2">{publicNotices[0].title}</span>
                <span className="text-slate-600 truncate">{publicNotices[0].description}</span>
              </div>
            </div>
            <button
              onClick={() => onNavigate('contact')}
              className="text-blue-600 font-bold shrink-0 hover:text-blue-800 flex items-center gap-1 self-end sm:self-center"
            >
              <span>{language === 'hi' ? 'कार्यालय से संपर्क करें' : 'Contact Office'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* 4. Facilities - Apple Keynote Triple Feature Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {language === 'hi' ? '360° सर्वांगीण विकास के लिए निर्मित' : 'Designed for 360° Growth'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            {language === 'hi' ? 'आधुनिक युवा प्रतिभाओं के लिए विश्वस्तरीय आधारभूत सुविधाएं।' : 'World-class infrastructure for modern young achievers.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: language === 'hi' ? 'इंटरएक्टिव स्मार्ट कक्षाएं' : 'Interactive Smart Classrooms',
              desc: language === 'hi' ? '3D प्रायोगिक शिक्षण और उच्च गुणवत्ता डिजिटल पैनल।' : 'High-definition digital boards with 3D experiential learning modules.',
              icon: Laptop,
              badge: language === 'hi' ? 'स्मार्ट तकनीक' : 'Interactive Tech',
              img: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&auto=format&fit=crop&q=80'
            },
            {
              title: language === 'hi' ? 'एसटीईएम, एआई व रोबोटिक्स लैब' : 'STEM, AI & Robotics Lab',
              desc: language === 'hi' ? 'कोडिंग, सेंसर और प्रयोगात्मक नवाचार हेतु समर्पित प्रयोगशाला।' : 'Dedicated microcontrollers, sensors, and coding kits for practical innovation.',
              icon: FlaskConical,
              badge: language === 'hi' ? 'भविष्य के कौशल' : 'Future Skills',
              img: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&auto=format&fit=crop&q=80'
            },
            {
              title: language === 'hi' ? '5-एकड़ स्पोर्ट्स पैवेलियन' : '5-Acre Sports Pavilion',
              desc: language === 'hi' ? 'क्रिकेट नेट्स, फुटबॉल मैदान, बैडमिंटन कोर्ट व एथलेटिक ट्रैक।' : 'Cricket nets, football turf, badminton court, and athletic tracks.',
              icon: Trophy,
              badge: language === 'hi' ? 'स्वास्थ्य व फिटनेस' : 'Fitness & Health',
              img: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&auto=format&fit=crop&q=80'
            }
          ].map((f, i) => (
            <div key={i} className="apple-card overflow-hidden group flex flex-col justify-between">
              <div className="h-48 overflow-hidden relative">
                <img
                  src={f.img}
                  alt={f.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-bold text-slate-800 shadow-sm flex items-center gap-1.5">
                  <f.icon className="w-3.5 h-3.5 text-blue-600" />
                  <span>{f.badge}</span>
                </div>
              </div>
              <div className="p-5 space-y-1.5">
                <h3 className="font-bold text-slate-900 text-base">{f.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. INSTAGRAM FEED - Apple Photos Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 bg-pink-50 px-3 py-1 rounded-full mb-1">
              <Instagram className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'परिसर की झलकियां' : 'Campus Moments'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {language === 'hi' ? `${settings.name} का जीवन` : `Life at ${settings.name}`}
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'hi' ? 'हमारे आधिकारिक इंस्टाग्राम चैनल से लाइव अपडेट।' : 'Live feed from our official Instagram channel.'}
            </p>
          </div>

          <button
            onClick={() => onNavigate('gallery')}
            className="apple-card px-4 py-2 text-xs font-bold text-slate-800 hover:text-blue-600 flex items-center gap-1.5"
          >
            <span>{language === 'hi' ? 'सभी मीडिया देखें' : 'Explore All Media'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {instagramPosts.slice(0, 6).map(post => (
            <div
              key={post.id}
              onClick={() => onSelectPost(post)}
              className="apple-card overflow-hidden cursor-pointer group flex flex-col justify-between"
            >
              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={post.media_url}
                  alt={post.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {post.media_type === 'VIDEO' && (
                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1">
                    <Play className="w-3 h-3 fill-white" />
                    <span>Video</span>
                  </div>
                )}
                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md text-slate-900 px-3 py-0.5 rounded-full text-[11px] font-semibold shadow-sm">
                  {post.category}
                </div>
              </div>

              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                  {post.caption}
                </p>
                <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-100">
                  <span className="flex items-center gap-1 text-pink-600 font-bold">
                    <Heart className="w-3.5 h-3.5 fill-pink-600" />
                    <span>{post.likes}</span>
                  </span>
                  <span className="text-[10px]">{post.timestamp}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Principal's Desk - Apple Glass Card */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="apple-card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"
            alt="Principal"
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-2 border-white shadow-md shrink-0"
          />
          <div className="space-y-2 text-center sm:text-left">
            <p className="text-sm sm:text-base text-slate-700 italic leading-relaxed">
              {language === 'hi'
                ? '“शिक्षा केवल ज्ञान नहीं बल्कि चरित्र, अनुशासन और उत्सुकता का संचार है। सरस्वती विद्या मंदिर में हम कल के नैतिक नेतृत्व का निर्माण करते हैं।”'
                : '“Education is the ignition of character, resilience, and curiosity. At Saraswati Vidya Mandir, we prepare ethical leaders for tomorrow.”'}
            </p>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">Dr. R. K. Sharma</h4>
              <p className="text-xs text-slate-500">
                {language === 'hi' ? 'प्रधानाचार्य एवं निदेशक • राज्य शिक्षक पुरस्कार विजेता' : 'Principal & Director • State Awardee'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
