import React from "react";
import { HeroBackground, HeroContent, HeroStats, Hero3DCards } from "./Hero";

function HeroSection() {
  return (
    <section className="relative py-8 lg:py-12 bg-background overflow-hidden min-h-[80vh] flex items-center">
      {/* Background Elements */}
      <HeroBackground />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 z-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Content Side */}
          <div>
            <HeroContent />
            {/* <HeroStats /> */}
          </div>

          {/* Visual Side - 3D Cards */}
          <Hero3DCards />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
