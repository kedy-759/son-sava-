THE LAST WARD — V6
=================

OYUNU AÇMA / YEREL SUNUCU
1. ZIP dosyasını ayrı bir klasöre çıkar.
2. Node.js 18 veya daha yeni bir sürüm kur.
3. Windows'ta START_SERVER.bat dosyasına çift tıkla. Başka bağımlılık yüklemesi gerekmez.
4. Tarayıcıda http://localhost:8080 adresini aç.
5. Sunucunun gerçekten açık olduğunu görmek için http://localhost:8080/healthz adresini aç.
   Beklenen cevapta status=ok, http=true ve websocket=true görünür.

SUNUCU KONTROLÜ
- HTTP statik dosya sunucusu Node.js'in yerleşik modülleriyle çalışır.
- Co-op WebSocket katmanı da sunucu dosyasının içinde yer alır; `ws` npm paketi gerekmez.
- Başlangıçta terminalde THE LAST WARD server READY mesajı görünmelidir.
- `/healthz` uç noktası JSON sağlık yanıtı verir.
- Bu yerel test, sunucuyu kendi bilgisayarında çalıştırır; internette yayınlamaz.

TUŞLAR
W / A / S / D : Hareket
Fare          : Etrafa bakış
E             : Etkileşim / eşya alma / okuma
F             : El feneri
I             : İlk yardım kiti kullan
T             : Telefon görüşmesi / cevap seçenekleri
1 / 2 / 3     : Telefon cevabı seç (arama açıkken)
M             : Detaylı kat planını aç/kapat
Shift         : Koş
Ctrl / C      : Eğil
Esc           : Haritayı kapat / oyun menüsü

YENİ V6 ÖZELLİKLERİ
- Oyuncunun yüklediği The_Final_Footstep.mp3 arka plan müziği olarak döngüde çalar.
- Müzik sesi Ayarlar > Ses kaydırıcısıyla birlikte değişir.
- Eşyalar gerçek sahne yüzeylerine hizalanır; eski sürekli yükselme/bobbing hareketi kaldırıldı.
- Telefon görüşmeleri cevaplara göre farklı dallara geçer ve her bölümde yeni konuşma adımları vardır.
- Haritada bölüm/oda adları, Mert'in yön oku, çıkış ve canavarın konumu/son izi gösterilir.

ÇEVRİM İÇİ CO-OP
- Yerel test: START_SERVER.bat ile sunucuyu aç, sonra çevrim içi menüde varsayılan ws://localhost:8080/ws adresine bağlan.
- Aynı bilgisayarda test için iki farklı tarayıcı profili/penceresi ve aynı oda kodu kullanılabilir.
- İnternetten arkadaşlarınla oynamak için bu Node sunucusunu WebSocket destekleyen bir hostinge dağıt.
- HTTPS arkasında WSS bağlantısı kullan: wss://alanadiniz/ws
- Oda başına en fazla 4 oyuncu desteklenir. Sunucu kendi kendine internette yayınlanmış değildir.
- Hosting ortamında PORT değişkeni otomatik okunur.

GOOGLE CLOUD CHIRP 3 HD (İSTEĞE BAĞLI)
- Co-op/HTTP sunucusu Google paketine bağlı değildir.
- Google Cloud TTS yalnızca ses üretmek istenirse eklenir: `npm install --no-save google-auth-library`
- Google Cloud Text-to-Speech API ve faturalandırma etkin olmalı.
- Yerel bilgisayarda Google Cloud CLI ile `gcloud auth application-default login` çalıştır.
- Kimlik dosyalarını ZIP'e veya tarayıcı JavaScript'ine koyma.
- ADC veya paket yoksa `/api/tts/status` available=false döndürür; oyun co-op sunucusu yine çalışır.

TEKNİK NOTLAR
- Three.js r128 CDN üzerinden yüklenir; 3D oyun için internet bağlantısı gerekir.
- Harita ve çevreler prosedürel 3D geometri/dokular kullanır; gerçek AAA fotogrametri varlığı değildir.
- MP3 dosyası oyunun kullanıcı tarafından sağlanan ana müziğidir; oyuna gömülüdür.

SES KAYITLARI
- Kasetler için paket içindeki assets/audio/tape_01.mp3 ... tape_06.mp3 temiz kayıtları önceliklidir.
- Sunucuda Google Cloud ADC + google-auth-library yapılandırılmışsa Chirp 3 HD önceliklidir.
- MP3 dosyası açılamazsa Türkçe tarayıcı konuşma sesi yedek olarak denenir.
