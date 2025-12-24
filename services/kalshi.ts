// Kalshi Weather Markets API Integration
// API Documentation: https://trading-api.readme.io/reference/getting-started
// Note: Full trading API requires RSA signature auth - this uses public endpoints

const KALSHI_API_BASE = 'https://api.elections.kalshi.com/trade-api/v2';

export interface KalshiMarket {
  ticker: string;
  event_ticker: string;
  market_type: string;
  title: string;
  subtitle?: string;
  yes_bid: number;
  yes_ask: number;
  no_bid: number;
  no_ask: number;
  last_price: number;
  volume: number;
  open_interest: number;
  close_time: string;
  expiration_time: string;
  status: string;
  category: string;
}

export interface KalshiEvent {
  event_ticker: string;
  title: string;
  category: string;
  series_ticker: string;
  sub_title?: string;
  markets: KalshiMarket[];
}

// Weather city mappings for Kalshi ticker prefixes
export const KALSHI_WEATHER_CITIES = [
  { code: 'NYC', name: 'New York', ticker_prefix: 'HIGHNY', flag: '🇺🇸' },
  { code: 'CHI', name: 'Chicago', ticker_prefix: 'HIGHCHI', flag: '🇺🇸' },
  { code: 'LAX', name: 'Los Angeles', ticker_prefix: 'HIGHLA', flag: '🇺🇸' },
  { code: 'MIA', name: 'Miami', ticker_prefix: 'HIGHMIA', flag: '🇺🇸' },
  { code: 'ATL', name: 'Atlanta', ticker_prefix: 'HIGHATL', flag: '🇺🇸' },
  { code: 'DFW', name: 'Dallas', ticker_prefix: 'HIGHDFW', flag: '🇺🇸' },
  { code: 'DEN', name: 'Denver', ticker_prefix: 'HIGHDEN', flag: '🇺🇸' },
  { code: 'PHX', name: 'Phoenix', ticker_prefix: 'HIGHPHX', flag: '🇺🇸' },
  { code: 'SEA', name: 'Seattle', ticker_prefix: 'HIGHSEA', flag: '🇺🇸' },
  { code: 'BOS', name: 'Boston', ticker_prefix: 'HIGHBOS', flag: '🇺🇸' },
];

export class KalshiService {
  private apiKey?: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey;
  }

  setApiKey(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async fetchAPI(endpoint: string): Promise<any> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    try {
      const response = await fetch(`${KALSHI_API_BASE}${endpoint}`, { headers });

      if (!response.ok) {
        console.error(`[Kalshi] ✗ API error: HTTP ${response.status} for ${endpoint}`);
        throw new Error(`Kalshi API error: ${response.statusText}`);
      }
      return response.json();
    } catch (error) {
      console.error(`[Kalshi] ✗ Fetch error: ${error}`);
      throw error;
    }
  }

  async getMarkets(params?: { limit?: number; status?: string }): Promise<KalshiMarket[]> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.status) queryParams.append('status', params.status);

      const data = await this.fetchAPI(`/markets?${queryParams.toString()}`);
      return data.markets || [];
    } catch (error) {
      console.error('Error fetching Kalshi markets:', error);
      return [];
    }
  }

  async getEvent(eventTicker: string): Promise<KalshiEvent | null> {
    try {
      const data = await this.fetchAPI(`/events/${eventTicker}`);
      return data.event || null;
    } catch (error) {
      console.error('Error fetching Kalshi event:', error);
      return null;
    }
  }

  async getWeatherMarkets(): Promise<KalshiMarket[]> {
    console.log('[Kalshi] Fetching weather markets...');
    try {
      const allMarkets = await this.getMarkets({ limit: 500, status: 'open' });
      console.log(`[Kalshi] Retrieved ${allMarkets.length} total open markets`);

      const weatherMarkets = allMarkets.filter(market => {
        const titleLower = market.title.toLowerCase();
        const categoryLower = market.category?.toLowerCase() || '';
        const tickerLower = market.ticker?.toLowerCase() || '';

        return (
          categoryLower.includes('weather') ||
          categoryLower.includes('climate') ||
          tickerLower.startsWith('high') ||
          titleLower.includes('temperature') ||
          titleLower.includes('high temp') ||
          titleLower.includes('highest temp') ||
          titleLower.includes('weather') ||
          titleLower.includes('rain') ||
          titleLower.includes('precipitation') ||
          titleLower.includes('snow') ||
          titleLower.includes('storm') ||
          titleLower.includes('degrees') ||
          titleLower.includes('fahrenheit') ||
          titleLower.includes('celsius')
        );
      });

      console.log(`[Kalshi] ✓ Found ${weatherMarkets.length} weather markets`);

      // Sort by volume and return top 20
      return weatherMarkets
        .sort((a, b) => (b.volume || 0) - (a.volume || 0))
        .slice(0, 20);
    } catch (error) {
      console.error('[Kalshi] ✗ Error fetching weather markets:', error);
      return [];
    }
  }

  async searchMarkets(query: string): Promise<KalshiMarket[]> {
    try {
      const markets = await this.getMarkets({ limit: 500 });
      const lowerQuery = query.toLowerCase();
      return markets.filter(market =>
        market.title.toLowerCase().includes(lowerQuery) ||
        market.subtitle?.toLowerCase().includes(lowerQuery)
      );
    } catch (error) {
      console.error('Error searching Kalshi markets:', error);
      return [];
    }
  }
}

export const kalshiService = new KalshiService();
