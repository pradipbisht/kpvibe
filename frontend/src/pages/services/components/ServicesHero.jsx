import React from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Zap } from "lucide-react";

const ServicesHero = () => {
  return (
    <motion.div
      className="text-center mb-20"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}>
      <Badge variant="secondary" className="mb-4">
        <Zap className="w-4 h-4 mr-2" />
        Our Services
      </Badge>
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
        <span className="text-foreground">Everything You Need to</span>
        <br />
        <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
          Grow Your Business
        </span>
      </h1>
      <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
        From stunning web design to powerful digital marketing strategies, we
        provide comprehensive solutions that drive real results for your
        business.
      </p>
    </motion.div>
  );
};

export default ServicesHero;
