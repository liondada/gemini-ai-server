const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 8889; // פורט חדש כדי לא להתנגש

// Middleware - CORS עם הגדרות מרווחות יותר
app.use(cors({
    origin: true, // מאפשר לכל מקור - כולל file:// protocols
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Authorization']
}));
app.use(express.json());

// Initialize Google Gemini AI
let genAI;
let model;

try {
    if (!process.env.GOOGLE_API_KEY) {
        console.log('⚠️  לא נמצא GOOGLE_API_KEY ב-.env file');
        console.log('📝 צריך ליצור קובץ .env עם המפתח שלך');
    } else {
        console.log('🔑 נמצא API Key:', process.env.GOOGLE_API_KEY.substring(0, 10) + '...');
        genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
        model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        console.log('✅ Google Gemini AI מחובר בהצלחה!');
        console.log('🤖 Model:', model.model);
    }
} catch (error) {
    console.log('❌ שגיאה באתחול Gemini:', error.message);
    console.log('🔍 פרטים:', error);
}

// Root endpoint
app.get('/', (req, res) => {
    res.send(`
        <div style="font-family: Arial; direction: rtl; text-align: center; padding: 50px;">
            <h1>🤖 שרת Google Gemini AI</h1>
            <h2>✨ AI אמיתי לספר "הפסיכולוגיה של הכסף"</h2>
            <br>
            <p style="font-size: 18px; color: #666;">
                מערכת AI מתקדמת עם Google Gemini Pro!
            </p>
            <p style="font-size: 14px; color: #999;">
                ${process.env.GOOGLE_API_KEY ? '✅ API Key מחובר' : '⚠️ זקוק ל-API Key'}
            </p>
            <br>
            <button onclick="window.open('/health')" style="padding: 10px 20px; font-size: 16px;">
                בדיקת בריאות השרת
            </button>
        </div>
    `);
});

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        aiConnected: !!model,
        message: 'Google Gemini AI Server is running' 
    });
});

// Main AI endpoint
app.post('/ask', async (req, res) => {
    try {
        const { question } = req.body;
        
        if (!question) {
            return res.status(400).json({ error: 'שאלה חסרה' });
        }
        
        console.log(`🤖 שאלה התקבלה: ${question}`);
        
        if (!model) {
            // אם אין API key, נחזור למערכת הישנה
            const fallbackAnswer = getFallbackAnswer(question);
            return res.json({
                answer: fallbackAnswer,
                timestamp: new Date().toISOString(),
                source: 'Fallback System (No API Key)'
            });
        }
        
        // יצירת prompt מותאם לספר
        const prompt = createFinancialPsychologyPrompt(question);
        
        try {
            console.log('📤 שולח בקשה ל-Gemini API...');
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const answer = response.text();
            
            console.log('✅ תשובה נוצרה בהצלחה מ-Gemini Pro!');
            console.log('📝 תשובה:', answer.substring(0, 100) + '...');
            
            res.json({
                answer: answer,
                timestamp: new Date().toISOString(),
                source: 'Google Gemini Pro'
            });
            
        } catch (apiError) {
            console.error('❌ שגיאה מפורטת ב-Gemini API:');
            console.error('Error message:', apiError.message);
            console.error('Error code:', apiError.code || 'לא זמין');
            console.error('Error details:', apiError.details || 'לא זמין');
            console.error('Full error:', apiError);
            
            // fallback למערכת הישנה
            const fallbackAnswer = getFallbackAnswer(question);
            res.json({
                answer: fallbackAnswer + `\n\n⚠️ (שגיאת API: ${apiError.message})`,
                timestamp: new Date().toISOString(),
                source: 'Fallback System'
            });
        }
        
    } catch (error) {
        console.error('❌ שגיאה כללית:', error.message);
        res.status(500).json({ 
            error: `שגיאה בשרת: ${error.message}`,
            type: 'server_error'
        });
    }
});

