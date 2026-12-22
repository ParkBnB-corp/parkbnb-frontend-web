// AdSense client/ad-slot ids are not secrets - they're visible in the page
// source and network requests of any live site that runs ads - so these are
// plain hardcoded constants, not env vars (this repo's GitHub Actions deploy
// runs `npm run build` with no env injection, so a gitignored .env value
// would never actually reach the production build anyway).

// Same Google Publisher ID as the mobile app's AdMob account (pub-4423993827357111) -
// AdSense and AdMob share one publisher id per Google account.
export const ADSENSE_CLIENT_ID = 'ca-pub-4423993827357111';

// Ad unit slot ids - empty until each unit is created in the AdSense dashboard
// (Ads -> By ad unit -> Display ads) and the site is approved. AdSlot renders
// a plain placeholder for any slot left empty here.
export const ADSENSE_SLOT_RC_LEFT = '';
export const ADSENSE_SLOT_RC_RIGHT = '';
export const ADSENSE_SLOT_CHALLAN_LEFT = '';
export const ADSENSE_SLOT_CHALLAN_RIGHT = '';
