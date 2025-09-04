// server.js - Ultra-secure redirect server
const express = require('express');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('.'));

const sessions = new Map();

const AFFILIATE_LINKS = {
    'premium-tools': 'https://your-actual-affiliate-link-1.com/ref/yourid',
    'business-growth': 'https://your-actual-affiliate-link-2.com/ref/yourid',
    'learning-hub': 'https://your-actual-affiliate-link-3.com/ref/yourid',
    'success-network': 'https://your-actual-affiliate-link-4.com/ref/yourid',
    'free-guides': 'https://your-social-or-affiliate-link-1.com',
    'webinars': 'https://your-social-or-affiliate-link-2.com',
    'community': 'https://your-social-or-affiliate-link-3.com',
    'support': 'https://your-social-or-affiliate-link-4.com',
    'facebook': 'https://facebook.com/yourpage',
    'twitter': 'https://twitter.com/yourhandle',
    'linkedin': 'https://linkedin.com/in/yourprofile',
    'instagram': 'https://instagram.com/yourhandle',
    'youtube': 'https://youtube.com/@yourchannel'
};

function generateSession(destination) {
    const sessionId = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();
    sessions.set(sessionId, { destination, timestamp, used: false });
    setTimeout(() => sessions.delete(sessionId), 5 * 60 * 1000);
    return sessionId;
}

app.post('/api/create-redirect', (req, res) => {
    const { destination } = req.body;
    if (!destination || !AFFILIATE_LINKS[destination]) {
        return res.status(400).json({ error: 'Invalid destination' });
    }
    const sessionId = generateSession(destination);
    res.json({ redirectUrl: `/go/${sessionId}`, expires: Date.now() + 5 * 60 * 1000 });
});

app.get('/go/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const session = sessions.get(sessionId);
    if (!session || session.used || Date.now() - session.timestamp > 5 * 60 * 1000) {
        return res.redirect('/');
    }
    session.used = true;
    const targetUrl = AFFILIATE_LINKS[session.destination];
    setTimeout(() => sessions.delete(sessionId), 1000);
    const delay = Math.random() * 500 + 200;
    setTimeout(() => res.redirect(302, targetUrl), delay);
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
