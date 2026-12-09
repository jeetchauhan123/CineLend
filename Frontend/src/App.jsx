import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import OnboardingModal from "./components/OnboardingModal/OnboardingModal";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";

import { useTheme } from "./context/ThemeContext";

import "./App.css";

const ONBOARDING_DISMISSED_KEY = "onboardingDismissed";

// Show onboarding automatically only if the user has no saved preferences
// AND has not already dismissed it. Read once, before the first render,
// so returning users never see a flash.
const shouldShowOnboarding = () => {
  try {
    return (
      !localStorage.getItem("pref") &&
      !localStorage.getItem(ONBOARDING_DISMISSED_KEY)
    );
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

  // Remember that the popup was closed so it does not return on every load
  const handleCloseOnboarding = () => {
    try {
      localStorage.setItem(ONBOARDING_DISMISSED_KEY, "true");
    } catch {
      // localStorage unavailable: just close the popup
    }

    setShowOnboarding(false);
  };

  return (
    <div>
      {showOnboarding && <OnboardingModal onClose={handleCloseOnboarding} />}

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
