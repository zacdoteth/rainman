
import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { WeatherEvent, WeatherOption, Position, TempUnit, fToC, convertRangeToC } from '../App';
import { UIThemeColors } from './WeatherBackground';

interface CityRowProps {
  event: WeatherEvent;
  isExpanded: boolean;
  onToggle: () => void;
  onAddPosition: (pos: Position) => void;
  activePosition?: Position;
  onExitPosition: () => void;
  tempUnit: TempUnit;
  uiTheme: UIThemeColors;
}

// Temperature color - premium gradient palette
// Designed for visual hierarchy and psychological warmth/cold perception
const getTempColor = (range: string): string => {
  const match = range.match(/(\d+)/);
  if (!match) return '#FFB800';
  const temp = parseInt(match[1]);
  if (temp >= 80) return '#FF8C00'; // Hot - deep orange
  if (temp >= 70) return '#FFB800'; // Warm - amber gold
  if (temp >= 60) return '#E5C07B'; // Mild - soft warm gold
  if (temp >= 50) return '#7DCFFF'; // Cool - soft cyan
  if (temp >= 40) return '#00B4D8'; // Cold - sky blue
  if (temp >= 32) return '#48CAE4'; // Chilly - light ice blue
  return '#90E0EF'; // Freezing - pale ice
};

// Animated Weather Icon Component
const AnimatedWeatherIcon: React.FC<{ icon: string; size?: string }> = ({ icon, size = 'text-2xl' }) => {
  return (
    <motion.span
      className={`${size} inline-block`}
      animate={{
        y: [0, -2, 0],
        rotate: icon.includes('☀') || icon.includes('🔥') ? [0, 5, -5, 0] : 0,
        scale: icon.includes('❄') ? [1, 1.1, 1] : 1,
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      {icon}
    </motion.span>
  );
};

// Subtle Weather Ambient Effect - Premium & Classy
const WeatherAmbience: React.FC<{ temp?: number; isVisible: boolean }> = ({ temp, isVisible }) => {
  if (!isVisible || temp === undefined) return null;

  // Get ambient color based on temperature
  const getAmbientColor = () => {
    if (temp >= 80) return '#FF8C00'; // Hot
    if (temp >= 70) return '#FFB800'; // Warm
    if (temp >= 60) return '#E5C07B'; // Mild
    if (temp >= 50) return '#7DCFFF'; // Cool
    if (temp >= 40) return '#00B4D8'; // Cold
    if (temp >= 32) return '#48CAE4'; // Chilly
    return '#90E0EF'; // Freezing
  };

  const color = getAmbientColor();
  const isHot = temp >= 70;
  const isCold = temp < 40;
  const isFreezing = temp < 32;

  return (
    <>
      {/* Subtle top accent line */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 0.8 }}
        exit={{ scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="absolute top-0 left-0 right-0 h-[1px] z-10"
        style={{
          background: `linear-gradient(90deg, transparent 5%, ${color} 50%, transparent 95%)`,
        }}
      />

      {/* Soft corner glow - top left */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.15 }}
        exit={{ opacity: 0 }}
        className="absolute -top-4 -left-4 w-24 h-24 pointer-events-none z-0"
        style={{
          background: `radial-gradient(circle, ${color}30 0%, transparent 70%)`,
          filter: 'blur(20px)',
        }}
      />

      {/* Sun rays effect for hot temps - subtle rotating glow */}
      {isHot && (
        <motion.div
          className="absolute top-2 right-2 z-[1] pointer-events-none"
          animate={{
            rotate: [0, 360],
            scale: [0.9, 1.1, 0.9],
          }}
          transition={{
            rotate: { duration: 20, repeat: Infinity, ease: 'linear' },
            scale: { duration: 4, repeat: Infinity, ease: 'easeInOut' }
          }}
        >
          <div
            className="w-12 h-12 rounded-full opacity-20"
            style={{
              background: `conic-gradient(from 0deg, ${color}40, transparent, ${color}40, transparent, ${color}40, transparent, ${color}40, transparent)`,
              filter: 'blur(4px)',
            }}
          />
        </motion.div>
      )}

      {/* Cool mist effect */}
      {isCold && !isFreezing && (
        <motion.div
          animate={{
            opacity: [0.03, 0.06, 0.03],
            x: [-5, 5, -5],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background: `linear-gradient(180deg, ${color}08 0%, transparent 50%)`,
          }}
        />
      )}

      {/* Gentle snow for freezing - realistic falling dots */}
      {isFreezing && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: -5, opacity: 0 }}
              animate={{
                y: [0, 80],
                x: [0, (i % 2 === 0 ? 8 : -8), 0],
                opacity: [0, 0.4, 0.4, 0],
              }}
              transition={{
                duration: 4 + i * 0.3,
                delay: i * 0.5,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="absolute w-1 h-1 rounded-full"
              style={{
                left: `${10 + i * 11}%`,
                background: 'white',
                boxShadow: '0 0 3px rgba(255,255,255,0.5)',
              }}
            />
          ))}
        </div>
      )}

      {/* Bottom subtle line */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        exit={{ opacity: 0 }}
        className="absolute bottom-0 left-0 right-0 h-[1px]"
        style={{
          background: `linear-gradient(90deg, transparent 10%, ${color}20 50%, transparent 90%)`
        }}
      />
    </>
  );
};

