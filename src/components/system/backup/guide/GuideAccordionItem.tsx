
import React from 'react';
import {
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

interface GuideAccordionItemProps {
  value: string;
  title: string;
  children: React.ReactNode;
}

const GuideAccordionItem: React.FC<GuideAccordionItemProps> = ({ 
  value, 
  title, 
  children 
}) => {
  return (
    <AccordionItem value={value}>
      <AccordionTrigger>{title}</AccordionTrigger>
      <AccordionContent>
        {children}
      </AccordionContent>
    </AccordionItem>
  );
};

export default GuideAccordionItem;
