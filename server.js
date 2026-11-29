const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // ضع ملفات HTML في مجلد عام باسم public أو نفس المجلد

const KEYS_FILE = path.join(__dirname, 'keys.json');
const CONFIG_FILE = path.join(__dirname, 'config.json');

// قراءة المفاتيح
function getKeys() {
    if (!fs.existsSync(KEYS_FILE)) return [];
    return JSON.parse(fs.readFileSync(KEYS_FILE, 'utf8'));
}

// حفظ المفاتيح
function saveKeys(keys) {
    fs.writeFileSync(KEYS_FILE, JSON.stringify(keys, null, 2));
}

// 1. مسار تسجيل الدخول (يتوافق مع login.js الخاص بك)
app.post('/api/login', (req, res) => {
    const { key, hwid } = req.body;
    let keys = getKeys();
    
    let found = keys.find(k => k.code === key);
    if (!found) return res.status(400).json({ ok: false, error: 'INVALID_KEY' });
    if (found.banned) return res.status(400).json({ ok: false, error: 'KEY_BANNED' });
    if (found.expired) return res.status(400).json({ ok: false, error: 'KEY_EXPIRED' });

    // التحقق من الجهاز (HWID)
    if (!found.hwid) {
        found.hwid = hwid; // ربط المفتاح بأول جهاز يفتحه
        saveKeys(keys);
    } else if (found.hwid !== hwid) {
        return res.status(400).json({ ok: false, error: 'MAX_DEVICES' });
    }

    res.json({ ok: true, message: 'Unlocked' });
});

// 2. لوحة الأدمن API لتوليد المفاتيح
app.post('/api/admin/generate', (req, res) => {
    const { secret, customKey } = req.body;
    // كلمة سر بسيطة لحماية لوحة الأدمن الخاصة بك
    if (secret !== 'rezzx_admin_secret_123') {
        return res.status(403).json({ ok: false, error: 'UNAUTHORIZED' });
    }

    let keys = getKeys();
    const newKey = customKey || 'REZZX-' + Math.random().toString(36).substring(2, 6).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    
    keys.push({ code: newKey, hwid: null, banned: false, expired: false, createdAt: Date.now() });
    saveKeys(keys);

    res.json({ ok: true, key: newKey });
});

// 3. عرض قائمة المفاتيح للأدمن
app.get('/api/admin/keys', (req, res) => {
    res.json(getKeys());
});

app.listen(3000, () => {
    console.log('REZZX Panel running on port 3000');
});