function createFinancialPsychologyPrompt(question) {
    return `אני יועץ פיננסי שמאוד אוהב את הספר "הפסיכולוגיה של הכסף" של מורגן האוזל, ואני נותן עצות בצורה חמה וטבעית.

השאלה שלך: "${question}"

איך אני עונה:
✨ בצורה חמה וטבעית - ללא ברכות מיותרות או חזרות
🗣️ בשפה ניטרלית מגדרית - "שלום" במקום "היי חבר"  
💭ישר לעניין עם דוגמאות מהחיים
🎯 80-100 מילים מקסימום
💡 קשר טבעי לספר ללא חזרה על אותם ביטויים
😊 חם ואמיתי, כמו שמישהו שמבין מסביר לך

חשוב: אל תתחיל עם "היי חבר" או ברכות דומות. תענה ישירות על השאלה בצורה טבעית וחמה:`;
}

// מערכת גיבוי חכמה
function getFallbackAnswer(question) {
    const q = question.toLowerCase();
    
    // זיהוי נושאים
    if (q.includes('מספיק') || q.includes('כמה כסף')) {
        return `💡 **מה זה "מספיק" כסף? (מבוסס על הספר)**

לפי מורגן האוזל, "מספיק" הוא לא סכום קבוע אלא תחושה אישית:

🎯 **הגדרה אישית:**
• **חופש בחירה** - יכולת לעשות מה שחשוב לך
• **שקט נפשי** - לא לדאוג על חשבונות בסיסיים
• **גמישות עתידית** - אפשרות לשנות כיוון ללא לחץ כספי

📊 **כלל מעשי:**
מי שיודע מתי להפסיק, בדרך כלל מצליח יותר מחיית "הכי הרבה".

⚠️ **הערה:** תשובה ממערכת הגיבוי - להפעלת AI מלא יש צורך ב-API Key`;
    }
    
    if (q.includes('עשיר') || q.includes('להתעשר')) {
        return `📈 **להתעשר vs להישאר עשיר**

⚡ **להתעשר דורש:**
• אופטימיות ונטילת סיכונים
• אנרגיה גבוהה וחדשנות
• מיקוד בהזדמנויות

🛡️ **להישאר עשיר דורש:**
• שמרנות והגנה על ההון
• פרנויה בריאה והכנה לקריזות
• ענווה וסבלנות

🎯 **המסקנה:** אסטרטגיות שונות לשלבים שונים!

⚠️ **הערה:** תשובה ממערכת הגיבוי - להפעלת AI מלא יש צורך ב-API Key`;
    }
    
    if (q.includes('השקע') || q.includes('חיסכון')) {
        return `💰 **עקרונות השקעה חכמה**

📊 **יסודות מהספר:**
• **זמן > תזמון** - זמן בשוק חשוב מתזמון השוק
• **התנהגות > אינטליגנציה** - משמעת מנצחת חכמה
• **פשטות > מורכבות** - פתרונות פשוטים עובדים

💡 **עקרון הזהב:** השקע רק כסף שאתה יכול שלא לראות שנים!

⚠️ **הערה:** תשובה ממערכת הגיבוי - להפעלת AI מלא יש צורך ב-API Key`;
    }
    
    // תשובה כללית
    return `🤖 **ברוך הבא למערכת היעוץ הפיננסי!**

אני מתמחה ב"הפסיכולוגיה של הכסף" של מורגן האוזל.

🎯 **נושאים שאני יכול לעזור בהם:**
• הגדרת יעדים פיננסיים אישיים
• אסטרטגיות השקעה וחיסכון
• התמודדות עם הטיות כספיות
• תכנון פיננסי לטווח ארוך

💡 **שאל שאלה ספציפית** כמו:
"איך להתחיל להשקיע?" או "מה זה הטיות קוגניטיביות בכסף?"

⚠️ **הערה:** אתה רואה תשובה ממערכת הגיבוי - להפעלת AI מלא יש צורך ב-Google Gemini API Key`;
}

app.listen(port, () => {
    console.log(`🤖 Google Gemini AI Server מרוץ על http://localhost:${port}`);
    console.log(`📖 מוכן לענות על שאלות עם AI אמיתי!`);
    if (!process.env.GOOGLE_API_KEY) {
        console.log(`⚠️  הוסף GOOGLE_API_KEY לקובץ .env להפעלת AI מלא`);
    }
});

module.exports = app; 