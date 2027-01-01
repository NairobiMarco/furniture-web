import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  structuredData?: Record<string, unknown>;
}

export function SeoHead({ title, description, structuredData }: SeoHeadProps) {
  useEffect(() => {
    document.title = `${title} | Aaranya Atelier`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', description);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', `${title} | Aaranya Atelier`);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);

    const existing = document.getElementById('dynamic-jsonld');
    if (existing) existing.remove();

    if (structuredData) {
      const script = document.createElement('script');
      script.id = 'dynamic-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }

    return () => {
      const node = document.getElementById('dynamic-jsonld');
      if (node) node.remove();
    };
  }, [title, description, structuredData]);

  return null;
}
