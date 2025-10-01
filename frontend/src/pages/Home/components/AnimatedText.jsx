import React from "react";
import { motion } from "framer-motion";

// Animated Text Component for typewriter effect
export const TypewriterText = ({ text, className = "", delay = 0 }) => {
  const letters = Array.from(text);

  const container = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: { staggerChildren: 0.03, delayChildren: delay },
    }),
  };

  const child = {
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 100,
      },
    },
    hidden: {
      opacity: 0,
      y: 20,
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 100,
      },
    },
  };

  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      animate="visible">
      {letters.map((letter, index) => (
        <motion.span variants={child} key={index}>
          {letter === " " ? "\u00A0" : letter}
        </motion.span>
      ))}
    </motion.div>
  );
};

// Animated gradient text with floating effect
export const FloatingGradientText = ({
  children,
  className = "",
  delay = 0,
}) => {
  return (
    <motion.span
      className={className}
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      transition={{
        duration: 0.8,
        delay: delay,
        ease: "easeOut",
      }}>
      <motion.span
        animate={{
          y: [0, -5, 0],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}>
        {children}
      </motion.span>
    </motion.span>
  );
};

// Staggered fade-in animation for paragraphs
export const FadeInText = ({ children, className = "", delay = 0 }) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        delay: delay,
        ease: "easeOut",
      }}>
      {children}
    </motion.div>
  );
};

// Animated badge with pulse effect
export const AnimatedBadge = ({ children, className = "" }) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.5,
        ease: "easeOut",
      }}>
      <motion.div
        animate={{
          scale: [1, 1.05, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}>
        {children}
      </motion.div>
    </motion.div>
  );
};

// Animated counter for statistics
export const AnimatedCounter = ({
  from = 0,
  to,
  duration = 2,
  suffix = "",
  className = "",
}) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}>
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}>
        <motion.span
          initial={{ value: from }}
          animate={{ value: to }}
          transition={{ duration: duration, ease: "easeOut" }}>
          {to}
          {suffix}
        </motion.span>
      </motion.span>
    </motion.div>
  );
};
