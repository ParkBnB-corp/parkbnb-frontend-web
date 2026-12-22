// GitHub Pages has no server-side router - any path other than "/" that
// isn't a real file falls through to public/404.html (a bare redirect
// script, HTTP 404 status, no content). That's fine for a logged-in app
// shell, but it means a crawler (Google, or an AdSense site review) hitting
// /vehicle-rc-check directly gets a 404 with no title/description/ad code at
// all, never the real page - undermining both SEO indexing and AdSense's
// "verify this code is on the page" check.
//
// This script runs after `vite build` and writes a real dist/<route>/index.html
// for each route below: a copy of the built index.html (same JS bundle, same
// AdSense script, same canonical/meta machinery) with that route's own
// <title>/description/keywords/canonical baked in statically, so GitHub
// Pages serves it as a normal 200 file and crawlers see real per-page
// content before any client-side JS runs. The React app then boots exactly
// as it does today and takes over rendering once the bundle loads.
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, '..', 'dist');
const SITE_ORIGIN = 'https://www.parkbnb.space';

const ROUTES = [
  {
    path: '',
    canonical: '/',
  },
  {
    path: 'vehicle-rc-check',
    title: 'Free Vehicle RC Check Online - Verify Car & Bike Registration Details | ParkBnB India',
    description:
      "Check any Indian vehicle's RC (registration certificate) details online for free - owner info, make/model, insurance, PUC status, and more. Instant results by number plate.",
    keywords:
      'vehicle RC check, RC verification, vehicle registration check online, check car owner details, bike RC status, Vahan RC check',
  },
  {
    path: 'echallan-check',
    title: 'Check e-Challan Status Online Free - Traffic Fine Lookup by Vehicle Number | ParkBnB India',
    description:
      'Check pending e-Challan traffic fines for any Indian vehicle online, free. Instant results by number plate - see challan count, amount, and status.',
    keywords:
      'e-challan check, traffic challan status, check challan online, vehicle challan lookup, echallan parivahan, traffic fine check',
  },
  {
    path: 'tools',
    title: 'Vehicle Tools - RC Check & e-Challan Status | ParkBnB India',
    description:
      'Check vehicle RC registration details and e-Challan traffic fine status online, free, for any Indian vehicle. Log in with email, WhatsApp, or Google.',
  },
];

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const indexPath = path.join(DIST, 'index.html');
const baseHtml = readFileSync(indexPath, 'utf8');

for (const route of ROUTES) {
  let html = baseHtml;

  if (route.title) {
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`);
  }
  if (route.description) {
    html = html.replace(
      /(<meta name="description" content=")[^"]*(")/,
      `$1${escapeHtml(route.description)}$2`
    );
  }
  if (route.keywords) {
    html = html.replace(/(<meta name="keywords" content=")[^"]*(")/, `$1${escapeHtml(route.keywords)}$2`);
  }

  const canonicalHref = `${SITE_ORIGIN}${route.canonical || `/${route.path}`}`;
  const canonicalTag = `<link rel="canonical" href="${canonicalHref}" />`;
  html = html.includes('rel="canonical"')
    ? html.replace(/<link rel="canonical"[^>]*>/, canonicalTag)
    : html.replace('</head>', `    ${canonicalTag}\n  </head>`);

  const outDir = route.path ? path.join(DIST, route.path) : DIST;
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, 'index.html'), html);
  console.log(`[generate-static-routes] wrote dist/${route.path ? route.path + '/' : ''}index.html`);
}
