// Polymarket Weather Markets API Integration
// Fetches live weather prediction markets from gamma-api.polymarket.com

const GAMMA_API = 'https://gamma-api.polymarket.com';

// Cities with known weather markets on Polymarket (US + International)
export const WEATHER_CITIES = [
  // US Cities
  { code: 'NYC', name: 'New York', slug: 'nyc', flag: '🇺🇸', station: 'LaGuardia Airport', unit: 'F' },
  { code: 'ATL', name: 'Atlanta', slug: 'atlanta', flag: '🇺🇸', station: 'Hartsfield-Jackson', unit: 'F' },
  { code: 'MIA', name: 'Miami', slug: 'miami', flag: '🇺🇸', station: 'Miami Intl Airport', unit: 'F' },
  { code: 'CHI', name: 'Chicago', slug: 'chicago', flag: '🇺🇸', station: "O'Hare Airport", unit: 'F' },
  { code: 'DFW', name: 'Dallas', slug: 'dallas', flag: '🇺🇸', station: 'DFW Airport', unit: 'F' },
  { code: 'LAX', name: 'Los Angeles', slug: 'los-angeles', flag: '🇺🇸', station: 'LAX Airport', unit: 'F' },
  { code: 'DEN', name: 'Denver', slug: 'denver', flag: '🇺🇸', station: 'Denver Intl', unit: 'F' },
  { code: 'PHX', name: 'Phoenix', slug: 'phoenix', flag: '🇺🇸', station: 'Sky Harbor', unit: 'F' },
  { code: 'SEA', name: 'Seattle', slug: 'seattle', flag: '🇺🇸', station: 'SeaTac Airport', unit: 'F' },
  { code: 'BOS', name: 'Boston', slug: 'boston', flag: '🇺🇸', station: 'Logan Airport', unit: 'F' },
  // International Cities
  { code: 'LDN', name: 'London', slug: 'london', flag: '🇬🇧', station: 'London City Airport', unit: 'C' },
  { code: 'SEL', name: 'Seoul', slug: 'seoul', flag: '🇰🇷', station: 'Incheon Airport', unit: 'C' },
  { code: 'BUE', name: 'Buenos Aires', slug: 'buenos-aires', flag: '🇦🇷', station: 'Ezeiza Airport', unit: 'C' },
  { code: 'TYO', name: 'Tokyo', slug: 'tokyo', flag: '🇯🇵', station: 'Narita Airport', unit: 'C' },
  { code: 'PAR', name: 'Paris', slug: 'paris', flag: '🇫🇷', station: 'CDG Airport', unit: 'C' },
  { code: 'SYD', name: 'Sydney', slug: 'sydney', flag: '🇦🇺', station: 'Sydney Airport', unit: 'C' },
  { code: 'DXB', name: 'Dubai', slug: 'dubai', flag: '🇦🇪', station: 'Dubai Airport', unit: 'C' },
  { code: 'SIN', name: 'Singapore', slug: 'singapore', flag: '🇸🇬', station: 'Changi Airport', unit: 'C' },
];

export interface PolymarketOutcome {
  id: string;
  marketId: string;
  conditionId: string;
  range: string;
  probability: number;
  volume: number;
  clobTokenIds: string[];
  icon: string;
}

export interface PolymarketWeatherEvent {
  id: string;
  slug: string;
  title: string;
  city: string;
  cityCode: string;
  flag: string;
  date: Date;
  endDate: string;
  totalVolume: number;
  totalLiquidity: number;
  outcomes: PolymarketOutcome[];
  resolutionSource: string;
  active: boolean;
}

// Weather emoji mapping based on temperature (handles both F and C)
const getTempIcon = (range: string, unit: 'F' | 'C' = 'F'): string => {
  const match = range.match(/(\d+)/);
  if (!match) return '🌡️';
  let temp = parseInt(match[1]);

  // Convert Celsius to Fahrenheit for consistent icon mapping
  if (unit === 'C' || range.includes('°C')) {
    temp = (temp * 9/5) + 32;
  }

  if (temp >= 80) return '🔥';
  if (temp >= 70) return '☀️';
  if (temp >= 60) return '🌤️';
  if (temp >= 50) return '⛅';
  if (temp >= 40) return '☁️';
  if (temp >= 32) return '🌨️';
  return '❄️';
};

// Format date for API slug: "december-24"
const formatDateSlug = (date: Date): string => {
  const months = ['january', 'february', 'march', 'april', 'may', 'june',
                  'july', 'august', 'september', 'october', 'november', 'december'];
  return `${months[date.getMonth()]}-${date.getDate()}`;
};

