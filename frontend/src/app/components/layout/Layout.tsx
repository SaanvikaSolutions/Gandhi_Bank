import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import ScrollToTopp from "../common/ScrollToTopp";
import ScrollButton from "../common/ScrollButton";

export function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTopp />

      <Navbar
        isOpen={isMenuOpen}
        setIsOpen={setIsMenuOpen}
      />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />

      <ScrollButton isMenuOpen={isMenuOpen} />
    </div>
  );
}