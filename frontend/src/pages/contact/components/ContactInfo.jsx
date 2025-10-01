import React from "react";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const ContactInfo = () => {
  return (
    <div className="lg:col-span-1 space-y-6">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Get in Touch</CardTitle>
          <CardDescription>
            We're here to help and answer any question you might have
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-start space-x-3">
            <MapPin className="w-5 h-5 mt-0.5 text-muted-foreground" />
            <div>
              <h4 className="font-medium">Address</h4>
              <p className="text-sm text-muted-foreground">
                123 Business Street
                <br />
                Suite 100, City, State 12345
              </p>
            </div>
          </div>

          <Separator />

          <div className="flex items-start space-x-3">
            <Phone className="w-5 h-5 mt-0.5 text-muted-foreground" />
            <div>
              <h4 className="font-medium">Phone</h4>
              <p className="text-sm text-muted-foreground">+1 (555) 123-4567</p>
            </div>
          </div>

          <Separator />

          <div className="flex items-start space-x-3">
            <Mail className="w-5 h-5 mt-0.5 text-muted-foreground" />
            <div>
              <h4 className="font-medium">Email</h4>
              <p className="text-sm text-muted-foreground">
                hello@kpvibe.com
                <br />
                support@kpvibe.com
              </p>
            </div>
          </div>

          <Separator />

          <div className="flex items-start space-x-3">
            <Clock className="w-5 h-5 mt-0.5 text-muted-foreground" />
            <div>
              <h4 className="font-medium">Business Hours</h4>
              <p className="text-sm text-muted-foreground">
                Monday - Friday: 9:00 AM - 6:00 PM
                <br />
                Weekend: 10:00 AM - 4:00 PM
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContactInfo;
