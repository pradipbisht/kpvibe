import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { useTheme } from "@/hooks/theme-provider";
import { Sun, Moon } from "lucide-react";
// import { Link } from "react-router-dom";
import KpVibeLogo from "./SecretClickLogo";
import DropDown from "./DropDown";
import NavLinks, { MobileMenuButton } from "./NavLink";
import useAuth from "@/hooks/useAuth";

function Navbar() {
  const { theme, setTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <>
      {/* Main Navbar */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 backdrop-blur-md ${
          scrolled
            ? "bg-background/95 border-b border-border shadow-lg"
            : "bg-background/80"
        }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <div className="flex-shrink-0">
              <KpVibeLogo />
            </div>

            {/* Navigation Links */}
            <NavLinks />

            {/* Right Side Actions */}
            <div className="flex items-center space-x-3 lg:space-x-4">
              {/* Theme Toggle */}
              <Toggle
                pressed={theme === "dark"}
                onPressedChange={toggleTheme}
                variant="outline"
                size="sm"
                className="relative p-2 rounded-xl"
                aria-label="Toggle theme">
                <div className="relative w-5 h-5">
                  <Sun
                    className={`absolute inset-0 w-5 h-5 text-primary transition-all duration-500 ${
                      theme === "dark"
                        ? "scale-0 rotate-45 opacity-0"
                        : "scale-100 rotate-0 opacity-100"
                    }`}
                  />
                  <Moon
                    className={`absolute inset-0 w-5 h-5 text-primary transition-all duration-500 ${
                      theme === "dark"
                        ? "scale-100 rotate-0 opacity-100"
                        : "scale-0 -rotate-45 opacity-0"
                    }`}
                  />
                </div>
              </Toggle>

              {/* Profile Dropdown - Only show for authenticated users */}
              {isAuthenticated && <DropDown />}

              {/* Mobile Menu */}
              <MobileMenuButton />
            </div>
          </div>
        </div>
      </nav>

      {/* Spacer to prevent content overlap */}
      <div className="h-16 lg:h-20"></div>
    </>
  );
}

export default Navbar;
