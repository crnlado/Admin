const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const KEYS_FILE = path.join(__dirname, 'keys.json');
const MAINT_FILE = path.join(__dirname, 'maintenance.json');
const ADMIN_SECRET = 'REZZX_ADMIN_2026'; // كلمة سر لوحة الأدمن الخاصة بك

function getKeys() {
    if (!fs.existsSync(KEYS_FILE)) return [];
    return JSON.parse(fs.readFileSync(KEYS_FILE, 'utf8'));
}

function saveKeys(keys) {
    fs.writeFileSync(KEYS_FILE, JSON.stringify(keys, null, 2));
}

function getMaint() {
    if (!fs.existsSync(MAINT_FILE)) return { on: false, message: '', since: 0 };
    return JSON.parse(fs.readFileSync(MAINT_FILE, 'utf8'));
}

// 1. مسار تسجيل الدخول المتصل بـ login.js
app.post('/api/login', (req, res) => {
    const maint = getMaint();
    if (maint.on) {
        return res.status(503).json({ ok: false, error: 'MAINTENANCE', message: maint.message });
    }

    const { key, hwid } = req.body;
    let keys = getKeys();
    let found = keys.find(k => k.code === key);

    if (!found) return res.status(400).json({ ok: false, error: 'INVALID_KEY' });
    if (found.banned) return res.status(400).json({ ok: false, error: 'KEY_BANNED' });
    if (found.expiresAt && Date.now() > found.expiresAt) {
        return res.status(400).json({ ok: false, error: 'KEY_EXPIRED' });
    }

    if (!found.hwid) {
        found.hwid = hwid;
        saveKeys(keys);
    } else if (found.hwid !== hwid) {
        return res.status(400).json({ ok: false, error: 'MAX_DEVICES' });
    }

    res.json({ ok: true });
});

// 2. مسارات الصيانة المتصلة بـ login.js
app.get('/api/maintenance', (req, res) => res.json(getMaint()));
app.get('/api/me', (req, res) => res.status(401).json({ ok: false }));

// 3. توجيه صفحة التطبيق بعد الدخول
app.get('/app', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'app.html'));
});

// 4. مسار لوحة الأدمن على نفس الدومين والموقع
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// 5. API لوحة الأدمن (عرض، توليد، حظر، تصفير جهاز، صيانة)
app.post('/api/admin/data', (req, res) => {
    if (req.body.secret !== ADMIN_SECRET) return res.status(403).json({ ok: false });
    res.json({ ok: true, keys: getKeys(), maint: getMaint() });
});

app.post('/api/admin/generate', (req, res) => {
    if (req.body.secret !== ADMIN_SECRET) return res.status(403).json({ ok: false });
    const { customKey, hours } = req.body;
    let keys = getKeys();
    const code = (customKey && customKey.trim()) || 
        `REZZX-${Math.random().toString(36).substring(2,6).toUpperCase()}-${Math.random().toString(36).substring(2,6).toUpperCase()}-${Math.random().toString(36).substring(2,6).toUpperCase()}`;
    
    const expiresAt = hours ? Date.now() + (Number(hours) * 3600000) : null;
    keys.unshift({ code, hwid: null, banned: false, expiresAt });
    saveKeys(keys);
    res.json({ ok: true, key: code });
});

app.post('/api/admin/action', (req, res) => {
    if (req.body.secret !== ADMIN_SECRET) return res.status(403).json({ ok: false });
    const { code, type } = req.body;
    let keys = getKeys();
    const idx = keys.findIndex(k => k.code === code);
    if (idx === -1) return res.status(404).json({ ok: false });

    if (type === 'reset') keys[idx].hwid = null;
    if (type === 'ban') keys[idx].banned = !keys[idx].banned;
    if (type === 'delete') keys.splice(idx, 1);

    saveKeys(keys);
    res.json({ ok: true });
});

app.post('/api/admin/maint', (req, res) => {
    if (req.body.secret !== ADMIN_SECRET) return res.status(403).json({ ok: false });
    const { on, message } = req.body;
    const data = { on: !!on, message: message || '', since: on ? Date.now() : 0 };
    fs.writeFileSync(MAINT_FILE, JSON.stringify(data, null, 2));
    res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`REZZX Server running on port ${PORT}`));
