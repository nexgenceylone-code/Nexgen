import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title: string;
  description: string;
}

export const SEO: React.FC<SEOProps> = ({ title, description }) => {
  return (
    <Helmet>
      <title>{title} | NEXGEN Global B2B</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={`${title} | NEXGEN`} />
      <meta property="og:description" content={description} />
      <meta name="twitter:title" content={`${title} | NEXGEN`} />
      <meta name="twitter:description" content={description} />
    </Helmet>
  );
};
