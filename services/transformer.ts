import { WeatherEvent, WeatherOption } from '../App';
import { PolymarketMarket } from './polymarket';
import { KalshiMarket } from './kalshi';

const WEATHER_ICONS: Record<string, string> = {
  cold: '❄️',
  snow: '❄️',
  rain: '🌧️',
  storm: '⛈️',
  cloud: '☁️',
  sunny: '☀️',
  hot: '🔥',
  wind: '💨',
  tornado: '🌪️',
  hurricane: '🌀',
  default: '☁️',
};

const TEMPERATURE_COLORS = {
  veryHot: '#FF0055',    // 90+
  hot: '#FF9900',        // 70-90
  warm: '#FFD700',       // 60-70
  mild: '#00F0FF',       // 50-60
  cool: '#00F0FF',       // 40-50
  cold: '#00F0FF',       // 30-40
  veryCold: '#00F0FF',   // <30
};

function getIconFromText(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('snow') || lower.includes('blizzard')) return WEATHER_ICONS.snow;
  if (lower.includes('rain') || lower.includes('precipitation')) return WEATHER_ICONS.rain;
  if (lower.includes('storm') || lower.includes('thunder')) return WEATHER_ICONS.storm;
  if (lower.includes('tornado')) return WEATHER_ICONS.tornado;
  if (lower.includes('hurricane')) return WEATHER_ICONS.hurricane;
  if (lower.includes('wind')) return WEATHER_ICONS.wind;
  if (lower.includes('sunny') || lower.includes('clear')) return WEATHER_ICONS.sunny;
  if (lower.includes('hot') || lower.includes('heat')) return WEATHER_ICONS.hot;
  if (lower.includes('cold') || lower.includes('freeze') || lower.includes('frost')) return WEATHER_ICONS.cold;
  if (lower.includes('cloud') || lower.includes('overcast')) return WEATHER_ICONS.cloud;
  return WEATHER_ICONS.default;
}

function getColorFromTemperature(temp: number): string {
  if (temp >= 90) return TEMPERATURE_COLORS.veryHot;
  if (temp >= 70) return TEMPERATURE_COLORS.hot;
  if (temp >= 60) return TEMPERATURE_COLORS.warm;
  if (temp >= 50) return TEMPERATURE_COLORS.mild;
  if (temp >= 40) return TEMPERATURE_COLORS.cool;
  if (temp >= 30) return TEMPERATURE_COLORS.cold;
  return TEMPERATURE_COLORS.veryCold;
}

function extractTemperatureFromText(text: string): number | null {
  const tempMatch = text.match(/(\d+)[\s°]*[FC]/i);
  if (tempMatch) {
    return parseInt(tempMatch[1]);
  }
  return null;
}

function extractCityFromText(text: string): { city: string; flag: string } {
  const cityMap: Record<string, { city: string; flag: string }> = {
    'new york': { city: 'NYC', flag: '🇺🇸' },
    'nyc': { city: 'NYC', flag: '🇺🇸' },
    'los angeles': { city: 'LA', flag: '🇺🇸' },
    'chicago': { city: 'CHI', flag: '🇺🇸' },
    'miami': { city: 'MIA', flag: '🇺🇸' },
    'dallas': { city: 'DAL', flag: '🇺🇸' },
    'atlanta': { city: 'ATL', flag: '🇺🇸' },
    'seattle': { city: 'SEA', flag: '🇺🇸' },
    'london': { city: 'LON', flag: '🇬🇧' },
    'paris': { city: 'PAR', flag: '🇫🇷' },
    'tokyo': { city: 'TYO', flag: '🇯🇵' },
    'seoul': { city: 'SEO', flag: '🇰🇷' },
    'sydney': { city: 'SYD', flag: '🇦🇺' },
    'berlin': { city: 'BER', flag: '🇩🇪' },
    'toronto': { city: 'TOR', flag: '🇨🇦' },
  };

  const lower = text.toLowerCase();
  for (const [key, value] of Object.entries(cityMap)) {
    if (lower.includes(key)) {
      return value;
    }
  }

  return { city: 'GLOBAL', flag: '🌍' };
}

function extractDateFromText(text: string): string {
  const monthMatch = text.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2})/i);
  if (monthMatch) {
    const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const month = monthNames.findIndex(m => monthMatch[1].toLowerCase().startsWith(m));
    const day = parseInt(monthMatch[2]);
    const date = new Date();
    date.setMonth(month);
    date.setDate(day);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  }

  return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
}

