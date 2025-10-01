import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const ServicesCTA = () => {
  return (
    <motion.div
      className="text-center mt-20 p-12 bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl border border-primary/20"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 1 }}>
      <h2 className="text-3xl font-bold mb-4">
        Ready to Transform Your Business?
      </h2>
      <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
        Let's discuss your project and create a custom solution that drives
        results. Get a free consultation and quote today.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button size="lg" className="bg-primary hover:bg-primary/90">
          Start Your Project
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
        <Button size="lg" variant="outline">
          View Portfolio
        </Button>
      </div>
    </motion.div>
  );
};

export default ServicesCTA;
