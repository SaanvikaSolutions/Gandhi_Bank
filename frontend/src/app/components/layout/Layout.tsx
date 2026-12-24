import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import ScrollToTopp from "../common/ScrollToTopp";
import ScrollButton from "../common/ScrollButton";
import QuickActions from "../common/QuickActions";
import AnnouncementPopup from "../common/AnnouncementPopup";
import FraudAlertBanner from "../common/FraudAlertBanner";
import CookieNotice from "../common/CookieNotice";
import RouteMeta from "../common/RouteMeta";
import { applySavedTextSize } from "../common/TextSizeControl";

export function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const previousSize = document.documentElement.style.fontSize;
    applySavedTextSize();
    return () => {
      document.documentElement.style.fontSize = previousSize;
    };
  }, []);

  return (
    <div className="public-site min-h-screen flex flex-col">
      <ScrollToTopp />
      <RouteMeta />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-brand-navy focus:shadow-lg"
      >
        Skip to main content
      </a>

      <FraudAlertBanner />

      <Navbar
        isOpen={isMenuOpen}
        setIsOpen={setIsMenuOpen}
      />

      {/* Only on paper: the header is hidden when printing */}
      <p className="hidden print:block text-base font-semibold text-black mb-4">
        The Gandhi Co-operative Urban Bank Ltd., Vijayawada
      </p>

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>

      <Footer />

      <QuickActions hidden={isMenuOpen} />

      <ScrollButton isMenuOpen={isMenuOpen} />

      <AnnouncementPopup />

      <CookieNotice />
    </div>
  );
}
