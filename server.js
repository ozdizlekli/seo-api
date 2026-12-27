const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors');
const dns = require('dns').promises;
const net = require('net');


// ---------- Adres güvenliği (SSRF / yerel dosya okuma koruması) ----------
// Yalnızca http/https kabul edilir; localhost, özel ağ ve link-local adresleri engellenir.
// Geliştirirken yerel bir siteyi taramak gerekirse: ALLOW_PRIVATE=1 npm start
const ALLOW_PRIVATE = process.env.ALLOW_PRIVATE === '1';

function isPrivateIp(ip) {
    if (net.isIPv6(ip)) {
        const v = ip.toLowerCase();
        if (v.startsWith('::ffff:')) return isPrivateIp(v.slice(7));
        return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe8') ||
               v.startsWith('fe9') || v.startsWith('fea') || v.startsWith('feb');
    }
    const [a, b] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 ||
           (a === 169 && b === 254) ||
           (a === 172 && b >= 16 && b <= 31) ||
           (a === 192 && b === 168) ||
           (a === 100 && b >= 64 && b <= 127);
}

const hostCache = new Map();
async function assertPublicHost(hostname) {
    const host = hostname.replace(/^\[|\]$/g, '');
    if (hostCache.has(host)) return hostCache.get(host);
    const check = (async () => {
        const ips = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map(r => r.address);
        if (ips.length === 0 || ips.some(isPrivateIp)) throw new Error('Bu adrese erişime izin verilmiyor.');
    })();
    hostCache.set(host, check);
    return check;
}

async function validateUrl(raw) {
    let u;
    try { u = new URL(raw); } catch { throw new Error('Geçersiz adres.'); }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
        throw new Error('Yalnızca http ve https adresleri desteklenir.');
    }
    if (!ALLOW_PRIVATE) await assertPublicHost(u.hostname);
    return u.href;
}

const app = express();
app.use(cors());

app.get('/scrape', async (req, res) => {
    const targetUrl = req.query.url;
    if (!targetUrl) {
        return res.status(400).json({ error: "Lütfen bir ?url= parametresi gönderin." });
    }

    let safeUrl;
    try {
        safeUrl = await validateUrl(targetUrl);
    } catch (e) {
        return res.status(400).json({ error: e.message });
    }

    let browser = null;
    try {
        // Sunucu ortamı için özel Puppeteer ayarları
        browser = await puppeteer.launch({
            headless: "new",
            executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        });

        const page = await browser.newPage();

        // Yönlendirmeler ve alt istekler dahil her isteği denetle
        await page.setRequestInterception(true);
        page.on('request', async (request) => {
            try {
                const u = new URL(request.url());
                if (u.protocol === 'data:' || u.protocol === 'blob:' || u.protocol === 'about:') return request.continue();
                await validateUrl(request.url());
                request.continue();
            } catch {
                request.abort('blockedbyclient');
            }
        });
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36');
        await page.setViewport({ width: 1366, height: 768 });

        // Sayfaya git ve ağ trafiğinin durmasını bekle
        await page.goto(safeUrl, { waitUntil: 'networkidle2', timeout: 45000 });

        // JS widget'ları ve resimleri yüklemek için sayfayı yavaşça aşağı kaydır (Auto-Scroll)
        await page.evaluate(async () => {
            await new Promise((resolve) => {
                let totalHeight = 0;
                const distance = 500;
                const timer = setInterval(() => {
                    window.scrollBy(0, distance);
                    totalHeight += distance;
                    if (totalHeight >= document.body.scrollHeight || totalHeight > 15000) {
                        clearInterval(timer);
                        resolve();
                    }
                }, 200);
            });
        });

        // Widgetların (Google Yorumları vs.) tam oturması için ekstra 2 saniye bekle
        await new Promise(r => setTimeout(r, 2000));

        // Render edilmiş ve tüm JS'leri çalışmış HTML'i al
        const html = await page.content();
        res.send(html);

    } catch (err) {
        console.error("Scraping Hatası:", err);
        res.status(500).json({ error: err.message });
    } finally {
        if (browser) await browser.close();
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SEO API ${PORT} portunda çalışıyor!`));