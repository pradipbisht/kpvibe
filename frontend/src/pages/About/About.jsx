import React from "react";
import AboutHero from "./components/AboutHero";
import OurStory from "./components/OurStory";
import OurValues from "./components/OurValues";
import WhatWeDo from "./components/WhatWeDo";

function About() {
  return (
    <div className="min-h-screen bg-background">
      <AboutHero />
      <OurStory />
      <OurValues />
      <WhatWeDo />
    </div>
  );
}

export default About;
