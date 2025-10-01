import React from "react";
import {
  Search,
  Palette,
  Code,
  TrendingUp,
  Megaphone,
  BarChart3,
} from "lucide-react";
import {
  ServicesHero,
  ServicesGrid,
  WhyChooseUs,
  ServicesCTA,
} from "./components";

function Services() {
  const services = [
    {
      icon: <Search className="w-8 h-8" />,
      title: "SEO Optimization",
      description:
        "Boost your search rankings and drive organic traffic with our proven SEO strategies.",
      features: [
        "Keyword Research",
        "On-Page SEO",
        "Technical SEO",
        "Local SEO",
      ],
      price: "From $799/mo",
      popular: false,
      delay: 0.1,
    },
    {
      icon: <Palette className="w-8 h-8" />,
      title: "Web Design",
      description:
        "Beautiful, responsive websites that convert visitors into customers.",
      features: [
        "Custom Design",
        "Mobile Responsive",
        "Brand Identity",
        "User Experience",
      ],
      price: "From $1,999",
      popular: true,
      delay: 0.2,
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: "Web Development",
      description:
        "Modern, scalable web applications built with cutting-edge technologies.",
      features: [
        "React/Next.js",
        "E-commerce",
        "CMS Integration",
        "API Development",
      ],
      price: "From $2,999",
      popular: false,
      delay: 0.3,
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "Digital Marketing",
      description:
        "Comprehensive digital marketing strategies to grow your online presence.",
      features: [
        "Social Media",
        "Content Strategy",
        "Email Marketing",
        "Analytics",
      ],
      price: "From $499/mo",
      popular: false,
      delay: 0.4,
    },
    {
      icon: <Megaphone className="w-8 h-8" />,
      title: "PPC Advertising",
      description:
        "Targeted advertising campaigns that deliver measurable results and ROI.",
      features: [
        "Google Ads",
        "Facebook Ads",
        "Campaign Optimization",
        "ROI Tracking",
      ],
      price: "From $399/mo",
      popular: false,
      delay: 0.5,
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Analytics & Insights",
      description:
        "Data-driven insights to understand your audience and optimize performance.",
      features: [
        "Google Analytics",
        "Conversion Tracking",
        "Custom Reports",
        "Performance Insights",
      ],
      price: "From $299/mo",
      popular: false,
      delay: 0.6,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-20">
        <ServicesHero />
        <ServicesGrid services={services} />
        <WhyChooseUs />
        <ServicesCTA />
      </div>
    </div>
  );
}

export default Services;
