import { StockData, FinancialData, EarningsCalendar, WeeklyData } from '@/types/stock';
import axios from 'axios';
import { startOfWeek, endOfWeek, format, addDays } from 'date-fns';

// Mock data for demonstration - in production, you'd use real APIs
const LARGE_CAP_STOCKS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'BRK-B', 'UNH', 'JNJ',
  'V', 'PG', 'JPM', 'HD', 'MA', 'PFE', 'BAC', 'ABBV', 'KO', 'PEP', 'AVGO', 'TMO',
  'COST', 'MRK', 'WMT', 'DIS', 'ABT', 'ACN', 'VZ', 'ADBE', 'NFLX', 'CRM', 'NKE',
  'DHR', 'TXN', 'NEE', 'RTX', 'ORCL', 'CVX', 'QCOM', 'AMD', 'LIN', 'PM', 'HON'
];

class StockService {
  private static instance: StockService;
  private cache = new Map<string, any>();
  private cacheExpiry = new Map<string, number>();

  public static getInstance(): StockService {
    if (!StockService.instance) {
      StockService.instance = new StockService();
    }
    return StockService.instance;
  }

  private isValidCache(key: string): boolean {
    const expiry = this.cacheExpiry.get(key);
    return expiry ? Date.now() < expiry : false;
  }

  private setCache(key: string, data: any, ttlMinutes = 15): void {
    this.cache.set(key, data);
    this.cacheExpiry.set(key, Date.now() + ttlMinutes * 60 * 1000);
  }

  // Mock function to simulate stock data fetching
  private async fetchStockQuote(symbol: string): Promise<StockData | null> {
    try {
      // In production, replace with real API calls
      // Example: Yahoo Finance, Alpha Vantage, or Polygon.io
      
      // Mock data generation
      const basePrice = Math.random() * 500 + 50;
      const change = (Math.random() - 0.5) * 20;
      const changePercent = (change / basePrice) * 100;
      
      const marketCap = Math.random() * 2000000000000 + 1000000000; // $1B - $2T
      
      // Only return stocks with market cap > $1B
      if (marketCap < 1000000000) return null;

      const mockStock: StockData = {
        symbol,
        name: `${symbol} Inc.`,
        marketCap,
        price: basePrice,
        change,
        changePercent,
        preMarketPrice: basePrice + (Math.random() - 0.5) * 5,
        preMarketChange: (Math.random() - 0.5) * 3,
        preMarketChangePercent: (Math.random() - 0.5) * 2,
        afterHoursPrice: basePrice + (Math.random() - 0.5) * 8,
        afterHoursChange: (Math.random() - 0.5) * 5,
        afterHoursChangePercent: (Math.random() - 0.5) * 3,
        financialData: {
          revenue: Math.random() * 100000000000 + 10000000000,
          netIncome: Math.random() * 20000000000 + 1000000000,
          eps: Math.random() * 20 + 1,
          peRatio: Math.random() * 30 + 10,
          pbRatio: Math.random() * 5 + 1,
          debtToEquity: Math.random() * 2,
          roe: Math.random() * 30 + 5,
          roa: Math.random() * 15 + 2,
          quarterlyRevenueGrowth: (Math.random() - 0.3) * 50,
          quarterlyEarningsGrowth: (Math.random() - 0.3) * 100
        },
        hasEarningsThisWeek: Math.random() > 0.7
      };

      return mockStock;
    } catch (error) {
      console.error(`Error fetching data for ${symbol}:`, error);
      return null;
    }
  }

  public async getWeeklyEarningsData(date = new Date()): Promise<WeeklyData> {
    const cacheKey = `weekly-${format(date, 'yyyy-MM-dd')}`;
    
    if (this.isValidCache(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const weekStart = startOfWeek(date, { weekStartsOn: 1 }); // Monday
      const weekEnd = endOfWeek(date, { weekStartsOn: 1 }); // Sunday

      const earningsCalendar: EarningsCalendar[] = [];

      // Generate earnings calendar for each day of the week
      for (let i = 0; i < 7; i++) {
        const currentDate = addDays(weekStart, i);
        const dateStr = format(currentDate, 'yyyy-MM-dd');
        
        // Get stocks with earnings for this day
        const stocksWithEarnings = await this.getStocksWithEarnings();
        
        // Randomly assign some to before market and some to after market
        const beforeMarket: StockData[] = [];
        const afterMarket: StockData[] = [];
        
        stocksWithEarnings.forEach(stock => {
          if (Math.random() > 0.5) {
            beforeMarket.push({ ...stock, earningsDate: dateStr });
          } else {
            afterMarket.push({ ...stock, earningsDate: dateStr });
          }
        });

        if (beforeMarket.length > 0 || afterMarket.length > 0) {
          earningsCalendar.push({
            date: dateStr,
            beforeMarket,
            afterMarket
          });
        }
      }

      const weeklyData: WeeklyData = {
        weekStart: format(weekStart, 'yyyy-MM-dd'),
        weekEnd: format(weekEnd, 'yyyy-MM-dd'),
        earningsCalendar
      };

      this.setCache(cacheKey, weeklyData, 60); // Cache for 1 hour
      return weeklyData;
    } catch (error) {
      console.error('Error fetching weekly earnings data:', error);
      throw error;
    }
  }

  private async getStocksWithEarnings(): Promise<StockData[]> {
    const stocksWithEarnings: StockData[] = [];
    
    // Select random stocks from large cap list that have earnings this week
    const selectedSymbols = LARGE_CAP_STOCKS
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.floor(Math.random() * 10) + 5); // 5-15 stocks per day
    
    for (const symbol of selectedSymbols) {
      const stockData = await this.fetchStockQuote(symbol);
      if (stockData && stockData.hasEarningsThisWeek) {
        stocksWithEarnings.push(stockData);
      }
    }
    
    return stocksWithEarnings;
  }

  public async getStocksByMarketCap(minMarketCap = 1000000000): Promise<StockData[]> {
    const cacheKey = `stocks-by-mcap-${minMarketCap}`;
    
    if (this.isValidCache(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const stocks: StockData[] = [];
    
    for (const symbol of LARGE_CAP_STOCKS) {
      const stockData = await this.fetchStockQuote(symbol);
      if (stockData && stockData.marketCap >= minMarketCap) {
        stocks.push(stockData);
      }
    }
    
    // Sort by market cap descending
    stocks.sort((a, b) => b.marketCap - a.marketCap);
    
    this.setCache(cacheKey, stocks, 30); // Cache for 30 minutes
    return stocks;
  }
}

export default StockService.getInstance();