# Bölme Macerası · v1.0

4. sınıf öğrencileri için Türkçe, statik, mobil uyumlu bölme öğretimi. Üyelik, sunucu, API, takip kodu veya harici kütüphane yoktur.

## İçerik

- 8 konu: eşit paylaştırma, çarpım tablosu, iki basamaklı bölme, kalanlı bölme, üç basamaklı bölme, bölümde sıfır, iki basamaklı bölen, hikâyeli problemler.
- Dikey bölme tahtası, her basamağın bölme–çarpma–çıkarma–indirme adımı.
- İpucu ve cesaretlendirici hata geribildirimi.
- Türkçe sesli anlatım (tarayıcı Web Speech API ve cihazda bulunan sesler).
- Sınırsız rastgele sorular, kendi bölme işlemini girme (1–9999 / 1–99).
- Her konu için en iyi 1–3 yıldız, en fazla 24 toplam; hatalı denemeleri işlem aşamasına göre sayan ilerleme ekranı. Kendi özel işlemleri toplam yıldızı artırmaz.
- LocalStorage ve Service Worker ile yerel kayıt ve çevrimdışı kullanım.

## Hemen çalıştırma

ZIP'i aç. `index.html` dosyasına çift tıkla. Bu yöntem uygulama içeriğini çalıştırır, ancak file:// adresinde PWA kurulum ve Service Worker devre dışıdır; yerel depolama tarayıcıya göre değişebilir.

Gerçek PWA testi için dosyaların bulunduğu klasörde (Python kuruluysa) komut çalıştır:
```bash
python -m http.server 8000
```
Windows'ta alternatif: `py -m http.server 8000`. Ardından Chrome/Edge üzerinden http://localhost:8000 aç. “Çevrimdışı kullanıma hazır” ibaresini bekle. Tarayıcıda geliştirici araçları → Application → Service Workers / Offline ile çevrimdışı yenilemeyi test edebilirsin. HTTP üzerinden uzak IP ile kullanımda Service Worker çalışmayabilir; localhost ve HTTPS güvenli bağlamdır.

## GitHub Pages ile ücretsiz yayın (henüz yayınlanmadı)

GitHub Free'de Pages, herkese açık depolarda kullanılabilir. Yayınlanan site ziyaretçilere açık olur. Kişisel bilgi veya gerçek öğrenci kayıtlarını depoya ekleme. Bu paket örnek bir uygulamadır, hiçbir öğrenci adı içermez.

1. GitHub hesabında yeni bir depo oluştur (ör. `bolme-macerasi`), yayınlamaya hazır olduğunda Public seç.
2. ZIP'i aç ve **içinden çıkan dosyaları** doğrudan depo köküne yükle (index.html, style.css, app.js, manifest.webmanifest, sw.js, icons/, .nojekyll). ZIP dosyasının kendisini yüklemek yeterli olmaz. .nojekyll gizli dosya olduğundan göründüğünü kontrol et.
3. Deponun Settings → Pages bölümüne geç.
4. Build and deployment → Source: Deploy from a branch.
5. Branch: main; Folder: /(root), Save.
6. GitHub Actions dağıtımı bittikten sonra aynı sayfadan verilen HTTPS adresini aç. Genellikle https://KULLANICIADI.github.io/bolme-macerasi/ biçimindedir.
7. İlk yüklemede “Çevrimdışı kullanıma hazır” ibaresini bekle.

Resmî belgeler: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Kurulum

- Android / Chrome: tarayıcı menüsü → Uygulamayı yükle veya Ana ekrana ekle.
- iPhone / Safari: Paylaş → Ana Ekrana Ekle.
- Windows / Edge veya Chrome: tarayıcının uygulama yükleme seçeneği.

Sesli anlatım cihazın Türkçe konuşma sesine bağlıdır; internet olmadan ses kullanılamayabilir. Matematik işlemleri, soru üretimi ve yerel kayıt harici servise ihtiyaç duymaz. İlerleme cihaz/tarayıcı bazındadır ve tarayıcı verileri silindiğinde kaybolur. “İlerlemeyi sıfırla” yalnızca bu uygulamanın yerel kaydını siler. Uygulama geliştiricisinin sunucusuna öğrenci bilgisi aktarılmaz; işletim sisteminin konuşma motoru kendi özelliklerine göre çevrimiçi ses kullanabilir.

## Kaynak kodu ve geliştirme

- index.html: uygulama kabuğu
- style.css: responsive tasarım
- app.js: konu tanımları, soru üretimi, dikey bölme, geri bildirim, yıldızlar, ses
- sw.js: Service Worker (yeni sürümde CACHE adını artır)
- manifest.webmanifest ve icons/: PWA meta verileri
- tests/math.test.cjs: Node.js ile matematik motoru testi (`node tests/math.test.cjs`)

İlk sürümde otomatik uyarlama yalnızca hata aşamasına göre alıştırma önerir. MEB müfredatının eksiksiz kapsandığı iddiası yoktur. Fiziksel Android/iPhone üzerinde kurulum ve ses doğrulaması yapılmamıştır.
