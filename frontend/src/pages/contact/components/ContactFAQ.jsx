import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const ContactFAQ = () => {
  const faqs = [
    {
      question: "How quickly do you respond?",
      answer:
        "We typically respond to all inquiries within 24 hours during business days. Urgent business matters are prioritized and receive faster responses.",
    },
    {
      question: "What information should I include?",
      answer:
        "Please include details about your project, timeline, budget range, and any specific requirements. The more information you provide, the better we can assist you.",
    },
    {
      question: "Do you offer consultations?",
      answer:
        "Yes! We offer free initial consultations to discuss your project needs and determine how we can best help you achieve your goals.",
    },
    {
      question: "What are your rates?",
      answer:
        "Our rates vary depending on the scope and complexity of your project. We provide detailed quotes after understanding your specific requirements during our consultation.",
    },
    {
      question: "Do you work with small businesses?",
      answer:
        "Absolutely! We work with businesses of all sizes, from startups to enterprise companies. We have solutions tailored for every budget and requirement.",
    },
  ];

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-3xl">Frequently Asked Questions</CardTitle>
        <CardDescription>
          Find answers to common questions about our services
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index + 1}`}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent>{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default ContactFAQ;
