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
| `400` | `url` eksik, geçersiz, `http/https` dışı veya engellenen (yerel/özel ağ) adres |
| `500` | Sayfa açılamadı; hata mesajı JSON olarak döner |

## 📸 Çalışırken

**Gerçek bir siteden alınan çıktı.** Aşağıda `books.toscrape.com` için dönen HTML tarayıcıda açılmıştır. Servis yalnızca HTML döndürür; CSS ve görseller yüklenmediği için sayfa sade görünür, içerik (menü, kategoriler) eksiksiz gelir.

<p align="center">
  <img src="docs/ornek-cikti.png" alt="books.toscrape.com için dönen HTML, tarayıcıda açılmış" width="70%" />
</p>

**JavaScript ile sonradan yüklenen içerik.** Düz HTTP isteği `Yükleniyor…` metnini görür; `seo-api` ise JavaScript çalıştıktan sonraki hâli döndürür (yerel bir demo sayfasıyla denenmiştir).

<p align="center">
  <img src="docs/dinamik-icerik.png" alt="Düz istek ile seo-api çıktısı karşılaştırması" width="100%" />
</p>

**Adres kontrolü.** `file://`, `ftp://`, `localhost` ve özel ağ adresleri engellenir.

<p align="center">
  <img src="docs/guvenlik-kontrolu.png" alt="Engellenen adresler için HTTP 400 yanıtları" width="100%" />
</p>

## 🚀 Kurulum

```bash
git clone https://github.com/ozdizlekli/seo-api.git
cd seo-api
npm install
npm start          # http://localhost:3000
```

Port, `PORT` ortam değişkeniyle değiştirilebilir.

> **🍎 Mac (Apple Silicon) notu:** Puppeteer'ın indirdiği Chrome bazı M1/M2/M3 kurulumlarında açılmayabilir (Rosetta uyarıları, `Failed to launch the browser process`). Bilgisayarda kurulu Chrome'u kullanmak sorunu çözer:
>
> ```bash
> PUPPETEER_EXECUTABLE_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm start
> ```

| Ortam değişkeni | Açıklama |
|---|---|
| `PORT` | Dinlenecek port (varsayılan `3000`) |
| `PUPPETEER_EXECUTABLE_PATH` | Kullanılacak Chrome/Chromium yolu |
| `ALLOW_PRIVATE=1` | Yerel/özel ağ adreslerinin taranmasına izin verir (yalnızca yerel geliştirme için) |

<details>
<summary><b>🐳 Docker ile çalıştırma</b></summary>

```bash
docker build -t seo-api .
docker run -p 3000:3000 seo-api
```

</details>

## 🔒 Güvenlik Notu

Servis her istekte gelen adresi doğrular:

- Yalnızca `http` ve `https` kabul edilir (`file://` gibi şemalar reddedilir).
- Alan adı çözümlenir; `localhost`, özel ağ (`10.x`, `172.16–31.x`, `192.168.x`), link-local (`169.254.x`, bulut metadata adresi) ve benzeri adresler engellenir.
- Yönlendirmeler ve sayfanın yaptığı alt istekler de aynı kontrolden geçer.

Bu kontroller temel bir korumadır. Kimlik doğrulama ve hız sınırı yoktur; bu hâliyle internete açık bir sunucuya konulmamalıdır. Docker imajı da aynı kodu çalıştırır, ancak Docker ile çalıştırma bu sürümde yeniden denenmemiştir.
