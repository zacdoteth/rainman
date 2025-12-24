# RAINMAN - Weather Prediction Market MVP

A weather forecast-style prediction market app that pulls real data from Polymarket and Kalshi APIs.

## Features

- **Real-time Market Data**: Fetches weather/climate markets from Polymarket and Kalshi
- **Weather Forecast UI**: Beautiful weather forecast-inspired interface
- **Live Updates**: Markets refresh automatically every 60 seconds
- **Position Tracking**: Track your bets and P&L in real-time
- **DRIP Points System**: Earn points for trading
- **Multi-Source Data**: Combines data from both Polymarket and Kalshi

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure API Keys (Optional)

The app works out of the box with public APIs, but you can add your Kalshi API key for authenticated endpoints:

1. Open the app in your browser
2. Navigate to the "Keys" tab (⚙️) in the bottom navigation
3. Enter your Kalshi API key
4. Click "SAVE KEYS"

**Note**: Polymarket API requires no authentication.

### 3. Run the App
```bash
npm run dev
```

The app will be available at `http://localhost:3002/` (or another port if 3002 is in use).

## API Integration

### Polymarket
- **Endpoint**: `https://gamma-api.polymarket.com`
- **Authentication**: None required (public API)
- **Markets**: Fetches weather, climate, temperature, and storm-related markets
- **Documentation**: https://docs.polymarket.com/

### Kalshi
- **Endpoint**: `https://api.elections.kalshi.com/trade-api/v2`
- **Authentication**: Optional API key for authenticated endpoints
- **Markets**: Fetches weather and climate category markets
- **Documentation**: https://docs.kalshi.com/

## App Structure

```
rainman/
├── App.tsx                      # Main app component
├── components/
│   ├── WeatherEventCard.tsx    # Market card component
│   ├── BetSlip.tsx             # Betting interface
│   ├── SettingsTab.tsx         # API configuration
│   └── ...
├── services/
│   ├── polymarket.ts           # Polymarket API service
│   ├── kalshi.ts              # Kalshi API service
│   ├── transformer.ts          # Data transformation layer
│   └── marketService.ts        # Combined market service
└── ...
```

## How It Works

1. **Data Fetching**: The app fetches markets from both Polymarket and Kalshi APIs on load and every 60 seconds
2. **Data Transformation**: API responses are transformed into a unified `WeatherEvent` format
3. **Market Display**: Markets are displayed as weather forecast cards with live probability updates
4. **Trading**: Users can place bets on different outcomes and track their positions
5. **Auto-refresh**: Markets automatically refresh to show latest prices

## Navigation

- **🌊 Bets**: View and trade on weather markets
- **🏦 Vault**: (Coming soon) Manage your portfolio
- **📡 Rank**: View leaderboard and rankings
- **⚙️ Keys**: Configure API keys and settings

## Features Breakdown

### Market Display
- City/location indicator with flag
- Market date and countdown timer
- Multiple outcome options with probabilities
- Volume indicators
- Live P&L tracking for active positions

### Betting Interface
- Quick preset amounts ($100, $500, $1000)
- Live odds calculation
- Swipe-up to confirm bets
- DRIP points rewards
- Visual feedback and animations

### Position Management
- Slide-to-cashout for quick exits
- Real-time P&L updates
- Position tracking in header
- Profit/loss indicators

## API Response Transformation

The app transforms different API formats into a unified structure:

```typescript
interface WeatherEvent {
  id: string;
  city: string;
  flag: string;
  title: string;
  volume: string;
  volNum: number;
  options: WeatherOption[];
  resolutionDate: string;
  marketDate: string;
}
```

## Development

### Key Files to Modify

- **Add new data sources**: Create new service in `services/`
- **Modify UI**: Edit components in `components/`
- **Change data format**: Update `services/transformer.ts`
- **Add features**: Update `App.tsx`

### Environment Variables

Create a `.env.local` file for optional configuration:

```bash
GEMINI_API_KEY=your_gemini_key_here  # For AI features (optional)
```

## Troubleshooting

### No markets showing
- Check browser console for API errors
- Verify network connectivity
- Try refreshing the page
- Check if APIs are accessible in your region

### Markets not updating
- Check the loading indicator in header
- Verify API keys if using Kalshi authenticated endpoints
- Check browser console for errors

### Build errors
```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

## Next Steps

Potential enhancements:
- Wallet integration for real trading
- Historical data and charts
- Social features and sharing
- Push notifications for market events
- Portfolio analytics
- More data sources (Augur, PredictIt, etc.)

## Resources

- [Polymarket API Docs](https://docs.polymarket.com/)
- [Kalshi API Docs](https://docs.kalshi.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [React Documentation](https://react.dev/)

## License

MIT