// Format date for display: "DEC 24"
export const formatDateDisplay = (date: Date): string => {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
                  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${months[date.getMonth()]} ${date.getDate()}`;
};

// Parse outcome string to extract temperature range (handles F and C)
const parseOutcome = (outcome: string): string => {
  if (!outcome) return '';

  // Detect if Celsius or Fahrenheit
  const isCelsius = outcome.includes('°C') || outcome.includes('C ') || outcome.toLowerCase().includes('celsius');
  const unit = isCelsius ? '°C' : '°F';

  // Handle "Will the highest temperature... be X° or below"
  if (outcome.toLowerCase().includes('below')) {
    const match = outcome.match(/(\d+)/);
    return match ? `${match[1]}${unit}-` : outcome;
  }

  // Handle "Will the highest temperature... be X° or higher/above"
  if (outcome.toLowerCase().includes('higher') || outcome.toLowerCase().includes('above')) {
    const match = outcome.match(/(\d+)/);
    return match ? `${match[1]}${unit}+` : outcome;
  }

  // Handle "between X-Y°" or "X-Y°"
  const rangeMatch = outcome.match(/(\d+)[°\s]*[-–][\s]*(\d+)/);
  if (rangeMatch) {
    return `${rangeMatch[1]}-${rangeMatch[2]}${unit}`;
  }

  // Handle single temp like "44°F" or "7°C" or just "7°C exactly"
  const singleMatchC = outcome.match(/(\d+)\s*°?\s*C/i);
  if (singleMatchC) {
    return `${singleMatchC[1]}°C`;
  }

  const singleMatchF = outcome.match(/(\d+)\s*°?\s*F/i);
  if (singleMatchF) {
    return `${singleMatchF[1]}°F`;
  }

  // Handle just a number (assume based on context)
  const justNumber = outcome.match(/^(\d+)$/);
  if (justNumber) {
    return `${justNumber[1]}${unit}`;
  }

  return outcome;
};

// Fetch weather event for a specific city and date
export async function fetchWeatherEvent(
  citySlug: string,
  date: Date
): Promise<PolymarketWeatherEvent | null> {
  const dateSlug = formatDateSlug(date);
  const slug = `highest-temperature-in-${citySlug}-on-${dateSlug}`;
  const cityInfo = WEATHER_CITIES.find(c => c.slug === citySlug);
  const unit = (cityInfo?.unit || 'F') as 'F' | 'C';

  try {
    const response = await fetch(`${GAMMA_API}/events?slug=${slug}`);
    if (!response.ok) {
      console.error(`[Polymarket] ✗ ${citySlug} (${dateSlug}): HTTP ${response.status}`);
      return null;
    }

    const events = await response.json();
    if (!events || events.length === 0) {
      console.log(`[Polymarket] ✗ ${citySlug} (${dateSlug}): No market found`);
      return null;
    }

    const event = events[0];

    // Parse markets/outcomes
    const outcomes: PolymarketOutcome[] = (event.markets || []).map((market: any) => {
      let probability = 0;

      // Parse outcome prices - format is ["0.5", "0.5"] for Yes/No
      try {
        const outcomePrices = typeof market.outcomePrices === 'string'
          ? JSON.parse(market.outcomePrices)
          : market.outcomePrices || [];
        probability = parseFloat(outcomePrices[0] || '0') * 100;
      } catch (e) {
        probability = 0;
      }

      // Parse CLOB token IDs
      let clobTokenIds: string[] = [];
      try {
        clobTokenIds = typeof market.clobTokenIds === 'string'
          ? JSON.parse(market.clobTokenIds)
          : market.clobTokenIds || [];
      } catch (e) {
        clobTokenIds = [];
      }

      const range = parseOutcome(market.groupItemTitle || market.question || '');

      return {
        id: market.id?.toString() || '',
        marketId: market.id?.toString() || '',
        conditionId: market.conditionId || '',
        range,
        probability,
        volume: parseFloat(market.volumeNum || market.volume || '0'),
        clobTokenIds,
        icon: getTempIcon(range, unit),
      };
    }).filter((o: PolymarketOutcome) => o.range && o.probability > 0);

    // Sort outcomes by temperature (extract first number)
    outcomes.sort((a, b) => {
      const aTemp = parseInt(a.range.match(/(\d+)/)?.[1] || '0');
      const bTemp = parseInt(b.range.match(/(\d+)/)?.[1] || '0');
      return aTemp - bTemp;
    });

    return {
      id: event.id?.toString() || slug,
      slug: event.slug || slug,
      title: event.title || `Highest temperature in ${cityInfo?.name || citySlug}`,
      city: cityInfo?.name || citySlug,
      cityCode: cityInfo?.code || citySlug.toUpperCase().slice(0, 3),
      flag: cityInfo?.flag || '🌍',
      date: date,
      endDate: event.endDate || '',
      totalVolume: parseFloat(event.volumeNum || event.volume || '0'),
      totalLiquidity: parseFloat(event.liquidityNum || event.liquidity || '0'),
      outcomes,
      resolutionSource: event.resolutionSource || 'Weather Underground',
      active: event.active !== false && !event.closed,
    };
  } catch (error) {
    console.error(`Failed to fetch weather event for ${citySlug} on ${dateSlug}:`, error);
    return null;
  }
}

// Fetch all available weather markets for a given date
export async function fetchWeatherMarketsForDate(date: Date): Promise<PolymarketWeatherEvent[]> {
  console.log(`[Polymarket] Fetching markets for ${date.toDateString()} from ${WEATHER_CITIES.length} cities...`);

  const results = await Promise.all(
    WEATHER_CITIES.map(async city => {
      const event = await fetchWeatherEvent(city.slug, date);
      if (event) {
        console.log(`[Polymarket] ✓ Found ${city.name}: ${event.outcomes.length} outcomes, $${event.totalVolume.toFixed(0)} vol`);
      }
      return event;
    })
  );

  const validResults = results.filter((e): e is PolymarketWeatherEvent => e !== null && e.outcomes.length > 0);
  console.log(`[Polymarket] Total markets found for ${date.toDateString()}: ${validResults.length}`);

  return validResults;
}

// Fetch weather markets for today, tomorrow, and day after
export async function fetchAllWeatherMarkets(): Promise<{
  today: PolymarketWeatherEvent[];
  tomorrow: PolymarketWeatherEvent[];
  dayAfter: PolymarketWeatherEvent[];
}> {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(today.getDate() + 2);

  const [todayMarkets, tomorrowMarkets, dayAfterMarkets] = await Promise.all([
    fetchWeatherMarketsForDate(today),
    fetchWeatherMarketsForDate(tomorrow),
    fetchWeatherMarketsForDate(dayAfter),
  ]);

  return {
    today: todayMarkets,
    tomorrow: tomorrowMarkets,
    dayAfter: dayAfterMarkets,
  };
}

// Format volume for display
export function formatVolume(vol: number): string {
  if (vol >= 1000000) return `$${(vol / 1000000).toFixed(1)}M`;
  if (vol >= 1000) return `$${(vol / 1000).toFixed(0)}K`;
  return `$${vol.toFixed(0)}`;
}

// Get color based on temperature (handles F and C)
export function getColorForTemp(range: string): string {
  const match = range.match(/(\d+)/);
  if (!match) return '#FFFFFF';
  let temp = parseInt(match[1]);

  // Convert Celsius to Fahrenheit for consistent color mapping
  if (range.includes('°C')) {
    temp = (temp * 9/5) + 32;
  }

  if (temp >= 65) return '#FF9500';
  if (temp >= 50) return '#FFB800';
  if (temp >= 35) return '#FFFFFF';
  return '#00B4FF';
}

// Convert Polymarket event to app's WeatherEvent format
export function polymarketToWeatherEvent(
  event: PolymarketWeatherEvent,
  dateKey: 'today' | 'tomorrow' | 'dayAfter'
): any {
  return {
    id: `pm-${event.id}`,
    city: event.city,
    cityCode: event.cityCode,
    flag: event.flag,
    title: 'Daily High Temp',
    volume: formatVolume(event.totalVolume),
    volNum: event.totalVolume,
    marketDate: formatDateDisplay(event.date),
    dateKey,
    source: 'polymarket' as const,
    resolutionDate: event.endDate || new Date(event.date.getTime() + 24 * 60 * 60 * 1000).toISOString(),
    currentTemp: undefined,
    polymarketSlug: event.slug,
    options: event.outcomes.map((outcome, idx) => ({
      id: outcome.id || `${event.id}-${idx}`,
      range: outcome.range,
      probability: outcome.probability,
      color: getColorForTemp(outcome.range),
      icon: outcome.icon,
      volume: formatVolume(outcome.volume),
      volNum: outcome.volume,
      conditionId: outcome.conditionId,
    })),
  };
}

export { getTempIcon };
