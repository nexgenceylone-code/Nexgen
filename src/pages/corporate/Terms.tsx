import React from 'react';
import { LegalTemplate } from './LegalTemplate';

export const Terms: React.FC = () => (
  <LegalTemplate 
    title="Terms & Conditions" 
    content={<p>By using NEXGEN, you agree to our terms of service...</p>} 
  />
);
