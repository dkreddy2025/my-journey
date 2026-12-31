import React, { useEffect, useState } from 'react';
import type { Season, ThemeMode } from '../types/lifeos';

interface SeasonalBackgroundProps {
  season: Season;
  theme: ThemeMode;
}

const SEASON_PHOTOS: Record<
  Season,
  {
    local: string;
    unsplash: string;
    fallbackGradient: string;
    alt: string;
  }
> = {
  spring: {
    local: '/backgrounds/spring.jpg',
    unsplash:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=2400&q=85',
    fallbackGradient:
      'radial-gradient(ellipse at 25% 20%, rgba(132, 169, 157, 0.35), transparent 55%), linear-gradient(160deg, #10181d 0%, #1c2c2b 52%, #0b0e14 100%)',
    alt: 'Misty sunrise mountain valley with fresh green pines',
  },
  summer: {
    local: '/backgrounds/summer.jpg',
    unsplash:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2400&q=85',
    fallbackGradient:
      'radial-gradient(ellipse at 70% 25%, rgba(92, 137, 166, 0.32), transparent 55%), linear-gradient(160deg, #09121e 0%, #132538 50%, #090c13 100%)',
    alt: 'Deep twilight blue-hour mountain lake',
  },
  autumn: {
    local: '/backgrounds/autumn.jpg',
    unsplash:
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=2400&q=85',
    fallbackGradient:
      'radial-gradient(ellipse at 35% 30%, rgba(168, 124, 92, 0.3), transparent 55%), linear-gradient(160deg, #141118 0%, #2a201c 52%, #0a0c12 100%)',
    alt: 'Moody foggy forest mountains with subtle autumn foliage at dusk',
  },
  winter: {
    local: '/backgrounds/winter.jpg',
    unsplash:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2400&q=85',
    fallbackGradient:
      'radial-gradient(ellipse at 60% 18%, rgba(130, 154, 184, 0.3), transparent 55%), linear-gradient(160deg, #080d16 0%, #162030 50%, #090b10 100%)',
    alt: 'Crisp snowy alpine peaks under a twilight sky',
  },
};

export const SeasonalBackground: React.FC<SeasonalBackgroundProps> = ({ season, theme }) => {
  const cfg = SEASON_PHOTOS[season];
  const [src, setSrc] = useState<string>(cfg.unsplash);
  const [loaded, setLoaded] = useState(false);

  // Prefer local override in /backgrounds/{season}.jpg if present, otherwise Unsplash URL
  useEffect(() => {
    let active = true;
    setLoaded(false);
    setSrc(cfg.unsplash);

    const img = new Image();
    img.onload = () => {
      if (active) {
        setSrc(cfg.local);
        setLoaded(true);
      }
    };
    img.onerror = () => {
      // keep Unsplash URL
    };
    img.src = cfg.local;

    return () => {
      active = false;
    };
  }, [cfg.local, cfg.unsplash]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      style={{ background: cfg.fallbackGradient }}
    >
      {/* Realistic photography layer with gentle 35s ambient Ken Burns zoom */}
      <img
        key={season}
        src={src}
        alt={cfg.alt}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(false)}
        className={`h-full w-full object-cover object-center transition-opacity duration-700 ken-burns ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Smooth scrim + atmospheric vignette for razor-sharp card readability */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(ellipse at 50% 30%, rgba(10, 12, 18, 0.58) 0%, rgba(10, 12, 18, 0.80) 100%)'
              : 'radial-gradient(ellipse at 50% 30%, rgba(236, 240, 246, 0.58) 0%, rgba(220, 226, 236, 0.78) 100%)',
        }}
      />

      {/* Subtle top-to-bottom depth veil */}
      <div
        className="absolute inset-0"
        style={{
          background:
            theme === 'dark'
              ? 'linear-gradient(180deg, rgba(10, 12, 18, 0.42) 0%, rgba(10, 12, 18, 0.18) 45%, rgba(10, 12, 18, 0.62) 100%)'
              : 'linear-gradient(180deg, rgba(248, 250, 252, 0.42) 0%, rgba(241, 245, 249, 0.14) 50%, rgba(226, 232, 240, 0.52) 100%)',
        }}
      />
    </div>
  );
};
