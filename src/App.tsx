import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { db } from './services/db';
import { PublicNavbar } from './components/public/PublicNavbar';
import { PublicFooter } from './components/public/PublicFooter';
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { AdmissionsPage } from './pages/public/AdmissionsPage';
import { GalleryPage } from './pages/public/GalleryPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RoleSwitcherBar } from './components/common/RoleSwitcherBar';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { InstagramPost } from './types';
import { InstagramModal } from './components/public/InstagramModal';

export const App: React.FC = () => {
  const { currentUser } = useAuth();
  const [data, setData] = useState(db.getState());
  useEffect(() => db.subscribe(() => setData({ ...db.getState() })), []);
  const [publicTab, setPublicTab] = useState<string>('home');
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [selectedInstagramPost, setSelectedInstagramPost] = useState<InstagramPost | null>(null);
  const [viewMode, setViewMode] = useState<'portal' | 'website'>('portal');

  // If user opened login page
  if (showLoginModal && !currentUser) {
    return (
      <LoginPage
        settings={data.settings}
        onBackToPublic={() => setShowLoginModal(false)}
      />
    );
  }

  // If user is logged into ERP and viewing portal
  if (currentUser && viewMode === 'portal') {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <RoleSwitcherBar onBackToWebsite={() => setViewMode('website')} />
        <main className="flex-1">
          {(currentUser.role === 'ADMIN' || currentUser.role === 'ACCOUNTANT') && <AdminDashboard />}
          {currentUser.role === 'TEACHER' && <TeacherDashboard />}
          {currentUser.role === 'STUDENT' && <StudentDashboard />}
        </main>
      </div>
    );
  }

  // Public Website view (with RoleSwitcherBar if logged in)
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {currentUser && (
        <RoleSwitcherBar onBackToWebsite={() => setViewMode('portal')} />
      )}

      <PublicNavbar
        settings={data.settings}
        activeTab={publicTab}
        onNavigate={setPublicTab}
        onOpenLogin={() => {
          if (currentUser) {
            setViewMode('portal');
          } else {
            setShowLoginModal(true);
          }
        }}
      />

      <main className="flex-1">
        {publicTab === 'home' && (
          <HomePage
            settings={data.settings}
            instagramPosts={data.instagramPosts}
            notices={data.homeworkNotices}
            onNavigate={setPublicTab}
            onOpenLogin={() => {
              if (currentUser) {
                setViewMode('portal');
              } else {
                setShowLoginModal(true);
              }
            }}
            onSelectPost={setSelectedInstagramPost}
          />
        )}

        {publicTab === 'about' && (
          <AboutPage
            settings={data.settings}
            onNavigate={setPublicTab}
          />
        )}

        {publicTab === 'admissions' && (
          <AdmissionsPage
            settings={data.settings}
            onNavigate={setPublicTab}
          />
        )}

        {publicTab === 'gallery' && (
          <GalleryPage
            settings={data.settings}
            posts={data.instagramPosts}
            selectedPost={selectedInstagramPost}
            onSelectPost={setSelectedInstagramPost}
          />
        )}

        {publicTab === 'contact' && (
          <ContactPage
            settings={data.settings}
            onNavigate={setPublicTab}
          />
        )}
      </main>

      <PublicFooter
        settings={data.settings}
        onNavigate={setPublicTab}
        onOpenLogin={() => {
          if (currentUser) {
            setViewMode('portal');
          } else {
            setShowLoginModal(true);
          }
        }}
      />

      {/* Global Instagram Lightbox Modal (Works from Home, Gallery, everywhere) */}
      <InstagramModal
        post={selectedInstagramPost}
        onClose={() => setSelectedInstagramPost(null)}
      />
    </div>
  );
};

export default App;
