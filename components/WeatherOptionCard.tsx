
import React, { useEffect, useRef } from 'react';

declare const Matter: any;

interface MarketOption {
  id: string;
  city: string;
  flag: string;
  icon: string;
  range: string;
  probability: number;
  volume: string;
  color: string;
}

export const WeatherOptionCard: React.FC<{
  market: MarketOption;
  isSelected: boolean;
  onSelect: () => void;
}> = ({ market, isSelected, onSelect }) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<any>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const { Engine, Render, Runner, Bodies, Composite } = Matter;
    const engine = Engine.create({ enableSleeping: true });
    engineRef.current = engine;

    const width = canvasRef.current.clientWidth;
    const height = 120; // More compact physics

    const render = Render.create({
      element: canvasRef.current,
      engine: engine,
      options: {
        width,
        height,
        wireframes: false,
        background: 'transparent',
        pixelRatio: window.devicePixelRatio,
      }
    });

    const ground = Bodies.rectangle(width / 2, height + 10, width, 20, { isStatic: true });
    const wallL = Bodies.rectangle(-5, height / 2, 10, height, { isStatic: true });
    const wallR = Bodies.rectangle(width + 5, height / 2, 10, height, { isStatic: true });

    Composite.add(engine.world, [ground, wallL, wallR]);

    const spawnRate = Math.max(1, Math.floor(market.probability / 15)); 
    let frame = 0;

    const updateInterval = setInterval(() => {
      frame++;
      if (frame % (20 - Math.min(18, spawnRate)) === 0) {
        const p = Bodies.circle(Math.random() * width, -5, 1.5 + Math.random() * 1.5, {
            restitution: 0.05,
            friction: 0.9,
            render: { fillStyle: market.color + '33' } 
        });
        Composite.add(engine.world, p);
      }
      if (engine.world.bodies.length > 80) {
        Composite.remove(engine.world, engine.world.bodies[3]); 
      }
    }, 1000 / 30);

    const handleUserBet = (e: any) => {
        if (e.detail.id === market.id) {
            const goldenBall = Bodies.circle(width / 2, -30, 14, {
                restitution: 0.2,
                friction: 0.5,
                density: 0.1,
                render: {
                    fillStyle: '#FFD700',
                    strokeStyle: '#ffffff',
                    lineWidth: 2,
                }
            });
            Composite.add(engine.world, goldenBall);
        }
    };
    window.addEventListener('USER_BET_CONFIRMED', handleUserBet);

    Runner.run(Runner.create(), engine);
    Render.run(render);

    return () => {
      clearInterval(updateInterval);
      window.removeEventListener('USER_BET_CONFIRMED', handleUserBet);
      Render.stop(render);
      Engine.clear(engine);
      render.canvas.remove();
    };
  }, [market.id, market.color, market.probability]);

  return (
    <div 
      onClick={onSelect}
      className={`relative rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer bg-[#0A0A0A]/80 ${
        isSelected 
        ? 'scale-[1.02] z-10 shadow-[0_0_20px_rgba(255,215,0,0.1)] border-white/60' 
        : 'hover:bg-[#111] border-white/5'
      }`}
      style={{ borderColor: isSelected ? 'white' : market.color + '22' }}
    >
      {/* Background Physics Layer */}
      <div ref={canvasRef} className="absolute inset-0 opacity-30 pointer-events-none" />

      {/* Content Overlay */}
      <div className="relative p-2.5 flex flex-col items-center gap-1.5">
        {/* Flag + City - Super compact */}
        <div className="flex items-center gap-1 opacity-60">
            <span className="text-[10px] leading-none">{market.flag}</span>
            <span className="text-[8px] jetbrains-mono font-bold tracking-widest">{market.city}</span>
        </div>

        {/* Center Icon */}
        <div 
            className="text-2xl filter drop-shadow-[0_0_8px_var(--glow-color)]"
            style={{ '--glow-color': market.color } as any}
        >
            {market.icon}
        </div>

        {/* Temp Range - Classy Small */}
        <div className="text-sm font-bold jetbrains-mono text-center leading-none" style={{ color: market.color }}>
            {market.range}
        </div>

        {/* Probability Bar */}
        <div className="w-full mt-1">
            <div className="flex justify-between items-center jetbrains-mono text-[8px] font-bold mb-0.5">
                <span style={{ color: market.color }}>{market.probability}%</span>
                <div className="flex-1 mx-1.5 h-[1.5px] bg-white/5 relative overflow-hidden rounded-full">
                    <div 
                        className="absolute left-0 top-0 h-full transition-all duration-1000" 
                        style={{ width: `${market.probability}%`, backgroundColor: market.color }}
                    />
                </div>
            </div>
        </div>

        {/* Volume - Bottom Section as requested */}
        <div className="w-full pt-1 border-t border-white/5 flex justify-center">
            <span className="text-[7px] font-bold jetbrains-mono tracking-tighter opacity-40 uppercase" style={{ color: market.color }}>
                ${market.volume} VOL
            </span>
        </div>
      </div>

      {isSelected && (
        <div className="absolute inset-0 bg-white/[0.03] pointer-events-none" />
      )}
    </div>
  );
};
