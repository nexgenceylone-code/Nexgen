import React from 'react';
import { LegalTemplate } from './LegalTemplate';

export const PrivacyPolicy: React.FC = () => (
  <LegalTemplate 
    title="Privacy Policy" 
    content={<p>We protect your data with 4096-bit encryption...</p>} 
  />
);
