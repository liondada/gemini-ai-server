# מדריך פריסה / Deployment Guide

## 🚀 פריסה מקומית / Local Deployment

### דרישות מקדימות / Prerequisites
- Node.js 18 או גרסה חדשה יותר
- npm או yarn
- Git

### הוראות התקנה / Installation Steps

1. **שכפול הפרויקט / Clone the project**
```bash
git clone <repository-url>
cd stock-market-tracker
```

2. **התקנת תלויות / Install dependencies**
```bash
npm install
```

3. **הגדרת משתני סביבה / Environment setup**
```bash
cp .env.example .env.local
# ערוך את הקובץ .env.local עם מפתחות API שלך
# Edit .env.local with your API keys
```

4. **הפעלת השרת / Start development server**
```bash
npm run dev
```

5. **גישה לאפליקציה / Access the application**
פתח דפדפן ולך לכתובת: http://localhost:3000

## ☁️ פריסה בענן / Cloud Deployment

### Vercel (מומלץ / Recommended)

1. **חבר את הפרויקט ל-Vercel**
```bash
npm install -g vercel
vercel
```

2. **הגדר משתני סביבה ב-Vercel Dashboard:**
- ALPHA_VANTAGE_API_KEY
- POLYGON_API_KEY  
- RAPIDAPI_KEY
- MIN_MARKET_CAP=1000000000

3. **פרוס / Deploy**
```bash
vercel --prod
```

### Netlify

1. **בנה את הפרויקט / Build the project**
```bash
npm run build
```

2. **פרוס לNetlify / Deploy to Netlify**
- העלה את תיקיית `.next` או השתמש ב-Netlify CLI
- הגדר משתני סביבה בפאנל הבקרה

### Docker

1. **צור Dockerfile**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

2. **בנה והפעל / Build and run**
```bash
docker build -t stock-tracker .
docker run -p 3000:3000 stock-tracker
```

## 🔑 הגדרת API Keys

### Alpha Vantage (בחינם עד 5 קריאות לדקה)
1. הירשם ב-https://www.alphavantage.co/support/#api-key
2. קבל API key
3. הוסף ל-.env.local: `ALPHA_VANTAGE_API_KEY=your_key`

### Polygon.io (בחינם עד 5 קריאות לדקה)
1. הירשם ב-https://polygon.io/
2. קבל API key
3. הוסף ל-.env.local: `POLYGON_API_KEY=your_key`

### Yahoo Finance RapidAPI
1. הירשם ב-https://rapidapi.com/
2. חפש "Yahoo Finance"
3. קבל API key
4. הוסף ל-.env.local: `RAPIDAPI_KEY=your_key`

## ⚙️ הגדרות נוספות / Additional Configuration

### שינוי סף שווי השוק / Market Cap Threshold
```bash
# ב-.env.local
MIN_MARKET_CAP=2000000000  # $2B במקום $1B
```

### הגדרת מטמון / Cache Configuration
```bash
CACHE_DURATION_MINUTES=30  # 30 דקות במקום 15
```

### הגדרת עיכוב בין קריאות API / API Rate Limiting
```bash
API_REQUEST_DELAY_MS=200  # 200ms עיכוב בין קריאות
```

## 🔍 בדיקות / Testing

### בדיקת API
```bash
curl http://localhost:3000/api/earnings
```

### בדיקת ביצועים / Performance Testing
```bash
npm run build
npm run start
# השתמש בכלים כמו Lighthouse לבדיקת ביצועים
```

## 📊 מעקב ותחזוקה / Monitoring & Maintenance

### לוגים / Logs
- בדוק לוגים ב-Vercel/Netlify dashboard
- השתמש ב-`console.log` לדיבוג מקומי

### עדכונים / Updates
```bash
# עדכן תלויות
npm update

# בדוק פגיעויות אבטחה
npm audit
npm audit fix
```

### גיבויים / Backups
- גבה את קבצי הקונפיגורציה
- שמור עותק של מפתחות API
- השתמש בגיט לניהול גרסאות

## 🚨 פתרון בעיות / Troubleshooting

### בעיות נפוצות / Common Issues

**שגיאת API Rate Limit**
- הגדל את `API_REQUEST_DELAY_MS`
- שקול שדרוג למנוי בתשלום

**נתונים לא נטענים**
- בדוק חיבור לאינטרנט
- ודא שמפתחות API תקינים
- בדוק לוגים לשגיאות

**בעיות ביצועים**
- הגדל את זמן המטמון
- השתמש בCDN לתמונות
- אופטם את הקוד

**בעיות תצוגה בעברית**
- ודא שהדפדפן תומך בעברית
- בדוק את הגדרות ה-RTL
- ודא שהפונטים נטענים כראוי