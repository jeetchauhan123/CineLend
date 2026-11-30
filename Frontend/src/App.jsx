import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import OnboardingModal from "./components/OnboardingModal/OnboardingModal";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";

import { useTheme } from "./context/ThemeContext";

import "./App.css";

// Show onboarding only if the user has no saved preferences yet.
// Read once, before the first render, so returning users never see a flash.
const shouldShowOnboarding = () => {
  try {
    return !localStorage.getItem("pref");
  } catch {
    return true;
  }
};

function App() {
  const location = useLocation();
  const [showOnboarding, setShowOnboarding] = useState(shouldShowOnboarding);

  const { darkMode, setDarkMode } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div>
      {showOnboarding && (
        <OnboardingModal onClose={() => setShowOnboarding(false)} />
      )}

      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenPreferences={() => setShowOnboarding(true)}
      />

      <Outlet />

      <Footer />
    </div>
  );
}

export default App;
