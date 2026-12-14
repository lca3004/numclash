# MathMon Web — פרויקט גמר בפייתון (PyCharm + URL ציבורי)

גרסת Web רספונסיבית מלאה של **MathMon** (Flask + SQLite + HTML5/CSS/JS) העומדת בכל דרישות הפרויקט:
1. **זמין לציבור (GitHub + URL ציבורי + Google Site):** מוכן להעלאה ל-GitHub ולפריסה חינמית ב-Render / PythonAnywhere לקבלת URL ציבורי, שניתן גם להטמיע או לקשר מתוך Google Sites.
2. **תאימות מלאה ל-Desktop ול-Mobile (H, V):** פריסה רספונסיבית למחשב, למובייל במצב אנכי (Vertical) ולמובייל במצב אופקי (Horizontal), כולל כפתורי מגע (D-Pad) על המסך.
3. **משתמשים ומעקב (`Username`, `Password`, `Guest`, `no. of playing game`, `playing time`):**
   - התחברות והרשמה עם הצפנת סיסמה ב-SQLite.
   - כניסה כאורח (`Guest`).
   - ספירת מספר המשחקים וזמן המשחק המצטבר של כל משתמש.
4. **שני סוגי משתמשים:**
   - **ילד (`child`):** משחק במפה, אוסף קלפים מלוח הכפל עד 100, ונלחם ביצורים עם מספר מטרה.
   - **מנהל (`admin`):** גישה ללוח בקרה המציג את כל המשתמשים, מספר המשחקים, זמן המשחק, הניקוד והיצורים, ואפשרות ניהול משתמשים.

## הרצה מקומית ב-PyCharm
1. פתחו את התיקייה `mathmon_web` ב-PyCharm.
2. התקינו תלויות בטרמינל של PyCharm:
   ```bash
   pip install -r requirements.txt
   ```
3. הריצו את `app.py` (קליק ימני -> `Run 'app'`), ופתחו בדפדפן: `http://127.0.0.1:5000`.
4. חשבונות ברירת מחדל:
   - ילד: `player1` / `1234`
   - מנהל: `admin` / `admin123`

## העלאה ל-GitHub וקבלת URL ציבורי (למשל ב-Render)
1. העלו את תיקיית `mathmon_web` ל-Repository ציבורי ב-GitHub.
2. היכנסו ל-[Render.com](https://render.com) (חינמי), בחרו **New Web Service**, וחברו את ה-Repository מ-GitHub.
3. הגדירו:
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app:app`
4. לאחר הפריסה תקבלו **URL ציבורי** (למשל `https://mathmon-web.onrender.com`) שפועל מכל מחשב ומובייל, ואותו ניתן לקשר או להטמיע ב-Google Sites.
