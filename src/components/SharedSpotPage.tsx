import React, { useEffect, useState } from 'react';
import { MapPin, Star, Smartphone, ArrowLeft } from 'lucide-react';

const PROD_API_BASE = 'https://asia-south1-parkbnb-india.cloudfunctions.net/apiMumbai/api/v1';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.parkbnb.space';

interface SpotPreview {
  id: string;
  title: string;
  address: string;
  city: string;
  hourlyRate: number;
  rating: number;
  images?: string[];
  photos?: any[];
}

interface Props {
  spotId: string;
  onBackToHome: () => void;
}

// Public fallback page for a shared-parking-spot link (https://parkbnb.space/s/<id>).
// On Android, we never want a real user to actually linger here - the
// intent:// redirect below hands off straight to the installed app via its
// "com.parkbnb.space" package, with this page's content only as what's seen
// if that silently fails (app not installed) or on any non-Android device.
export const SharedSpotPage: React.FC<Props> = ({ spotId, onBackToHome }) => {
  const [spot, setSpot] = useState<SpotPreview | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const isAndroid = /android/i.test(navigator.userAgent);
    if (isAndroid) {
      const intentUrl =
        `intent://parkbnb.space/s/${spotId}#Intent;scheme=https;package=com.parkbnb.space;` +
        `S.browser_fallback_url=${encodeURIComponent(PLAY_STORE_URL)};end`;
      window.location.href = intentUrl;
    }
  }, [spotId]);

  useEffect(() => {
    fetch(`${PROD_API_BASE}/spots/${spotId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Spot not found');
        return res.json();
      })
      .then((data) => setSpot(data))
      .catch(() => setNotFound(true));
  }, [spotId]);

  const photo =
    spot?.images?.[0] ||
    (Array.isArray(spot?.photos) && spot?.photos?.[0] && (typeof spot.photos[0] === 'string' ? spot.photos[0] : spot.photos[0]?.url));

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center px-6 py-12">
      <button
        onClick={onBackToHome}
        className="absolute top-6 left-6 flex items-center gap-2 text-slate-400 hover:text-white transition text-sm"
      >
        <ArrowLeft className="w-4 h-4" /> ParkBnB India
      </button>

      <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-5 shadow-2xl">
        {notFound ? (
          <div className="text-center py-6">
            <MapPin className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-300 font-semibold">This parking spot link has expired or is no longer available.</p>
          </div>
        ) : !spot ? (
          <div className="text-center py-10">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : (
          <>
            {photo && (
              <img src={photo} alt={spot.title} className="w-full h-40 object-cover rounded-2xl" />
            )}
            <div>
              <h1 className="text-lg font-bold">{spot.title}</h1>
              <div className="flex items-center gap-1.5 text-sm text-slate-400 mt-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{spot.address}</span>
              </div>
              <div className="flex items-center gap-4 mt-3">
                <span className="text-emerald-400 font-bold text-lg">
                  ₹{spot.hourlyRate}
                  <span className="text-xs text-slate-400 font-normal">/hr</span>
                </span>
                {spot.rating > 0 && (
                  <span className="flex items-center gap-1 text-sm text-slate-300">
                    <Star className="w-3.5 h-3.5 text-amber-400" /> {spot.rating.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          </>
        )}

        <a
          href={PLAY_STORE_URL}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-2xl transition"
        >
          <Smartphone className="w-5 h-5" />
          Open in the ParkBnB App
        </a>
        <p className="text-center text-xs text-slate-500">
          A friend shared this parking spot with you via ParkBnB India.
        </p>
      </div>
    </div>
  );
};
