'use client';

import { useState, useEffect } from 'react';
import { WeeklyData, EarningsCalendar } from '@/types/stock';
import StockCard from './StockCard';
import { Calendar, Sunrise, Sunset, Loader2, RefreshCw } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { he } from 'date-fns/locale';

export default function WeeklyEarningsTable() {
  const [weeklyData, setWeeklyData] = useState<WeeklyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  const fetchEarningsData = async (date = selectedDate) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/earnings?date=${format(date, 'yyyy-MM-dd')}&minMarketCap=1000000000`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch earnings data');
      }
      
      const data = await response.json();
      setWeeklyData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEarningsData();
  }, [selectedDate]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchEarningsData();
  };

  const getDayName = (dateStr: string): string => {
    const days = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
    const date = parseISO(dateStr);
    return days[date.getDay()];
  };

  const formatDate = (dateStr: string): string => {
    const date = parseISO(dateStr);
    return format(date, 'dd/MM', { locale: he });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">טוען נתוני דוחות כספיים...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center p-6 bg-red-50 rounded-lg border border-red-200">
          <p className="text-red-600 mb-4">שגיאה בטעינת הנתונים: {error}</p>
          <button
            onClick={() => fetchEarningsData()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            נסה שוב
          </button>
        </div>
      </div>
    );
  }

  if (!weeklyData) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center space-x-4 rtl:space-x-reverse">
          <Calendar className="w-6 h-6 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">לוח דוחות כספיים שבועי</h1>
            <p className="text-gray-600">
              {formatDate(weeklyData.weekStart)} - {formatDate(weeklyData.weekEnd)}
            </p>
            <p className="text-sm text-gray-500">חברות עם שווי שוק מעל מיליארד דולר</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <input
            type="date"
            value={format(selectedDate, 'yyyy-MM-dd')}
            onChange={(e) => setSelectedDate(new Date(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            רענן
          </button>
        </div>
      </div>

      {/* Earnings Calendar */}
      <div className="space-y-8">
        {weeklyData.earningsCalendar.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg">אין דוחות כספיים השבוע</p>
            <p className="text-gray-500">נסה שבוע אחר או רענן את הנתונים</p>
          </div>
        ) : (
          weeklyData.earningsCalendar.map((day: EarningsCalendar) => (
            <div key={day.date} className="bg-white rounded-lg shadow-sm border overflow-hidden">
              {/* Day Header */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 rtl:space-x-reverse">
                    <Calendar className="w-5 h-5" />
                    <div>
                      <h2 className="text-xl font-bold">{getDayName(day.date)}</h2>
                      <p className="text-blue-100">{formatDate(day.date)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 rtl:space-x-reverse text-sm">
                    <div className="flex items-center space-x-1 rtl:space-x-reverse">
                      <Sunrise className="w-4 h-4" />
                      <span>{day.beforeMarket.length} לפני</span>
                    </div>
                    <div className="flex items-center space-x-1 rtl:space-x-reverse">
                      <Sunset className="w-4 h-4" />
                      <span>{day.afterMarket.length} אחרי</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6">
                {/* Before Market */}
                {day.beforeMarket.length > 0 && (
                  <div className="mb-8">
                    <div className="flex items-center mb-4">
                      <Sunrise className="w-5 h-5 text-blue-600 mr-2" />
                      <h3 className="text-lg font-semibold text-gray-800">לפני פתיחת המסחר</h3>
                      <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {day.beforeMarket.length} חברות
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {day.beforeMarket.map((stock) => (
                        <StockCard key={`${stock.symbol}-before`} stock={stock} timing="before" />
                      ))}
                    </div>
                  </div>
                )}

                {/* After Market */}
                {day.afterMarket.length > 0 && (
                  <div>
                    <div className="flex items-center mb-4">
                      <Sunset className="w-5 h-5 text-purple-600 mr-2" />
                      <h3 className="text-lg font-semibold text-gray-800">אחרי סגירת המסחר</h3>
                      <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                        {day.afterMarket.length} חברות
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {day.afterMarket.map((stock) => (
                        <StockCard key={`${stock.symbol}-after`} stock={stock} timing="after" />
                      ))}
                    </div>
                  </div>
                )}

                {/* No earnings for this day */}
                {day.beforeMarket.length === 0 && day.afterMarket.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <p>אין דוחות כספיים ביום זה</p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}