import React from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  TypewriterText,
  FloatingGradientText,
  FadeInText,
  AnimatedBadge,
} from "../AnimatedText";

const HeroContent = () => {
  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8 }}>
      <div>
        <AnimatedBadge>
          <Badge variant="secondary" className="mb-4 text-sm px-3 py-1.5">
            <Sparkles className="w-3 h-3 mr-2" />
            🚀 Digital Marketing Excellence
          </Badge>
        </AnimatedBadge>

        <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight">
          <TypewriterText
            text="Transform Your"
            className="text-foreground block"
            delay={0.5}
          />
          <br />
          <FloatingGradientText
            className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent block"
            delay={1.5}>
            Digital Future
          </FloatingGradientText>
        </h1>

        <FadeInText
          className="text-lg md:text-xl text-muted-foreground mt-6 leading-relaxed max-w-xl"
          delay={2.5}>
          Elevate your brand with cutting-edge digital marketing strategies,
          stunning web design, and data-driven solutions that deliver
          <span className="text-primary font-semibold">
            {" "}
            exceptional results
          </span>
          .
        </FadeInText>
      </div>

      <motion.div
        className="flex flex-col sm:flex-row gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 3 }}>
        <Button
          size="lg"
          className="text-base px-8 py-6 group bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all duration-300">
          Start Your Journey
          <ArrowRight className="ml-3 w-4 h-4 group-hover:translate-x-2 transition-transform duration-300" />
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="text-base px-8 py-6 border-2 hover:bg-primary/5 transition-all duration-300">
          Explore Our Work
        </Button>
      </motion.div>
    </motion.div>
  );
};

export default HeroContent;
