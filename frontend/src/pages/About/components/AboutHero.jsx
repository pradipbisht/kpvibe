import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, Users, Lightbulb } from "lucide-react";

function AboutHero() {
  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge variant="secondary" className="mb-4">
            <Target className="w-4 h-4 mr-2" />
            About KPVibe
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-foreground">
            Transforming Digital
            <span className="block text-primary">Experiences</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            We are a passionate team of digital marketing experts dedicated to
            helping businesses thrive in the digital landscape through
            innovative strategies and cutting-edge solutions.
          </p>
        </div>
      </div>
    </section>
  );
}

export default AboutHero;
