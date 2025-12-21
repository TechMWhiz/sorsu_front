import { useEffect, useState } from "react";
import UniversityHeader from "./components/UniversityHeader";
import HeroSection from "./components/HeroSection";
import DirectorMessageSection from "./components/DirectorMessageSection";
import ProgramsSection from "./components/ProgramsSection";
import CampusSection from "./components/CampusSection";
import StudentClubsSection from "./components/StudentClubsSection";
import DepartmentsSection from "./components/DepartmentsSection";
import FacultySection from "./components/FacultySection";
import AnnouncementsSection from "./components/AnnouncementsSection";
import EventsSection from "./components/EventsSection";
import Footer from "./components/Footer";
import AdminDashboard from "./components/AdminDashboard";
import FacultyDashboard from "./components/FacultyDashboard";
import UnifiedLogin from "./components/UnifiedLogin";
import FAQChatbot from "./components/FAQChatbot";
import { Toaster } from "./components/ui/sonner";
import ScrollToTop from "./components/ScrollToTop";
import React from "react";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [userType, setUserType] = useState<'admin' | 'faculty' | null>(null);
  const [userData, setUserData] = useState<any>(null);

  // Restore login state on page load
  useEffect(() => {
    const storedLogin = localStorage.getItem("isLoggedIn");
    const storedType = localStorage.getItem("userType");
    const storedData = localStorage.getItem("userData");

    if (storedLogin === "true" && storedType) {
      setIsLoggedIn(true);
      setUserType(storedType as 'admin' | 'faculty');
      setUserData(storedData ? JSON.parse(storedData) : null);
    }
  }, []);

  const handleLoginToggle = () => {
    if (isLoggedIn) {
      // Logout
      setIsLoggedIn(false);
      setUserType(null);
      setUserData(null);
      setShowLogin(false);

      // Clear localStorage
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userType");
    localStorage.removeItem("userData");
    } else {
      // Show login page
      setShowLogin(true);
    }
  };

  const handleLogin = (success: boolean, type: 'admin' | 'faculty', data?: any) => {
    if (success) {
      setIsLoggedIn(true);
      setUserType(type);
      setUserData(data);
      setShowLogin(false);

      // Save to localStorage
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("userType", type);
    localStorage.setItem("userData", JSON.stringify(data));
    }
  };

  const handleBackToSite = () => {
    setShowLogin(false);
  };

  // Show login page when requested
  if (showLogin && !isLoggedIn) {
    return (
      <>
        <UnifiedLogin onLogin={handleLogin} onBack={handleBackToSite} />
        <Toaster />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <UniversityHeader 
        onLoginToggle={handleLoginToggle}
        isLoggedIn={isLoggedIn}
        userType={userType || undefined}
        userName={userData?.name}
      />
      <main>
        {isLoggedIn && userType === 'admin' ? (
          <AdminDashboard />
        ) : isLoggedIn && userType === 'faculty' ? (
          <FacultyDashboard />
        ) : (
          <>
            <HeroSection />
            <DirectorMessageSection />
            <ProgramsSection />
            <CampusSection />
            <StudentClubsSection />
            <DepartmentsSection />
            <FacultySection />
            <AnnouncementsSection />
            <EventsSection />
          </>
        )}
      </main>
      {!isLoggedIn && <Footer />}
      {!isLoggedIn && <FAQChatbot />}
      <Toaster />
      <ScrollToTop />
    </div>
  );
}