// Format volume as full number
const formatFullVolume = (vol: number): string => {
  return `$${vol.toLocaleString('en-US', { maximumFractionDigits: 0 })} VOL`;
};

// Fast & Epic Bet Confirmation Component
const BetConfirmationCelebration: React.FC<{
  option: WeatherOption;
  betSize: number;
  odds: number;
  profit: number;
  event: WeatherEvent;
  onComplete: () => void;
  tempUnit: TempUnit;
}> = ({ option, betSize, odds, profit, event, onComplete, tempUnit }) => {
  const [copied, setCopied] = useState(false);
  const tempColor = getTempColor(option.range);
  const displayedRange = tempUnit === 'C' ? convertRangeToC(option.range) : option.range;

  const handleShare = () => {
    const text = `🌤️ Just bet $${betSize} on ${event.cityCode} weather!\n\n${option.icon} ${displayedRange} @ ${odds.toFixed(2)}x\n💰 To win: $${(betSize * odds).toFixed(0)}\n\n💧 RAINMAN - Weather Prediction Markets`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{ background: 'linear-gradient(180deg, rgba(10,21,32,0.98) 0%, rgba(8,16,24,0.98) 100%)' }}
    >
      {/* Radial glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1.5, opacity: 0.5 }}
          transition={{ duration: 0.4 }}
          className="w-[300px] h-[300px] rounded-full blur-3xl"
          style={{ background: `radial-gradient(circle, ${tempColor}30 0%, transparent 70%)` }}
        />
      </div>

      {/* Weather-themed particle burst */}
      {[...Array(16)].map((_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const distance = 100 + Math.random() * 60;
        const weatherIcons = ['💧', '✨', '⭐', '🥶', '☀️', '🥵'];
        const icon = weatherIcons[i % weatherIcons.length];
        return (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
            animate={{
              x: Math.cos(angle) * distance,
              y: Math.sin(angle) * distance,
              scale: [0, 1.2, 0],
              opacity: [0, 1, 0],
              rotate: [0, 180],
            }}
            transition={{
              duration: 1,
              delay: i * 0.03,
              ease: 'easeOut'
            }}
            className="absolute"
            style={{ left: '50%', top: '40%' }}
          >
            <span className="text-lg" style={{ filter: `drop-shadow(0 0 4px ${tempColor})` }}>{icon}</span>
          </motion.div>
        );
      })}

      {/* Expanding ring effects */}
      {[0, 0.2, 0.4].map((delay, i) => (
        <motion.div
          key={`ring-${i}`}
          initial={{ scale: 0, opacity: 0.8 }}
          animate={{ scale: 3, opacity: 0 }}
          transition={{ duration: 1.2, delay }}
          className="absolute w-20 h-20 rounded-full border-2"
          style={{
            left: '50%',
            top: '40%',
            marginLeft: '-40px',
            marginTop: '-40px',
            borderColor: tempColor,
            boxShadow: `0 0 20px ${tempColor}`,
          }}
        />
      ))}

      {/* Main content */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', damping: 20, delay: 0.1 }}
        className="relative z-10 w-[320px]"
      >
        {/* Card */}
        <div className="card-3d rounded-xl overflow-hidden"
          style={{ boxShadow: `0 0 60px ${tempColor}20` }}>

          {/* Header with gradient based on temp */}
          <div className="py-3 px-4 flex items-center justify-between"
            style={{ background: `linear-gradient(135deg, ${tempColor}20 0%, transparent 100%)` }}>
            <div className="flex items-center gap-2">
              <span className="text-lg">💧</span>
              <span className="text-white font-black text-xs uppercase tracking-wider">Bet Confirmed</span>
            </div>
            <span className="text-white/50 text-[10px] font-bold">{event.cityCode}</span>
          </div>

          {/* Weather display */}
          <div className="p-4 flex items-center gap-4">
            <motion.span
              animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-5xl"
            >
              {option.icon}
            </motion.span>
            <div>
              <div className="text-2xl font-black" style={{ color: tempColor }}>{displayedRange}</div>
              <div className="text-[10px] jetbrains-mono text-white/40">{event.city} • {event.marketDate}</div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-[1px] bg-white/5 mx-3 rounded-lg overflow-hidden">
            <div className="bg-white/5 p-3 text-center">
              <div className="text-[8px] jetbrains-mono text-white/40 uppercase">Stake</div>
              <div className="text-sm font-black text-white">${betSize}</div>
            </div>
            <div className="bg-white/5 p-3 text-center">
              <div className="text-[8px] jetbrains-mono text-white/40 uppercase">Odds</div>
              <div className="text-sm font-black text-[#FFB800]">{odds.toFixed(2)}x</div>
            </div>
            <div className="bg-white/5 p-3 text-center">
              <div className="text-[8px] jetbrains-mono text-white/40 uppercase">To Win</div>
              <div className="text-sm font-black text-white">${(betSize * odds).toFixed(0)}</div>
            </div>
          </div>

          {/* Profit highlight */}
          <div className="p-4 m-3 mt-2 rounded-lg" style={{ background: 'rgba(0, 255, 136, 0.1)' }}>
            <div className="text-center">
              <div className="text-[8px] jetbrains-mono text-[#00FF88]/60 uppercase tracking-widest">Potential Profit</div>
              <motion.div
                className="text-4xl font-black text-[#00FF88] jetbrains-mono"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 10, delay: 0.2 }}
              >
                +${profit.toFixed(0)}
              </motion.div>
            </div>
          </div>

          {/* Action Buttons - Share + Close */}
          <div className="p-3 pt-0 flex gap-2">
            <motion.button
              onClick={handleShare}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="flex-1 py-3 rounded-lg btn-3d font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 text-white/80"
            >
              {copied ? '✓ Copied!' : '📋 Share'}
            </motion.button>
            <motion.button
              onClick={onComplete}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 }}
              className="flex-1 py-3 rounded-lg btn-3d-selected font-black text-xs uppercase tracking-wider"
            >
              Done ✓
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const CountdownTimer: React.FC<{ targetDate: string }> = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const update = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) { setTimeLeft('ENDED'); return; }
      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft(h > 0 ? `${h}h ${m}m` : m > 0 ? `${m}m ${s}s` : `${s}s`);
    };
    const interval = setInterval(update, 1000);
    update();
    return () => clearInterval(interval);
  }, [targetDate]);

  return <span>{timeLeft}</span>;
};

