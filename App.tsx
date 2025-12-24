
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { CityRow } from './components/CityRow';
import { fetchAllWeatherMarkets, polymarketToWeatherEvent } from './services/polymarket';
import { WeatherBackground, getUIThemeColors, UIThemeColors } from './components/WeatherBackground';

export interface WeatherOption {
  id: string;
  range: string;
  probability: number;
  color: string;
  icon: string;
  volume: string;
  volNum: number;
}

export interface WeatherEvent {
  id: string;
  city: string;
  cityCode: string;
  flag: string;
  title: string;
  volume: string;
  volNum: number;
  options: WeatherOption[];
  resolutionDate: string;
  marketDate: string;
  dateKey: 'today' | 'tomorrow' | 'dayAfter';
  source?: 'polymarket' | 'kalshi';
  currentTemp?: number;
}

export interface Position {
  eventId: string;
  optionId: string;
  optionLabel: string;
  stake: number;
  entryProbability: number;
  multiplier: number;
  timestamp: number;
  dripEarned: number;
}

// Generate dates
const today = new Date();
const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
const dayAfter = new Date(today); dayAfter.setDate(today.getDate() + 2);

const formatDateLabel = (d: Date) => {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${months[d.getMonth()]} ${d.getDate()}`;
};

const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// Ultra Compact Calendar Card Component - Theme-aware
const CalendarCard: React.FC<{
  date: Date;
  label: string;
  isSelected: boolean;
  marketCount: number;
  onClick: () => void;
  uiTheme: UIThemeColors;
}> = ({ date, label, isSelected, marketCount, onClick, uiTheme }) => {
  const dayNum = date.getDate();
  const weekday = WEEKDAYS[date.getDay()];
  const month = MONTHS[date.getMonth()];

  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      className="relative flex-1 rounded-lg overflow-hidden"
      style={{
        background: isSelected ? uiTheme.cardBgHover : uiTheme.cardBg,
        border: `1px solid ${isSelected ? uiTheme.cardBorderHover : uiTheme.cardBorder}`,
        backdropFilter: 'blur(16px)',
        boxShadow: isSelected
          ? `0 0 20px ${uiTheme.accent}15, 0 4px 20px rgba(0,0,0,0.3)`
          : '0 4px 20px rgba(0,0,0,0.2)',
        transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <div className="py-[5px] px-[6px] flex items-center justify-between gap-1">
        {/* Month + Day number */}
        <div className="flex items-baseline gap-[3px]">
          <span
            className="text-[8px] font-bold transition-colors duration-500"
            style={{ color: isSelected ? uiTheme.accent : uiTheme.textSecondary }}
          >
            {month}
          </span>
          <span
            className="text-[16px] font-black leading-none transition-colors duration-500"
            style={{ color: isSelected ? uiTheme.textPrimary : uiTheme.textSecondary }}
          >
            {dayNum}
          </span>
          <span
            className="text-[7px] font-bold transition-colors duration-500"
            style={{ color: uiTheme.textSecondary }}
          >
            {weekday}
          </span>
        </div>

        {/* Label + count */}
        <div className="flex flex-col items-end">
          <span
            className="text-[6px] font-black tracking-wider transition-colors duration-500"
            style={{ color: isSelected ? uiTheme.textPrimary : uiTheme.textSecondary }}
          >
            {label === 'TODAY' ? 'TODAY' : label === 'TOMORROW' ? 'TMRW' : 'SOON'}
          </span>
          <div className="flex items-center gap-[2px]">
            <div
              className="w-1 h-1 rounded-full transition-colors duration-500"
              style={{ backgroundColor: isSelected ? uiTheme.accent : uiTheme.textSecondary }}
            />
            <span
              className="text-[6px] jetbrains-mono transition-colors duration-500"
              style={{ color: uiTheme.textSecondary }}
            >
              {marketCount}
            </span>
          </div>
        </div>
      </div>

      {/* Selection indicator line - uses accent color */}
      {isSelected && (
        <motion.div
          layoutId="calendar-indicator"
          className="absolute bottom-0 left-0 right-0 h-[2px]"
          style={{
            backgroundColor: uiTheme.accent,
            boxShadow: `0 0 12px ${uiTheme.accent}`,
          }}
        />
      )}
    </motion.button>
  );
};

// Mock data with dateKey for filtering - Static from Kalshi + Polymarket
const EVENTS_DATA: WeatherEvent[] = [
  // ===== TODAY - US =====
  {
    id: 'lax-24', city: 'Los Angeles', cityCode: 'LAX', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$89K', volNum: 89000, marketDate: formatDateLabel(today), dateKey: 'today',
    source: 'polymarket', currentTemp: 68,
    resolutionDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'lax-24-1', range: '68-70°F', probability: 42, color: '#FFB800', icon: '☀️', volume: '$38K', volNum: 38000 },
      { id: 'lax-24-2', range: '71-73°F', probability: 31, color: '#FF9500', icon: '☀️', volume: '$28K', volNum: 28000 },
      { id: 'lax-24-3', range: '65-67°F', probability: 18, color: '#FFB800', icon: '🌤️', volume: '$16K', volNum: 16000 },
      { id: 'lax-24-4', range: '74°F+', probability: 6, color: '#FF9500', icon: '🥵', volume: '$5K', volNum: 5000 },
      { id: 'lax-24-5', range: '64°F-', probability: 3, color: '#7DCFFF', icon: '☁️', volume: '$2K', volNum: 2000 },
    ]
  },
  {
    id: 'nyc-24', city: 'New York', cityCode: 'NYC', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$76K', volNum: 76000, marketDate: formatDateLabel(today), dateKey: 'today',
    source: 'polymarket', currentTemp: 38,
    resolutionDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'nyc-24-1', range: '38-40°F', probability: 45, color: '#00B4D8', icon: '☁️', volume: '$34K', volNum: 34000 },
      { id: 'nyc-24-2', range: '41-43°F', probability: 28, color: '#48CAE4', icon: '🌤️', volume: '$21K', volNum: 21000 },
      { id: 'nyc-24-3', range: '35-37°F', probability: 17, color: '#90E0EF', icon: '🌨️', volume: '$13K', volNum: 13000 },
      { id: 'nyc-24-4', range: '44°F+', probability: 7, color: '#7DCFFF', icon: '⛅', volume: '$5K', volNum: 5000 },
      { id: 'nyc-24-5', range: '34°F-', probability: 3, color: '#90E0EF', icon: '🥶', volume: '$3K', volNum: 3000 },
    ]
  },
  {
    id: 'mia-24', city: 'Miami', cityCode: 'MIA', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$62K', volNum: 62000, marketDate: formatDateLabel(today), dateKey: 'today',
    source: 'polymarket', currentTemp: 79,
    resolutionDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'mia-24-1', range: '79-81°F', probability: 52, color: '#FF9500', icon: '☀️', volume: '$32K', volNum: 32000 },
      { id: 'mia-24-2', range: '82-84°F', probability: 28, color: '#FF8C00', icon: '🥵', volume: '$17K', volNum: 17000 },
      { id: 'mia-24-3', range: '76-78°F', probability: 15, color: '#FFB800', icon: '🌤️', volume: '$9K', volNum: 9000 },
      { id: 'mia-24-4', range: '85°F+', probability: 5, color: '#FF8C00', icon: '🥵', volume: '$4K', volNum: 4000 },
    ]
  },
  {
    id: 'chi-24', city: 'Chicago', cityCode: 'CHI', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$54K', volNum: 54000, marketDate: formatDateLabel(today), dateKey: 'today',
    source: 'kalshi', currentTemp: 28,
    resolutionDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'chi-24-1', range: '28-30°F', probability: 48, color: '#90E0EF', icon: '🥶', volume: '$26K', volNum: 26000 },
      { id: 'chi-24-2', range: '31-33°F', probability: 32, color: '#48CAE4', icon: '☁️', volume: '$17K', volNum: 17000 },
      { id: 'chi-24-3', range: '25-27°F', probability: 14, color: '#90E0EF', icon: '🥶', volume: '$8K', volNum: 8000 },
      { id: 'chi-24-4', range: '34°F+', probability: 6, color: '#7DCFFF', icon: '⛅', volume: '$3K', volNum: 3000 },
    ]
  },
  {
    id: 'den-24', city: 'Denver', cityCode: 'DEN', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$41K', volNum: 41000, marketDate: formatDateLabel(today), dateKey: 'today',
    source: 'kalshi', currentTemp: 45,
    resolutionDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'den-24-1', range: '45-48°F', probability: 44, color: '#7DCFFF', icon: '⛅', volume: '$18K', volNum: 18000 },
      { id: 'den-24-2', range: '49-52°F', probability: 29, color: '#E5C07B', icon: '🌤️', volume: '$12K', volNum: 12000 },
      { id: 'den-24-3', range: '41-44°F', probability: 18, color: '#48CAE4', icon: '☁️', volume: '$7K', volNum: 7000 },
      { id: 'den-24-4', range: '53°F+', probability: 9, color: '#FFB800', icon: '☀️', volume: '$4K', volNum: 4000 },
    ]
  },
  {
    id: 'atx-24', city: 'Austin', cityCode: 'ATX', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$38K', volNum: 38000, marketDate: formatDateLabel(today), dateKey: 'today',
    source: 'kalshi', currentTemp: 72,
    resolutionDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'atx-24-1', range: '72-74°F', probability: 51, color: '#FFB800', icon: '☀️', volume: '$19K', volNum: 19000 },
      { id: 'atx-24-2', range: '75-77°F', probability: 26, color: '#FF9500', icon: '☀️', volume: '$10K', volNum: 10000 },
      { id: 'atx-24-3', range: '69-71°F', probability: 16, color: '#E5C07B', icon: '🌤️', volume: '$6K', volNum: 6000 },
      { id: 'atx-24-4', range: '78°F+', probability: 7, color: '#FF9500', icon: '🥵', volume: '$3K', volNum: 3000 },
    ]
  },
  {
    id: 'sea-24', city: 'Seattle', cityCode: 'SEA', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$29K', volNum: 29000, marketDate: formatDateLabel(today), dateKey: 'today',
    source: 'kalshi', currentTemp: 42,
    resolutionDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'sea-24-1', range: '42-44°F', probability: 47, color: '#00B4D8', icon: '🌧️', volume: '$14K', volNum: 14000 },
      { id: 'sea-24-2', range: '45-47°F', probability: 28, color: '#7DCFFF', icon: '☁️', volume: '$8K', volNum: 8000 },
      { id: 'sea-24-3', range: '39-41°F', probability: 18, color: '#48CAE4', icon: '🌧️', volume: '$5K', volNum: 5000 },
      { id: 'sea-24-4', range: '48°F+', probability: 7, color: '#E5C07B', icon: '🌤️', volume: '$2K', volNum: 2000 },
    ]
  },
  // ===== TODAY - INTERNATIONAL =====
  {
    id: 'lon-24', city: 'London', cityCode: 'LON', flag: '🇬🇧', title: 'Daily High Temp',
    volume: '$67K', volNum: 67000, marketDate: formatDateLabel(today), dateKey: 'today',
    source: 'polymarket', currentTemp: 46,
    resolutionDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'lon-24-1', range: '46-48°F', probability: 43, color: '#7DCFFF', icon: '🌧️', volume: '$29K', volNum: 29000 },
      { id: 'lon-24-2', range: '49-51°F', probability: 31, color: '#E5C07B', icon: '☁️', volume: '$21K', volNum: 21000 },
      { id: 'lon-24-3', range: '43-45°F', probability: 17, color: '#48CAE4', icon: '🌧️', volume: '$11K', volNum: 11000 },
      { id: 'lon-24-4', range: '52°F+', probability: 9, color: '#FFB800', icon: '🌤️', volume: '$6K', volNum: 6000 },
    ]
  },
  {
    id: 'sel-24', city: 'Seoul', cityCode: 'SEL', flag: '🇰🇷', title: 'Daily High Temp',
    volume: '$52K', volNum: 52000, marketDate: formatDateLabel(today), dateKey: 'today',
    source: 'polymarket', currentTemp: 35,
    resolutionDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'sel-24-1', range: '35-37°F', probability: 46, color: '#48CAE4', icon: '☁️', volume: '$24K', volNum: 24000 },
      { id: 'sel-24-2', range: '38-40°F', probability: 29, color: '#7DCFFF', icon: '🌤️', volume: '$15K', volNum: 15000 },
      { id: 'sel-24-3', range: '32-34°F', probability: 18, color: '#90E0EF', icon: '🥶', volume: '$9K', volNum: 9000 },
      { id: 'sel-24-4', range: '41°F+', probability: 7, color: '#E5C07B', icon: '⛅', volume: '$4K', volNum: 4000 },
    ]
  },
  {
    id: 'bue-24', city: 'Buenos Aires', cityCode: 'BUE', flag: '🇦🇷', title: 'Daily High Temp',
    volume: '$44K', volNum: 44000, marketDate: formatDateLabel(today), dateKey: 'today',
    source: 'polymarket', currentTemp: 86,
    resolutionDate: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'bue-24-1', range: '86-88°F', probability: 48, color: '#FF8C00', icon: '🥵', volume: '$21K', volNum: 21000 },
      { id: 'bue-24-2', range: '89-91°F', probability: 27, color: '#FF8C00', icon: '🥵', volume: '$12K', volNum: 12000 },
      { id: 'bue-24-3', range: '83-85°F', probability: 17, color: '#FF9500', icon: '☀️', volume: '$7K', volNum: 7000 },
      { id: 'bue-24-4', range: '92°F+', probability: 8, color: '#FF8C00', icon: '🥵', volume: '$4K', volNum: 4000 },
    ]
  },
  // ===== TOMORROW - US =====
  {
    id: 'lax-25', city: 'Los Angeles', cityCode: 'LAX', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$52K', volNum: 52000, marketDate: formatDateLabel(tomorrow), dateKey: 'tomorrow',
    source: 'polymarket', currentTemp: 68,
    resolutionDate: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'lax-25-1', range: '70-72°F', probability: 38, color: '#FFB800', icon: '☀️', volume: '$20K', volNum: 20000 },
      { id: 'lax-25-2', range: '67-69°F', probability: 32, color: '#FFB800', icon: '🌤️', volume: '$17K', volNum: 17000 },
      { id: 'lax-25-3', range: '73-75°F', probability: 19, color: '#FF9500', icon: '☀️', volume: '$10K', volNum: 10000 },
      { id: 'lax-25-4', range: '66°F-', probability: 11, color: '#E5C07B', icon: '☁️', volume: '$5K', volNum: 5000 },
    ]
  },
  {
    id: 'nyc-25', city: 'New York', cityCode: 'NYC', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$41K', volNum: 41000, marketDate: formatDateLabel(tomorrow), dateKey: 'tomorrow',
    source: 'polymarket', currentTemp: 38,
    resolutionDate: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'nyc-25-1', range: '36-38°F', probability: 42, color: '#48CAE4', icon: '🌨️', volume: '$17K', volNum: 17000 },
      { id: 'nyc-25-2', range: '39-41°F', probability: 31, color: '#7DCFFF', icon: '☁️', volume: '$13K', volNum: 13000 },
      { id: 'nyc-25-3', range: '33-35°F', probability: 18, color: '#90E0EF', icon: '🥶', volume: '$7K', volNum: 7000 },
      { id: 'nyc-25-4', range: '42°F+', probability: 9, color: '#E5C07B', icon: '⛅', volume: '$4K', volNum: 4000 },
    ]
  },
  {
    id: 'mia-25', city: 'Miami', cityCode: 'MIA', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$38K', volNum: 38000, marketDate: formatDateLabel(tomorrow), dateKey: 'tomorrow',
    source: 'polymarket', currentTemp: 79,
    resolutionDate: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'mia-25-1', range: '80-82°F', probability: 47, color: '#FF9500', icon: '☀️', volume: '$18K', volNum: 18000 },
      { id: 'mia-25-2', range: '77-79°F', probability: 28, color: '#FFB800', icon: '🌤️', volume: '$11K', volNum: 11000 },
      { id: 'mia-25-3', range: '83-85°F', probability: 18, color: '#FF8C00', icon: '🥵', volume: '$7K', volNum: 7000 },
      { id: 'mia-25-4', range: '76°F-', probability: 7, color: '#E5C07B', icon: '☁️', volume: '$2K', volNum: 2000 },
    ]
  },
  {
    id: 'chi-25', city: 'Chicago', cityCode: 'CHI', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$32K', volNum: 32000, marketDate: formatDateLabel(tomorrow), dateKey: 'tomorrow',
    source: 'kalshi', currentTemp: 28,
    resolutionDate: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'chi-25-1', range: '26-28°F', probability: 44, color: '#90E0EF', icon: '🥶', volume: '$14K', volNum: 14000 },
      { id: 'chi-25-2', range: '29-31°F', probability: 33, color: '#48CAE4', icon: '☁️', volume: '$11K', volNum: 11000 },
      { id: 'chi-25-3', range: '23-25°F', probability: 16, color: '#90E0EF', icon: '🥶', volume: '$5K', volNum: 5000 },
      { id: 'chi-25-4', range: '32°F+', probability: 7, color: '#7DCFFF', icon: '⛅', volume: '$2K', volNum: 2000 },
    ]
  },
  // ===== TOMORROW - INTERNATIONAL =====
  {
    id: 'lon-25', city: 'London', cityCode: 'LON', flag: '🇬🇧', title: 'Daily High Temp',
    volume: '$45K', volNum: 45000, marketDate: formatDateLabel(tomorrow), dateKey: 'tomorrow',
    source: 'polymarket', currentTemp: 46,
    resolutionDate: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'lon-25-1', range: '48-50°F', probability: 41, color: '#E5C07B', icon: '☁️', volume: '$18K', volNum: 18000 },
      { id: 'lon-25-2', range: '45-47°F', probability: 32, color: '#7DCFFF', icon: '🌧️', volume: '$14K', volNum: 14000 },
      { id: 'lon-25-3', range: '51-53°F', probability: 18, color: '#FFB800', icon: '🌤️', volume: '$8K', volNum: 8000 },
      { id: 'lon-25-4', range: '44°F-', probability: 9, color: '#48CAE4', icon: '🌧️', volume: '$5K', volNum: 5000 },
    ]
  },
  {
    id: 'sel-25', city: 'Seoul', cityCode: 'SEL', flag: '🇰🇷', title: 'Daily High Temp',
    volume: '$34K', volNum: 34000, marketDate: formatDateLabel(tomorrow), dateKey: 'tomorrow',
    source: 'polymarket', currentTemp: 35,
    resolutionDate: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'sel-25-1', range: '37-39°F', probability: 43, color: '#48CAE4', icon: '☁️', volume: '$15K', volNum: 15000 },
      { id: 'sel-25-2', range: '34-36°F', probability: 31, color: '#90E0EF', icon: '🥶', volume: '$11K', volNum: 11000 },
      { id: 'sel-25-3', range: '40-42°F', probability: 18, color: '#7DCFFF', icon: '🌤️', volume: '$6K', volNum: 6000 },
      { id: 'sel-25-4', range: '33°F-', probability: 8, color: '#90E0EF', icon: '🥶', volume: '$2K', volNum: 2000 },
    ]
  },
  // ===== DAY AFTER - US =====
  {
    id: 'lax-26', city: 'Los Angeles', cityCode: 'LAX', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$28K', volNum: 28000, marketDate: formatDateLabel(dayAfter), dateKey: 'dayAfter',
    source: 'polymarket', currentTemp: 68,
    resolutionDate: new Date(dayAfter.getFullYear(), dayAfter.getMonth(), dayAfter.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'lax-26-1', range: '69-71°F', probability: 40, color: '#FFB800', icon: '☀️', volume: '$11K', volNum: 11000 },
      { id: 'lax-26-2', range: '72-74°F', probability: 28, color: '#FF9500', icon: '☀️', volume: '$8K', volNum: 8000 },
      { id: 'lax-26-3', range: '66-68°F', probability: 21, color: '#E5C07B', icon: '🌤️', volume: '$6K', volNum: 6000 },
      { id: 'lax-26-4', range: '75°F+', probability: 11, color: '#FF9500', icon: '🥵', volume: '$3K', volNum: 3000 },
    ]
  },
  {
    id: 'nyc-26', city: 'New York', cityCode: 'NYC', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$19K', volNum: 19000, marketDate: formatDateLabel(dayAfter), dateKey: 'dayAfter',
    source: 'polymarket', currentTemp: 38,
    resolutionDate: new Date(dayAfter.getFullYear(), dayAfter.getMonth(), dayAfter.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'nyc-26-1', range: '40-42°F', probability: 45, color: '#7DCFFF', icon: '☁️', volume: '$9K', volNum: 9000 },
      { id: 'nyc-26-2', range: '37-39°F', probability: 29, color: '#48CAE4', icon: '🌨️', volume: '$5K', volNum: 5000 },
      { id: 'nyc-26-3', range: '43-45°F', probability: 18, color: '#E5C07B', icon: '🌤️', volume: '$3K', volNum: 3000 },
      { id: 'nyc-26-4', range: '36°F-', probability: 8, color: '#90E0EF', icon: '🥶', volume: '$2K', volNum: 2000 },
    ]
  },
  {
    id: 'mia-26', city: 'Miami', cityCode: 'MIA', flag: '🇺🇸', title: 'Daily High Temp',
    volume: '$15K', volNum: 15000, marketDate: formatDateLabel(dayAfter), dateKey: 'dayAfter',
    source: 'polymarket', currentTemp: 79,
    resolutionDate: new Date(dayAfter.getFullYear(), dayAfter.getMonth(), dayAfter.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'mia-26-1', range: '79-81°F', probability: 44, color: '#FF9500', icon: '☀️', volume: '$7K', volNum: 7000 },
      { id: 'mia-26-2', range: '82-84°F', probability: 29, color: '#FF8C00', icon: '🥵', volume: '$4K', volNum: 4000 },
      { id: 'mia-26-3', range: '76-78°F', probability: 19, color: '#FFB800', icon: '🌤️', volume: '$3K', volNum: 3000 },
      { id: 'mia-26-4', range: '85°F+', probability: 8, color: '#FF8C00', icon: '🥵', volume: '$1K', volNum: 1000 },
    ]
  },
  // ===== DAY AFTER - INTERNATIONAL =====
  {
    id: 'lon-26', city: 'London', cityCode: 'LON', flag: '🇬🇧', title: 'Daily High Temp',
    volume: '$22K', volNum: 22000, marketDate: formatDateLabel(dayAfter), dateKey: 'dayAfter',
    source: 'polymarket', currentTemp: 46,
    resolutionDate: new Date(dayAfter.getFullYear(), dayAfter.getMonth(), dayAfter.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'lon-26-1', range: '47-49°F', probability: 42, color: '#7DCFFF', icon: '☁️', volume: '$9K', volNum: 9000 },
      { id: 'lon-26-2', range: '50-52°F', probability: 28, color: '#E5C07B', icon: '🌤️', volume: '$6K', volNum: 6000 },
      { id: 'lon-26-3', range: '44-46°F', probability: 20, color: '#48CAE4', icon: '🌧️', volume: '$5K', volNum: 5000 },
      { id: 'lon-26-4', range: '53°F+', probability: 10, color: '#FFB800', icon: '☀️', volume: '$2K', volNum: 2000 },
    ]
  },
  {
    id: 'bue-26', city: 'Buenos Aires', cityCode: 'BUE', flag: '🇦🇷', title: 'Daily High Temp',
    volume: '$18K', volNum: 18000, marketDate: formatDateLabel(dayAfter), dateKey: 'dayAfter',
    source: 'polymarket', currentTemp: 86,
    resolutionDate: new Date(dayAfter.getFullYear(), dayAfter.getMonth(), dayAfter.getDate(), 18, 0).toISOString(),
    options: [
      { id: 'bue-26-1', range: '84-86°F', probability: 41, color: '#FF8C00', icon: '☀️', volume: '$7K', volNum: 7000 },
      { id: 'bue-26-2', range: '87-89°F', probability: 31, color: '#FF8C00', icon: '🥵', volume: '$6K', volNum: 6000 },
      { id: 'bue-26-3', range: '81-83°F', probability: 18, color: '#FF9500', icon: '🌤️', volume: '$3K', volNum: 3000 },
      { id: 'bue-26-4', range: '90°F+', probability: 10, color: '#FF8C00', icon: '🥵', volume: '$2K', volNum: 2000 },
    ]
  },
];

type DateFilter = 'today' | 'tomorrow' | 'dayAfter';
type RegionFilter = 'all' | 'us' | 'intl';

// Temperature unit type
export type TempUnit = 'F' | 'C';

// Convert Fahrenheit to Celsius
export const fToC = (f: number): number => Math.round((f - 32) * 5 / 9);

// Convert a temperature range string from F to C
export const convertRangeToC = (range: string): string => {
  // Match patterns like "76-77°F", "78°F+", "74°F-", or just numbers
  const rangeMatch = range.match(/(\d+)-(\d+)/);
  if (rangeMatch) {
    const low = fToC(parseInt(rangeMatch[1]));
    const high = fToC(parseInt(rangeMatch[2]));
    // If both convert to same temp, just show one
    if (low === high) {
      return `${low}°C`;
    }
    // Use "to" for negative ranges to avoid ugly "--" display
    if (low < 0 || high < 0) {
      return `${low} to ${high}°C`;
    }
    return `${low}–${high}°C`;
  }

  const plusMatch = range.match(/(\d+)°?F?\+/);
  if (plusMatch) {
    return `${fToC(parseInt(plusMatch[1]))}°C+`;
  }

  const minusMatch = range.match(/(\d+)°?F?-$/);
  if (minusMatch) {
    return `${fToC(parseInt(minusMatch[1]))}°C-`;
  }

  const singleMatch = range.match(/(\d+)°?F?/);
  if (singleMatch) {
    return `${fToC(parseInt(singleMatch[1]))}°C`;
  }

  return range;
};

const App: React.FC = () => {
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [balance, setBalance] = useState(12250.00);
  const [dripPoints, setDripPoints] = useState(42619);
  const [positions, setPositions] = useState<Position[]>([]);
  const [events, setEvents] = useState<WeatherEvent[]>(EVENTS_DATA);
  const [liveTemp, setLiveTemp] = useState(34.2);
  const [isLoading, setIsLoading] = useState(true);
  const [liveDataEnabled, setLiveDataEnabled] = useState(true);
  const [isShowingMockData, setIsShowingMockData] = useState(false);
  const [tempUnit, setTempUnit] = useState<TempUnit>('F');
  const [audioMuted, setAudioMuted] = useState(true);
  const rainAudioRef = useRef<HTMLAudioElement>(null);

  // Fetch live data from Polymarket
  useEffect(() => {
    if (!liveDataEnabled) {
      setIsLoading(false);
      return;
    }

    const loadLiveData = async () => {
      setIsLoading(true);
      try {
        const data = await fetchAllWeatherMarkets();
        const liveEvents: WeatherEvent[] = [
          ...data.today.map(e => polymarketToWeatherEvent(e, 'today')),
          ...data.tomorrow.map(e => polymarketToWeatherEvent(e, 'tomorrow')),
          ...data.dayAfter.map(e => polymarketToWeatherEvent(e, 'dayAfter')),
        ];

        if (liveEvents.length > 0) {
          console.log(`[App] ✓ Loaded ${liveEvents.length} live markets`);
          setEvents(liveEvents);
          setIsShowingMockData(false);
        } else {
          console.warn('[App] ✗ No live markets found, using mock data');
          setEvents(EVENTS_DATA);
          setIsShowingMockData(true);
        }
      } catch (error) {
        console.error('[App] ✗ Failed to fetch live data:', error);
        setEvents(EVENTS_DATA);
        setIsShowingMockData(true);
      }
      setIsLoading(false);
    };

    loadLiveData();

    // Refresh every 30 seconds
    const interval = setInterval(loadLiveData, 30000);
    return () => clearInterval(interval);
  }, [liveDataEnabled]);

  // Filter events by date and region
  const filteredEvents = useMemo(() => {
    return events.filter(e => {
      // Date filter
      if (e.dateKey !== dateFilter) return false;
      // Region filter
      if (regionFilter === 'us') return e.flag === '🇺🇸';
      if (regionFilter === 'intl') return e.flag !== '🇺🇸';
      return true; // 'all'
    });
  }, [events, dateFilter, regionFilter]);

  // Calculate dominant weather - PRIORITIZE EXPANDED CITY for immersive UX
  // When nothing expanded, return undefined to trigger calming rain default
  const dominantWeather = useMemo(() => {
    // If a city is expanded, use THAT city's weather for full immersion
    if (expandedId) {
      const expandedEvent = events.find(e => e.id === expandedId);
      if (expandedEvent) {
        const leadingOption = expandedEvent.options.reduce((a, b) =>
          a.probability > b.probability ? a : b
        );
        return {
          temp: expandedEvent.currentTemp,
          icon: leadingOption.icon
        };
      }
    }

    // When no city is expanded, return undefined to trigger peaceful rain
    return { temp: undefined, icon: undefined };
  }, [expandedId, events]);

  // Calculate UI theme colors based on current weather - enables smooth theme transitions
  const uiTheme = useMemo(() => {
    return getUIThemeColors(dominantWeather.temp, dominantWeather.icon);
  }, [dominantWeather.temp, dominantWeather.icon]);

  // Auto-switch to next day if all markets for current day have ended
  useEffect(() => {
    const now = Date.now();
    const todayEvents = events.filter(e => e.dateKey === 'today');
    const tomorrowEvents = events.filter(e => e.dateKey === 'tomorrow');

    // Check if all today's markets have ended
    const allTodayEnded = todayEvents.length > 0 &&
      todayEvents.every(e => new Date(e.resolutionDate).getTime() < now);

    // Check if all tomorrow's markets have ended
    const allTomorrowEnded = tomorrowEvents.length > 0 &&
      tomorrowEvents.every(e => new Date(e.resolutionDate).getTime() < now);

    if (dateFilter === 'today' && allTodayEnded) {
      setDateFilter('tomorrow');
    } else if (dateFilter === 'tomorrow' && allTomorrowEnded) {
      setDateFilter('dayAfter');
    }
  }, [events, dateFilter]);

  // Start all rows collapsed - no auto-expand

  // Rain ambiance audio control
  useEffect(() => {
    if (rainAudioRef.current) {
      rainAudioRef.current.volume = 0.3;
      if (audioMuted) {
        rainAudioRef.current.pause();
      } else {
        rainAudioRef.current.play().catch(() => {});
      }
    }
  }, [audioMuted]);

  // Simulate live probability updates
  useEffect(() => {
    const interval = setInterval(() => {
      setEvents(prev => prev.map(ev => ({
        ...ev,
        options: ev.options.map(opt => ({
          ...opt,
          probability: Math.max(1, Math.min(99, opt.probability + (Math.random() > 0.5 ? (Math.random() * 0.4) : -(Math.random() * 0.4))))
        }))
      })));
      setLiveTemp(t => Number((t + (Math.random() * 0.1 - 0.05)).toFixed(1)));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const totalPL = useMemo(() => {
    return positions.reduce((acc, pos) => {
      const event = events.find(e => e.id === pos.eventId);
      const option = event?.options.find(o => o.id === pos.optionId);
      if (!option) return acc;
      const currentValue = pos.stake * (option.probability / pos.entryProbability);
      return acc + (currentValue - pos.stake);
    }, 0);
  }, [positions, events]);

  const addPosition = (pos: Position) => {
    setPositions(prev => [pos, ...prev]);
    setBalance(prev => prev - pos.stake);
    setDripPoints(prev => prev + pos.dripEarned);
  };

  const exitPosition = (eventId: string) => {
    const pos = positions.find(p => p.eventId === eventId);
    if (!pos) return;
    const event = events.find(e => e.id === pos.eventId);
    const option = event?.options.find(o => o.id === pos.optionId);
    if (option) {
      const currentValue = pos.stake * (option.probability / pos.entryProbability);
      setBalance(prev => prev + currentValue);
    }
    setPositions(prev => prev.filter(p => p.eventId !== eventId));
  };

  const dateFilters: { key: DateFilter; label: string; date: Date }[] = [
    { key: 'today', label: 'TODAY', date: today },
    { key: 'tomorrow', label: 'TOMORROW', date: tomorrow },
    { key: 'dayAfter', label: formatDateLabel(dayAfter), date: dayAfter },
  ];

  return (
    <div className="relative w-full min-h-screen text-white font-['Space_Grotesk'] select-none">
      {/* Rain ambiance audio - looping, starts muted */}
      <audio
        ref={rainAudioRef}
        loop
        preload="auto"
        src="https://cdn.pixabay.com/audio/2022/05/16/audio_1d03e6e01f.mp3"
      />

      {/* Dynamic weather background - 2033 vibes */}
      <WeatherBackground
        dominantTemp={dominantWeather.temp}
        dominantIcon={dominantWeather.icon}
      />

      <div className="relative z-10 max-w-[530px] mx-auto">
        {/* HEADER - Theme-aware with smooth transitions */}
        <motion.header
          className="border-b backdrop-blur-2xl sticky top-0 z-50"
          animate={{
            backgroundColor: uiTheme.headerBg,
            borderColor: uiTheme.cardBorder,
          }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
        >
          <div className="flex justify-between items-center p-[8px]">
            <div className="flex flex-col relative">
              <h1 className="text-sm font-black tracking-tighter uppercase italic flex items-center leading-none">
                {/* Animated droplet */}
                <motion.span
                  animate={{
                    y: [0, -2, 0],
                    scale: [1, 1.05, 1],
                  }}
                  transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                  className="mr-1 text-xs inline-block"
                  style={{ filter: `drop-shadow(0 0 4px ${uiTheme.accent}50)` }}
                >💧</motion.span>
                <motion.span
                  className="font-black"
                  animate={{ color: uiTheme.textPrimary }}
                  transition={{ duration: 0.6 }}
                >
                  RAINMAN
                </motion.span>
              </h1>
              <motion.span
                className="jetbrains-mono text-[6px] font-bold uppercase tracking-widest"
                animate={{ color: uiTheme.textSecondary }}
                transition={{ duration: 0.6 }}
              >
                WEATHER PREDICTION MARKETS
              </motion.span>
            </div>

            <div className="flex items-center gap-[6px]">
              {/* Rain Ambiance Audio Toggle - starts muted */}
              <button
                onClick={() => setAudioMuted(!audioMuted)}
                className={`p-1.5 rounded border transition-all ${
                  audioMuted
                    ? 'border-white/10 bg-white/5 text-white/40 hover:text-white/60'
                    : 'border-[#00CEC9]/30 bg-[#00CEC9]/10 text-[#00CEC9]'
                }`}
              >
                {audioMuted ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                )}
              </button>

              {/* Region Toggle - Compact same-size as F/C */}
              <button
                onClick={() => setRegionFilter(regionFilter === 'all' ? 'us' : regionFilter === 'us' ? 'intl' : 'all')}
                className="px-1.5 py-1 rounded border border-white/10 bg-white/5 hover:bg-white/10 transition-all flex items-center gap-0.5"
              >
                <span className={`text-[8px] transition-colors ${regionFilter === 'us' ? 'opacity-100' : regionFilter === 'all' ? 'opacity-70' : 'opacity-30'}`}>🇺🇸</span>
                <span className="text-[8px] text-white/20">/</span>
                <span className={`text-[8px] transition-colors ${regionFilter === 'intl' ? 'opacity-100' : regionFilter === 'all' ? 'opacity-70' : 'opacity-30'}`}>🌐</span>
              </button>

              {/* F/C Toggle */}
              <button
                onClick={() => setTempUnit(tempUnit === 'F' ? 'C' : 'F')}
                className="px-1.5 py-1 rounded border border-white/10 bg-white/5 hover:bg-white/10 transition-all flex items-center gap-0.5"
              >
                <span className={`text-[8px] font-black transition-colors ${tempUnit === 'F' ? 'text-white' : 'text-white/30'}`}>°F</span>
                <span className="text-[8px] text-white/20">/</span>
                <span className={`text-[8px] font-black transition-colors ${tempUnit === 'C' ? 'text-white' : 'text-white/30'}`}>°C</span>
              </button>
              <div className="bg-white/5 rounded p-[4px] px-[6px] flex flex-col items-end border border-white/5">
                <span className="text-[5px] jetbrains-mono text-white/40 uppercase font-black">💧 DRIP</span>
                <span className="text-[8px] font-black jetbrains-mono text-white/70 leading-none">{dripPoints.toLocaleString()}</span>
              </div>
              <div className="bg-white/5 rounded p-[4px] px-[6px] flex flex-col items-end border border-white/5">
                <span className="text-[5px] jetbrains-mono text-white/40 uppercase font-black">BALANCE</span>
                <span className="text-[8px] font-black jetbrains-mono text-white leading-none">${balance.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Calendar Date Cards */}
          <div className="flex gap-[6px] p-[8px] pt-[4px]">
            {dateFilters.map((filter) => {
              const count = events.filter(e => e.dateKey === filter.key).length;
              return (
                <CalendarCard
                  key={filter.key}
                  date={filter.date}
                  label={filter.label}
                  isSelected={dateFilter === filter.key}
                  marketCount={count}
                  onClick={() => setDateFilter(filter.key)}
                  uiTheme={uiTheme}
                />
              );
            })}
          </div>

          {/* Active Positions Ticker */}
          {positions.length > 0 && (
            <div className="flex gap-[4px] overflow-x-auto no-scrollbar px-[6px] pb-[6px]">
              {positions.slice(0, 5).map((pos) => {
                const ev = events.find(e => e.id === pos.eventId);
                const opt = ev?.options.find(o => o.id === pos.optionId);
                const profit = opt ? pos.stake * (opt.probability / pos.entryProbability) - pos.stake : 0;

                return (
                  <motion.button
                    key={pos.eventId}
                    onClick={() => {
                      if (ev) setDateFilter(ev.dateKey);
                      setExpandedId(pos.eventId);
                    }}
                    className="flex-shrink-0 rounded px-[6px] py-[4px] flex items-center gap-[4px] active:scale-95"
                    style={{
                      background: `${uiTheme.accent}15`,
                      border: `1px solid ${uiTheme.accent}30`,
                      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    <div
                      className="w-1.5 h-1.5 rounded-full animate-pulse"
                      style={{ backgroundColor: uiTheme.accent }}
                    />
                    <span
                      className="text-[8px] font-bold jetbrains-mono"
                      style={{ color: uiTheme.textSecondary }}
                    >
                      {ev?.cityCode}
                    </span>
                    <span className={`text-[9px] font-black jetbrains-mono ${profit >= 0 ? 'text-[#00FF88]' : 'text-[#FF9500]'}`}>
                      {profit >= 0 ? '+' : ''}{profit.toFixed(0)}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          )}
        </motion.header>

        {/* Markets List */}
        <main className="p-[6px]">
          {/* Section Header - DAILY HIGH TEMPS */}
          <div className="flex items-center gap-2 px-[5px] pb-[8px]">
            <span className="text-[8px] jetbrains-mono font-bold uppercase tracking-wider" style={{ color: uiTheme.accent }}>
              DAILY HIGH
            </span>
            <span className="text-[7px] jetbrains-mono text-white/30">·</span>
            <span className="text-[8px] jetbrains-mono font-bold uppercase" style={{ color: uiTheme.textSecondary }}>
              {MONTHS[(dateFilter === 'today' ? today : dateFilter === 'tomorrow' ? tomorrow : dayAfter).getMonth()]} {(dateFilter === 'today' ? today : dateFilter === 'tomorrow' ? tomorrow : dayAfter).getDate()}
            </span>
          </div>

          <LayoutGroup>
            <div className="space-y-[6px]">
              {filteredEvents.map((event) => (
                <CityRow
                  key={event.id}
                  event={event}
                  isExpanded={expandedId === event.id}
                  onToggle={() => setExpandedId(expandedId === event.id ? null : event.id)}
                  onAddPosition={addPosition}
                  activePosition={positions.find(p => p.eventId === event.id)}
                  onExitPosition={() => exitPosition(event.id)}
                  tempUnit={tempUnit}
                  uiTheme={uiTheme}
                />
              ))}
            </div>
          </LayoutGroup>

          {isLoading && (
            <div className="space-y-[6px]">
              {[1, 2, 3].map(i => (
                <div key={i} className="card-3d rounded p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-[#151515] rounded loading-pulse" />
                    <div className="w-16 h-3 bg-[#151515] rounded loading-pulse" />
                    <div className="w-20 h-3 bg-[#151515] rounded ml-auto loading-pulse" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && filteredEvents.length === 0 && (
            <div className="text-center py-12 text-white/20">
              <div className="text-2xl mb-2">📊</div>
              <div className="text-[10px] jetbrains-mono uppercase tracking-wider">No markets for this date</div>
            </div>
          )}

          {/* Total Volume Badge + Platform Attribution */}
          <motion.div
            className="mt-[10px] flex flex-col items-center gap-3 pb-4"
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="rounded-full px-4 py-2 flex items-center gap-2"
              animate={{
                backgroundColor: uiTheme.cardBg,
                borderColor: uiTheme.cardBorder,
              }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              style={{ border: `1px solid ${uiTheme.cardBorder}` }}
            >
              <motion.span
                className="text-[8px] jetbrains-mono uppercase"
                animate={{ color: uiTheme.textSecondary }}
                transition={{ duration: 0.6 }}
              >
                TOTAL VOL
              </motion.span>
              <motion.span
                className="text-[10px] jetbrains-mono font-bold"
                animate={{ color: uiTheme.accent }}
                transition={{ duration: 0.6 }}
              >
                ${(filteredEvents.reduce((acc, e) => acc + e.volNum, 0) / 1000).toFixed(0)}K
              </motion.span>
            </motion.div>

            {/* Platform Attribution - Polymarket (blue) + Kalshi (green) */}
            <div className="flex items-center gap-3">
              <a
                href="https://polymarket.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2 py-1 rounded-md transition-all hover:scale-105"
                style={{
                  background: 'rgba(0, 122, 255, 0.08)',
                  border: '1px solid rgba(0, 122, 255, 0.2)',
                }}
              >
                <div className="w-2 h-2 rounded-sm" style={{ background: '#007AFF' }} />
                <span className="text-[8px] jetbrains-mono font-bold" style={{ color: '#007AFF' }}>Polymarket</span>
              </a>
              <a
                href="https://kalshi.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2 py-1 rounded-md transition-all hover:scale-105"
                style={{
                  background: 'rgba(0, 200, 83, 0.08)',
                  border: '1px solid rgba(0, 200, 83, 0.2)',
                }}
              >
                <div className="w-2 h-2 rounded-sm" style={{ background: '#00C853' }} />
                <span className="text-[8px] jetbrains-mono font-bold" style={{ color: '#00C853' }}>Kalshi</span>
              </a>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default App;
