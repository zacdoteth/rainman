import { WeatherEvent } from '../App';
import { polymarketService } from './polymarket';
import { kalshiService } from './kalshi';
import { transformPolymarketToEvent, transformKalshiToEvent, mergeAndSortEvents } from './transformer';

export class MarketService {
  async fetchWeatherMarkets(): Promise<WeatherEvent[]> {
    try {
      console.log('🌦️ Fetching weather markets from APIs...');

      const [polymarketMarkets, kalshiMarkets] = await Promise.all([
        polymarketService.getWeatherMarkets().catch(err => {
          console.error('Polymarket API error:', err);
          return [];
        }),
        kalshiService.getWeatherMarkets().catch(err => {
          console.error('Kalshi API error:', err);
          return [];
        }),
      ]);

      console.log(`📊 Polymarket: ${polymarketMarkets.length} markets`);
      console.log(`📊 Kalshi: ${kalshiMarkets.length} markets`);

      const polymarketEvents = polymarketMarkets
        .map(transformPolymarketToEvent)
        .filter((event): event is WeatherEvent => event !== null);

      const kalshiEvents = kalshiMarkets
        .map(transformKalshiToEvent)
        .filter((event): event is WeatherEvent => event !== null);

      console.log(`✅ Transformed: ${polymarketEvents.length} Polymarket + ${kalshiEvents.length} Kalshi`);

      const mergedEvents = mergeAndSortEvents(polymarketEvents, kalshiEvents);

      console.log(`🎯 Final: ${mergedEvents.length} total markets`);

      return mergedEvents.slice(0, 25); // Increased from 20 to 25
    } catch (error) {
      console.error('Error fetching weather markets:', error);
      return [];
    }
  }

  async searchMarkets(query: string): Promise<WeatherEvent[]> {
    try {
      const [polymarketMarkets, kalshiMarkets] = await Promise.all([
        polymarketService.searchMarkets(query),
        kalshiService.searchMarkets(query),
      ]);

      const polymarketEvents = polymarketMarkets
        .map(transformPolymarketToEvent)
        .filter((event): event is WeatherEvent => event !== null);

      const kalshiEvents = kalshiMarkets
        .map(transformKalshiToEvent)
        .filter((event): event is WeatherEvent => event !== null);

      return mergeAndSortEvents(polymarketEvents, kalshiEvents);
    } catch (error) {
      console.error('Error searching markets:', error);
      return [];
    }
  }
}

export const marketService = new MarketService();
