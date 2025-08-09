# מעקב דוחות כספיים שבועי / Weekly Earnings Tracker

אפליקציה לצפייה בדוחות כספיים שבועיים של חברות עם שווי שוק מעל מיליארד דולר, עם הצגת נתונים לפני ואחרי המסחר.

A web application for viewing weekly earnings reports of companies with market cap over $1 billion, showing pre-market and after-market data.

## ✨ תכונות / Features

- 📊 **לוח דוחות כספיים שבועי** - Weekly earnings calendar
- 💰 **סינון לפי שווי שוק** - Market cap filtering (>$1B)
- 🌅 **נתוני לפני המסחר** - Pre-market data
- 🌇 **נתוני אחרי המסחר** - After-hours data
- 📈 **נתונים כספיים מפורטים** - Detailed financial metrics
- 🇮🇱 **תמיכה בעברית** - Hebrew language support
- 📱 **עיצוב רספונסיבי** - Responsive design
- ⚡ **מהיר וחלק** - Fast and smooth performance

## 🚀 התחלה מהירה / Quick Start

### דרישות מקדימות / Prerequisites

- Node.js 18+ 
- npm או yarn

### התקנה / Installation

```bash
# Clone the repository
git clone <repository-url>
cd stock-market-tracker

# Install dependencies
npm install

# Run the development server
npm run dev
```

פתח את הדפדפן ולך לכתובת [http://localhost:3000](http://localhost:3000)

Open your browser and navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ מבנה הפרויקט / Project Structure

```
src/
├── app/
│   ├── api/earnings/          # API routes for earnings data
│   ├── globals.css           # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Main page
├── components/
│   ├── StockCard.tsx        # Individual stock card component
│   └── WeeklyEarningsTable.tsx  # Main weekly table component
├── services/
│   └── stockService.ts      # Stock data service
└── types/
    └── stock.ts             # TypeScript type definitions
```

## 📊 נתונים מוצגים / Displayed Data

לכל מניה מוצגים הנתונים הבאים / Each stock displays the following data:

- **מידע בסיסי / Basic Info**: סמל, שם, מחיר נוכחי
- **שווי שוק / Market Cap**: שווי השוק הנוכחי
- **שינויים / Changes**: שינוי במחיר ובאחוזים
- **מסחר מורחב / Extended Trading**: נתוני לפני ואחרי המסחר
- **נתונים כספיים / Financial Data**:
  - הכנסות / Revenue
  - רווח נקי / Net Income  
  - רווח למניה (EPS)
  - יחס מחיר לרווח (P/E)
  - צמיחת הכנסות ורווחים

## 🛠️ טכנולוגיות / Technologies

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **HTTP Client**: Axios

## 🔧 התאמה אישית / Customization

### שינוי סף שווי השוק / Changing Market Cap Threshold

ניתן לשנות את סף שווי השוק המינימלי בקובץ:
You can modify the minimum market cap threshold in:

```typescript
// src/services/stockService.ts
const minMarketCap = 1000000000; // $1B default
```

### הוספת נתוני API אמיתיים / Adding Real API Data

הנתונים הנוכחיים הם דמה. להוספת נתוני API אמיתיים:
Current data is mocked. To add real API data:

1. הירשם לשירות API כמו Alpha Vantage או Polygon.io
2. החלף את הפונקציה `fetchStockQuote` ב-`stockService.ts`
3. הוסף את מפתח ה-API למשתני הסביבה

## 📝 הערות פיתוח / Development Notes

- האפליקציה משתמשת בנתוני דמה למטרות הדגמה
- בסביבת ייצור, יש להחליף לנתוני API אמיתיים
- התמיכה בעברית כוללת RTL ותרגום מלא של הממשק

## 🤝 תרומה / Contributing

נשמח לתרומות! אנא:
Contributions are welcome! Please:

1. צור fork של הפרויקט
2. צור branch חדש לתכונה שלך
3. בצע commit עם הודעה ברורה
4. פתח Pull Request

## 📄 רישיון / License

MIT License - ראה קובץ LICENSE לפרטים

## 🆘 תמיכה / Support

לשאלות או בעיות, פתח issue ב-GitHub או צור קשר.

For questions or issues, please open a GitHub issue or contact us.
