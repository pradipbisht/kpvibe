import React from "react";
import { motion } from "framer-motion";
import { AnimatedCounter } from "../AnimatedText";

const HeroStats = () => {
  return (
    <motion.div
      className="grid grid-cols-3 gap-6 pt-8"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 3.5 }}>
      <motion.div
        className="text-center group cursor-pointer"
        whileHover={{ scale: 1.05, y: -2 }}
        transition={{ type: "spring", stiffness: 300 }}>
        <div className="relative">
          <AnimatedCounter
            to={500}
            suffix="+"
            className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent"
          />
          <motion.div
            className="absolute -inset-2 bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            layoutId="statBg"
          />
        </div>
        <div className="text-xs font-medium text-muted-foreground mt-1">
          Happy Clients
        </div>
      </motion.div>

      <motion.div
        className="text-center group cursor-pointer"
        whileHover={{ scale: 1.05, y: -2 }}
        transition={{ type: "spring", stiffness: 300 }}>
        <div className="relative">
          <AnimatedCounter
            to={98}
            suffix="%"
            className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent"
          />
          <motion.div
            className="absolute -inset-2 bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            layoutId="statBg2"
          />
        </div>
        <div className="text-xs font-medium text-muted-foreground mt-1">
          Success Rate
        </div>
      </motion.div>

      <motion.div
        className="text-center group cursor-pointer"
        whileHover={{ scale: 1.05, y: -2 }}
        transition={{ type: "spring", stiffness: 300 }}>
        <div className="relative">
          <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            24/7
          </div>
          <motion.div
            className="absolute -inset-2 bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            layoutId="statBg3"
          />
        </div>
        <div className="text-xs font-medium text-muted-foreground mt-1">
          Support
        </div>
      </motion.div>
    </motion.div>
  );
};

export default HeroStats;
