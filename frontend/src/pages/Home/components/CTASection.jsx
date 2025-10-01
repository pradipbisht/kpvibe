import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";

function CTASection() {
  const benefits = [
    "Free consultation and strategy session",
    "Custom digital marketing roadmap",
    "30-day satisfaction guarantee",
    "Dedicated account manager",
  ];

  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="relative overflow-hidden bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-32 translate-x-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/5 rounded-full translate-y-24 -translate-x-24"></div>

          <CardContent className="relative p-12 lg:p-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge variant="secondary" className="mb-4">
                  Ready to Start?
                </Badge>

                <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
                  Let's Transform Your Digital Presence Together
                </h2>

                <p className="text-lg text-muted-foreground mb-8">
                  Join hundreds of successful businesses that have elevated
                  their digital marketing with our proven strategies and expert
                  guidance.
                </p>

                <div className="space-y-3 mb-8">
                  {benefits.map((benefit, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                      <span className="text-muted-foreground">{benefit}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" className="text-lg px-8 py-6 group">
                    Start Your Journey
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>

                  <Button
                    variant="outline"
                    size="lg"
                    className="text-lg px-8 py-6">
                    Schedule a Call
                  </Button>
                </div>
              </div>

              <div className="relative">
                {/* Success metrics visualization */}
                <div className="grid grid-cols-2 gap-4">
                  <Card className="text-center bg-background/50 backdrop-blur">
                    <CardContent className="p-6">
                      <div className="text-3xl font-bold text-primary mb-2">
                        150%
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Average ROI Increase
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="text-center bg-background/50 backdrop-blur">
                    <CardContent className="p-6">
                      <div className="text-3xl font-bold text-primary mb-2">
                        90
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Days to Results
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="text-center bg-background/50 backdrop-blur">
                    <CardContent className="p-6">
                      <div className="text-3xl font-bold text-primary mb-2">
                        500+
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Happy Clients
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="text-center bg-background/50 backdrop-blur">
                    <CardContent className="p-6">
                      <div className="text-3xl font-bold text-primary mb-2">
                        24/7
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Expert Support
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

export default CTASection;
