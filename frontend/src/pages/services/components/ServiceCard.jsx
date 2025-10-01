import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, ArrowRight, CheckCircle } from "lucide-react";

const ServiceCard = ({ service, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: service.delay }}
      whileHover={{ y: -10, scale: 1.02 }}
      className="group relative">
      {/* Popular Badge */}
      {service.popular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
          <Badge className="bg-primary text-primary-foreground">
            <Star className="w-3 h-3 mr-1" />
            Most Popular
          </Badge>
        </div>
      )}

      <Card
        className={`h-full transition-all duration-300 border-2 ${
          service.popular
            ? "border-primary/50 shadow-lg shadow-primary/20"
            : "border-border hover:border-primary/30"
        } group-hover:shadow-xl`}>
        <CardHeader className="text-center pb-4">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
            <div className="text-primary">{service.icon}</div>
          </div>
          <CardTitle className="text-xl mb-2">{service.title}</CardTitle>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {service.description}
          </p>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="space-y-3 mb-6">
            {service.features.map((feature, i) => (
              <div key={i} className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>

          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-4">
              <div className="text-2xl font-bold text-primary">
                {service.price}
              </div>
            </div>
            <Button
              className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300"
              variant={service.popular ? "default" : "outline"}>
              Get Started
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ServiceCard;
