// Kullanım: node examples/ozet.js https://quotes.toscrape.com/js/
// seo-api'den işlenmiş HTML'i alır ve temel SEO bilgilerini özetler. (Node 18+, ek paket gerekmez)
const hedef = process.argv[2];
const api = process.env.API || 'http://localhost:3000';

if (!hedef) {
    console.error('Kullanım: node examples/ozet.js <adres>');
    process.exit(1);
}

const temizle = (s) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

(async () => {
    const yanit = await fetch(`${api}/scrape?url=${encodeURIComponent(hedef)}`);
    if (!yanit.ok) {
        console.error('Hata:', (await yanit.text()));
        process.exit(1);
    }
    const html = await yanit.text();

    const baslik = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
    const meta = (html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i) || [])[1];
    const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => temizle(m[1]));
    const h2 = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].length;
    const linkler = [...html.matchAll(/<a\s[^>]*href=["']([^"']+)["']/gi)].length;
    const resimler = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
    const altsiz = resimler.filter((t) => !/\balt=["'][^"']+["']/i.test(t)).length;
    const govde = (html.match(/<body[\s\S]*<\/body>/i) || [''])[0]
        .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ');
    const kelime = temizle(govde).split(' ').filter(Boolean).length;

    console.log(`Adres            : ${hedef}`);
    console.log(`Title            : ${baslik ? temizle(baslik) : '(yok)'}`);
    console.log(`Meta description : ${meta || '(yok)'}`);
    console.log(`H1               : ${h1.length ? h1.join(' | ') : '(yok)'}  (${h1.length} adet)`);
    console.log(`H2 sayısı        : ${h2}`);
    console.log(`Link sayısı      : ${linkler}`);
    console.log(`Görsel           : ${resimler.length} (alt metni eksik: ${altsiz})`);
    console.log(`Kelime sayısı    : ${kelime}`);
})().catch((e) => {
    console.error('Servise ulaşılamadı. seo-api çalışıyor mu?', e.message);
    process.exit(1);
});