// Weather Forecast Card Component for Winner Screen
const WeatherForecastCard: React.FC<{ option: WeatherOption; isWinner?: boolean; tempUnit?: TempUnit }> = ({ option, isWinner, tempUnit = 'F' }) => {
  const tempColor = getTempColor(option.range);
  const displayedRange = tempUnit === 'C' ? convertRangeToC(option.range) : option.range;
  return (
    <div className={`flex flex-col items-center p-6 rounded-2xl border-2 ${isWinner ? 'border-[#00FF88] bg-[#00FF88]/10' : 'border-white/10 bg-white/5'}`}>
      <span className="text-5xl mb-3">{option.icon}</span>
      <span className="text-2xl font-black jetbrains-mono" style={{ color: tempColor }}>{displayedRange}</span>
      <span className="text-lg jetbrains-mono font-bold text-white/60 mt-1">{option.probability.toFixed(0)}%</span>
      <div className="w-full h-1 bg-white/10 rounded-full mt-3 overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${option.probability}%`, backgroundColor: tempColor, boxShadow: `0 0 10px ${tempColor}` }} />
      </div>
      <span className="text-sm jetbrains-mono text-white/40 mt-3">{option.volume}</span>
    </div>
  );
};

export const CityRow: React.FC<CityRowProps> = ({
  event, isExpanded, onToggle, onAddPosition, activePosition, onExitPosition, tempUnit, uiTheme
}) => {
  // Helper to display temperature in selected unit
  const displayRange = (range: string): string => {
    if (tempUnit === 'C') return convertRangeToC(range);
    return range;
  };

  const displayTemp = (temp: number): string => {
    if (tempUnit === 'C') return `${fToC(temp)}°`;
    return `${temp}°`;
  };
  const leadingOption = event.options.reduce((prev, current) =>
    (prev.probability > current.probability) ? prev : current
  );

  const [selectedOptionId, setSelectedOptionId] = useState<string>(leadingOption.id);
  const [betSize, setBetSize] = useState(50);
  const [isConfirming, setIsConfirming] = useState(false);
  const [showFullscreenSwipe, setShowFullscreenSwipe] = useState(false);
  const [showBetCelebration, setShowBetCelebration] = useState(false);
  const [cashOutResult, setCashOutResult] = useState<{ profit: number; option: WeatherOption } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isExpanded) {
      setSelectedOptionId(leadingOption.id);
      setBetSize(50);
    }
  }, [isExpanded, leadingOption.id]);

  const selectedOption = event.options.find(o => o.id === selectedOptionId) || leadingOption;
  const odds = selectedOption.probability > 0 ? (100 / selectedOption.probability) : 1;
  const winAmount = betSize * odds;
  const profit = winAmount - betSize;

  // Fullscreen swipe motion
  const dragY = useMotionValue(0);
  const fullscreenScale = useTransform(dragY, [0, -200], [1, 1.5]);
  const fullscreenOpacity = useTransform(dragY, [0, -100], [0, 1]);
  const fullscreenBlur = useTransform(dragY, [0, -200], [0, 20]);
  // Swipe bet transforms - MUST be at top level, not in JSX
  const swipeBetScale = useTransform(dragY, [0, -150], [1, 1.25]);
  // Vignette/spotlight opacity - darkens edges, not center
  const vignetteOpacity = useTransform(dragY, [0, -150], [0, 0.95]);

  // Cash out slide - FULL WIDTH (500px max drag)
  const slideX = useMotionValue(0);
  const slideProgress = useTransform(slideX, [0, 400], [0, 1]);
  const slideBg = useTransform(slideX, [0, 400], ["rgba(255,255,255,0.05)", "rgba(0,255,136,0.3)"]);
  const slideCheckOpacity = useTransform(slideX, [300, 400], [0, 1]);
  // Cash out text transforms
  const slideArrowOpacity = useTransform(slideX, [0, 250], [1, 0]);
  const slideTextOpacity = useTransform(slideX, [0, 150], [1, 0]);
  const slideTrackWidth = useTransform(slideX, [0, 500], ['0%', '100%']);

  const positionProfit = useMemo(() => {
    if (!activePosition) return 0;
    const option = event.options.find(o => o.id === activePosition.optionId);
    if (!option) return 0;
    return activePosition.stake * (option.probability / activePosition.entryProbability) - activePosition.stake;
  }, [activePosition, event.options]);

  // Reset overlay when card is collapsed
  useEffect(() => {
    if (!isExpanded) {
      setShowFullscreenSwipe(false);
      setShowBetCelebration(false);
    }
  }, [isExpanded]);

  const handleSwipeStart = () => {
    setShowFullscreenSwipe(true);
  };

  const handleSwipeConfirm = (_: any, info: any) => {
    if (info.offset.y < -120 && !isConfirming) {
      setIsConfirming(true);
      setShowFullscreenSwipe(false);
      setTimeout(() => {
        setIsConfirming(false);
        setShowBetCelebration(true);
      }, 400);
    } else {
      setShowFullscreenSwipe(false);
    }
  };

  const handleBetCelebrationComplete = () => {
    // Start exit animation FIRST
    setShowBetCelebration(false);

    // Delay position update until exit animation completes (150ms + buffer)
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
      // Collapse the card after bet is placed
      onToggle();
    }, 200);
  };

  const handleSlideCashOut = (_: any, info: any) => {
    if (info.offset.x > 350) {
      const p = positionProfit;
      const opt = event.options.find(o => o.id === activePosition?.optionId) || leadingOption;
      setCashOutResult({ profit: p, option: opt });
      onExitPosition();
    }
  };

  const presetAmounts = [25, 50, 100, 250];

  return (
    <>
      {/* ===== BET CELEBRATION ===== */}
      <AnimatePresence>
        {showBetCelebration && (
          <BetConfirmationCelebration
            option={selectedOption}
            betSize={betSize}
            odds={odds}
            profit={profit}
            event={event}
            onComplete={handleBetCelebrationComplete}
            tempUnit={tempUnit}
          />
        )}
      </AnimatePresence>

      {/* ===== FULLSCREEN SWIPE OVERLAY - Vignette spotlight effect ===== */}
      <AnimatePresence>
        {showFullscreenSwipe && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9997] pointer-events-none"
          >
            {/* Vignette - darkens edges, spotlight on center/bottom - universal */}
            <motion.div
              style={{ opacity: vignetteOpacity }}
              className="absolute inset-0"
            >
              {/* Radial gradient from bottom center (where bar is) */}
              <div
                className="absolute inset-0"
                style={{
                  background: 'radial-gradient(ellipse 80% 50% at 50% 100%, transparent 0%, rgba(0,0,0,0.5) 50%, rgba(0,0,0,0.85) 100%)'
                }}
              />
              {/* Top darkening */}
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, transparent 40%, transparent 100%)'
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== EPIC WINNER CARD ===== */}
      <AnimatePresence>
        {cashOutResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/98 backdrop-blur-3xl p-6"
          >
            {/* Animated background glow */}
            {cashOutResult.profit >= 0 && (
              <>
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 3, opacity: 0.2 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="absolute w-64 h-64 rounded-full bg-[#00FF88] blur-3xl"
                />
                {/* Sparkle ring */}
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{
                      scale: [0, 1.5, 0],
                      opacity: [0, 1, 0],
                      x: Math.cos((i / 12) * Math.PI * 2) * 160,
                      y: Math.sin((i / 12) * Math.PI * 2) * 160,
                    }}
                    transition={{ duration: 1.5, delay: i * 0.05, times: [0, 0.4, 1] }}
                    className="absolute text-2xl"
                  >
                    ✨
                  </motion.div>
                ))}
              </>
            )}

            <motion.div
              initial={{ y: 30, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, type: 'spring', damping: 20 }}
              className="relative z-10 flex flex-col items-center max-w-[360px] w-full"
            >
              {/* Winner badge */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', damping: 15 }}
                className={`px-6 py-2 rounded-full mb-6 ${cashOutResult.profit >= 0 ? 'bg-[#00FF88]/20 border border-[#00FF88]/40' : 'bg-[#FF0055]/20 border border-[#FF0055]/40'}`}
              >
                <span className={`text-sm font-black uppercase tracking-[0.3em] ${cashOutResult.profit >= 0 ? 'text-[#00FF88]' : 'text-[#FF0055]'}`}>
                  {cashOutResult.profit >= 0 ? 'WINNER' : 'CLOSED'}
                </span>
              </motion.div>

              {/* Weather Forecast Card */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mb-6"
              >
                <WeatherForecastCard option={cashOutResult.option} isWinner={cashOutResult.profit >= 0} />
              </motion.div>

              {/* City + Date */}
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">{event.flag}</span>
                <span className="text-sm font-bold jetbrains-mono text-white">{event.cityCode}</span>
                <span className="text-white/20">*</span>
                <span className="text-sm jetbrains-mono text-white/40">{event.marketDate}</span>
              </div>

              {/* Profit Display */}
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4, type: 'spring', damping: 12 }}
                className="text-center mb-6"
              >
                <div className="text-[8px] jetbrains-mono text-white/30 uppercase tracking-widest mb-2">YOUR PROFIT</div>
                <div className={`text-[64px] font-black jetbrains-mono leading-none ${cashOutResult.profit >= 0 ? 'text-[#00FF88]' : 'text-[#FF0055]'}`}>
                  {cashOutResult.profit >= 0 ? '+' : ''}{cashOutResult.profit.toFixed(2)}
                </div>
                <div className="text-[10px] jetbrains-mono text-white/20 mt-1 uppercase tracking-widest">USD</div>
              </motion.div>

              {/* Screenshot hint */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex items-center gap-2 text-[#FFD700] mb-6"
              >
                <span>📸</span>
                <span className="text-[8px] jetbrains-mono font-black uppercase tracking-widest">Screenshot & Share</span>
              </motion.div>

              {/* Action buttons */}
              <div className="flex flex-col gap-2 w-full">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`Just ${cashOutResult.profit >= 0 ? 'won' : 'closed'} ${cashOutResult.profit >= 0 ? '+' : ''}$${cashOutResult.profit.toFixed(2)} betting on ${event.cityCode} weather on RAINMAN 💧🌤️`);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="w-full py-4 rounded-xl bg-[#00F0FF] text-black font-black text-xs uppercase tracking-widest active:scale-95 transition-transform"
                >
                  {copied ? '✅ COPIED!' : '📋 SHARE WIN'}
                </button>
                <button
                  onClick={() => { setCashOutResult(null); setCopied(false); }}
                  className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white/50 font-bold text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all"
                >
                  CONTINUE TRADING
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== MAIN CARD ===== */}
      <motion.div
        layout="position"
        className="relative rounded overflow-hidden"
        animate={{
          background: isExpanded ? uiTheme.cardBgHover : uiTheme.cardBg,
          borderColor: isExpanded ? uiTheme.cardBorderHover : uiTheme.cardBorder,
          boxShadow: isExpanded
            ? `0 0 30px ${uiTheme.accent}10, 0 8px 32px rgba(0,0,0,0.35)`
            : '0 4px 20px rgba(0,0,0,0.2)',
        }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        style={{
          border: `1px solid ${uiTheme.cardBorder}`,
          backdropFilter: 'blur(16px) saturate(150%)',
        }}
      >
        {/* Weather Ambient Glow Effect */}
        <WeatherAmbience temp={event.currentTemp} isVisible={isExpanded} />
        {/* Header - Left: FLAG CITY LEADING VOL | Right: CURRENT ENDS */}
        <button onClick={onToggle} className="w-full p-[5px] flex items-center justify-between hover:bg-white/[0.02] transition-colors">
          {/* Left: Main info */}
          <div className="flex items-center gap-[8px]">
            {/* Flag + City */}
            <div className="flex items-center gap-[4px]">
              <span className="text-sm">{event.flag}</span>
              <span className="text-[10px] jetbrains-mono font-bold text-white">{event.cityCode}</span>
            </div>

            {/* Leading option with progress bar */}
            <div className="flex flex-col items-start min-w-[80px]">
              <div className="flex items-center gap-[3px]">
                <AnimatedWeatherIcon icon={leadingOption.icon} size="text-xs" />
                <span className="text-[9px] font-bold jetbrains-mono" style={{ color: getTempColor(leadingOption.range) }}>{displayRange(leadingOption.range)}</span>
                <span className="text-[8px] jetbrains-mono text-white/50">{leadingOption.probability.toFixed(0)}%</span>
              </div>
              {/* Mini progress bar */}
              <div className="w-full h-[2px] bg-white/5 rounded-full mt-[1px] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${leadingOption.probability}%` }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: getTempColor(leadingOption.range) }}
                />
              </div>
            </div>

            {/* Volume - Full format */}
            <span className="text-[8px] jetbrains-mono text-white/50 font-bold">{formatFullVolume(event.volNum)}</span>
          </div>

          {/* Right: ENDS + NOW + expand icon */}
          <div className="flex items-center gap-[6px]">
            <div className="flex items-center gap-[2px]">
              <span className="text-[6px] jetbrains-mono text-white/30">ENDS</span>
              <span className="text-[8px] jetbrains-mono text-[#FF9500] font-bold"><CountdownTimer targetDate={event.resolutionDate} /></span>
            </div>
            {/* Current temp - far right after ENDS */}
            {event.currentTemp && (
              <div className="flex items-center gap-[2px]">
                <span className="text-[5px] jetbrains-mono text-white/30 uppercase">CURRENT</span>
                <span className="text-[9px] font-bold jetbrains-mono" style={{ color: getTempColor(`${event.currentTemp}°F`) }}>{displayTemp(event.currentTemp)}</span>
              </div>
            )}
            <motion.span animate={{ rotate: isExpanded ? 45 : 0 }} className="text-white/30 text-xs">+</motion.span>
          </div>
        </button>

        {/* Expanded */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <div className="px-[5px] pb-[5px] border-t border-white/5">
                {activePosition ? (
                  /* Active Position - Weather Card Style */
                  (() => {
                    const activeOption = event.options.find(o => o.id === activePosition.optionId);
                    const tempColor = getTempColor(activePosition.optionLabel);
                    const currentProb = activeOption?.probability || 50;
                    const currentOdds = currentProb > 0 ? (100 / currentProb) : 1;
                    const potentialWin = activePosition.stake * currentOdds;
                    const cashOutValue = activePosition.stake + positionProfit;
                    return (
                      <div className="pt-[6px]">
                        {/* Compact Position Card */}
                        <div
                          className="rounded-lg overflow-hidden"
                          style={{
                            background: uiTheme.cardBg,
                            border: `1px solid ${uiTheme.cardBorder}`,
                            boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
                            backdropFilter: 'blur(16px)',
                          }}
                        >
                          {/* Row 1: Weather + Progress + LIVE */}
                          <div className="flex items-center gap-2 p-[10px]" style={{ borderBottom: `1px solid ${uiTheme.cardBorder}` }}>
                            <span className="text-xl">{activeOption?.icon || '☀️'}</span>
                            <span className="text-[12px] font-black jetbrains-mono" style={{ color: tempColor }}>
                              {displayRange(activePosition.optionLabel)}
                            </span>
                            <div className="flex items-center gap-1.5 flex-1">
                              <div className="w-12 h-[3px] bg-white/10 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${currentProb}%` }}
                                  className="h-full rounded-full"
                                  style={{ backgroundColor: tempColor }}
                                />
                              </div>
                              <span className="text-[9px] font-bold jetbrains-mono" style={{ color: tempColor }}>{currentProb.toFixed(0)}%</span>
                            </div>
                            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#00FF88]/10 border border-[#00FF88]/30">
                              <div className="w-1 h-1 rounded-full bg-[#00FF88] animate-pulse" />
                              <span className="text-[6px] font-black text-[#00FF88] uppercase">LIVE</span>
                            </div>
                          </div>

                          {/* Row 2: Compact stats inline */}
                          <div className="flex items-center justify-between px-[10px] py-[8px]" style={{ borderBottom: `1px solid ${uiTheme.cardBorder}` }}>
                            <div className="flex items-center gap-1">
                              <span className="text-[8px] jetbrains-mono" style={{ color: uiTheme.textSecondary }}>BET</span>
                              <span className="text-[10px] font-black jetbrains-mono" style={{ color: uiTheme.textPrimary }}>${activePosition.stake}</span>
                            </div>
                            <span className="text-[8px]" style={{ color: uiTheme.textSecondary }}>→</span>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] font-black jetbrains-mono" style={{ color: tempColor }}>{currentOdds.toFixed(2)}x</span>
                            </div>
                            <span className="text-[8px]" style={{ color: uiTheme.textSecondary }}>→</span>
                            <div className="flex items-center gap-1">
                              <span className="text-[8px] jetbrains-mono" style={{ color: uiTheme.textSecondary }}>WIN</span>
                              <span className="text-[10px] font-black jetbrains-mono" style={{ color: uiTheme.textPrimary }}>${potentialWin.toFixed(0)}</span>
                            </div>
                          </div>

                          {/* Row 3: Slide to Cash Out with $ amount */}
                          <div
                            className="relative h-[42px] overflow-hidden"
                            style={{
                              background: positionProfit >= 0 ? 'rgba(0,255,136,0.05)' : 'rgba(255,100,100,0.05)',
                            }}
                          >
                            <motion.div
                              style={{ width: slideTrackWidth }}
                              className="absolute left-0 top-0 bottom-0 pointer-events-none"
                              animate={{
                                background: positionProfit >= 0
                                  ? 'linear-gradient(90deg, rgba(0,255,136,0.12) 0%, transparent 100%)'
                                  : 'linear-gradient(90deg, rgba(255,107,107,0.12) 0%, transparent 100%)'
                              }}
                            />

                            <motion.div
                              style={{ x: slideX, backgroundColor: slideBg }}
                              drag="x"
                              dragConstraints={{ left: 0, right: 500 }}
                              dragElastic={0.02}
                              onDragEnd={handleSlideCashOut}
                              className="absolute left-[3px] top-[3px] bottom-[3px] w-[34px] rounded-md flex items-center justify-center cursor-grab active:cursor-grabbing z-10"
                              whileTap={{ scale: 0.95 }}
                              animate={{
                                background: positionProfit >= 0
                                  ? 'linear-gradient(180deg, rgba(0,255,136,0.3) 0%, rgba(0,255,136,0.15) 100%)'
                                  : 'linear-gradient(180deg, rgba(255,107,107,0.3) 0%, rgba(255,107,107,0.15) 100%)',
                                border: positionProfit >= 0 ? '1px solid rgba(0,255,136,0.5)' : '1px solid rgba(255,107,107,0.5)',
                                boxShadow: positionProfit >= 0 ? '0 2px 8px rgba(0,255,136,0.3)' : '0 2px 8px rgba(255,107,107,0.3)',
                              }}
                            >
                              <motion.span style={{ opacity: slideArrowOpacity, color: positionProfit >= 0 ? '#00FF88' : '#FF6B6B' }} className="text-sm font-bold">→</motion.span>
                              <motion.span style={{ opacity: slideCheckOpacity, color: positionProfit >= 0 ? '#00FF88' : '#FF6B6B' }} className="absolute text-base">✓</motion.span>
                            </motion.div>

                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <motion.div
                                animate={{ x: [0, 4, 0] }}
                                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                                style={{ opacity: slideTextOpacity }}
                              >
                                <span
                                  className="text-[12px] jetbrains-mono font-black uppercase"
                                  style={{
                                    color: positionProfit >= 0 ? '#00FF88' : '#FF6B6B',
                                    textShadow: positionProfit >= 0 ? '0 0 10px rgba(0,255,136,0.5)' : '0 0 10px rgba(255,107,107,0.5)',
                                  }}
                                >
                                  CASH OUT ${cashOutValue.toFixed(0)} →
                                </span>
                              </motion.div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  /* Betting View - High density */
                  <div className="pt-[4px] space-y-[4px] relative z-20">
                    {/* Weather Forecast Columns - Compact */}
                    <div className="flex gap-[4px] no-scrollbar px-[1px]">
                      {event.options.map((option) => {
                        const tempColor = getTempColor(option.range);
                        const isSelected = selectedOptionId === option.id;
                        const icon = option.icon;
                        // Weather type detection
                        const isHot = icon.includes('🥵');
                        const isSunny = icon.includes('☀') && !isHot;
                        const isPartlyCloudy = icon.includes('🌤') || icon.includes('⛅');
                        const isCloudy = icon.includes('☁');
                        const isSnowy = icon.includes('❄') || icon.includes('🌨') || icon.includes('🥶');
                        const isRainy = icon.includes('🌧') || icon.includes('💧');

                        return (
                          <motion.button
                            key={option.id}
                            onClick={() => setSelectedOptionId(option.id)}
                            whileTap={{ scale: 0.97 }}
                            whileHover={{ y: -1 }}
                            className="relative flex-1 min-w-[60px] flex flex-col items-center p-[5px] rounded-lg overflow-hidden transition-all duration-300"
                            style={{
                              background: isSelected
                                ? uiTheme.cardBgHover
                                : uiTheme.cardBg,
                              border: isSelected
                                ? `2px solid ${tempColor}60`
                                : `1px solid ${uiTheme.cardBorder}`,
                              boxShadow: isSelected
                                ? `0 0 0 1px ${tempColor}30, 0 0 25px ${tempColor}25, 0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)`
                                : '0 2px 12px rgba(0,0,0,0.2)',
                              backdropFilter: 'blur(12px)',
                              transform: isSelected ? 'translateY(-2px)' : 'none',
                            }}
                          >
                            {/* SNOW - contained falling flakes */}
                            {isSnowy && (
                              <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1] rounded-lg">
                                {[...Array(3)].map((_, i) => (
                                  <motion.div
                                    key={i}
                                    animate={{
                                      y: [-5, 70],
                                      x: [(i % 2 === 0 ? -3 : 3), (i % 2 === 0 ? 3 : -3)],
                                      opacity: [0, 0.8, 0.8, 0],
                                    }}
                                    transition={{
                                      duration: 2,
                                      delay: i * 0.5,
                                      repeat: Infinity,
                                      ease: 'linear',
                                    }}
                                    className="absolute w-1 h-1 rounded-full bg-white"
                                    style={{ left: `${20 + i * 25}%`, top: 5 }}
                                  />
                                ))}
                              </div>
                            )}
                            {/* CLOUDY - subtle gray overlay */}
                            {isCloudy && (
                              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-lg z-[0]" />
                            )}
                            {/* RAIN - fast blue streaks */}
                            {isRainy && (
                              <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1] rounded-lg">
                                {[...Array(3)].map((_, i) => (
                                  <motion.div
                                    key={i}
                                    animate={{
                                      y: [-10, 80],
                                      opacity: [0, 0.7, 0],
                                    }}
                                    transition={{
                                      duration: 0.6,
                                      delay: i * 0.15,
                                      repeat: Infinity,
                                      ease: 'linear',
                                    }}
                                    className="absolute w-[1px] h-4"
                                    style={{
                                      left: `${20 + i * 25}%`,
                                      top: 0,
                                      background: 'linear-gradient(180deg, transparent, #00CEC9, transparent)'
                                    }}
                                  />
                                ))}
                              </div>
                            )}
                            {/* Selection glow effect */}
                            {isSelected && (
                              <div
                                className="absolute -inset-[2px] pointer-events-none rounded-lg z-[-1]"
                                style={{
                                  background: `radial-gradient(ellipse at center, ${tempColor}15 0%, transparent 70%)`,
                                  filter: 'blur(8px)',
                                }}
                              />
                            )}
                            <AnimatedWeatherIcon icon={option.icon} size="text-lg" />
                            <span
                              className="text-[10px] font-bold jetbrains-mono text-center leading-none mt-[2px] relative z-10"
                              style={{ color: tempColor }}
                            >
                              {displayRange(option.range)}
                            </span>
                            <span className="text-[9px] jetbrains-mono font-bold mt-[1px] relative z-10" style={{ color: isSelected ? tempColor : 'rgba(255,255,255,0.4)' }}>{option.probability.toFixed(0)}%</span>
                            <div className="w-full h-[2px] bg-white/5 rounded-full mt-[3px] overflow-hidden relative z-10">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${option.probability}%` }}
                                transition={{ duration: 0.5, ease: 'easeOut' }}
                                className="h-full rounded-full"
                                style={{
                                  backgroundColor: tempColor,
                                  boxShadow: isSelected ? `0 0 6px ${tempColor}50` : 'none'
                                }}
                              />
                            </div>
                            {/* Volume - Compact */}
                            <span className="text-[7px] jetbrains-mono font-bold mt-[3px] relative z-10" style={{ color: uiTheme.textSecondary }}>${(option.volNum / 1000).toFixed(0)}K</span>
                          </motion.button>
                        );
                      })}
                    </div>

                    {/* Bet Amounts - Compact */}
                    <div className="flex gap-[2px]">
                      {presetAmounts.map((amt) => {
                        const isActive = betSize === amt;
                        return (
                          <button
                            key={amt}
                            onClick={() => setBetSize(amt)}
                            className="flex-1 py-[4px] rounded text-[8px] jetbrains-mono font-bold transition-all duration-300"
                            style={{
                              background: isActive ? uiTheme.cardBgHover : uiTheme.cardBg,
                              border: `1px solid ${isActive ? uiTheme.cardBorderHover : uiTheme.cardBorder}`,
                              color: isActive ? uiTheme.textPrimary : uiTheme.textSecondary,
                              boxShadow: isActive
                                ? `0 0 15px ${uiTheme.accent}15, 0 4px 12px rgba(0,0,0,0.3)`
                                : '0 2px 8px rgba(0,0,0,0.2)',
                              backdropFilter: 'blur(8px)',
                            }}
                          >
                            ${amt}
                          </button>
                        );
                      })}
                    </div>

                    {/* SWIPE TO BET - Theme-aware, lifts off */}
                    <motion.div
                      drag="y"
                      dragConstraints={{ top: -200, bottom: 0 }}
                      dragElastic={0.1}
                      onDragStart={handleSwipeStart}
                      onDragEnd={handleSwipeConfirm}
                      style={{
                        y: dragY,
                        scale: swipeBetScale,
                        background: uiTheme.cardBg,
                        border: `1px solid ${uiTheme.cardBorder}`,
                        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                      }}
                      className="relative rounded-lg cursor-grab active:cursor-grabbing overflow-visible backdrop-blur-xl z-[100]"
                    >
                      {/* Payout Preview - Compact */}
                      <div className="flex items-center justify-center gap-[10px] p-[6px]">
                        <div className="text-center">
                          <div className="text-[5px] jetbrains-mono uppercase tracking-wider" style={{ color: uiTheme.textSecondary }}>BET</div>
                          <div className="text-[12px] font-black jetbrains-mono" style={{ color: uiTheme.textPrimary }}>${betSize}</div>
                        </div>
                        <span className="text-[12px]" style={{ color: `${uiTheme.textSecondary}50` }}>×</span>
                        <div className="text-center">
                          <div className="text-[5px] jetbrains-mono uppercase tracking-wider" style={{ color: uiTheme.textSecondary }}>ODDS</div>
                          <div className="text-[12px] font-black jetbrains-mono" style={{ color: getTempColor(selectedOption.range) }}>{odds.toFixed(2)}x</div>
                        </div>
                        <span className="text-[12px]" style={{ color: `${uiTheme.textSecondary}50` }}>=</span>
                        <div className="text-center">
                          <div className="text-[5px] jetbrains-mono uppercase tracking-wider" style={{ color: uiTheme.textSecondary }}>WIN</div>
                          <div className="text-[12px] font-black jetbrains-mono" style={{ color: uiTheme.textPrimary }}>${winAmount.toFixed(0)}</div>
                        </div>
                        <div className="text-center pl-2" style={{ borderLeft: `1px solid ${uiTheme.cardBorder}` }}>
                          <div className="text-[5px] jetbrains-mono text-[#00FF88]/60 uppercase tracking-wider">PROFIT</div>
                          <div className="text-[13px] font-black jetbrains-mono text-[#00FF88]">+${profit.toFixed(0)}</div>
                        </div>
                      </div>

                      {/* Swipe indicator - SWIPE UP with bouncing arrows */}
                      <div
                        className="flex items-center justify-center gap-2 pb-[6px] pt-[4px]"
                        style={{ borderTop: `1px solid ${uiTheme.cardBorder}` }}
                      >
                        {isConfirming ? (
                          <div className="flex items-center gap-1">
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                              className="w-2 h-2 border-[1.5px] rounded-full"
                              style={{ borderColor: `${uiTheme.accent}30`, borderTopColor: '#00FF88' }}
                            />
                            <span className="text-[8px] jetbrains-mono text-[#00FF88] font-bold uppercase">CONFIRMED</span>
                          </div>
                        ) : (
                          <motion.div
                            animate={{ y: [0, -2, 0] }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
                            className="flex items-center gap-2"
                          >
                            <span className="text-[10px]" style={{ color: uiTheme.accent }}>↑</span>
                            <span className="text-[8px] jetbrains-mono font-black uppercase tracking-wide" style={{ color: uiTheme.textPrimary }}>
                              SWIPE UP
                            </span>
                            <span className="text-[10px]" style={{ color: uiTheme.accent }}>↑</span>
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
};
