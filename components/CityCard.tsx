
import React from 'react';
import { motion } from 'framer-motion';
import { WeatherEvent } from '../App';

interface CityCardProps {
  event: WeatherEvent;
  onClick: () => void;
}

// Temperature color coding - warm = amber/orange, cold = blue
const getTempColor = (range: string): string => {
  const match = range.match(/(\d+)/);
  if (!match) return '#FFFFFF';
  const temp = parseInt(match[1]);
  if (temp >= 65) return '#FF9500'; // Hot - Orange
  if (temp >= 50) return '#FFB800'; // Warm - Amber
  if (temp >= 35) return '#FFFFFF'; // Mild - White
  return '#00B4FF'; // Cold - Blue
};

const getWeatherIcon = (event: WeatherEvent): string => {
  const leadingOption = event.options.reduce((prev, current) =>
    (prev.probability > current.probability) ? prev : current
  );
  return leadingOption.icon;
};

export const CityCard: React.FC<CityCardProps> = ({ event, onClick }) => {
  const leadingOption = event.options.reduce((prev, current) =>
    (prev.probability > current.probability) ? prev : current
  );

  const tempColor = getTempColor(leadingOption.range);
  const icon = getWeatherIcon(event);

  // Format volume for display (e.g., $56K)
  const formatVolume = (vol: number): string => {
    if (vol >= 1000000) return `$${(vol / 1000000).toFixed(0)}M`;
    if (vol >= 1000) return `$${(vol / 1000).toFixed(0)}K`;
    return `$${vol}`;
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative bg-[#0C0C0C] border border-[#2A2A2A] rounded-lg p-2.5 flex flex-col items-center gap-1.5 transition-all hover:border-[#FFB800]/40 hover:bg-[#111] group"
    >
      {/* Flag + City Code */}
      <div className="flex items-center gap-1">
        <span className="text-xs">{event.flag}</span>
        <span className="text-[9px] jetbrains-mono font-bold text-white/60 tracking-wider">{event.cityCode || event.city}</span>
      </div>

      {/* Weather Icon */}
      <div className="text-2xl my-0.5 filter drop-shadow-lg">
        {icon}
      </div>

      {/* Temp Range */}
      <div
        className="text-[11px] font-bold jetbrains-mono tracking-tight"
        style={{ color: tempColor }}
      >
        {leadingOption.range}
      </div>

      {/* Probability */}
      <div className="text-[10px] jetbrains-mono font-bold text-white/50">
        {leadingOption.probability.toFixed(0)}%
      </div>

      {/* Volume */}
      <div className="text-[8px] jetbrains-mono font-bold text-white/30 tracking-wide">
        {formatVolume(event.volNum)} VOL
      </div>

      {/* Subtle glow on hover */}
      <div
        className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{
          boxShadow: `inset 0 0 20px ${tempColor}15, 0 0 15px ${tempColor}10`
        }}
      />
    </motion.button>
  );
};
