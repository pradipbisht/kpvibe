import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  SearchIcon,
  PenToolIcon,
  TrendingUpIcon,
  MonitorIcon,
  BarChart3Icon,
  ShieldIcon,
} from "lucide-react";

function ServicesPreview() {
  const services = [
    {
      icon: SearchIcon,
      title: "SEO Optimization",
      description: "Boost your search rankings with proven strategies",
      badge: "Most Popular",
    },
    {
      icon: PenToolIcon,
      title: "Content Marketing",
      description: "Engage audiences with compelling content",
      badge: null,
    },
    {
      icon: TrendingUpIcon,
      title: "Social Media",
      description: "Build meaningful connections across platforms",
      badge: null,
    },
    {
      icon: MonitorIcon,
      title: "Web Development",
      description: "Create stunning, responsive websites",
      badge: null,
    },
    {
      icon: BarChart3Icon,
      title: "Analytics & Insights",
      description: "Data-driven decisions for better results",
      badge: null,
    },
    {
      icon: ShieldIcon,
      title: "Brand Protection",
      description: "Safeguard your digital reputation",
      badge: "New",
    },
  ];

  return (
    <section className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            Our Services
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Complete Digital Solutions
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to succeed in the digital world, backed by
            expertise and innovation
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <Card
                key={index}
                className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-300">
                      <IconComponent className="w-6 h-6 text-primary" />
                    </div>
                    {service.badge && (
                      <Badge
                        variant={
                          service.badge === "Most Popular"
                            ? "default"
                            : "secondary"
                        }
                        className="text-xs">
                        {service.badge}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors duration-300">
                    {service.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-muted-foreground">
                    {service.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ServicesPreview;
