/**
 * Mapbox GL access token, loaded strictly from runtime/environment config.
 *
 * Configure one of:
 *   NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN   (Next.js)
 *   VITE_MAPBOX_ACCESS_TOKEN          (Vite)
 *   MAPBOX_ACCESS_TOKEN               (server/runtime)
 */
export function getMapboxToken() {
  if (typeof window === 'undefined') return '';
  return (
    process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ||
    process.env.VITE_MAPBOX_ACCESS_TOKEN ||
    process.env.MAPBOX_ACCESS_TOKEN ||
    ''
  );
}

export function webglSupported() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export const ROYAL_BLUE = '#0052CC';
export const ROYAL_BLUE_DARK = '#003D9B';
export const GLOW_BLUE = '#3D7BFF';
