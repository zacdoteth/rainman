
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useSpring, useTransform, useMotionValue } from 'framer-motion';
import { WeatherEvent, WeatherOption, Position } from '../App';
import { BetSlip } from './BetSlip';

interface Props {
  event: WeatherEvent;
  activePosition?: Position;
  onAddPosition: (pos: Position) => void;
  onExitPosition: () => void;
  isExpanded: boolean;
  onToggle: () => void;
}

const CountdownTimer: React.FC<{ targetDate: string }> = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const update = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('ENDED');
        return;
      }
      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      if (h > 0) {
        setTimeLeft(`${h}h ${m}m`);
      } else {
        setTimeLeft(`${m}m`);
      }
    };
    const interval = setInterval(update, 1000);
    update();
    return () => clearInterval(interval);
  }, [targetDate]);

  return <span className="jetbrains-mono font-black">{timeLeft}</span>;
};

export const WeatherEventCard: React.FC<Props> = ({ 
  event, activePosition, onAddPosition, onExitPosition, isExpanded, onToggle 
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [betSize, setBetSize] = useState(100);
  const [isConfirming, setIsConfirming] = useState(false);
  const [cashOutResult, setCashOutResult] = useState<{ profit: number; label: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Slide-to-Cashout logic
  const slideX = useMotionValue(0);
  const slideOpacity = useTransform(slideX, [0, 160], [1, 0]);
  const slideBg = useTransform(slideX, [0, 160], ["rgba(255,255,255,0.03)", "rgba(0,255,136,0.2)"]);

  const leadingOption = event.options.reduce((prev, current) => 
    (prev.probability > current.probability) ? prev : current
  );

  // Removed auto-select logic - user must manually select

  const selectedOption = event.options.find(o => o.id === selectedOptionId);
  const cardColor = activePosition ? '#00FF88' : (selectedOption?.color || leadingOption.color);

  const profit = useMemo(() => {
    if (!activePosition) return 0;
    const option = event.options.find(o => o.id === activePosition.optionId);
    if (!option) return 0;
    return activePosition.stake * (option.probability / activePosition.entryProbability) - activePosition.stake;
  }, [activePosition, event.options]);

  const handleConfirm = (multiplier: number, drip: number) => {
    if (!selectedOption) return;
    setIsConfirming(true);
    setTimeout(() => {
      onAddPosition({
        eventId: event.id,
        optionId: selectedOption.id,
        optionLabel: selectedOption.range,
        stake: betSize,
        entryProbability: selectedOption.probability,
        multiplier: multiplier,
        timestamp: Date.now(),
        dripEarned: drip
      });
      setIsConfirming(false);
    }, 1800);
  };

  const handleCashOut = () => {
    const p = profit;
    const label = activePosition?.optionLabel || "";
    onExitPosition();
    setCashOutResult({ profit: p, label });
    // Don't auto-dismiss - user must click
  };

  return (
    <motion.div
      layout
      className={`relative rounded-xl overflow-hidden border transition-all duration-300 bg-[#0A0A0A] ${
        isExpanded ? 'border-white/20 shadow-[0_0_30px_rgba(255,255,255,0.05)]' : 'border-white/[0.08]'
      }`}
    >
      {/* CASH OUT OVERLAY */}
      <AnimatePresence>
        {cashOutResult && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-black/95 backdrop-blur-3xl p-8 text-center"
          >
            {/* Green Profit Glow - Persistent */}
            {cashOutResult.profit >= 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.15 }}
                className="fixed inset-0 bg-[#00FF88] z-[-1]"
              />
            )}

            {/* Nintendo-style Success Stars */}
            {cashOutResult.profit >= 0 && (
              <>
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0, opacity: 0, x: 0, y: 0 }}
                    animate={{
                      scale: [0, 1, 0],
                      opacity: [0, 1, 0],
                      x: Math.cos((i / 8) * Math.PI * 2) * 150,
                      y: Math.sin((i / 8) * Math.PI * 2) * 150,
                    }}
                    transition={{
                      duration: 1.2,
                      delay: i * 0.1,
                      times: [0, 0.5, 1]
                    }}
                    className="fixed top-1/2 left-1/2 z-[999] text-[#FFD700] text-2xl"
                  >
                    ✨
                  </motion.div>
                ))}
              </>
            )}
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col items-center max-w-[530px] w-full">
              <span className="text-[10px] jetbrains-mono font-black text-white/40 uppercase tracking-[0.4em] mb-4">Contract Realized</span>
              <span className={`text-[64px] font-black jetbrains-mono leading-none ${cashOutResult.profit >= 0 ? 'text-[#00FF88]' : 'text-[#FF0055]'}`}>
                {cashOutResult.profit >= 0 ? '+' : ''}{cashOutResult.profit.toFixed(2)}
              </span>
              <span className="text-white/20 text-[8px] font-black tracking-[0.6em] mt-4 uppercase">USD PROFIT</span>

              {/* Screenshot Hint */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-6 flex items-center gap-2 text-[#FFD700]"
              >
                <span className="text-xs">📸</span>
                <span className="text-[7px] jetbrains-mono font-black uppercase tracking-widest">Screenshot Ready</span>
              </motion.div>

              <div className="mt-8 flex flex-col gap-3 w-full max-w-xs">
                <button onClick={() => {
                  navigator.clipboard.writeText(`Just won +$${cashOutResult.profit.toFixed(2)} on RAINMAN 💧`);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }} className="w-full py-4 rounded-xl bg-[#00F0FF] text-black font-black text-[10px] uppercase tracking-widest active:scale-95 transition-transform">
                  {copied ? '✅ COPIED!' : '📋 COPY SHARE TEXT'}
                </button>
                <button
                  onClick={() => { setCashOutResult(null); setCopied(false); }}
                  className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white/60 font-black text-[8px] uppercase tracking-widest hover:bg-white/10 transition-all"
                >
                  ✕ CLOSE
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-2.5 relative z-10">
        {/* Header with Live Data */}
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-1.5 mb-1.5">
                <span className="jetbrains-mono text-[7px] font-black text-white/30 uppercase tracking-widest">{event.marketDate}</span>
                <span className="text-[7px] jetbrains-mono text-white/10 font-black">•</span>
                <span className="text-[7px] jetbrains-mono text-white/20 font-black uppercase">{event.city}</span>
                {/* Source Indicator */}
                {event.source && (
                  <div className={`w-1.5 h-1.5 rounded-full ${event.source === 'kalshi' ? 'bg-[#00C896]' : 'bg-[#4E7FFF]'} shadow-[0_0_8px_currentColor]`} />
                )}
                {activePosition && (
                  <div className="bg-[#00FF88]/5 border border-[#00FF88]/20 px-1 rounded flex items-center gap-1">
                     <div className="w-1 h-1 rounded-full bg-[#00FF88] animate-pulse" />
                     <span className="text-[6px] text-[#00FF88] font-black uppercase">ACTIVE</span>
                  </div>
                )}
            </div>

            {/* Current Temp + Countdown */}
            <div className="flex items-center gap-3 mb-1">
              {event.currentTemp && (
                <div className="flex items-center gap-1">
                  <span className="text-[9px] jetbrains-mono text-white/30 uppercase font-black">Now</span>
                  <span className="text-[13px] font-black jetbrains-mono text-[#00F0FF]">{event.currentTemp}°F</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <span className="text-[9px] jetbrains-mono text-white/30 uppercase font-black">Ends</span>
                <span className="text-[11px] font-black jetbrains-mono text-[#FF9900]">
                  <CountdownTimer targetDate={event.resolutionDate} />
                </span>
              </div>
            </div>

            <div className="text-[11px] font-black tracking-tight text-white/90 uppercase">
               {event.title}
            </div>
          </div>
          <div className="text-right flex flex-col items-end gap-0.5">
            <span className="text-[8px] font-black jetbrains-mono text-white/40 leading-none">{event.volume}</span>
            {isExpanded && (
              <button
                onClick={(e) => { e.stopPropagation(); onToggle(); }}
                className="text-[6px] jetbrains-mono font-black text-white/20 hover:text-white/60 transition-colors uppercase"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {activePosition ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#0D0D0D] border border-white/5 rounded-xl p-3 shadow-xl">
            <div className="flex justify-between items-center mb-4">
               <div className="flex flex-col">
                  <span className="text-[6px] jetbrains-mono text-white/20 uppercase font-black">Contract Target</span>
                  <span className="text-lg font-black text-white uppercase">{activePosition.optionLabel}</span>
               </div>
               <div className="flex flex-col items-end">
                  <span className="text-[6px] jetbrains-mono text-white/20 uppercase font-black">Live P&L</span>
                  <span className={`text-[28px] font-black jetbrains-mono leading-none tracking-tighter ${profit >= 0 ? 'text-[#00FF88]' : 'text-[#FF0055]'}`}>
                    {profit >= 0 ? '+' : ''}{profit.toFixed(1)}
                  </span>
               </div>
            </div>
            {/* Slide to Cashout */}
            <div className="relative h-12 bg-white/[0.02] border border-white/5 rounded-lg overflow-hidden">
                <motion.div 
                  style={{ x: slideX, backgroundColor: slideBg }}
                  drag="x" dragConstraints={{ left: 0, right: 200 }} dragElastic={0.1}
                  onDragEnd={(_, info) => { if (info.offset.x > 140) handleCashOut(); }}
                  className="absolute left-1 top-1 bottom-1 w-16 bg-white rounded flex items-center justify-center cursor-grab active:cursor-grabbing z-10"
                >
                  <span className="text-black text-sm font-bold">→</span>
                </motion.div>
                <motion.div style={{ opacity: slideOpacity }} className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="text-[7px] jetbrains-mono font-black text-white/20 uppercase tracking-[0.4em]">Slide to Cashout</span>
                </motion.div>
            </div>
          </motion.div>
        ) : (
          <div className={`grid gap-2 ${event.options.length === 2 ? 'grid-cols-2' : event.options.length === 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
              {event.options.map(option => (
                  <button
                      key={option.id}
                      onClick={(e) => { e.stopPropagation(); setSelectedOptionId(option.id); if(!isExpanded) onToggle(); }}
                      className={`flex flex-col p-2 rounded-lg border transition-all duration-200 relative group ${
                          selectedOptionId === option.id
                          ? 'bg-white/[0.08] border-white/30'
                          : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04] hover:border-white/10'
                      }`}
                      style={{
                        boxShadow: selectedOptionId === option.id ? `0 0 20px ${option.color}20` : 'none'
                      }}
                  >
                      <div className="flex items-center justify-between mb-1">
                         <span className="text-sm leading-none">{option.icon}</span>
                         <span className="text-[10px] font-black jetbrains-mono leading-none" style={{ color: selectedOptionId === option.id ? option.color : 'rgba(255,255,255,0.5)' }}>{option.probability.toFixed(0)}%</span>
                      </div>
                      <span className="text-[9px] font-black text-white/80 leading-tight mb-1.5 uppercase tracking-tight">{option.range}</span>
                      <div className="w-full h-[2px] bg-white/[0.03] rounded-full overflow-hidden mb-1">
                          <motion.div
                            animate={{ width: `${option.probability}%` }}
                            className="h-full"
                            style={{
                              backgroundColor: option.color,
                              boxShadow: `0 0 10px ${option.color}80, 0 0 20px ${option.color}40`
                            }}
                          />
                      </div>
                      <span className="text-[5px] jetbrains-mono text-white/20 font-black uppercase tracking-wider">{option.volume}</span>
                  </button>
              ))}
          </div>
        )}

        <AnimatePresence>
          {isExpanded && !activePosition && selectedOption && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
               <div className="mt-3 pt-3 border-t border-white/5">
                    <BetSlip
                        betSize={betSize}
                        onBetSizeChange={setBetSize}
                        onConfirm={handleConfirm}
                        isConfirming={isConfirming}
                        selectedLabel={selectedOption.range}
                        selectedProbability={selectedOption.probability}
                        onClose={onToggle}
                    />
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
