import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  SearchIcon,
  PenToolIcon,
  TrendingUpIcon,
  MonitorIcon,
} from "lucide-react";

function WhatWeDo() {
  const services = [
    {
      icon: SearchIcon,
      title: "SEO Optimization",
      description:
        "Boost your search engine rankings and increase organic visibility with our proven SEO strategies.",
    },
    {
      icon: PenToolIcon,
      title: "Content Marketing",
      description:
        "Engage your audience with compelling content that drives traffic, builds trust, and converts visitors.",
    },
    {
      icon: TrendingUpIcon,
      title: "Social Media Marketing",
      description:
        "Build meaningful connections with your audience across all major social media platforms.",
    },
    {
      icon: MonitorIcon,
      title: "Web Development",
      description:
        "Create stunning, responsive websites that deliver exceptional user experiences and drive results.",
    },
  ];

  return (
    <section className="py-20 bg-muted/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            What We Do
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comprehensive digital marketing solutions tailored to your business
            needs
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <Card
                key={index}
                className="group hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="text-center">
                  <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors duration-300">
                    <IconComponent className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{service.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    {service.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default WhatWeDo;
