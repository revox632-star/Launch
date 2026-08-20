import React, { useState, useEffect } from 'react';
import { auth, signOut, onAuthStateChanged } from './lib/firebase';
import { checkUserAdminStatus } from './lib/adminAuth';
import { InteractiveNetworkCanvas } from './components/InteractiveNetworkCanvas';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServiceGrid } from './components/ServiceGrid';
import { WorkShowcaseReel } from './components/WorkShowcaseReel';
import { ReviewsReel } from './components/ReviewsReel';
import { PartnersSection } from './components/PartnersSection';
import { Footer } from './components/Footer';
import { StartNowModal } from './components/StartNowModal';
import { BookConsultationModal } from './components/BookConsultationModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminDashboard } from './components/AdminDashboard';
import { AccessDeniedModal } from './components/AccessDeniedModal';
import { UserProfileModal } from './components/UserProfileModal';

export default function App() {
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);
  const [selectedInitialService, setSelectedInitialService] = useState<string | undefined>(
    undefined
  );

  // Authentication and Role states
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [userDisplayName, setUserDisplayName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState<string>('none');

  // Modals
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [isAccessDeniedOpen, setIsAccessDeniedOpen] = useState(false);
  const [isUserProfileOpen, setIsUserProfileOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsUserLoggedIn(true);
        setUserEmail(user.email || '');
        const adminCheck = await checkUserAdminStatus(user);
        setIsAdminLoggedIn(adminCheck.isAdmin);
        setUserRole(adminCheck.role);
        setUserDisplayName(adminCheck.displayName || user.displayName || user.email || 'User');
      } else {
        setIsUserLoggedIn(false);
        setIsAdminLoggedIn(false);
        setUserRole('none');
        setUserDisplayName('');
        setUserEmail('');
      }
    });
    return () => unsubscribe();
  }, []);

  const handleOpenStartModal = (serviceTitle?: string) => {
    setSelectedInitialService(serviceTitle || undefined);
    setIsStartModalOpen(true);
  };

  const handleOpenConsultationModal = () => {
    setIsConsultationModalOpen(true);
  };

  const handleSuccessLogin = async (name: string) => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      setIsUserLoggedIn(true);
      setUserEmail(currentUser.email || '');
      const adminCheck = await checkUserAdminStatus(currentUser);
      setIsAdminLoggedIn(adminCheck.isAdmin);
      setUserRole(adminCheck.role);
      setUserDisplayName(adminCheck.displayName || name);
      if (adminCheck.isAdmin) {
        setIsAdminDashboardOpen(true);
      }
    } else {
      // Fallback
      setUserDisplayName(name);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error('Logout error:', e);
    }
    setIsUserLoggedIn(false);
    setIsAdminLoggedIn(false);
    setUserRole('none');
    setUserDisplayName('');
    setUserEmail('');
    setIsAdminDashboardOpen(false);
    setIsUserProfileOpen(false);
    setIsAccessDeniedOpen(false);
  };

  const handleOpenDashboardRequest = () => {
    if (isAdminLoggedIn) {
      setIsAdminDashboardOpen(true);
    } else if (isUserLoggedIn) {
      setIsAccessDeniedOpen(true);
    } else {
      setIsAdminLoginOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans selection:bg-red-600 selection:text-white relative overflow-x-hidden">
      {/* Dynamic Red Network Grid Canvas (Reacts on screen touch / mouse) */}
      <InteractiveNetworkCanvas />

      {/* Navigation Top Bar */}
      <Navbar
        onOpenStartModal={() => handleOpenStartModal()}
        onOpenConsultationModal={handleOpenConsultationModal}
        onOpenAdminLogin={() => {
          if (isAdminLoggedIn) {
            setIsAdminDashboardOpen(true);
          } else if (isUserLoggedIn) {
            setIsUserProfileOpen(true);
          } else {
            setIsAdminLoginOpen(true);
          }
        }}
        isAdminLoggedIn={isAdminLoggedIn}
        isUserLoggedIn={isUserLoggedIn}
        userName={userDisplayName}
        onOpenAdminDashboard={handleOpenDashboardRequest}
        onOpenUserProfile={() => setIsUserProfileOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Sections */}
      <main className="relative z-10">
        <HeroSection
          onOpenStartModal={() => handleOpenStartModal()}
          onOpenConsultationModal={handleOpenConsultationModal}
        />

        {/* Social Proof Partners Marquee directly below Hero */}
        <PartnersSection onOpenConsultationModal={handleOpenConsultationModal} />

        <ServiceGrid />

        <WorkShowcaseReel
          onOpenStartModal={(srv) => handleOpenStartModal(srv)}
          onOpenConsultationModal={handleOpenConsultationModal}
        />

        <ReviewsReel />
      </main>

      {/* Footer */}
      <Footer
        onOpenStartModal={() => handleOpenStartModal()}
        onOpenConsultationModal={handleOpenConsultationModal}
      />

      {/* Interactive Customer Modals */}
      <StartNowModal
        isOpen={isStartModalOpen}
        onClose={() => setIsStartModalOpen(false)}
        initialService={selectedInitialService}
      />

      <BookConsultationModal
        isOpen={isConsultationModalOpen}
        onClose={() => setIsConsultationModalOpen(false)}
      />

      {/* Sign In & Register Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onSuccessLogin={handleSuccessLogin}
      />

      {/* Admin Dashboard (Restricted strictly to verified Admins & Team Members) */}
      <AdminDashboard
        isOpen={isAdminDashboardOpen}
        onClose={() => setIsAdminDashboardOpen(false)}
        adminName={userDisplayName || 'Admin'}
        onLogout={handleLogout}
      />

      {/* Access Denied Modal for non-admin users trying to access the dashboard */}
      <AccessDeniedModal
        isOpen={isAccessDeniedOpen}
        onClose={() => setIsAccessDeniedOpen(false)}
        onOpenAdminLogin={() => {
          setIsAccessDeniedOpen(false);
          setIsAdminLoginOpen(true);
        }}
        onLogout={handleLogout}
        userEmailOrName={userDisplayName || userEmail}
      />

      {/* Normal Client Account Profile Modal */}
      <UserProfileModal
        isOpen={isUserProfileOpen}
        onClose={() => setIsUserProfileOpen(false)}
        userName={userDisplayName}
        userEmail={userEmail}
        userRole={userRole}
        onLogout={handleLogout}
        onOpenStartModal={() => handleOpenStartModal()}
        onOpenConsultationModal={handleOpenConsultationModal}
      />
    </div>
  );
}
