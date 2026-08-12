const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors');

const app = express();
app.use(cors());

app.get('/scrape', async (req, res) => {
    const targetUrl = req.query.url;
    if (!targetUrl) {
        return res.status(400).json({ error: "Lütfen bir ?url= parametresi gönderin." });
    }

    let browser = null;
    try {
        // Sunucu ortamı için özel Puppeteer ayarları
        browser = await puppeteer.launch({
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        });

        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36');
        await page.setViewport({ width: 1366, height: 768 });

        // Sayfaya git ve ağ trafiğinin durmasını bekle
        await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 45000 });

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