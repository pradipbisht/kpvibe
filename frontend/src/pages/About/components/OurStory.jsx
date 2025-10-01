import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function OurStory() {
  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <Badge variant="secondary" className="mb-4">
              Our Journey
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
              Building the Future of Digital Marketing
            </h2>
            <div className="space-y-6 text-muted-foreground">
              <p>
                Founded in 2014, KPVibe started as a small team of passionate
                digital enthusiasts with a simple mission: to help businesses
                navigate the complex digital landscape and achieve meaningful
                growth.
              </p>
              <p>
                Over the years, we've evolved from a startup into a trusted
                digital marketing partner for businesses of all sizes. Our
                journey has been marked by continuous learning, adaptation, and
                a relentless focus on delivering results that matter.
              </p>
              <p>
                Today, we're proud to have helped hundreds of businesses
                transform their digital presence, increase their online
                visibility, and achieve sustainable growth through data-driven
                strategies and innovative solutions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">500+</div>
                <p className="text-sm text-muted-foreground">
                  Projects Completed
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">10+</div>
                <p className="text-sm text-muted-foreground">
                  Years Experience
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">95%</div>
                <p className="text-sm text-muted-foreground">
                  Client Satisfaction
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">24/7</div>
                <p className="text-sm text-muted-foreground">
                  Support Available
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OurStory;
