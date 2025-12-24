
import React from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';

interface BetSlipProps {
  betSize: number;
  onBetSizeChange: (val: number) => void;
  onConfirm: (multiplier: number, drip: number) => void;
  isConfirming: boolean;
  selectedLabel: string;
  selectedProbability: number;
  onClose: () => void;
}

export const BetSlip: React.FC<BetSlipProps> = ({ 
  betSize, onBetSizeChange, onConfirm, isConfirming, selectedProbability, onClose
}) => {
  const oddsValue = selectedProbability > 0 ? (100 / selectedProbability) : 1.1;
  const winAmount = (betSize * oddsValue).toFixed(0);
  const estimatedDrip = Math.floor(betSize * 6.5);

  const dragY = useMotionValue(0);
  const heatColor = oddsValue > 4 ? "#FF0055" : (oddsValue > 1.8 ? "#FF9900" : "#00F0FF");
  const dripColor = "#00F0FF"; // Water drip color

  // Compressed transforms for iPhone screen heights
  const curtainHeight = useTransform(dragY, [0, -180], ["0vh", "150vh"]);
  const curtainOpacity = useTransform(dragY, [0, -40], [0, 1]);
  const revealScale = useTransform(dragY, [0, -180], [1, 2.2]);
  const dragProgress = useTransform(dragY, [0, -180], [0, 1]);
  const pointCounterOpacity = useTransform(dragY, [0, -20], [0, 1]);
  const swipeGlowValue = useTransform(dragY, [0, -180], [0, 30]);

  // Enhanced Drip Animation - expands and changes to water color
  const dripScaleY = useTransform(dragY, [0, -180], [1, 1.8]);
  const dripScaleX = useTransform(dragY, [0, -180], [1, 1.8]);
  const dripScale = useTransform(dragY, [0, -180], [1, 2.5]);
  const dripOpacity = useTransform(dragY, [0, -180], [1, 0.4]);
  const dripBlur = useTransform(dragY, [0, -180], [0, 12]);

  const presetAmounts = [100, 500, 1000];

  const handleDragEnd = (event: any, info: any) => {
    if (info.offset.y < -120 && !isConfirming) {
      onConfirm(oddsValue, estimatedDrip);
    }
  };

  return (
    <div className="flex flex-col w-full relative z-[99999] px-0.5">
      {/* COMPACT STATS */}
      <div className="grid grid-cols-3 gap-0 bg-white/5 rounded-xl mb-3 border border-white/10 overflow-hidden shadow-xl">
        <StatCell label="STAKE" val={`$${betSize}`} />
        <StatCell label="ODDS" val={`${oddsValue.toFixed(1)}x`} color={heatColor} />
        <StatCell label="PAYOUT" val={`$${winAmount}`} color="#00FF88" />
      </div>

      {/* QUICK SELECT */}
      <div className="flex gap-2 mb-3">
          {presetAmounts.map(amt => (
          <button 
              key={amt} onClick={() => onBetSizeChange(amt)}
              className={`flex-1 py-2.5 rounded-lg text-[8px] jetbrains-mono font-black transition-all border ${betSize === amt ? 'border-white bg-white text-black shadow-lg scale-105' : 'border-white/5 text-white/20 bg-white/5'}`}
          >
              ${amt}
          </button>
          ))}
      </div>

      {/* COMPACT COMMITMENT ZONE */}
      <motion.div
        drag="y" dragConstraints={{ top: -200, bottom: 0 }} dragElastic={0.05} onDragEnd={handleDragEnd}
        className="relative h-44 bg-[#050505] rounded-3xl border border-white/5 flex flex-col items-center justify-center shadow-2xl overflow-visible cursor-grab active:cursor-grabbing group"
      >
          <motion.div
            style={{ height: curtainHeight, opacity: curtainOpacity, backgroundColor: heatColor }}
            className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 pointer-events-none z-[1]"
          />

          {/* Nintendo-style +DRIP Points */}
          <motion.div
            style={{ opacity: pointCounterOpacity }}
            className="absolute top-6 z-[999999] flex flex-col items-center gap-0.5"
          >
             <motion.span
               animate={{ y: [0, -10, -10, -10], opacity: [0, 1, 1, 0] }}
               transition={{ duration: 1.5, times: [0, 0.2, 0.8, 1], repeat: Infinity }}
               className="text-[#FFD700] text-3xl font-black jetbrains-mono drop-shadow-[0_0_15px_rgba(255,215,0,0.6)]"
             >
               +{estimatedDrip}
             </motion.span>
             <span className="text-[7px] font-black text-[#FFD700] uppercase tracking-widest drop-shadow-[0_0_10px_rgba(255,215,0,0.4)]">DRIP</span>
          </motion.div>

          {/* Expanding Drip Emoji - Highest Z-Index */}
          <motion.div
            style={{
              scale: dripScale,
              opacity: dripOpacity,
              filter: `blur(${dripBlur}px) drop-shadow(0 0 20px rgba(0,240,255,0.6))`
            }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-[9999999]"
          >
            <span className="text-[60px]" style={{ color: dripColor, textShadow: '0 0 30px rgba(0,240,255,0.8)' }}>💧</span>
          </motion.div>

          <motion.div style={{ scale: revealScale }} className="z-[2] flex flex-col items-center gap-1 pointer-events-none relative">
            <AnimatePresence mode="wait">
              {!isConfirming ? (
                <motion.div key="ready" className="flex flex-col items-center">
                    <motion.div
                      style={{ scaleX: dripScaleX, scaleY: dripScaleY }}
                      className="text-3xl mb-3 z-[99999999] relative"
                    >
                      <span style={{
                        filter: 'drop-shadow(0 0 12px rgba(0,240,255,0.4))',
                        display: 'inline-block'
                      }}>💧</span>
                    </motion.div>
                    <span className="text-[10px] font-black tracking-[0.8em] text-white uppercase opacity-80 pl-2">SWIPE UP</span>
                </motion.div>
              ) : (
                <motion.div key="confirming" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full border-[4px] border-white/5 border-t-[#00FF88] animate-spin mb-4 shadow-[0_0_20px_rgba(0,255,136,0.1)]" />
                    <span className="text-[8px] jetbrains-mono font-black text-white uppercase tracking-[0.5em] animate-pulse">LOCKING...</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <motion.div style={{ opacity: dragProgress, filter: `blur(${swipeGlowValue}px)`, backgroundColor: heatColor }} className="absolute inset-x-0 bottom-0 h-32 pointer-events-none z-[0]" />
      </motion.div>

      <div className="mt-3 flex justify-center items-center px-2">
         <button
           onClick={onClose}
           className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-[7px] jetbrains-mono font-black text-white/40 uppercase tracking-widest hover:text-white/80 hover:bg-white/10 transition-all active:scale-95"
         >
           ⌄ Collapse
         </button>
      </div>
    </div>
  );
};

const StatCell = ({ label, val, color = "white" }: any) => (
    <div className="flex flex-col items-center p-2.5 border-r border-white/5 last:border-0">
        <span className="text-[5px] jetbrains-mono text-white/20 font-black tracking-widest mb-1 uppercase">{label}</span>
        <span className="text-[14px] font-black jetbrains-mono leading-none tracking-tighter" style={{ color }}>{val}</span>
    </div>
);
