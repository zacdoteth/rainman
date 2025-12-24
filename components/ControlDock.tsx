
import React from 'react';

interface ControlDockProps {
  betSize: number;
  onBetSizeChange: (val: number) => void;
  onDrop: (type: 'yes' | 'no') => void;
}

export const ControlDock: React.FC<ControlDockProps> = ({ betSize, onBetSizeChange, onDrop }) => {
  const visualScale = 14 + (betSize / 1000) * 40;

  return (
    <div className="w-full p-4 pb-8">
      <div className="glass rounded-2xl border border-white/20 p-5 flex flex-col gap-5 max-w-lg mx-auto bg-[#0A0A0A]/95">
        
        <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg border border-white/5">
            <div className="flex flex-col">
                <span className="jetbrains-mono text-[9px] text-white/30 tracking-[0.2em] uppercase mb-1">STAKE AMOUNT</span>
                <span className="text-2xl font-bold jetbrains-mono text-white tracking-tighter">
                    <span className="text-white/20 mr-1">$</span>{betSize.toLocaleString()}
                </span>
            </div>
            
            <div className="flex items-center justify-center w-14 h-14 bg-white/5 border border-white/10 relative overflow-hidden">
                <div 
                    className="transition-all duration-300 ease-out bg-[#00F0FF]/40 border border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.4)]"
                    style={{ 
                        width: `${visualScale}px`, 
                        height: `${visualScale}px`,
                        transform: 'rotate(45deg)'
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent pointer-events-none" />
            </div>
        </div>

        <div className="px-2">
          <input 
            type="range" 
            min="10" 
            max="1000" 
            step="10" 
            value={betSize}
            onChange={(e) => onBetSizeChange(Number(e.target.value))}
            className="w-full cursor-pointer accent-[#00F0FF]"
          />
          <div className="flex justify-between jetbrains-mono text-[8px] text-white/20 mt-2 tracking-widest">
            <span>ISO_MIN</span>
            <div className="flex gap-4">
                <div className="flex items-center gap-1">
                    <div className="w-1 h-1 bg-[#00F0FF] rounded-full" />
                    <span>$10</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-1 h-1 bg-[#FF0055] rounded-full" />
                    <span>$1K</span>
                </div>
            </div>
            <span>ISO_MAX</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => onDrop('yes')}
            className="relative h-14 bg-white/5 border border-[#00F0FF]/40 hover:bg-[#00F0FF]/10 active:scale-[0.98] transition-all rounded-lg overflow-hidden group"
          >
            <div className="flex flex-col items-center">
                <span className="text-[8px] jetbrains-mono text-[#00F0FF]/60 mb-1">CONFIRM</span>
                <span className="text-lg font-bold tracking-[0.15em] text-white">STAKE YES</span>
            </div>
            <div className="absolute top-0 right-0 w-2 h-2 bg-[#00F0FF]/20 group-hover:bg-[#00F0FF]/40 transition-colors" />
          </button>
          
          <button 
            onClick={() => onDrop('no')}
            className="relative h-14 bg-white/5 border border-[#FF0055]/40 hover:bg-[#FF0055]/10 active:scale-[0.98] transition-all rounded-lg overflow-hidden group"
          >
            <div className="flex flex-col items-center">
                <span className="text-[8px] jetbrains-mono text-[#FF0055]/60 mb-1">CONFIRM</span>
                <span className="text-lg font-bold tracking-[0.15em] text-white">STAKE NO</span>
            </div>
            <div className="absolute top-0 right-0 w-2 h-2 bg-[#FF0055]/20 group-hover:bg-[#FF0055]/40 transition-colors" />
          </button>
        </div>

        <div className="flex justify-between items-center text-[7px] jetbrains-mono text-white/20 tracking-[0.3em] uppercase">
            <span className="flex items-center gap-2">
                <div className="w-1 h-1 bg-green-500 animate-pulse rounded-full" />
                SECURE_TRANS_V2
            </span>
            <span>VOL: $142,520,302.00</span>
        </div>
      </div>
    </div>
  );
};
