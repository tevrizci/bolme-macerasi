# Öğrenmeyi Seviyorum · v3.1

4. sınıf öğrencileri için Türkçe, statik, mobil uyumlu öğrenme uygulaması.
Canlı uygulama: https://tevrizci.github.io/bolme-macerasi/

## v3.1 yenilikleri

- 2026–2027 eğitim yılı 4. sınıf programı esas alınmıştır. MEB'in kademeli geçiş duyurusuna göre bu yılda yeni Türkiye Yüzyılı Maarif Modeli ilkokul 1–3. sınıflarda uygulanır; 4. sınıfta önceki öğretim programı sürmektedir.
- 29 konu/ünite, 173 özgün soru: Türkçe 40, matematik 35, fen 49, sosyal 49. Her konu testi havuzdan 5, karışık test 10 soru seçer. Türkçe metin soruları özgün kısa metinler içerir.
- Önceki 12 matematik alıştırması ve dünya keşfi korunur. Matematik testlerinin ve Türkçe testlerinin sonuçları veli paneline kaydedilir.
- iPhone/iPad'de Türkçe görsel kurulum rehberi; destekleyen Chromium tarayıcılarında yerel kurulum istemi; kurulu modda yükleme düğmesi gizlenir. İlk kurulum önerisi kapatılabilir. iOS kurulumunun son adımları kullanıcı tarafından yapılır.
- MEB program bağlantıları: [data/SOURCES.md](data/SOURCES.md). Özgün yardımcı alıştırmalar; resmî MEB materyali veya tüm kazanımları kapsayan ders kitabı değildir.

## v3.0 yenilikleri

- 7 Fen Bilimleri ve 7 Sosyal Bilgiler konusu; 70 özgün çoktan seçmeli soru, 5 soruluk konu ve 10 soruluk karışık testler, açıklamalı cevaplar.
- Dünya keşfi: döndürülebilir, yakınlaştırılabilir küresel harita; 250 ülke/bölge kartı ve yaklaşık 177 sınır geometrisi. Küçük bölgeler arama listesinden de seçilebilir. Harita eğitim amaçlıdır.
- Başkent, kıta, yüzölçümü, bayrak ve kısa keşif notları; cihaz destekliyorsa Türkçe sesli okuma.
- Veli panelinde ders sonuçları ve keşfedilen yerler; önceki matematik kayıtları ve veri anahtarı korunur.
- Yeni içerik ve yerel harita kütüphaneleri çevrimdışı önbelleğe dahildir.

## v2.0 özellikleri

- İlk sürümdeki sekiz bölme konusu ve dikey bölme motoru korundu.
- Toplama, çıkarma, çarpma ve eksik sayıyı bulma konuları eklendi (12 konu, 36 yıldız).
- Veli paneli: bugün, 7 gün, 30 gün raporları; konu gelişimi, hata analizi, son alıştırmalar, konu önerisi, isteğe bağlı günlük hedef.
- JSON yedekleme ve içe aktarma, CSV rapor dışa aktarma.
- Önbellek sürümleme ve uygulama içi güncelleme bildirimi; görünür sayfa tekrar açıldığında Service Worker güncelleme kontrolü.
- Paylaştırma etkinliği, tüm sayfayı yeniden çizmeden ilgili bileşenleri günceller. Sürüm numaralı CSS/JS ve tutarlı çevrimdışı uygulama kabuğu.
- v1 yerel kayıt anahtarı korunur; v2 geçişi eski yıldızları, hata sayılarını ve tamamlanan soruları taşır. Eski sürüm süre ölçmediği için bu alan boş kalır.

## Kullanım

Telefondan HTTPS adresini aç ve Chrome veya Safari'nin Ana Ekrana Ekle seçeneğini kullan. Çevrimdışı çalışmaya hazır mesajından sonra alıştırmalar internet bağlantısı olmadan çalışabilir. Türkçe sesli anlatım cihaz ve tarayıcı konuşma motoruna bağlıdır.

Veli paneli alt menüde bulunur. Veriler aynı cihazda yerel olarak tutulur. Diğer cihazda görmek için JSON yedek indir ve ikinci cihazın veli panelinde içe aktar; içe aktarma önceki yerel kaydın yerine geçer. Yedek dosyaları kişiseldir, GitHub'a veya kamusal depoya yüklenmemelidir. Veli paneli güvenli kimlik doğrulama veya otomatik uzak eşitleme sağlamaz. Raporlar son 500 tamamlanan soru ile sınırlıdır; hata sayaçları tüm zamanları gösterir. Aktif süre tahmini etkileşimler arasındaki süreyi 60 saniyeyle sınırlayarak hesaplar.

## Geliştirme

Düz HTML, CSS, JavaScript; backend, uzak veri tabanı veya çalışma anında dış API bağımlılığı yoktur. Harita kütüphaneleri yerel olarak dağıtılır. Kaynaklar ve lisanslar: [data/SOURCES.md](data/SOURCES.md). İşlem kayıtları tarayıcıda yereldir. Yerel test için depo kökünde `python -m http.server 8000`, ardından http://localhost:8000 adresini aç. Matematik motoru ve veri geçişi testleri: `node tests/math.test.cjs` ve `node tests/education.test.cjs`.

GitHub Pages kaynağı main dalı, /(root) klasörüdür. Yeni sürümde manifest adını, index.html içindeki CSS/JS sürüm sorgularını, app.js VERSION değerini ve sw.js CACHE/ASSETS değerlerini tutarlı şekilde güncelle. `sw.js` dosyasının yolu sabit kalmalı.

Fiziksel iOS/Android'de işletim sisteminin ana ekran adı güncellemesi, çevrimdışı kullanım ve konuşma sesi ayrıca test edilmelidir. Cihazda tarayıcı veya uygulama verisini silmek ilerlemeyi de siler.
