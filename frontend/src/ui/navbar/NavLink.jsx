import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Services", path: "/services" },
  { label: "Contact", path: "/contact" },
];

const NavLinks = () => {
  return (
    <NavigationMenu className="hidden md:flex">
      <NavigationMenuList className="space-x-2">
        {navLinks.map((link) => (
          <NavigationMenuItem key={link.label}>
            <NavigationMenuLink asChild>
              <Link
                to={link.path}
                className="group uppercase inline-flex h-10 w-max items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus:bg-muted focus:text-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-muted/50 data-[state=open]:bg-muted/50 relative">
                {link.label}
                <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-primary group-hover:w-8 transition-all duration-300 rounded-full"></span>
              </Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
};

// Mobile Menu Button + Overlay
export const MobileMenuButton = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="ghost"
        size="lg"
        className="md:hidden p-3 hover:bg-muted transition-all duration-200 rounded-xl border border-border">
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </Button>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed top-20 left-0 right-0 md:hidden transition-all duration-300 ease-in-out z-50 ${
          isOpen
            ? "max-h-screen opacity-100"
            : "max-h-0 opacity-0 overflow-hidden"
        }`}>
        <div className="mx-4 mt-2 p-6 space-y-4 bg-background/95 backdrop-blur-xl border border-border rounded-2xl shadow-lg">
          {navLinks.map((link, index) => (
            <Link
              key={link.label}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className="block px-6 py-4 text-lg font-medium text-foreground/80 hover:text-foreground hover:bg-muted rounded-xl transition-all duration-300 transform hover:scale-[1.02]"
              style={{ transitionDelay: `${index * 80}ms` }}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
};

export default NavLinks;
