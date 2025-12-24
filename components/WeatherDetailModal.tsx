
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { WeatherEvent, WeatherOption, Position } from '../App';

interface WeatherDetailModalProps {
  event: WeatherEvent;
  isOpen: boolean;
  onClose: () => void;
  onAddPosition: (pos: Position) => void;
  activePosition?: Position;
  onExitPosition: () => void;
}

// Temperature color coding
const getTempColor = (range: string): string => {
  const match = range.match(/(\d+)/);
  if (!match) return '#FFFFFF';
  const temp = parseInt(match[1]);
  if (temp >= 65) return '#FF9500';
  if (temp >= 50) return '#FFB800';
  if (temp >= 35) return '#FFFFFF';
  return '#00B4FF';
};

export const WeatherDetailModal: React.FC<WeatherDetailModalProps> = ({
  event,
  isOpen,
  onClose,
  onAddPosition,
  activePosition,
  onExitPosition
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [betSize, setBetSize] = useState(50);
  const [isConfirming, setIsConfirming] = useState(false);

  const selectedOption = event.options.find(o => o.id === selectedOptionId);

  // Calculations
  const odds = selectedOption && selectedOption.probability > 0
    ? (100 / selectedOption.probability)
    : 1;
  const winAmount = betSize * odds;
  const profit = winAmount - betSize;

  // Slide to confirm
  const slideX = useMotionValue(0);
  const slideProgress = useTransform(slideX, [0, 200], [0, 1]);
  const slideBg = useTransform(slideX, [0, 200], ["rgba(255,255,255,0.05)", "rgba(0,255,136,0.2)"]);

  const handleConfirm = () => {
    if (!selectedOption || isConfirming) return;
    setIsConfirming(true);

    setTimeout(() => {
      onAddPosition({
        eventId: event.id,
        optionId: selectedOption.id,
        optionLabel: selectedOption.range,
        stake: betSize,
        entryProbability: selectedOption.probability,
        multiplier: odds,
        timestamp: Date.now(),
        dripEarned: Math.floor(betSize * 6.5)
      });
      setIsConfirming(false);
      onClose();
    }, 1200);
  };

  const handleSlideEnd = (_: any, info: any) => {
    if (info.offset.x > 160) {
      handleConfirm();
    }
  };

  // Active position profit calculation
  const positionProfit = useMemo(() => {
    if (!activePosition) return 0;
    const option = event.options.find(o => o.id === activePosition.optionId);
    if (!option) return 0;
    return activePosition.stake * (option.probability / activePosition.entryProbability) - activePosition.stake;
  }, [activePosition, event.options]);

  // Format date nicely
  const formatDate = (dateStr: string): string => {
    const months = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
      'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
    const date = new Date(dateStr);
    return `${months[date.getMonth()]} ${date.getDate()}`;
  };

  const presetAmounts = [25, 50, 100, 250];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-end justify-center bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] bg-[#0A0A0A] border-t border-[#FFB800]/30 rounded-t-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <div className="flex items-center gap-2">
                <span className="text-lg">{event.flag}</span>
                <span className="text-sm font-bold jetbrains-mono text-white">{event.cityCode || event.city}</span>
                <span className="text-white/20 mx-1">*</span>
                <span className="text-[11px] jetbrains-mono text-white/40 font-bold">{formatDate(event.resolutionDate)}</span>
                <span className="text-white/20 mx-1">*</span>
                <span className="text-[11px] jetbrains-mono text-[#FFB800] font-bold">HIGH?</span>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center text-white/30 hover:text-white/60 transition-colors"
              >
                <span className="text-lg">x</span>
              </button>
            </div>

            {/* Content */}
            <div className="p-4">
              {activePosition ? (
                /* Active Position View */
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
                    <div>
                      <div className="text-[8px] jetbrains-mono text-white/30 uppercase mb-1">YOUR POSITION</div>
                      <div className="text-xl font-bold text-white">{activePosition.optionLabel}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[8px] jetbrains-mono text-white/30 uppercase mb-1">PROFIT/LOSS</div>
                      <div className={`text-2xl font-bold jetbrains-mono ${positionProfit >= 0 ? 'text-[#00FF88]' : 'text-[#FF0055]'}`}>
                        {positionProfit >= 0 ? '+' : ''}{positionProfit.toFixed(0)}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={onExitPosition}
                    className="w-full py-4 rounded-xl bg-[#FF0055]/10 border border-[#FF0055]/30 text-[#FF0055] font-bold text-sm uppercase tracking-wider hover:bg-[#FF0055]/20 transition-all"
                  >
                    Cash Out
                  </button>
                </div>
              ) : (
                /* Betting View */
                <div className="space-y-4">
                  {/* Temperature Options Grid */}
                  <div className={`grid gap-2 ${event.options.length <= 3 ? 'grid-cols-3' : event.options.length <= 4 ? 'grid-cols-4' : 'grid-cols-4'}`}>
                    {event.options.slice(0, 8).map((option) => {
                      const tempColor = getTempColor(option.range);
                      const isSelected = selectedOptionId === option.id;

                      return (
                        <button
                          key={option.id}
                          onClick={() => setSelectedOptionId(option.id)}
                          className={`relative flex flex-col items-center p-2.5 rounded-lg border transition-all ${
                            isSelected
                              ? 'bg-[#1A1A1A] border-[#FFB800]'
                              : 'bg-[#0D0D0D] border-white/5 hover:border-white/10'
                          }`}
                        >
                          <span className="text-xl mb-1">{option.icon}</span>
                          <span
                            className="text-[10px] font-bold jetbrains-mono mb-0.5"
                            style={{ color: tempColor }}
                          >
                            {option.range}
                          </span>
                          <span className="text-[9px] jetbrains-mono text-white/40">
                            {option.probability.toFixed(0)}%
                          </span>

                          {isSelected && (
                            <motion.div
                              layoutId="selection-indicator"
                              className="absolute inset-0 rounded-lg border-2 border-[#FFB800] pointer-events-none"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Bet Size Quick Select */}
                  <div className="flex gap-2">
                    {presetAmounts.map((amt) => (
                      <button
                        key={amt}
                        onClick={() => setBetSize(amt)}
                        className={`flex-1 py-2.5 rounded-lg text-[10px] jetbrains-mono font-bold transition-all border ${
                          betSize === amt
                            ? 'border-[#FFB800] bg-[#FFB800] text-black'
                            : 'border-white/10 bg-white/5 text-white/40 hover:border-white/20'
                        }`}
                      >
                        ${amt}
                      </button>
                    ))}
                  </div>

                  {/* Bet Stats */}
                  {selectedOption && (
                    <div className="bg-[#0D0D0D] rounded-xl border border-white/5 p-3 flex items-center justify-between">
                      <div className="flex-1 text-center border-r border-white/5">
                        <div className="text-[7px] jetbrains-mono text-white/30 uppercase mb-1">BET</div>
                        <div className="text-lg font-bold jetbrains-mono text-white">${betSize}</div>
                      </div>
                      <div className="flex-1 text-center border-r border-white/5 px-2">
                        <div className="text-[7px] jetbrains-mono text-white/30 uppercase mb-1">ODDS</div>
                        <div className="text-lg font-bold jetbrains-mono text-[#FFB800]">{odds.toFixed(2)}x</div>
                      </div>
                      <div className="flex items-center gap-1 flex-1 justify-center border-r border-white/5 px-2">
                        <span className="text-white/20">=</span>
                      </div>
                      <div className="flex-1 text-center border-r border-white/5 px-2">
                        <div className="text-[7px] jetbrains-mono text-white/30 uppercase mb-1">WIN</div>
                        <div className="text-lg font-bold jetbrains-mono text-white">${winAmount.toFixed(0)}</div>
                      </div>
                      <div className="flex-1 text-center px-2">
                        <div className="text-[7px] jetbrains-mono text-white/30 uppercase mb-1">PROFIT</div>
                        <div className="text-lg font-bold jetbrains-mono text-[#00FF88]">+${profit.toFixed(0)}</div>
                      </div>
                    </div>
                  )}

                  {/* Slide to Confirm */}
                  {selectedOption && (
                    <div className="relative h-14 bg-[#0D0D0D] rounded-xl border border-white/5 overflow-hidden">
                      <motion.div
                        style={{ x: slideX, backgroundColor: slideBg }}
                        drag="x"
                        dragConstraints={{ left: 0, right: 200 }}
                        dragElastic={0.05}
                        onDragEnd={handleSlideEnd}
                        className="absolute left-1 top-1 bottom-1 w-10 bg-white/10 rounded-lg flex items-center justify-center cursor-grab active:cursor-grabbing z-10 border border-white/10"
                      >
                        {isConfirming ? (
                          <div className="w-4 h-4 border-2 border-white/20 border-t-[#FFB800] rounded-full animate-spin" />
                        ) : (
                          <span className="text-white/60">+</span>
                        )}
                      </motion.div>
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="text-[10px] jetbrains-mono text-white/20 uppercase tracking-wider">
                          SLIDE {'->'} {selectedOption.range}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-4 border-t border-white/5">
              <span className="text-[10px] jetbrains-mono text-white/30 font-bold">{event.volume} VOL</span>
              <a
                href="#"
                className="flex items-center gap-1 text-[10px] jetbrains-mono text-white/30 hover:text-white/50 transition-colors"
              >
                Polymarket
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
