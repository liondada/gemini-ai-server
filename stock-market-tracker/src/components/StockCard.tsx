import { StockData } from '@/types/stock';
import { TrendingUp, TrendingDown, DollarSign, BarChart3 } from 'lucide-react';

interface StockCardProps {
  stock: StockData;
  timing: 'before' | 'after';
}

export default function StockCard({ stock, timing }: StockCardProps) {
  const formatMarketCap = (marketCap: number): string => {
    if (marketCap >= 1000000000000) {
      return `$${(marketCap / 1000000000000).toFixed(1)}T`;
    } else if (marketCap >= 1000000000) {
      return `$${(marketCap / 1000000000).toFixed(1)}B`;
    } else {
      return `$${(marketCap / 1000000).toFixed(0)}M`;
    }
  };

  const formatCurrency = (amount: number): string => {
    if (amount >= 1000000000) {
      return `$${(amount / 1000000000).toFixed(1)}B`;
    } else if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(0)}M`;
    } else {
      return `$${amount.toLocaleString()}`;
    }
  };

  const formatPercent = (percent: number): string => {
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`;
  };

  const isPositive = stock.changePercent >= 0;
  const timingColor = timing === 'before' ? 'bg-blue-50 border-blue-200' : 'bg-purple-50 border-purple-200';

  return (
    <div className={`p-4 rounded-lg border ${timingColor} hover:shadow-lg transition-shadow`}>
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold text-gray-800">{stock.symbol}</h3>
          <p className="text-sm text-gray-600 truncate max-w-[200px]">{stock.name}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold">${stock.price.toFixed(2)}</p>
          <div className={`flex items-center text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
            {formatPercent(stock.changePercent)}
          </div>
        </div>
      </div>

      {/* Market Cap */}
      <div className="mb-3 p-2 bg-white rounded border">
        <div className="flex items-center text-sm text-gray-600 mb-1">
          <DollarSign className="w-4 h-4 mr-1" />
          שווי שוק
        </div>
        <p className="font-semibold">{formatMarketCap(stock.marketCap)}</p>
      </div>

      {/* Pre/After Market Data */}
      {timing === 'before' && stock.preMarketPrice && (
        <div className="mb-3 p-2 bg-blue-100 rounded border">
          <div className="text-xs text-blue-700 mb-1">לפני מסחר</div>
          <div className="flex justify-between">
            <span className="font-medium">${stock.preMarketPrice.toFixed(2)}</span>
            <span className={stock.preMarketChangePercent! >= 0 ? 'text-green-600' : 'text-red-600'}>
              {formatPercent(stock.preMarketChangePercent!)}
            </span>
          </div>
        </div>
      )}

      {timing === 'after' && stock.afterHoursPrice && (
        <div className="mb-3 p-2 bg-purple-100 rounded border">
          <div className="text-xs text-purple-700 mb-1">אחרי מסחר</div>
          <div className="flex justify-between">
            <span className="font-medium">${stock.afterHoursPrice.toFixed(2)}</span>
            <span className={stock.afterHoursChangePercent! >= 0 ? 'text-green-600' : 'text-red-600'}>
              {formatPercent(stock.afterHoursChangePercent!)}
            </span>
          </div>
        </div>
      )}

      {/* Financial Data */}
      {stock.financialData && (
        <div className="space-y-2">
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <BarChart3 className="w-4 h-4 mr-1" />
            נתונים כספיים
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white p-2 rounded border">
              <div className="text-gray-500">הכנסות</div>
              <div className="font-medium">{formatCurrency(stock.financialData.revenue)}</div>
            </div>
            <div className="bg-white p-2 rounded border">
              <div className="text-gray-500">רווח נקי</div>
              <div className="font-medium">{formatCurrency(stock.financialData.netIncome)}</div>
            </div>
            <div className="bg-white p-2 rounded border">
              <div className="text-gray-500">EPS</div>
              <div className="font-medium">${stock.financialData.eps.toFixed(2)}</div>
            </div>
            <div className="bg-white p-2 rounded border">
              <div className="text-gray-500">P/E</div>
              <div className="font-medium">{stock.financialData.peRatio?.toFixed(1) || 'N/A'}</div>
            </div>
          </div>

          {/* Growth indicators */}
          {(stock.financialData.quarterlyRevenueGrowth || stock.financialData.quarterlyEarningsGrowth) && (
            <div className="grid grid-cols-2 gap-2 text-xs mt-2">
              {stock.financialData.quarterlyRevenueGrowth && (
                <div className="bg-white p-2 rounded border">
                  <div className="text-gray-500">צמיחת הכנסות</div>
                  <div className={`font-medium ${stock.financialData.quarterlyRevenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatPercent(stock.financialData.quarterlyRevenueGrowth)}
                  </div>
                </div>
              )}
              {stock.financialData.quarterlyEarningsGrowth && (
                <div className="bg-white p-2 rounded border">
                  <div className="text-gray-500">צמיחת רווחים</div>
                  <div className={`font-medium ${stock.financialData.quarterlyEarningsGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatPercent(stock.financialData.quarterlyEarningsGrowth)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}