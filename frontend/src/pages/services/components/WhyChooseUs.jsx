import React from "react";
import { motion } from "framer-motion";
import { Shield, Globe, Zap } from "lucide-react";

const WhyChooseUs = () => {
  const features = [
    {
      icon: Shield,
      title: "Proven Results",
      description:
        "Over 500+ successful projects with measurable ROI and growth",
    },
    {
      icon: Globe,
      title: "Global Reach",
      description: "Serving clients worldwide with 24/7 support and expertise",
    },
    {
      icon: Zap,
      title: "Fast Delivery",
      description: "Quick turnaround times without compromising on quality",
    },
  ];

  return (
    <motion.div
      className="text-center"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.8 }}>
      <h2 className="text-3xl md:text-4xl font-bold mb-12">
        Why Choose <span className="text-primary">KP Vibe</span>?
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((feature, index) => {
          const IconComponent = feature.icon;
          return (
            <motion.div
              key={index}
              className="text-center"
              whileHover={{ scale: 1.05 }}>
              <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <IconComponent className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default WhyChooseUs;
