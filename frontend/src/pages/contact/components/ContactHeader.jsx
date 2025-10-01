import React from "react";
import { Badge } from "@/components/ui/badge";
import { MessageCircle } from "lucide-react";

const ContactHeader = () => {
  return (
    <div className="text-center mb-16">
      <Badge variant="secondary" className="mb-4">
        <MessageCircle className="w-4 h-4 mr-2" />
        Get in Touch
      </Badge>
      <h1 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
        Contact Us
      </h1>
      <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
        Ready to take your business to the next level? We'd love to hear from
        you.
      </p>
    </div>
  );
};

export default ContactHeader;
