import React from "react";
import { motion } from "framer-motion";
import ServiceCard from "./ServiceCard";

const ServicesGrid = ({ services }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8 },
    },
  };

  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20"
      variants={containerVariants}
      initial="hidden"
      animate="visible">
      {services.map((service, index) => (
        <motion.div key={index} variants={itemVariants}>
          <ServiceCard service={service} index={index} />
        </motion.div>
      ))}
    </motion.div>
  );
};

export default ServicesGrid;
