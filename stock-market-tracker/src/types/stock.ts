export interface StockData {
  symbol: string;
  name: string;
  marketCap: number;
  price: number;
  change: number;
  changePercent: number;
  preMarketPrice?: number;
  preMarketChange?: number;
  preMarketChangePercent?: number;
  afterHoursPrice?: number;
  afterHoursChange?: number;
  afterHoursChangePercent?: number;
  financialData?: FinancialData;
  earningsDate?: string;
  hasEarningsThisWeek?: boolean;
}

export interface FinancialData {
  revenue: number;
  netIncome: number;
  eps: number;
  peRatio?: number;
  pbRatio?: number;
  debtToEquity?: number;
  roe?: number;
  roa?: number;
  quarterlyRevenueGrowth?: number;
  quarterlyEarningsGrowth?: number;
}

export interface EarningsCalendar {
  date: string;
  beforeMarket: StockData[];
  afterMarket: StockData[];
}

export interface WeeklyData {
  weekStart: string;
  weekEnd: string;
  earningsCalendar: EarningsCalendar[];
}