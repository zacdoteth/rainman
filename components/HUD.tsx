
import React, { useEffect, useState } from 'react';

export const HUD: React.FC = () => {
  const [temp, setTemp] = useState(34.2);
  const [humidity, setHumidity] = useState(82);

  useEffect(() => {
    const timer = setInterval(() => {
      setTemp(t => Number((t + (Math.random() * 0.1 - 0.05)).toFixed(1)));
      setHumidity(h => Math.min(100, Math.max(0, h + (Math.random() > 0.5 ? 1 : -1))));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute top-0 left-0 w-full z-20 p-4 pointer-events-none">
      <div className="glass rounded-none border-l-4 border-l-[#00F0FF] p-4 flex flex-col gap-3 max-w-md mx-auto">
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 bg-[#00F0FF] animate-pulse rounded-full" />
              <span className="jetbrains-mono text-[9px] uppercase tracking-[0.2em] text-[#00F0FF]">Live Telemetry</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight uppercase glitch-text leading-tight">
                White Christmas <br/>
                <span className="text-white/40 text-sm">NYC Market [ISO-24]</span>
            </h1>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="jetbrains-mono text-xs text-white/40 mb-1">SENS-CP-092</div>
            <div className="flex gap-3">
                <div className="text-right">
                    <div className="jetbrains-mono text-lg font-bold text-white leading-none">{temp}°</div>
                    <div className="text-[8px] text-white/40 uppercase">Temp</div>
                </div>
                <div className="text-right">
                    <div className="jetbrains-mono text-lg font-bold text-white leading-none">{humidity}%</div>
                    <div className="text-[8px] text-white/40 uppercase">RH</div>
                </div>
            </div>
          </div>
        </div>

        <div className="bg-white/5 h-[1px] w-full" />

        <div className="flex items-center gap-4">
            <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                    <span className="jetbrains-mono text-[10px] text-[#00F0FF] font-bold">YES: 20.4%</span>
                    <span className="jetbrains-mono text-[10px] text-[#FF0055] font-bold">NO: 79.6%</span>
                </div>
                <div className="h-1.5 w-full bg-white/10 flex">
                    <div className="h-full bg-[#00F0FF] shadow-[0_0_10px_#00F0FF]" style={{ width: '20.4%' }} />
                    <div className="h-full bg-[#FF0055] shadow-[0_0_10px_#FF0055]" style={{ width: '79.6%' }} />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
