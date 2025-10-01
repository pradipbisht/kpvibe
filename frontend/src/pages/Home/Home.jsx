import React from "react";
import HeroSection from "./components/HeroSection";
import ServicesPreview from "./components/ServicesPreview";
import CTASection from "./components/CTASection";

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <HeroSection />
      <ServicesPreview />
      <CTASection />
    </div>
  );
}

export default Home;
