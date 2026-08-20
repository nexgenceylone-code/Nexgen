import React from 'react';
import { LegalTemplate } from './LegalTemplate';

export const RefundPolicy: React.FC = () => (
  <LegalTemplate 
    title="Refund Policy" 
    content={<p>Refunds are processed according to our secure escrow agreement...</p>} 
  />
);
