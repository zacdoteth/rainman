import React, { useMemo, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

// ═══════════════════════════════════════════════════════════════════════════════
// PEACEFUL RAIN - Japanese cafe vibes, gentle falling rain
// ═══════════════════════════════════════════════════════════════════════════════

interface RainDrop {
  x: number;
  y: number;
  speed: number;
  length: number;
  opacity: number;
}

const PeacefulRain: React.FC<{ intensity?: number }> = ({ intensity = 0.5 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dropsRef = useRef<RainDrop[]>([]);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Initialize gentle rain - calm, meditative
    const dropCount = Math.floor(50 * intensity);
    dropsRef.current = [];

    for (let i = 0; i < dropCount; i++) {
      dropsRef.current.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: 3 + Math.random() * 4,
        length: 25 + Math.random() * 35,
        opacity: 0.12 + Math.random() * 0.18,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      dropsRef.current.forEach(drop => {
        drop.y += drop.speed;
        drop.x += 0.15; // Very gentle wind

        if (drop.y > canvas.height + 50) {
          drop.y = -drop.length - Math.random() * 80;
          drop.x = Math.random() * canvas.width;
        }

        // Soft gradient rain streak
        const gradient = ctx.createLinearGradient(
          drop.x, drop.y - drop.length / 2,
          drop.x, drop.y + drop.length / 2
        );
        gradient.addColorStop(0, 'rgba(180, 200, 220, 0)');
        gradient.addColorStop(0.3, `rgba(180, 200, 220, ${drop.opacity * 0.5})`);
        gradient.addColorStop(0.7, `rgba(200, 215, 230, ${drop.opacity})`);
        gradient.addColorStop(1, 'rgba(180, 200, 220, 0)');

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y - drop.length / 2);
        ctx.lineTo(drop.x, drop.y + drop.length / 2);
        ctx.stroke();
      });

      // Soft mist at bottom
      const mistGradient = ctx.createLinearGradient(0, canvas.height - 120, 0, canvas.height);
      mistGradient.addColorStop(0, 'rgba(180, 200, 220, 0)');
      mistGradient.addColorStop(1, 'rgba(180, 200, 220, 0.04)');
      ctx.fillStyle = mistGradient;
      ctx.fillRect(0, canvas.height - 120, canvas.width, 120);

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [intensity]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
};

// ═══════════════════════════════════════════════════════════════════════════════
// SNOW - Gentle drifting snowflakes with depth
// ═══════════════════════════════════════════════════════════════════════════════

interface Snowflake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  wobble: number;
  wobbleSpeed: number;
  layer: number;
}

const GentleSnow: React.FC<{ intensity?: number }> = ({ intensity = 0.7 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flakesRef = useRef<Snowflake[]>([]);
  const animationRef = useRef<number>();
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const flakeCount = Math.floor(60 * intensity);
    flakesRef.current = [];

    for (let i = 0; i < flakeCount; i++) {
      const layer = i % 3;
      flakesRef.current.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: 0,
        vy: layer === 0 ? 0.2 + Math.random() * 0.2 :
            layer === 1 ? 0.4 + Math.random() * 0.3 :
            0.6 + Math.random() * 0.4,
        size: layer === 0 ? 1 + Math.random() * 1 :
              layer === 1 ? 2 + Math.random() * 1.5 :
              3 + Math.random() * 2,
        opacity: layer === 0 ? 0.2 + Math.random() * 0.1 :
                 layer === 1 ? 0.35 + Math.random() * 0.15 :
                 0.5 + Math.random() * 0.2,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.015 + Math.random() * 0.02,
        layer
      });
    }

    const render = () => {
      timeRef.current += 16;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const globalWind = Math.sin(timeRef.current * 0.0002) * 0.3;

      flakesRef.current.forEach(flake => {
        flake.wobble += flake.wobbleSpeed;
        flake.vx = Math.sin(flake.wobble) * 0.5 + globalWind * (flake.layer + 1);

        flake.x += flake.vx;
        flake.y += flake.vy;

        if (flake.y > canvas.height + flake.size) {
          flake.y = -flake.size - Math.random() * 30;
          flake.x = Math.random() * canvas.width;
        }
        if (flake.x > canvas.width + 30) flake.x = -30;
        if (flake.x < -30) flake.x = canvas.width + 30;

        // Soft glowing snowflake
        const gradient = ctx.createRadialGradient(
          flake.x, flake.y, 0,
          flake.x, flake.y, flake.size * 1.5
        );
        gradient.addColorStop(0, `rgba(255, 255, 255, ${flake.opacity})`);
        gradient.addColorStop(0.5, `rgba(230, 240, 255, ${flake.opacity * 0.5})`);
        gradient.addColorStop(1, 'rgba(220, 235, 255, 0)');

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.size * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [intensity]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
};

// ═══════════════════════════════════════════════════════════════════════════════
// FROSTED GLASS - Clean, professional frost effect (not weird bacteria)
// ═══════════════════════════════════════════════════════════════════════════════

const FrostedGlass: React.FC<{ intensity?: number }> = ({ intensity = 0.6 }) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Top frost band */}
      <div
        className="absolute top-0 left-0 right-0 h-32"
        style={{
          background: `linear-gradient(to bottom,
            rgba(200, 220, 240, ${0.15 * intensity}) 0%,
            rgba(180, 210, 235, ${0.08 * intensity}) 40%,
            transparent 100%)`,
          backdropFilter: `blur(${2 * intensity}px)`,
        }}
      />

      {/* Bottom frost band */}
      <div
        className="absolute bottom-0 left-0 right-0 h-24"
        style={{
          background: `linear-gradient(to top,
            rgba(200, 220, 240, ${0.12 * intensity}) 0%,
            rgba(180, 210, 235, ${0.05 * intensity}) 50%,
            transparent 100%)`,
        }}
      />

      {/* Corner frost - subtle vignette style */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at top left, rgba(180, 210, 240, ${0.1 * intensity}) 0%, transparent 40%),
            radial-gradient(ellipse at top right, rgba(180, 210, 240, ${0.08 * intensity}) 0%, transparent 35%),
            radial-gradient(ellipse at bottom left, rgba(180, 210, 240, ${0.08 * intensity}) 0%, transparent 35%),
            radial-gradient(ellipse at bottom right, rgba(180, 210, 240, ${0.1 * intensity}) 0%, transparent 40%)
          `,
        }}
      />

      {/* Subtle ice texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};

// Breath vapor for freezing temps
const BreathVapor: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Array<{ x: number; y: number; vx: number; vy: number; life: number; maxLife: number; size: number }>>([]);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let lastSpawn = 0;

    const render = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (time - lastSpawn > 400) {
        const spawnX = Math.random() * canvas.width;
        const spawnY = canvas.height * 0.5 + Math.random() * canvas.height * 0.3;
        for (let i = 0; i < 2; i++) {
          particlesRef.current.push({
            x: spawnX + (Math.random() - 0.5) * 15,
            y: spawnY,
            vx: (Math.random() - 0.5) * 0.3,
            vy: -0.2 - Math.random() * 0.2,
            life: 0,
            maxLife: 100 + Math.random() * 50,
            size: 8 + Math.random() * 12
          });
        }
        lastSpawn = time;
      }

      particlesRef.current = particlesRef.current.filter(p => {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.size += 0.08;
        p.vx *= 0.995;

        if (p.life >= p.maxLife) return false;

        const progress = p.life / p.maxLife;
        const opacity = Math.sin(progress * Math.PI) * 0.1;

        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        gradient.addColorStop(0, `rgba(200, 220, 240, ${opacity})`);
        gradient.addColorStop(1, 'rgba(200, 220, 240, 0)');

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        return true;
      });

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
};

// ═══════════════════════════════════════════════════════════════════════════════
// SUN EFFECTS - God rays, floating dust, heat shimmer
// ═══════════════════════════════════════════════════════════════════════════════

const GodRays: React.FC<{ color?: string; intensity?: number; rotate?: boolean }> = ({
  color = '255, 220, 150',
  intensity = 0.35,
  rotate = true
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Rays stretch diagonally from top-right to bottom-left (~45 degrees)
    const rayCount = intensity > 0.5 ? 12 : 8;
    const rays = Array.from({ length: rayCount }, (_, i) => ({
      // Angle spread: pointing toward bottom-left corner
      baseAngle: Math.PI * 0.55 + (i / rayCount) * Math.PI * 0.45,
      width: 0.025 + Math.random() * 0.05,
      opacity: intensity > 0.5 ? (0.1 + Math.random() * 0.1) : (0.06 + Math.random() * 0.08),
      pulseSpeed: 0.00012 + Math.random() * 0.00025,
      pulseOffset: Math.random() * Math.PI * 2
    }));

    const render = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Sun origin: top-right corner, slightly off screen
      const sunX = canvas.width + 100;
      const sunY = -100;

      // Very slow rotation for subtle movement
      const globalRotation = rotate ? Math.sin(time * 0.000015) * 0.04 + (time * 0.000005) : 0;

      rays.forEach(ray => {
        const pulseOpacity = ray.opacity * (0.9 + Math.sin(time * ray.pulseSpeed + ray.pulseOffset) * 0.1);
        const raySway = Math.sin(time * 0.00006 + ray.pulseOffset) * 0.015;

        ctx.save();
        ctx.translate(sunX, sunY);
        ctx.rotate(ray.baseAngle + globalRotation + raySway);

        // Long rays that reach diagonally across the entire screen
        const diagonal = Math.sqrt(canvas.width * canvas.width + canvas.height * canvas.height);
        const rayLength = diagonal * 1.5;

        const gradient = ctx.createLinearGradient(0, 0, 0, rayLength);
        gradient.addColorStop(0, `rgba(${color}, ${pulseOpacity * intensity * 0.7})`);
        gradient.addColorStop(0.15, `rgba(${color}, ${pulseOpacity * intensity * 0.45})`);
        gradient.addColorStop(0.4, `rgba(${color}, ${pulseOpacity * intensity * 0.2})`);
        gradient.addColorStop(0.7, `rgba(${color}, ${pulseOpacity * intensity * 0.06})`);
        gradient.addColorStop(1, `rgba(${color}, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-ray.width * rayLength * 0.35, rayLength);
        ctx.lineTo(ray.width * rayLength * 0.35, rayLength);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      });

      // Sun glow in corner
      const glowPulse = 0.92 + Math.sin(time * 0.00012) * 0.08;
      const glowRadius = intensity > 0.5 ? 450 : 350;
      const sunGradient = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, glowRadius);
      sunGradient.addColorStop(0, `rgba(${color}, ${0.45 * intensity * glowPulse})`);
      sunGradient.addColorStop(0.2, `rgba(${color}, ${0.25 * intensity * glowPulse})`);
      sunGradient.addColorStop(0.5, `rgba(${color}, ${0.1 * intensity * glowPulse})`);
      sunGradient.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = sunGradient;
      ctx.fillRect(sunX - glowRadius, sunY - glowRadius, glowRadius * 2, glowRadius * 2);

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [color, intensity, rotate]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
};

