import { useEffect, useRef } from 'react';

/**
 * Offline / no-WebGL 3D isometric fallback drawn on a <canvas>.
 * Keeps the map from ever rendering blank when Mapbox GL or WebGL is unavailable.
 */
export default function IsometricFallback({ route = [], pins = [], height = 520 }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#F7FAFC';
    ctx.fillRect(0, 0, width, height);

    // Isometric ground grid
    ctx.strokeStyle = '#dbe4ef';
    ctx.lineWidth = 1;
    for (let i = 0; i <= width; i += 24) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - height * 0.5, height);
      ctx.stroke();
    }

    // 3D building blocks along the route
    const project = (lng, lat) => {
      const x = ((lng + 180) / 360) * width;
      const y = height * 0.5 - ((lat + 90) / 180) * height;
      return { x, y };
    };

    ctx.fillStyle = '#003D9B';
    route.forEach(([lng, lat], index) => {
      if (index % 2 !== 0) return;
      const { x, y } = project(lng, lat);
      const h = 40 + ((index * 17) % 60);
      ctx.fillStyle = '#003D9B';
      ctx.fillRect(x - 8, y - h, 16, h);
      ctx.fillStyle = 'rgba(61,123,255,0.35)';
      ctx.fillRect(x - 2, y - h, 4, h);
    });

    // Dashed route arc
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = '#0052CC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const points = route.map(([lng, lat]) => project(lng, lat));
    points.forEach(({ x, y }, index) => {
      if (index === 0) ctx.moveTo(x, y);
      else ctx.quadraticCurveTo(x, y - 30, x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Price pins
    pins.forEach((pin) => {
      const { x, y } = project(pin.lng, pin.lat);
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#0052CC';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#0D2247';
      ctx.font = 'bold 12px "Fira Code", monospace';
      ctx.fillText(pin.price, x + 10, y - 10);
    });
  }, [route, pins, height]);

  return (
    <canvas
      ref={ref}
      style={{ width: '100%', height }}
      className="block w-full rounded-xl border border-navy-100/60"
    />
  );
}
