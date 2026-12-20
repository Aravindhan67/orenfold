const LOCATION_STORAGE_KEY = 'orenfold_live_location_v1';

export function getSavedLiveLocation() {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLiveLocationLocal(location) {
  try {
    if (location) {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
    } else {
      localStorage.removeItem(LOCATION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota issues
  }
}

/**
 * Requests the user's live GPS coordinates via the browser Geolocation API
 * and reverse-geocodes them into a structured shipping address using
 * OpenStreetMap Nominatim (no API key required).
 */
export async function detectLiveLocation() {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Geolocation is not supported by your browser.');
  }

  const coords = await new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error('Location access was denied. Please allow location permission in your browser settings.'));
        } else if (err.code === err.TIMEOUT) {
          reject(new Error('Location request timed out. Please try again.'));
        } else {
          reject(new Error('Could not determine your live location. Please enter it manually.'));
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  });

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.lat}&lon=${coords.lng}&addressdetails=1`;
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error('Geocoding service unavailable');
    }

    const data = await response.json();
    const addr = data.address || {};

    const streetParts = [
      addr.house_number,
      addr.road || addr.neighbourhood || addr.suburb || addr.quarter,
    ].filter(Boolean);

    const city =
      addr.city || addr.town || addr.village || addr.municipality || addr.county || '';
    const state = addr.state || addr.region || '';
    const postalCode = addr.postcode || '';
    const country = addr.country || 'India';
    const displayName =
      [city, state].filter(Boolean).join(', ') ||
      data.display_name?.split(',').slice(0, 2).join(',').trim() ||
      `${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}`;

    const resolved = {
      displayName,
      street: streetParts.join(', ') || addr.suburb || '',
      city,
      state,
      postalCode,
      country,
      lat: Number(coords.lat.toFixed(5)),
      lng: Number(coords.lng.toFixed(5)),
      updatedAt: new Date().toISOString(),
    };

    saveLiveLocationLocal(resolved);
    return resolved;
  } catch {
    // Graceful fallback with coordinates when reverse geocoding is blocked/offline
    const fallback = {
      displayName: `${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}`,
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      lat: Number(coords.lat.toFixed(5)),
      lng: Number(coords.lng.toFixed(5)),
      updatedAt: new Date().toISOString(),
    };
    saveLiveLocationLocal(fallback);
    return fallback;
  }
}
