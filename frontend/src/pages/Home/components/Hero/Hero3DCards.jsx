import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Zap, Sparkles } from "lucide-react";

// 🔹 Animation Variants
const cardVariants = {
  hidden: (dir) => ({
    opacity: 0,
    scale: 0.8,
    rotateY: dir === "left" ? -30 : dir === "right" ? 30 : 0,
    rotate: dir === "top" ? 30 : 0,
  }),
  visible: {
    opacity: 1,
    scale: 1,
    rotateY: 0,
    rotate: 0,
    transition: { duration: 0.8 },
  },
  hover: (dir) => ({
    scale: 1.05,
    rotateY: dir === "left" ? 5 : dir === "right" ? -5 : 0,
    rotateX: dir ? 5 : 0,
    rotate: dir === "top" ? 6 : 0,
    transition: { duration: 0.3 },
  }),
};

// 🔹 Reusable Floating Card
const FloatingCard = ({ delay, position, dir, children, className }) => (
  <motion.div
    className={`absolute ${position} transition-transform duration-700 ${className}`}
    custom={dir}
    variants={cardVariants}
    initial="hidden"
    animate="visible"
    whileHover="hover"
    transition={{ delay }}>
    {children}
  </motion.div>
);

const Hero3DCards = () => {
  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 1, delay: 1 }}>
      {/* Main 3D Container */}
      <div className="relative perspective-1000 z-10">
        {/* Main Card */}
        <FloatingCard delay={1.5} dir="left" position="relative">
          <Card className="shadow-2xl bg-gradient-to-br from-background to-muted/50 border-primary/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                  <TrendingUp
                    className="w-5 h-5 text-primary"
                    aria-label="Growth"
                  />
                </div>
                <div>
                  <h3 className="font-semibold text-base">Growth Analytics</h3>
                  <p className="text-xs text-muted-foreground">
                    Real-time insights
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs">Conversion Rate</span>
                  <span className="text-xs font-medium text-primary">+24%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5">
                  <motion.div
                    className="bg-gradient-to-r from-primary to-primary/70 h-1.5 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: "75%" }}
                    transition={{ duration: 1.5, delay: 2 }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </FloatingCard>

        {/* Second Card */}
        <FloatingCard delay={2} dir="right" position="-bottom-3 -right-3">
          <Card className="shadow-xl bg-gradient-to-br from-primary/5 to-background border-primary/10 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-3">
                <Zap
                  className="w-6 h-6 text-primary"
                  aria-label="Performance"
                />
                <div>
                  <h4 className="font-medium text-sm">Performance</h4>
                  <p className="text-xs text-muted-foreground">Optimized</p>
                </div>
              </div>
              <div className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                2.4x
              </div>
              <p className="text-xs text-muted-foreground">Faster Loading</p>
            </CardContent>
          </Card>
        </FloatingCard>

        {/* Third Card */}
        <FloatingCard delay={2.5} dir="top" position="-top-4 -left-4">
          <Card className="shadow-lg bg-gradient-to-br from-muted/50 to-background border-primary/5 backdrop-blur-sm">
            <CardContent className="p-3">
              <div className="text-center">
                <div className="w-6 h-6 mx-auto mb-1 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                  <Sparkles className="w-3 h-3 text-primary" aria-label="SEO" />
                </div>
                <div className="text-sm font-bold text-primary">SEO</div>
                <div className="text-xs text-muted-foreground">Optimized</div>
              </div>
            </CardContent>
          </Card>
        </FloatingCard>
      </div>

      {/* Floating Elements */}
      <motion.div
        className="absolute top-0 right-0 w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-full"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: [1, 1.2, 1] }}
        transition={{ duration: 3, delay: 3, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-6 left-6 w-10 h-10 bg-gradient-to-br from-primary/15 to-primary/5 rounded-full"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: [1, 1.3, 1] }}
        transition={{ duration: 4, delay: 3.5, repeat: Infinity }}
      />
    </motion.div>
  );
};

export default Hero3DCards;
