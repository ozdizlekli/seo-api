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


## 💡 Projenin Amacı

Birçok sitede içerik, sayfa açıldıktan sonra JavaScript ile yüklenir. Düz bir HTTP isteği bu içeriği göremez ve **SEO analizi** eksik sonuç verir. Bu servis sayfayı headless Chrome ile (Puppeteer) açar, içeriğin yüklenmesini bekler ve işlenmiş HTML’i döndürür.

> **🎓 Proje hakkında:** Bu repo, **SEO Checkup (ag-seo-checkup)** çalışmasından önce, dinamik sayfaların nasıl okunacağını öğrenmek ve ön hazırlık yapmak için geliştirdiğim bir öğrenme projesidir. `ag-seo-checkup` içindeki yapıdan bağımsızdır.

## 🎁 Kullanıcıya Ne Sağlar?

| İhtiyaç | Servisin katkısı |
|---|---|
| 🔎 Sayfayı ziyaretçinin gördüğü hâle yakın incelemek | JavaScript çalıştıktan sonraki HTML |
| 📝 Başlık, meta ve içerik denetimi | Analiz araçlarına aktarılabilecek HTML çıktısı |
| 🧩 Sonradan yüklenen bölümleri kaçırmamak | Otomatik kaydırma ve ek bekleme |
| 🔌 Başka projelerde kullanmak | Tek bir `GET` isteğiyle entegrasyon |

**Kimler için?** SEO aracı geliştirenler ve JavaScript ağırlıklı sayfaları incelemek isteyen geliştiriciler.

**Örnek kullanım:** Bir SEO aracı sayfa adresini servise gönderir, dönen HTML’den başlıkları, meta etiketlerini ve yapılandırılmış veriyi okur.


## 🔍 Ne İşe Yarıyor?

`quotes.toscrape.com/js/` sayfasındaki alıntıları JavaScript sonradan ekler. Aynı sayfayı iki yolla isteyip alıntı sayısını karşılaştırdım:

<p align="center">
  <img src="docs/fark.png" alt="Düz istek 0 alıntı, seo-api 10 alıntı döndürüyor" width="80%" />
</p>

| Yöntem | Alıntı sayısı |
|---|:---:|
| Düz `curl` isteği | **0** |
| `seo-api` (gerçek Chrome) | **10** |

### Örnek: SEO özeti

Servisin çıktısı bir SEO aracına girdi olarak kullanılabilir. `examples/ozet.js` işlenmiş HTML'den başlık, meta açıklama, H1, link ve görsel bilgilerini çıkarır:

```bash
node examples/ozet.js https://quotes.toscrape.com/js/
```

<p align="center">
  <img src="docs/ozet.png" alt="examples/ozet.js çıktısı" width="80%" />
</p>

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

## 🛡️ Adres Kontrolü

`file://`, `ftp://`, `localhost` ve özel ağ adresleri engellenir:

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

Bu kontroller temel bir korumadır. Kimlik doğrulama ve hız sınırı yoktur; bu hâliyle internete açık bir sunucuya konulmamalıdır. 
