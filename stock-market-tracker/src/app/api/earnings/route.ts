import { NextRequest, NextResponse } from 'next/server';
import stockService from '@/services/stockService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const minMarketCap = searchParams.get('minMarketCap');

    const targetDate = date ? new Date(date) : new Date();
    const minCap = minMarketCap ? parseInt(minMarketCap) : 1000000000; // Default $1B

    const weeklyData = await stockService.getWeeklyEarningsData(targetDate);

    // Filter stocks by market cap if needed
    if (minCap > 1000000000) {
      weeklyData.earningsCalendar.forEach(day => {
        day.beforeMarket = day.beforeMarket.filter(stock => stock.marketCap >= minCap);
        day.afterMarket = day.afterMarket.filter(stock => stock.marketCap >= minCap);
      });
    }

    return NextResponse.json(weeklyData);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch earnings data' },
      { status: 500 }
    );
  }
}