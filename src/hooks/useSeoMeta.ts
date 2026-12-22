import { useEffect } from 'react';

interface SeoMeta {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath: string;
}

const SITE_ORIGIN = 'https://www.parkbnb.space';

function setMetaTag(name: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonicalLink(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

// Sets per-page <title>/meta description/keywords/canonical for the SPA's
// client-side routes (index.html's defaults only cover the homepage).
// Restores the previous values on unmount so navigating back to "/" doesn't
// leave a sub-page's SEO tags behind.
export function useSeoMeta({ title, description, keywords, canonicalPath }: SeoMeta) {
  useEffect(() => {
    const prevTitle = document.title;
    const prevDescription = document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
    const prevKeywords = document.querySelector('meta[name="keywords"]')?.getAttribute('content') ?? '';
    const prevCanonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '';

    document.title = title;
    setMetaTag('description', description);
    if (keywords) setMetaTag('keywords', keywords);
    setCanonicalLink(`${SITE_ORIGIN}${canonicalPath}`);

    return () => {
      document.title = prevTitle;
      setMetaTag('description', prevDescription);
      setMetaTag('keywords', prevKeywords);
      if (prevCanonical) setCanonicalLink(prevCanonical);
    };
  }, [title, description, keywords, canonicalPath]);
}