function formatVolume(volume: number): { display: string; num: number } {
  if (volume >= 1_000_000) {
    return { display: `$${(volume / 1_000_000).toFixed(1)}M`, num: volume };
  }
  if (volume >= 1_000) {
    return { display: `$${(volume / 1_000).toFixed(1)}K`, num: volume };
  }
  return { display: `$${volume.toFixed(0)}`, num: volume };
}

export function transformPolymarketToEvent(market: PolymarketMarket): WeatherEvent | null {
  try {
    const { city, flag } = extractCityFromText(market.question);
    const marketDate = extractDateFromText(market.question);
    const totalVolume = parseFloat(market.volume || '0');
    const volumeFormatted = formatVolume(totalVolume);

    const options: WeatherOption[] = market.outcomes.map((outcome, index) => {
      const price = parseFloat(market.outcomePrices?.[index] || '50');
      const probability = price * 100;
      const temp = extractTemperatureFromText(outcome);
      const optionVolume = totalVolume / market.outcomes.length;
      const optionVolumeFormatted = formatVolume(optionVolume);

      return {
        id: `${market.id}-${index}`,
        range: outcome,
        probability: Math.round(probability),
        color: temp ? getColorFromTemperature(temp) : '#00F0FF',
        icon: getIconFromText(outcome),
        volume: optionVolumeFormatted.display,
        volNum: optionVolumeFormatted.num,
      };
    });

    if (options.length === 0) return null;

    return {
      id: market.id,
      city,
      flag,
      title: market.question.length > 40 ? market.question.substring(0, 40) + '...' : market.question,
      volume: volumeFormatted.display,
      volNum: volumeFormatted.num,
      options,
      resolutionDate: market.endDate || new Date(Date.now() + 86400000).toISOString(),
      marketDate,
      source: 'polymarket',
    };
  } catch (error) {
    console.error('Error transforming Polymarket market:', error);
    return null;
  }
}

export function transformKalshiToEvent(market: KalshiMarket): WeatherEvent | null {
  try {
    const { city, flag } = extractCityFromText(market.title);
    const marketDate = extractDateFromText(market.title);
    const totalVolume = market.volume || 0;
    const volumeFormatted = formatVolume(totalVolume);

    const yesPrice = market.yes_ask || market.last_price || 50;
    const noPrice = 100 - yesPrice;

    const options: WeatherOption[] = [
      {
        id: `${market.ticker}-yes`,
        range: market.subtitle || 'YES',
        probability: Math.round(yesPrice),
        color: '#00FF88',
        icon: getIconFromText(market.title),
        volume: formatVolume(totalVolume * 0.6).display,
        volNum: totalVolume * 0.6,
      },
      {
        id: `${market.ticker}-no`,
        range: 'NO',
        probability: Math.round(noPrice),
        color: '#FF0055',
        icon: '❌',
        volume: formatVolume(totalVolume * 0.4).display,
        volNum: totalVolume * 0.4,
      },
    ];

    return {
      id: market.ticker,
      city,
      flag,
      title: market.title.length > 40 ? market.title.substring(0, 40) + '...' : market.title,
      volume: volumeFormatted.display,
      volNum: volumeFormatted.num,
      options,
      resolutionDate: market.close_time || new Date(Date.now() + 86400000).toISOString(),
      marketDate,
      source: 'kalshi',
    };
  } catch (error) {
    console.error('Error transforming Kalshi market:', error);
    return null;
  }
}

export function mergeAndSortEvents(
  polymarketEvents: WeatherEvent[],
  kalshiEvents: WeatherEvent[]
): WeatherEvent[] {
  const allEvents = [...polymarketEvents, ...kalshiEvents];

  // Sort by resolution date (soonest first) then by volume (highest first)
  allEvents.sort((a, b) => {
    const dateA = new Date(a.resolutionDate).getTime();
    const dateB = new Date(b.resolutionDate).getTime();
    const dateDiff = dateA - dateB;

    // If dates are within 24 hours, sort by volume
    if (Math.abs(dateDiff) < 86400000) {
      return b.volNum - a.volNum;
    }

    return dateDiff;
  });

  return allEvents;
}