const SunDust: React.FC<{ color?: string }> = ({ color = '255, 230, 180' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Array<{ x: number; y: number; vx: number; vy: number; size: number; opacity: number; wobble: number }>>([]);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    particlesRef.current = Array.from({ length: 30 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -0.05 + Math.random() * 0.1,
      size: 1 + Math.random() * 1.5,
      opacity: 0.15 + Math.random() * 0.2,
      wobble: Math.random() * Math.PI * 2
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current.forEach(p => {
        p.wobble += 0.015;
        p.x += p.vx + Math.sin(p.wobble) * 0.2;
        p.y += p.vy + Math.cos(p.wobble * 0.7) * 0.15;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.5);
        gradient.addColorStop(0, `rgba(${color}, ${p.opacity})`);
        gradient.addColorStop(0.5, `rgba(${color}, ${p.opacity * 0.3})`);
        gradient.addColorStop(1, `rgba(${color}, 0)`);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [color]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
};

const HeatShimmer: React.FC = () => (
  <motion.div
    className="absolute bottom-0 left-0 right-0 h-1/4 pointer-events-none"
    style={{
      background: 'linear-gradient(to top, rgba(255,200,100,0.06), transparent)',
    }}
    animate={{
      opacity: [0.4, 0.6, 0.4],
    }}
    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
  />
);

// ═══════════════════════════════════════════════════════════════════════════════
// CLOUDS - Subtle, transparent floating clouds
// ═══════════════════════════════════════════════════════════════════════════════

const FloatingCloud: React.FC<{ delay: number; size: number; top: string; opacity: number }> = ({
  delay, size, top, opacity
}) => (
  <motion.div
    initial={{ x: '-20%', opacity: 0 }}
    animate={{
      x: ['120%', '-20%'],
      opacity: [0, opacity, opacity, 0]
    }}
    transition={{
      duration: 120 + delay * 25,
      delay: delay * 10,
      repeat: Infinity,
      ease: 'linear'
    }}
    className="absolute pointer-events-none"
    style={{ top }}
  >
    <svg width={size} height={size * 0.6} viewBox="0 0 100 60" fill="white" style={{ opacity: opacity * 0.4 }}>
      <ellipse cx="30" cy="40" rx="25" ry="18" />
      <ellipse cx="55" cy="35" rx="30" ry="22" />
      <ellipse cx="75" cy="42" rx="20" ry="15" />
      <ellipse cx="45" cy="28" rx="18" ry="14" />
    </svg>
  </motion.div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// STORM - Rain + Lightning
// ═══════════════════════════════════════════════════════════════════════════════

const Lightning: React.FC = () => {
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const strike = () => {
      if (Math.random() > 0.7) {
        setFlash(true);
        setTimeout(() => setFlash(false), 80);
        setTimeout(() => {
          if (Math.random() > 0.5) {
            setFlash(true);
            setTimeout(() => setFlash(false), 40);
          }
        }, 120);
      }
      setTimeout(strike, 4000 + Math.random() * 6000);
    };
    const timeout = setTimeout(strike, 3000);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <motion.div
      className="absolute inset-0 pointer-events-none"
      animate={{ opacity: flash ? 0.2 : 0 }}
      transition={{ duration: 0.03 }}
      style={{ background: 'rgba(200, 210, 240, 1)' }}
    />
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// UI THEME COLORS - Cozy, warm tones even for rain
// ═══════════════════════════════════════════════════════════════════════════════

export interface UIThemeColors {
  cardBg: string;
  cardBgHover: string;
  cardBorder: string;
  cardBorderHover: string;
  headerBg: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
}

type WeatherTheme = 'rain' | 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'hot' | 'cold' | 'stormy' | 'windy' | 'freezing';

const getWeatherTheme = (temp?: number, icon?: string): WeatherTheme => {
  if (!icon) return 'rain';

  if (icon.includes('🌩') || icon.includes('⛈') || icon.includes('🌪')) return 'stormy';
  if (icon.includes('💨') || icon.includes('🍃')) return 'windy';
  if (icon.includes('🥵') || (temp && temp >= 85)) return 'hot';
  if (icon.includes('🥶')) return 'freezing';
  if (temp && temp <= 28) return 'freezing';
  if (temp && temp <= 35) return 'cold';
  if (icon.includes('🌧') || icon.includes('💧') || icon.includes('🌦')) return 'rainy';
  if (icon.includes('🌨') || icon.includes('❄')) return 'snowy';
  if (icon.includes('☁') || icon.includes('⛅')) return 'cloudy';
  if (icon.includes('☀') || icon.includes('🌤')) return 'sunny';

  if (temp) {
    if (temp >= 80) return 'hot';
    if (temp >= 70) return 'sunny';
    if (temp >= 50) return 'cloudy';
    if (temp >= 32) return 'cold';
    return 'freezing';
  }

  return 'rain';
};

// Get UI colors - Spotify-inspired, cohesive with background
export const getUIThemeColors = (temp?: number, icon?: string): UIThemeColors => {
  const theme = getWeatherTheme(temp, icon);

  // Warm themes (sunny, hot) - rich amber gold tones
  if (theme === 'sunny' || theme === 'hot') {
    return {
      cardBg: 'rgba(70, 50, 25, 0.65)',
      cardBgHover: 'rgba(85, 60, 30, 0.72)',
      cardBorder: 'rgba(255, 190, 100, 0.18)',
      cardBorderHover: 'rgba(255, 190, 100, 0.32)',
      headerBg: 'rgba(60, 45, 22, 0.82)',
      textPrimary: 'rgba(255, 252, 245, 1)',
      textSecondary: 'rgba(255, 210, 150, 0.75)',
      accent: '#ffcc70',
    };
  }

  // Snowy - Spotify pink/lavender dreamy
  if (theme === 'snowy') {
    return {
      cardBg: 'rgba(70, 55, 75, 0.65)',
      cardBgHover: 'rgba(85, 68, 90, 0.72)',
      cardBorder: 'rgba(232, 180, 200, 0.18)',
      cardBorderHover: 'rgba(232, 180, 200, 0.32)',
      headerBg: 'rgba(55, 45, 60, 0.82)',
      textPrimary: 'rgba(255, 245, 250, 1)',
      textSecondary: 'rgba(232, 180, 200, 0.75)',
      accent: '#e8b4c8',
    };
  }

  // Cold/Freezing - clean ice blue/cyan (NO purple at all)
  if (theme === 'cold' || theme === 'freezing') {
    return {
      cardBg: 'rgba(25, 45, 60, 0.65)',
      cardBgHover: 'rgba(30, 55, 72, 0.72)',
      cardBorder: 'rgba(80, 170, 210, 0.18)',
      cardBorderHover: 'rgba(80, 170, 210, 0.32)',
      headerBg: 'rgba(20, 38, 52, 0.82)',
      textPrimary: 'rgba(230, 248, 255, 1)',
      textSecondary: 'rgba(110, 185, 215, 0.75)',
      accent: '#5ec4e8',
    };
  }

  // Stormy - moody deep purple
  if (theme === 'stormy') {
    return {
      cardBg: 'rgba(35, 30, 45, 0.7)',
      cardBgHover: 'rgba(45, 38, 58, 0.76)',
      cardBorder: 'rgba(120, 100, 160, 0.18)',
      cardBorderHover: 'rgba(120, 100, 160, 0.32)',
      headerBg: 'rgba(28, 24, 38, 0.85)',
      textPrimary: 'rgba(230, 225, 245, 1)',
      textSecondary: 'rgba(150, 140, 180, 0.75)',
      accent: '#9a8ac0',
    };
  }

  // Cloudy - Spotify cyan-teal
  if (theme === 'cloudy') {
    return {
      cardBg: 'rgba(40, 60, 70, 0.65)',
      cardBgHover: 'rgba(50, 72, 85, 0.72)',
      cardBorder: 'rgba(78, 205, 196, 0.18)',
      cardBorderHover: 'rgba(78, 205, 196, 0.32)',
      headerBg: 'rgba(32, 50, 58, 0.82)',
      textPrimary: 'rgba(240, 255, 252, 1)',
      textSecondary: 'rgba(120, 200, 190, 0.75)',
      accent: '#4ecdc4',
    };
  }

  // Default rain - Teal-blue dreamy, like a peaceful cafe
  return {
    cardBg: 'rgba(35, 55, 68, 0.65)',
    cardBgHover: 'rgba(45, 68, 82, 0.72)',
    cardBorder: 'rgba(78, 180, 190, 0.15)',
    cardBorderHover: 'rgba(78, 180, 190, 0.28)',
    headerBg: 'rgba(28, 45, 55, 0.82)',
    textPrimary: 'rgba(240, 250, 255, 1)',
    textSecondary: 'rgba(120, 180, 195, 0.75)',
    accent: '#5cc5c0',
  };
};

// ═══════════════════════════════════════════════════════════════════════════════
// BACKGROUND COLORS
// ═══════════════════════════════════════════════════════════════════════════════

const themeColors: Record<WeatherTheme, {
  bg1: string; bg2: string; bg3: string;
  glow1: string; glow2: string;
}> = {
  // Peaceful rain - Spotify-inspired teal-blue, dreamy
  rain: {
    bg1: '#2d4a5c', bg2: '#243a4a', bg3: '#1a2d3d',
    glow1: 'rgba(78,205,196,0.2)', glow2: 'rgba(69,183,209,0.15)',
  },
  rainy: {
    bg1: '#284555', bg2: '#1f3545', bg3: '#162835',
    glow1: 'rgba(78,205,196,0.25)', glow2: 'rgba(69,183,209,0.18)',
  },
  // Sunny - rich warm amber gold
  sunny: {
    bg1: '#8a6d3a', bg2: '#745a30', bg3: '#5e4828',
    glow1: 'rgba(255,200,100,0.4)', glow2: 'rgba(255,170,70,0.3)',
  },
  // Hot - deep amber orange
  hot: {
    bg1: '#a86030', bg2: '#905028', bg3: '#784020',
    glow1: 'rgba(255,160,80,0.45)', glow2: 'rgba(255,130,60,0.35)',
  },
  // Cloudy - Spotify cyan-teal dreamy
  cloudy: {
    bg1: '#3a5560', bg2: '#2d4550', bg3: '#223540',
    glow1: 'rgba(78,205,196,0.22)', glow2: 'rgba(150,230,161,0.15)',
  },
  // Snowy - Spotify pink/lavender dreamy
  snowy: {
    bg1: '#5a4a60', bg2: '#4a3d50', bg3: '#3a3040',
    glow1: 'rgba(232,180,184,0.28)', glow2: 'rgba(184,169,201,0.2)',
  },
  // Cold - clean ice blue (NO purple - pure cyan/teal tones)
  cold: {
    bg1: '#1e3d4d', bg2: '#183442', bg3: '#122a36',
    glow1: 'rgba(70,180,220,0.28)', glow2: 'rgba(50,160,200,0.2)',
  },
  // Freezing - deeper ice blue (NO purple - pure cyan/teal tones)
  freezing: {
    bg1: '#1a3545', bg2: '#152c3a', bg3: '#10232e',
    glow1: 'rgba(80,190,230,0.28)', glow2: 'rgba(60,170,210,0.2)',
  },
  // Stormy - moody deep purple
  stormy: {
    bg1: '#2a2535', bg2: '#201c28', bg3: '#15121c',
    glow1: 'rgba(120,100,160,0.2)', glow2: 'rgba(100,80,140,0.12)',
  },
  // Windy - sage/mint atmospheric
  windy: {
    bg1: '#3a4a48', bg2: '#2d3d3a', bg3: '#22302d',
    glow1: 'rgba(150,200,180,0.22)', glow2: 'rgba(120,180,160,0.15)',
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

interface WeatherBackgroundProps {
  dominantTemp?: number;
  dominantIcon?: string;
}

export const WeatherBackground: React.FC<WeatherBackgroundProps> = ({ dominantTemp, dominantIcon }) => {
  const theme = useMemo(() => getWeatherTheme(dominantTemp, dominantIcon), [dominantTemp, dominantIcon]);
  const colors = themeColors[theme];

  return (
    <motion.div
      className="fixed inset-0 -z-10 overflow-hidden"
      animate={{
        background: `linear-gradient(180deg, ${colors.bg1} 0%, ${colors.bg2} 50%, ${colors.bg3} 100%)`
      }}
      transition={{ duration: 1.5, ease: 'easeInOut' }}
    >
      {/* Ambient glows */}
      <motion.div
        className="absolute -top-32 -right-32 w-[350px] h-[350px] rounded-full"
        style={{ filter: 'blur(90px)' }}
        animate={{
          background: colors.glow1,
          scale: [1, 1.1, 1],
          opacity: [0.5, 0.7, 0.5]
        }}
        transition={{ duration: 12, repeat: Infinity }}
      />
      <motion.div
        className="absolute top-1/2 -left-32 w-[280px] h-[280px] rounded-full"
        style={{ filter: 'blur(70px)' }}
        animate={{
          background: colors.glow2,
          scale: [1, 1.08, 1],
          opacity: [0.4, 0.55, 0.4]
        }}
        transition={{ duration: 14, repeat: Infinity, delay: 4 }}
      />

      {/* Ambient rays - prominent when sunny/hot, subtle otherwise */}
      <GodRays
        color={theme === 'sunny' || theme === 'hot' ? '255, 210, 120' : '200, 210, 230'}
        intensity={
          theme === 'hot' ? 0.8 :
          theme === 'sunny' ? 0.65 :
          theme === 'stormy' ? 0.02 :
          0.06
        }
        rotate={true}
      />

      {/* Extra sun glow for sunny/hot - Apple-style elegant, persistent */}
      {(theme === 'sunny' || theme === 'hot') && (
        <>
          {/* Main rotating sun glow */}
          <motion.div
            key={`sun-glow-${theme}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: theme === 'hot' ? 0.9 : 0.8,
              scale: 1,
              rotate: [0, 360]
            }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{
              opacity: { duration: 0.6, ease: 'easeOut' },
              scale: { duration: 0.6, ease: 'easeOut' },
              rotate: { duration: 90, repeat: Infinity, ease: 'linear' }
            }}
            className="absolute -top-32 -right-32 w-[400px] h-[400px] pointer-events-none"
            style={{
              background: `radial-gradient(circle, rgba(255,200,100,${theme === 'hot' ? 0.35 : 0.28}) 0%, rgba(255,180,80,${theme === 'hot' ? 0.18 : 0.12}) 35%, transparent 70%)`,
              filter: 'blur(40px)',
            }}
          />
          {/* Secondary pulsing glow - warmer core */}
          <motion.div
            key={`sun-core-${theme}`}
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0.5, 0.7, 0.5],
              scale: [1, 1.1, 1],
            }}
            transition={{
              opacity: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
              scale: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="absolute -top-20 -right-20 w-60 h-60 pointer-events-none"
            style={{
              background: `radial-gradient(circle, rgba(255,220,140,${theme === 'hot' ? 0.5 : 0.35}) 0%, rgba(255,190,100,${theme === 'hot' ? 0.25 : 0.15}) 40%, transparent 70%)`,
              filter: 'blur(25px)',
            }}
          />
          {/* Lens flare effect */}
          <motion.div
            key={`lens-flare-${theme}`}
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0.15, 0.3, 0.15],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute top-24 right-24 w-4 h-4 rounded-full pointer-events-none"
            style={{
              background: 'rgba(255, 255, 255, 0.8)',
              boxShadow: '0 0 30px 10px rgba(255, 240, 200, 0.4)',
            }}
          />
        </>
      )}

      {/* Weather effects */}
      {(theme === 'rain' || theme === 'rainy') && <PeacefulRain intensity={theme === 'rainy' ? 0.7 : 0.5} />}

      {(theme === 'sunny' || theme === 'hot') && <SunDust color="255, 225, 170" />}
      {theme === 'hot' && <HeatShimmer />}

      {(theme === 'snowy' || theme === 'cold') && <GentleSnow intensity={theme === 'snowy' ? 0.7 : 0.4} />}

      {theme === 'freezing' && (
        <>
          <GentleSnow intensity={0.5} />
          <FrostedGlass intensity={0.7} />
          <BreathVapor />
        </>
      )}

      {theme === 'stormy' && (
        <>
          <PeacefulRain intensity={0.9} />
          <Lightning />
        </>
      )}

      {/* Clouds for appropriate themes */}
      {(theme === 'cloudy' || theme === 'rainy' || theme === 'stormy') && (
        <>
          <FloatingCloud delay={0} size={160} top="8%" opacity={0.2} />
          <FloatingCloud delay={4} size={130} top="28%" opacity={0.15} />
          <FloatingCloud delay={8} size={145} top="52%" opacity={0.1} />
        </>
      )}

      {/* Subtle noise */}
      <div
        className="absolute inset-0 opacity-[0.015] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Soft vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.2) 100%)'
        }}
      />
    </motion.div>
  );
};

export default WeatherBackground;
