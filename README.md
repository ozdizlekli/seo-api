<p align="center">
  <img src="docs/banner.svg" alt="SEO Scraper API" width="100%" />
</p>

<p align="center">
  <b>Bir URL verin; sayfa gerçek bir tarayıcıda çalışsın, işlenmiş HTML’i geri alın.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-0f172a?style=flat-square&logo=nodedotjs&logoColor=5FA04E" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-4-0f172a?style=flat-square&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/Puppeteer-21-0f172a?style=flat-square&logo=puppeteer&logoColor=40B5A4" alt="Puppeteer" />
  <img src="https://img.shields.io/badge/Docker-0f172a?style=flat-square&logo=docker&logoColor=2496ED" alt="Docker" />
</p>

---

## 💡 Neden?

Bazı sayfalarda içerik ve widget’lar JavaScript çalıştıktan sonra yüklenir. Düz bir HTTP isteği bunları göremez. Bu servis sayfayı headless Chrome ile açar ve işlenmiş hâlini döndürür.

## ⚙️ Nasıl Çalışır?

```mermaid
flowchart LR
    A([🔗 URL]) --> B[Headless Chrome<br/>sayfayı açar]
    B --> C[Aşağı kaydırır]
    C --> D[2 sn bekler]
    D --> E([📄 İşlenmiş HTML])
```

| Adım | Ayrıntı |
|---|---|
| 🌐 Yükleme | Ağ trafiği yatışana kadar bekler (en fazla 45 sn) |
| 🖱️ Otomatik kaydırma | Geç yüklenen içerikler için yaklaşık 15.000 piksele kadar iner |
| ⏳ Ek bekleme | Widget’ların oturması için 2 saniye |
| 🧹 Temizlik | Her istekten sonra tarayıcıyı kapatır |

## 📡 API

### `GET /scrape?url={adres}`

```bash
curl "http://localhost:3000/scrape?url=https://books.toscrape.com" -o sayfa.html
```

| Durum | Yanıt |
|:---:|---|
| `200` | Sayfanın işlenmiş HTML’i |
| `400` | `url` parametresi eksik |
| `500` | Sayfa açılamadı; hata mesajı JSON olarak döner |

## 🚀 Kurulum

```bash
git clone https://github.com/ozdizlekli/seo-api.git
cd seo-api
npm install
npm start          # http://localhost:3000
```

Port, `PORT` ortam değişkeniyle değiştirilebilir.

<details>
<summary><b>🐳 Docker ile çalıştırma</b></summary>

```bash
docker build -t seo-api .
docker run -p 3000:3000 seo-api
```

</details>

## 🔒 Güvenlik Notu

Servis yerel geliştirme içindir. Kimlik doğrulama, hız sınırı ve adres kontrolü içermez; bu hâliyle internete açılmamalıdır.
