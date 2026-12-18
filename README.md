# FitizBaby

FitizBaby, gıda ürünlerinin içeriklerini ve besin değerlerini incelemeyi, ürünleri karşılaştırmayı ve günlük beslenmeyi takip etmeyi kolaylaştırmak amacıyla geliştirilen bir web uygulamasıdır. Aynı zamanda arayüz geliştirme, ürün tasarımı ve uygulama testlerini öğrenmek için yürüttüğüm kişisel bir projedir.

Proje geliştirme aşamasındadır. Kaynak kod [FitizBaby GitHub deposunda](https://github.com/huseyin-akkaya/FitizBaby) herkese açıktır; site henüz yayımlanmamıştır. Bu README, bu deponun mevcut kodlarını esas alır.

## Mevcut Özellikler

- Ürünleri listeleme, ürün adı ve marka üzerinden arama.
- Ayrı kategoriler sayfası ve kategoriye göre ürün filtreleme.
- Çoklu marka seçimi, marka arama, kalori ve protein aralığı filtreleri, filtreleri sıfırlama.
- Besin değerlerine ve ürün adına göre sıralama; kart ve yatay liste görünümü.
- Ürün adı, marka, kategori, besin değerleri, içerik, alerjen, kaynak bağlantısı ve isteğe bağlı görsel ile ürün ekleme. Bilinmeyen besin değerleri boş bırakılabilir; girilen değerlerde temel tutarlılık kontrolleri yapılır.
- Ürün detayları, favorilere ekleme ve favorileri görüntüleme.
- İki ila dört ürünü besin değerleri, içerik ve alerjen bilgileriyle karşılaştırma. Farklı kategori ve ölçü birimleri için uyarılar, açıklanabilir puanlama ve beraberlik desteği.
- İçerik Pusulası: ürün kartında ve ürün adının yanında kısa özet; genel bakış, daha az şeker, daha az tuz veya protein/lif odağına göre en fazla üç başlık. Diğer dikkat noktaları, açıklamalar ve resmî kaynaklar isteğe bağlı açılır. Odak seçimi gösterim sırasını değiştirir; kişisel sağlık değerlendirmesi değildir. Ürün etiketine göre oluşturulan, kaynak bağlantıları içeren genel fayda ve olası risk açıklamaları. Bu bilgiler kişisel tıbbi değerlendirme değildir; kullanıcı tarafından eklenen veriler bağımsız doğrulanmış sayılmaz.
- İçerik özetinde tüketim miktarı seçimi: doğrulanmış 32/33 g servisler ve 55 g paket örneği; diğer ürünlerde elle miktar veya mevcut paket kısayolları. Besin gramları seçilen miktara göre hesaplanır. 100 g/ml sınıflaması ayrı etiket referansı olarak korunur; küçük porsiyon alerjen/PKU uyarılarını kaldırmaz. Hesap eklenen süt gibi başka gıdaları kapsamaz ve kişisel güvenli miktar belirlemez.
- Günlük makro takip ekranında ürünleri öğünlere ekleme, miktarlarını değiştirme, öğün kayıtlarından çıkarma ve toplamları izleme.
- Küçük ekranlara uyarlanan sayfa düzenleri ve mobil menü.
- Orijinal çizgi roman banner’ı, beyaz/zinc zemin, yeşil vurgu ve sistem sans-serif yazı ailesiyle kaydırmayla ilerleyen ana sayfa anlatımı: etiket, karşılaştırma ve günlük plan sahneleri. Anlatım adımları düğmelerle ve klavyeyle gezilebilir. Hareket durdurulabilir; cihazın azaltılmış hareket tercihi uygulanır. Görseller temsili olarak işaretlenir.

**Ürün düzenleme ve silme:** Giriş yapan kullanıcı kendi ürünlerini ürün detayından düzenleyip onaylayarak silebilir. Hazır katalogdaki ürünler değiştirilemez. Misafir ürünlerini düzenlemek için önce Hesabım ekranından aktarmak gerekir. Silinen ürün tekrar aktarımda geri gelmez; tarayıcıdaki kaynak kopya korunur. Yeni öğünlerde besin değerleri kaydedilir; ürün sonradan değişse veya silinse bile bu değerler korunur. Eski kayıtlarda ilk günün etiket değerleri bilinmiyorsa aktarım anındaki değerler tahmini aktarım olarak işaretlenir; bulunamayan ürünlerin miktarları korunur ve toplamın eksik olduğu belirtilir.

## Veriler Nasıl Saklanıyor?

Hazır ürün kataloğu proje dosyalarında bulunur. Misafir ürünleri, favorileri, profil, beslenme planı ve günlük takip kayıtları tarayıcının `localStorage` alanında saklanır. Giriş yaparak kaydedilen veya açıkça aktarılan ürünler, favoriler, profil, plan ve günlük kayıtlar PostgreSQL veritabanındadır. Hesapta beslenme değişiklikleri taslak olarak tutulur; ilgili sayfadaki kaydet düğmesiyle sunucuya gönderilir. Hesaptaki ürünler başka kullanıcılara açık değildir; ortak katalogdan ayrı tutulur.

- Site veya tarayıcı kapatılıp açıldığında kayıtlar normal koşullarda korunur.
- Yerel kayıtlar farklı tarayıcılar arasında senkronize edilmez. Kaydedilmiş hesap verilerine aynı hesapla başka tarayıcıdan erişilebilir. Açık sayfadaki veriyi güncellemek için yenileme gerekir; beslenme taslakları onay alınmadan sunucu verisiyle değiştirilmez.
- Kayıt alanı site adresine bağlıdır; alan adı, protokol veya port değişirse farklı bir kayıt alanı kullanılır.
- Site verilerinin temizlenmesi yerel kayıtları silebilir. Kaydedilmiş hesap verileri sunucuda kalır; diğer yerel kayıtlar için otomatik yedekleme yoktur. PostgreSQL için şifreli, elle başlatılan ve ayrı geçici veritabanında geri yüklenerek doğrulanan yedekleme aracı vardır; [yedekleme kılavuzuna](BACKUPS.md) bakın.

## Geliştirme Aşamasındaki Bölümler

- **Yapay zekâ asistanı:** Kısmen çalışan bir prototiptir. Mevcut kod, mesajdaki anahtar kelimeleri ve katalog eşleşmelerini kullanarak hazır yanıtlar üretir; harici bir yapay zekâ modeli veya API bağlantısı bulunmaz. Geliştirmesi tamamlanmamıştır.
- **Beslenme planı:** Kalori ve makro hesaplama, hedefleri özelleştirme, üç/dört/beş öğün seçimi ve örnek tarif alternatifleri vardır. Bölümün geliştirmesi tamamlanmamıştır. Hesaplanan ihtiyaçlar ve tarif değerleri yaklaşık tahminlerdir.
- **Kullanıcı girişi ve kayıt:** Express/PostgreSQL tabanlı yerel hesap ve oturum akışı eklendi. Veritabanı kurulumu sonrasında kayıt, giriş, hesap ekranı ve çıkış kullanılabilir. E-posta doğrulama ve parola sıfırlama yerel deneme olarak çalışır. Resend Free tek alıcılı test entegrasyonu vardır; gerçek gönderim için kullanıcının özel anahtar kurulumu gerekir. Alan adı doğrulaması ve üretime açılma hazırlıkları tamamlanmadı.
- **Katalog yönetimi:** Kendi hesap ürününü ekleme/düzenleme/silme ve tarayıcıdan aktarım çalışır. Herkese açık ortak katalog için moderasyon henüz yoktur.
- **Sunucu ve yayımlama:** Hesap ve oturum sunucusu yerel geliştirme için hazırlandı. Şifreli yerel veritabanı yedekleme ve geçici hedefte geri yükleme doğrulaması eklendi. Genel kullanıma açık e-posta gönderimi, üretimde doğrulama zorunluluğu, zamanlanmış/uzak yedekleme, gerçek kurtarma geçişi ve sitenin yayımlanması sonraki aşamalardır.

## Kullanılan Teknolojiler

- **JavaScript ve JSX:** Uygulama kodları.
- **React 19 ve React DOM:** Bileşenler ve arayüz durumu.
- **Express 5, PostgreSQL ve pg:** API, hesap ve oturum kayıtları.
- **Sharp:** Ürün görsellerini sunucuda doğrulama, küçültme ve yeniden kodlama.
- **Argon2id:** Parola hash işlemi.
- **Helmet, express-rate-limit ve Zod:** HTTP başlıkları, istek sınırlama ve sunucu doğrulaması.
- **Vite 8:** Yerel geliştirme ve üretim derlemesi.
- **Tailwind CSS 4:** Stil ve farklı ekran boyutlarına uyum.
- **React Router DOM 7:** Sayfalar arası yönlendirme.
- **Web Storage API (`localStorage`):** Tarayıcıda yerel veri saklama.
- **ESLint:** Kod denetimi.
- **Git ve GitHub:** Sürüm takibi ve kaynak kod paylaşımı.

Ön yüze Express API ve PostgreSQL hesap/oturum altyapısı eklendi. Kurulum adımları aşağıdadır. Kaydedilmiş hesap verileri PostgreSQL veritabanındadır; misafir kayıtları localStorage kullanır. Kaydedilmemiş hesap taslakları yalnızca açık sekmenin belleğindedir; sayfa kapanırsa kaybolabilir. Tarayıcı, taslak varken sayfadan ayrılmadan önce uyarı gösterebilir.

## Kurulum ve Çalıştırma

Node.js 22.12 veya üzeri, npm ve Git kurulu olmalıdır.

```bash
git clone https://github.com/huseyin-akkaya/FitizBaby.git
cd FitizBaby
npm install
npm run dev
```

Vite'ın terminalde gösterdiği yerel adresi tarayıcıda açın. Mevcut proje klasörünüz varsa klonlama adımını atlayıp komutları o klasörde çalıştırabilirsiniz.

Üretim dosyalarını oluşturmak için:

```bash
npm run build
```

Oluşturulan sürümü yerel olarak önizlemek için:

```bash
npm run preview
```

Kod denetimi için:

```bash
npm run lint
```

Derleme veya yerel önizleme, sitenin internette yayımlandığı anlamına gelmez.

## Hesaba Bağlı Favoriler

Giriş yapan kullanıcının favorileri PostgreSQL'de kendi hesabına kaydedilir. Misafir favorileri tarayıcıda kalır. Hesabım ekranındaki aktarım düğmesi bu kayıtları hesap favorileriyle birleştirir; yerel kayıtları silmez ve tekrar aktarım kopya oluşturmaz. Diğer cihazda güncel liste için sayfayı yenileyin.

Profil, beslenme planı ve günlük kayıtlar ayrı hesap kayıtlarıdır; misafir verileri seçilerek ayrıca aktarılır. Özel ürünün favorisiyle birlikte içeriğini de Hesabım ekranından aktarmak gerekir; yalnızca favori kimliğini aktarmak ürün içeriğini taşımaz. Mevcut kurulumu güncellemek için `npm run db:migrate` çalıştırın; kurulum komutunu tekrar çalıştırmayın.

## Hesaba Bağlı Ürünler

Hesabım ekranında “Tarayıcı ürünlerini hesabıma aktar” seçeneği vardır. Aktarım tek tek ilerler; kısmen tamamlanırsa başarılı kayıtlar kalır ve hata gösterilir. Yeniden aktarım kopya oluşturmaz, hesapta düzenlenen ürünü ezmez ve silinen ürünü geri getirmez. Kaynak tarayıcı kayıtları silinmez. Aynı hesabın sekmeleri arasında değişiklik bildirimi ve pencereye dönüşte yenileme vardır; başka cihazda güncel liste için sayfayı yenileyin.

Hesap başına 100 etkin ürün ve silinen kimliklerle birlikte 500 ürün sınırı vardır. Görseller PNG/JPEG/WebP, en fazla 600 KB ve 16 milyon piksel olabilir. Sunucu görseli gerçekten açıp en fazla 800×800 WebP olarak yeniden oluşturur; ek görsel bilgilerini temizler. Yerel geliştirmede görseller veritabanında, hesap denetimli adresten sunulur. Harici görsel URL'leri hesaba aktarılmaz; eski kayıtta böyle bir URL varsa aktarım hata gösterir ve kaynağı korur. Ortak kataloğa yayın ve bulut görsel depolaması henüz yoktur.

## Hesaba Bağlı Beslenme Kayıtları

Hesabım ekranında aktarılacak asistan hedef profili, vücut bilgileri/plan, günlük hedefler ve tarihli öğünler tek tek seçilir. Aktarım kaynak kayıtları silmez, mevcut hesap kayıtlarını ezmez ve tekrarlandığında çoğaltmaz. Kısmi hata durumunda başarılı aktarımlar kalır; kalan kayıtlar yeniden denenebilir. Özel ürünler önce ürün aktarımıyla taşınmalıdır.

Plan ve günlük takip sayfalarındaki “Hesabıma kaydet” düğmesi değişiklikleri gönderir. Asistanın “Hedeflerimi kaydet” düğmesi de sunucu onayını bekler. Diğer sekmede daha yeni kayıt varsa eski taslak reddedilir ve korunur; sunucudaki sürüme dönmek için taslağı bırakma onayı istenir. Asistan hedefleri, plan hedefleri ve günlük takip hedefleri birbirinden ayrıdır; otomatik olarak birbirlerinin üzerine yazılmaz.

Günlük takipte tarih seçilebilir. Yeni öğünlerin etiket adı, referans ölçüsü ve kalori/protein/karbonhidrat/yağ değerleri kayıt sırasında tutulur. Ürün düzenleme veya silme geçmiş öğün değerlerini değiştirmez. Eski tarayıcı aktarımında kesin geçmiş etiket bulunamazsa güncel değerler veya kullanıcı beyanı açıkça işaretlenir; değer bulunamazsa uydurulmaz ve toplam eksik gösterilir. Sıfırlanmış hesap planı veya boşaltılmış gün tekrar aktarımda geri gelmez.

Her hesap için en fazla 3660 günlük kayıt, gün başına 100 öğün ürünü sınırı vardır. Misafir kaydı yeni biçimde ilk kez değiştirilirken önceki ham veri `fitizbaby.backup.before-nutrition-v2.` önekiyle aynı tarayıcıda saklanır. Bu yerel koruma, sunucu yedeği değildir ve site verileriyle birlikte silinebilir. Hesap verileri aşağıdaki dışa aktarma akışıyla indirilebilir. Otomatik bulut yedeği, dosyadan geri yükleme ve üretim gizlilik süreçleri henüz tamamlanmadı.

## Hesap verilerini indirme ve hesap silme

Hesabım → **Verilerim ve hesabım** bölümünde güncel parolayla indirme hazırlanır. İki dakika geçerli, tek kullanımlık bağlantı; profil, özel ürün ve görseller, favoriler, plan ve günlük kayıtları `.json.gz` biçiminde indirir. Parola özetleri, oturumlar, güvenlik bağlantıları ve gizli anahtarlar dışa aktarılmaz. Dosya sıkıştırılmıştır, **şifrelenmiş değildir**; kişisel beslenme bilgilerini içerir ve güvenli saklanmalıdır. Dosyayı uygulamaya otomatik geri yükleme henüz yoktur.

Hesap silmek için güncel parola ve `HESABIMI SIL` onayı gerekir. Hesap ve bağlı veriler etkin veritabanından kaldırılır; açık oturumlar ve bekleyen güvenlik bağlantıları geçersiz olur. Bu işlem geri alınamaz. Aynı adrese ait yerel deneme iletileri de temizlenmeye çalışılır; başarısız temizlik ayrıca bildirilir. Diğer hesaplar ve tarayıcıdaki misafir kayıtları korunur.

Önceden indirilen dosyalar, varsa ayrı veritabanı yedekleri, ortak uygulama ayarları ve e-posta sağlayıcısının kayıtları bu işlemle silinmez. Başlamış bir e-posta geri çağrılamayabilir; bağlantısı silme sonrasında çalışmaz. Bu işlev tek başına tamamlanmış bir üretim veri saklama veya mevzuat uyumu süreci değildir.

## Yerel E-posta Doğrulama ve Parola Sıfırlama

Varsayılan yerel mod dışarıya e-posta göndermez. İsteğe bağlı Resend Free test kurulumu aşağıdadır; özel anahtar kurulmadan bu mod etkinleşmez. Geliştirmede `MAIL_MODE=local` kullanılır; deneme bağlantıları proje içindeki korumalı `.local-mail/` klasörüne yazılır. Windows erişimi mevcut kullanıcı, SYSTEM ve yöneticilerle sınırlıdır. Klasör Git dışında tutulur ve Vite üzerinden sunulması engellenir.

1. Hesabım ekranında “Doğrulama bağlantısı hazırla” düğmesini kullanın. Parola sıfırlamak için giriş ekranındaki “Parolamı unuttum” bağlantısını açın.
2. Proje terminalinde `npm run mail:local` çalıştırın. Komut son 10 yerel deneme iletisini gösterir.
3. İlgili bağlantıyı kendi tarayıcınızda açın ve ekrandan onaylayın. Bağlantıları/deneme dosyalarını paylaşmayın.

Doğrulama bağlantısı 24 saat, sıfırlama bağlantısı 30 dakika geçerlidir; tek kullanımlıktır. Yeni bağlantı hazırlanırsa aynı amaçtaki önceki bağlantı iptal edilir. Alıcı başına en az 60 saniye ara ve amaç başına saatte 5 bağlantı sınırı vardır. Parola sıfırlama, hesabın tüm oturumlarını ve bekleyen bağlantılarını iptal eder; ürün/beslenme verilerini silmez. Yeni parola 15–128 karakter olmalıdır.

Bağlantının gizli kısmı URL fragment'ında taşınır, sayfa açılınca adres çubuğundan kaldırılır. Yalnızca açmak işlemi tamamlamaz; kullanıcı onayı gerekir. Veritabanında bağlantı belirtecinin yalnızca SHA-256 özeti saklanır. Yerel ileti dosyası bağlantıyı içerdiği için gizlidir. Ekran yenilenirse bağlantının yeniden açılması gerekebilir.

Deneme sonucu görünen doğrulama durumu gerçek e-posta sahipliğinin kanıtı değildir. Bu aşamada doğrulama hesap erişiminin ön koşulu değildir. Üretimde yerel kutu açılmaz; `MAIL_MODE=disabled` ile gönderim/kurtarma isteği kapalıdır. Resend tek alıcılı test modu da üretimde açılmaz; genel gönderim, alan adı doğrulaması ve üretim doğrulama zorunluluğu ayrıca tamamlanmalıdır. Yerel deneme veritabanını üretim kimlik doğrulaması olarak taşımayın. `APP_PUBLIC_URL` izin verilen kaynaklardan biri olmalı; yerel modda localhost/loopback olmalıdır. Host başlığından bağlantı üretilmez.

## Resend Free ile Gerçek Test E-postası

Alan adı olmadan Resend yalnızca hizmette hesabı açtığınız e-posta adresine test gönderimine izin verir. Uygulama da alıcıyı bu tek adresle sınırlar. Resend'in Free planı ayda 3.000/günde 100 e-postadır; bu prototipte daha düşük **günde 50/ayda 1000 kuyruk kaydı** sınırı vardır. Kota dolunca yeni gönderim sıraya alınmaz. Uygulama ücretli plan veya faturalandırma API'si çağırmaz; sağlayıcı hesabında Free planını seçin.

1. [Resend](https://resend.com/signup) üzerinde kendi ücretsiz hesabınızı açın ve adresinizi doğrulayın. Ücretli plana geçmeyin.
2. API Keys bölümünde **Sending access** yetkili bir anahtar oluşturun. Full access gerekmez. Anahtarı sohbete veya GitHub'a koymayın.
3. Proje terminalinde `npm run setup:mail` çalıştırın. Resend hesabınızı açtığınız e-posta adresini ve gizli soruda API anahtarını girin. Anahtar ekranda gösterilmez.
4. `npm run db:migrate` çalıştırın, backend'i yeniden başlatın (`npm run dev:server`). `npm run mail:check` çıktısında `delivery: resend` olmalıdır; çıktı anahtarı/adresi göstermez. Gerçek işletim sistemi ortam değişkenleri özel dosyadan önceliklidir.
5. FitizBaby'de aynı e-posta adresine ait hesabınızla giriş yapın. Hesabım ekranından doğrulama e-postası isteyin. Sıfırlamayı aynı adreste deneyebilirsiniz. Kuyruk 5 saniyede bir işlenir; isteğin kabulü e-postanın kutuya teslim edildiğini garanti etmez. Spam klasörünü de kontrol edin.

`npm run mail:status` yalnızca güvenli kuyruk durum sayılarını gösterir. Kurulum komutu e-posta göndermez. Anahtar girilmeden veya gerçek deneme alınmadan gönderimin çalıştığı doğrulanmış sayılmaz. Testler gerçek sağlayıcı yerine sahte taşıyıcı kullanır.

Özel `.env.mail` dosyası mevcut kullanıcı/SYSTEM/yöneticilerle sınırlıdır, Git ve Vite dışında tutulur. Dosya önce korumalı geçici dizinde hazırlanır ve mevcut ayarın üzerine yazılmadan atomik yayımlanır. Kurulum dosyası zaten varsa üzerine yazmaz. `.env.mail.example` yalnızca örnektir. Kuyruk şifreleme anahtarını silip yeniden üretmek bekleyen iletileri okunamaz yapar; anahtar yenileme ayrı bakım işlemidir.

Gönderim HTTPS ile yalnızca `api.resend.com` üzerinden yapılır; tarayıcı anahtarı görmez. Kuyruk içeriği AES-256-GCM ile şifrelenir. Tekrar denemeler aynı gönderim kimliğiyle yapılır, kabul/süresi dolma/kalıcı hata sonrasında kuyruk içeriği temizlenir. Alıcı, konu ve güvenlik bağlantısı sağlayıcıya gider; beslenme, sağlık veya ürün verileri e-postaya eklenmez. Açılma/tıklama takibini kapalı tutun.

Yerel doğrulama gerçek doğrulama sayılmaz. Resend modu açılınca eski yerel onay güvenilir kabul edilmez ve yerel belirteçler tüketilemez. Gelen yeni bağlantı gerçek doğrulamayı işaretler. Bu entegrasyon **yalnızca tek alıcılı geliştirme testi** içindir; başka kullanıcılara gönderim, alan adı doğrulaması ve üretim erişim kuralları sonraki aşamadır.

Kaynaklar: [Free plan](https://resend.com/pricing), [test alıcısı kısıtı](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain), [gönderim anahtarı yetkisi](https://resend.com/changelog/new-api-key-permissions), [tekrar gönderim kimlikleri](https://resend.com/changelog/idempotency-keys).

## Yerel Backend Kurulumu

PostgreSQL kurulu ve çalışır durumda olmalıdır. Mevcut veritabanlarını değiştirmeden yalnızca FitizBaby için ayrı kurulum yapılır.

1. Proje klasöründe bağımlılıkları yükleyin: `npm ci --ignore-scripts`.
2. Kendi terminalinizde `npm run setup:db` çalıştırın. Yönetici adını girin (varsayılan `postgres`), ardından PostgreSQL parolanızı ekranda görünmeden yazın.
3. Komut, localhost:5432 üzerinde yeni `fitizbaby_dev` veritabanını, ayrı şema sahibi ve sınırlı API rollerini oluşturur. Hedefler veya ayar dosyaları zaten varsa üzerine yazmadan durur.
4. Bir terminalde `npm run dev:server`, diğerinde `npm run dev` çalıştırın. Uygulama `http://localhost:8080` adresindedir. Ön yüz `/api` isteklerini localhost:3001'e aktarır.

Yönetici parolası dosyaya kaydedilmez. Üretilen sınırlı bağlantı bilgileri `.env`, şema sahibi bilgileri `.env.migration` dosyasındadır. İkisi de Git dışında tutulur. Windows'ta bu dosyalar oluşturulurken erişimleri mevcut kullanıcı, SYSTEM ve yöneticilerle sınırlandırılır. Gerçek bağlantı bilgilerini paylaşmayın.

Sonraki şema güncellemeleri için `npm run db:migrate` kullanılır. Önceki şema dosyaları değiştirilmez; yeni sürüm dosyası eklenir. Kayıt/giriş için parola en az 15, en fazla 128 karakter olmalıdır. Oturum 30 dakika hareketsizlikte veya en fazla 7 gün sonunda kapanır.

API yalnızca yerel bilgisayarı dinler. Bu aşama yayımlanmış üretim sistemi değildir; [güvenlik sınırları](SECURITY.md) ve [backend ilerleme planı](BACKEND_ROADMAP.md) ayrıca açıklanmıştır.

Sunucu kontrolleri:

```bash
npm run test:server
```

Bu komutun veritabanı testleri, ayrı test bağlantısı olmadan atlanır. Tam PostgreSQL testi, kurulu PostgreSQL'in bin diziniyle çalıştırılır; mevcut hizmeti kullanmak yerine parolalı, yalnızca localhost'ta dinleyen geçici bir test örneği oluşturur:

```powershell
npm run test:integration -- --pg-bin "D:\postgare\bin"
```

PostgreSQL başka konumdaysa dizini değiştirin. Test örneği sonunda durdurulur; test dosyaları sistemin geçici klasöründe kalır. Kişisel kullanıcı veritabanına test kaydı eklenmez.

## Geliştirme Süreci ve Yapay Zekâ Desteği

Bu projeyi başka bir kişiyle birlikte çalışmadan, yapay zekâ desteğiyle geliştirdim. Kodlamanın büyük kısmını yapay zekâ gerçekleştirdi. Benim katkım; projenin fikrini, kapsamını ve özelliklerini belirlemek, tasarımı yönlendirmek, uygulamayı deneyerek sorunları tespit etmek ve düzeltmeleri kontrol etmek oldu.

Tasarımı sözlü olarak tarif ederek yapay zekâdan bir görsel oluşturmasını istedim. Beğendiğim görseli arayüz için referans aldık; renk seçimlerini de ben yaptım.

Geliştirme boyunca üretilen kodları inceleyip anlamaya çalıştım. Siteyi yerel ortamda çalıştırarak sayfaları ve işlevleri test ettim. Karşılaştığım sorunları yapay zekâya tarif ederek düzelttirdim ve sonuçları yeniden kontrol ettim. Örneğin kategorilerin yanlış ayrılması, sayfanın ortalanmaması ve küçük ekranlarda banner'ın kayması gibi sorunları tespit ettim. Kategorilerin nasıl düzenlenmesi gerektiğini belirledim ve yapılan düzeltmeleri kontrol ettim.

Bu nedenle projeyi, tüm kodlarını kendi başıma yazdığım bir çalışma olarak sunmuyorum. Proje; benim ürün ve tasarım kararlarım, testlerim ve geri bildirimlerim ile yapay zekânın sağladığı kodlama desteği sonucunda gelişmektedir.

## Şifreli veritabanı yedeği

`npm run db:backup -- --pg-bin "D:\postgare\bin"` komutu ayrı yedek parolasını gizli ister. Kayıtlar şifrelenir; yedek ayrı geçici PostgreSQL sunucusunda geri yüklenip içerik özetleri karşılaştırılmadan tamamlanmış sayılmaz. Oturumlar ve bekleyen güvenlik bağlantıları dışlanır. Arşivler proje/Git dışında tutulur. Mevcut veritabanının üzerine yazılmaz. Kurulum, tekrar doğrulama, saklama ve kurtarma sınırları için [BACKUPS.md](BACKUPS.md) dosyasını okuyun.

## Parola değişikliği ve açık oturumlar

Hesabım → **Parola ve oturum güvenliği** bölümünden güncel parola doğrulanarak yeni parola belirlenebilir. Yeni parola 15–128 karakter, en fazla 512 UTF-8 bayt olmalı ve mevcut paroladan farklı olmalıdır. Argon2id ile saklanır. Değişiklik bu hesabın tüm oturumlarını kapatır; yeniden giriş gerekir. Bekleyen doğrulama/parola sıfırlama bağlantıları, indirme izinleri ve bekleyen e-posta kuyrukları geçersiz olur. Doğrulama durumu kendiliğinden yükseltilmez. Kaydedilmiş ürünler, favoriler ve beslenme kayıtları korunur.

Açık oturum listesi yalnızca bu hesaba ait, süresi dolmamış ve son 30 dakikada etkin oturumları gösterir. Bu oturum işaretlenir; açılış, son etkinlik ve en geç sona erme tarihleri tarayıcının saat dilimindedir. Cihaz/IP bilgisi tutulmadığından bunlar gösterilmez. Liste kendiliğinden sürekli yenilenmez; yenile düğmesi kullanılabilir. Güncel parolayla seçilen başka oturum veya diğer tüm oturumlar kapatılabilir; mevcut oturum açık kalır. Mevcut oturum için menüdeki çıkış düğmesi kullanılır.

Kapatılan oturum sunucuda hemen geçersiz olur; başka cihazın açık ekranı bir sonraki istek/oturum yenilemesinde güncellenir. Aynı tarayıcıdaki sekmelere oturum durumu bildirimi yapılır. Başlamış bir e-posta geri çağrılamayabilir, ancak iptal edilen bağlantısı çalışmaz. Güvenlik işlemleri için otomatik bildirim e-postası ve MFA henüz eklenmedi.

## Ziyaretçi ve üye ana sayfası

Oturum açılmadan önce `/` adresinde FitizBaby'yi tanıtan, kaydırılabilir bir sayfa ve sade ziyaretçi menüsü gösterilir. Hareketli SVG yiyecek karakterleri, fareye tepki veren tabak görseli, kurgusal X/Y ürünleri ve açıkça temsili olarak belirtilen değerlerle protein/şeker/kalori karşılaştırma demosu, hesap faydaları ve açılır sorular vardır. Animasyonlar durdurulabilir; sistemin azaltılmış hareket tercihi uygulanır. Görseller ve yazı tipleri için harici bir hizmet kullanılmaz. Tanıtım etkileşimleri kişisel veri toplamaz veya misafir kayıtlarını değiştirmez.

Kayıt veya giriş sonrası ana sayfada üyeye özel karşılama, ürün arama, kategori kısa yolları ve araç kartları gösterilir; tam uygulama menüsü korunur. Çıkış sonrası tanıtım görünümü geri gelir. Bu ayrım ana sayfa ve menü sunumuyla ilgilidir; mevcut misafir araçlarının adreslerine yeni bir erişim yasağı eklenmedi. Hesap kayıtlarının sunucu yetkilendirmesi aynı şekilde sürer. Tanıtım karşılaştırması gerçek ürün/marka içermez; X/Y ambalajları ve sayısal değerler yalnızca işleyişi göstermek içindir. Gerçek katalog ve üye karşılaştırma araçları korunur.

## Ortak arayüz tasarımı

Ziyaretçi sayfasındaki krem, koyu yeşil ve pastel renkler; Arial/Georgia başlık düzeni, yuvarlatılmış kartlar ve ortak form/buton stilleri site geneline uygulanır. Tema `src/styles/theme.css` dosyasında merkezi olarak tanımlıdır. Giriş/kayıt, ürünler ve detayları, kategoriler, karşılaştırma, beslenme planı, günlük takip, asistan, hesap ve güvenlik sayfaları aynı tasarım dilini kullanır. Hata ve silme uyarılarının ayrı renk anlamları korunur.

Üye ana sayfası eski geniş banner yerine kişisel karşılama, yiyecek çizimleri, ürün arama, kategori kısayolları ve pastel araç kartları içerir. Hızlı karşılaştırma ve hedefe göre ürün bulma pencereleri çalışmaya devam eder. Ortak alt bilgi ve küçük ekran menüsü vardır; sistemin azaltılmış hareket tercihi uygulanır. Tema değişikliği veri saklama veya hesap yetkilendirme kurallarını değiştirmez.

## Bugünüm: günlük kullanım ekranı

Giriş ve kayıt sonrası `/today` açılır. Menüde **Bugünüm** bağlantısı bulunur; `/` adresindeki üye ana sayfası ve araçları korunur. Bugünüm, kullanıcının yerel takvim günündeki **hesabına kaydedilmiş** öğünleri, kalori ve makro toplamlarını gösterir. Kaydedilmemiş günlük takip taslakları ilerleme sayılmaz. Hedef belirlenmediyse hedef varsayılmaz; sıfır hedef için yüzde hesaplanmaz. Eksik geçmiş etiket güncel katalogdan tamamlanmaz; küçük bir notla belirtilir. Kalori çemberi ve yeşil makro çubukları bilinen alınan miktara göre orantılı dolar, hedefte %100 olur ve aşımda %100’de kalır. Alınan, kalan (en az sıfır) ve varsa hedef üzerindeki miktar sayıyla gösterilir. Eksik veri varsa kalan miktarın da bilinen kayıtlara göre olduğu belirtilir.

Yeni kullanıcı için günlük hedefini belirle → ürün seç → hesabına kaydet yönlendirmesi vardır. Günlük takip hedefleri bu ekrandan kaydedilebilir; plan/asistan hedeflerinden ayrıdır. Kullanıcı isterse kaydedilmiş planın makrolarını açık düğmeyle günlük hedef olarak kullanır. Favoriler, hesaba ait özel ürünler veya katalogdan seçilen ürün; öğün ve g/ml miktarı onaylandıktan sonra kaydedilir. Yanıt gelmeden ilerleme artırılmaz. Aynı öğündeki mevcut ürün ikinci kez eklenmez; miktar düzenlemesi günlük takipte yapılır.

Önceki takvim gününün kaydedilmiş bir öğünü veya tüm öğünleri, açık onayla bugüne kopyalanabilir. Bugünkü kayıtlar ve miktarları korunur; aynı öğündeki aynı ürün atlanır. Besin değerleri ve miktarlar kaynak kayıttan alınır; silinmiş ürünlerin mevcut tarihsel besin kayıtları korunur. Tekrar kopyalama çoğaltmaz. Kaynak veya hedef başka sekmede değişmişse işlem reddedilir ve yenileme istenir. Günlük 100 ürün ve hesap başına 3660 gün sınırı sürer. Bu özellik için yeni veritabanı migration'ı gerekmez.

Mevcut taslaklar kaydetme/kopyalama/yenileme ile ezilmez; önce günlük takip ekranında kontrol edilir. Ağ hatasında işlem sonucu varsayılmaz ve form değerleri korunur. Özet başka cihazlarda kendiliğinden anlık senkronize olmaz; **Kayıtları yenile** düğmesi vardır. Gece yarısında ve pencereye dönüşte yerel tarih kontrol edilir. Günlük takip `?day=YYYY-MM-DD&meal=breakfast` gibi tarihli bağlantıları destekler; geçersiz tarihte yerel güne dönülür. Misafir tarayıcı kayıtları otomatik olarak hesaba alınmaz.

Bugünüm öğün kartlarında tüm kayıtlar ve miktarları listelenir. **Düzenle** miktarı değiştirir; paketli kayıt düzenlendiğinde toplam g/ml miktarı üzerinden kaydedilir. **Sil** onay ister ve yalnızca seçilen öğün kaydını kaldırır. **Besin bilgilerini yenile** eski ve güncel 100 g/ml değerlerini karşılaştırır; kullanıcı onayından sonra yalnızca seçilen kaydın besin bilgileri güncellenir. Miktar ve diğer kayıtlar korunur. Ürün artık katalogda yoksa yenileme yapılmaz. Güncel kaynakta hâlâ eksik değer varsa bilinmiyor olarak kalır.

Bu işlemler kaydedilmemiş taslakları ezmez. Sunucu hesap sahipliğini, etkin oturumu ve kayıt sürümünü kontrol eder; etiket önizlemesi güncel ürünle eşleşmiyorsa yenileme reddedilir. Günlük toplamlar yalnızca başarılı kayıt yanıtından sonra değişir. Eksik besin uyarıları ilgili ürün adlarını ve öğünleri gösterir.

Bugünüm öğün satırları sade ürün düğmeleriyle gösterilir: ürün adına tıklama veya sola kaydırma miktar düzenlemeyi açar; yanındaki çarpı veya sağa kaydırma silme onayını açar. Dikey sayfa kaydırma işlem başlatmaz. Ayrı etiket yenileme düğmesi gösterilmez.

Bugünüm ekranındaki başarılı ekleme, miktar düzenleme, silme ve dünden kopyalama işlemleri yerel bir karakter tepkisi gösterir. Ekleme ve silme farklı kısa Web Audio sesleri ve desteklenen cihazlarda farklı titreşim desenleri kullanır. Tam bilinen besin toplamı pozitif hedefi ilk kez geçtiğinde/hedefe ulaştığında tepki oluşur; hedefe ulaşmada baloncuklar, aşımda yargılamayan bir hatırlatma gösterilir. Sayfa açılışı, hedef değişikliği ve başarısız kayıt kutlama başlatmaz. Ses, titreşim ve hareket tercihleri bu tarayıcıda saklanır; azaltılmış hareket tercihi gözetilir. Ses ve titreşim cihaz/tarayıcı desteğine bağlıdır. Harici ses dosyası, kamera, mikrofon veya izleme servisi kullanılmaz.

## Filiz: site genelindeki yol arkadaşı

Filiz, tüm sayfalarda sağ alttaki karakter düğmesinden açılır. Ürünler, atıştırmalık kategorisi, detaylar, karşılaştırma, plan, günlük takip, asistan ve hesap için ayrı hazır mesajları vardır. Bugünüm ekranındaki başarılı kayıt ve hedef tepkileri aynı ortak karakter üzerinden gösterilir. Başarılı ürün oluşturma da bir mesaj üretir. Mesajlar aralıklıdır; aktif sekmede sayfada kalındığında bir mola mesajı gelebilir. Giriş/şifre/doğrulama sayfalarında otomatik mesaj gösterilmez.

Ayarlar: karakteri aç/kapat; eğlenceli, komik, ciddi ve absürt üslupları bağımsız seç; otomatik sayfa/mola mesajlarını aç/kapat; sakin/dengeli/canlı sıklık; adla hitap; ses, titreşim ve hareket. Tüm üsluplar kapalıysa mesaj üretilmez. Tercihler bu tarayıcıda hesap kimliğine göre ayrılır; tarayıcılar arasında eşitlenmez. Kullanıcı adı yalnızca etkin oturumdan alınır. Gezinme geçmişi veya sohbet metni kalıcı olarak saklanmaz.

Filiz ile küçük sohbet, hazır yerel kurallara dayanır; harici dil modeline bağlı değildir. Yanıt seçimi ayrı bir adaptördedir; gelecekte gerçek konuşma hizmeti bağlanabilir. Bu özellik tamamlanmış bir yapay zekâ sohbet sistemi olarak sunulmaz. Karakter gerçek bir canlı değildir; mesajları beslenme uzmanı görüşü yerine geçmez. Sesler cihazda üretilir, harici izleme/kamera/mikrofon bağlantısı kurulmaz.

### Filiz’in dolaşması ve hareketleri

Filiz ara sıra ekranda dolaşır; el sallama, çök kalk, ip atlama, barfiks, şınav, mekik ve komik düşüp kalkma gösterileri yapabilir. Karakter panelindeki Dolaşma ve gösteriler bölümünden dolaşma, fare yaklaşınca şeffaflaşma ve her hareket ayrı ayrı açılıp kapatılır. Hareketi dene seçeneği seçilen hareketin önizlemesini başlatır. Mesaj sıklığı dolaşma aralıklarını da etkiler.

Dolaşan katman her zaman tıklamaları geçirir; şeffaflaşma kapalı olsa bile arkasındaki içerik kullanılabilir. Şeffaflaşma için fare konumu yalnızca anlık olarak ekranda karşılaştırılır; kaydedilmez veya gönderilmez. Sabit Filiz düğmesi ayarlara erişmek için tıklanabilir kalır. Panel, mesaj veya hassas giriş/şifre ekranı açıkken dolaşma durur. Arka plan sekmesinde gösteri yapılmaz; azaltılmış hareket tercihinde dolaşma tamamen kapalıdır. Konumlar mevcut pencere boyutuna göre seçilir ve pencere değiştiğinde gösteri sıfırlanır.

Filiz yalnızca ekranın sol veya sağ kenarında dolaşır. Her gösterinin başlangıç ve bitişi aynı kenardadır; karşı kenara giderken ortadaki içeriğin üzerinden geçmez.

### Filiz’in espri molaları

Uygun dolaşma gösterilerinin dönüşümlü olarak bazılarında Filiz yaklaşık beş saniye sonra kısa bir teklif balonu gösterir. Yap düğmesi yemek, spor veya hareket temalı özgün bir espri, mini fıkra ya da bilmeceyi açar. Şimdi değil teklifi, Tamam anlatılmış içeriği kapatır. İçerik seçilen üsluplara göre döner; tüm üsluplar kapalıysa çıkmaz. Espri ve fıkra balonları ayrı bir ayarla kapatılabilir; Espri balonunu dene beklemeden denemek içindir. Anlatım açıldığında karakter durur ve okuma için en fazla 20 saniye ek süre tanır. Bunlar hazır eğlence içerikleridir; sağlık iddiası, kişisel tıbbi öneri veya dışarıdan üretilmiş yapay zekâ yanıtı değildir. Dolaşan karakter tıklamaları geçirmeye devam eder; balonun kendi düğmeleri tıklanabilir.

Filiz’in gösterimleri ortak bir sıra üzerinden yönetilir: dolaşma/espri sürerken otomatik sayfa ve mola mesajları atlanır. Başarılı kayıt ve hedef tepkileri espriyi kesmeden kısa bir bekleme sırasına alınır; espri kapanınca sırayla gösterilir. Aynı anda tek gösterim etkin olur. Ayar paneli açıkken otomatik mesaj başlatılmaz. Sayfa değişimi eski gösteriyi ve bekleyen mesajları temizler; önceki sayfadaki hareket önizlemesi yeni sayfada tekrar başlamaz.

Mizah havuzu 32 kısa içeriğe yenilendi: dört üslupta sekizer espri, mini fıkra ve bilmece bulunur. Üsluplar dönüşümlü seçilir; sayfalar arasında içerik sırası korunur (sayfa tamamen yenilenirse sıfırlanır). Bilmeceler önce soruyu gösterir; Cevabı göster düğmesi yanıtı açar ve okuma süresini yeniler. Geleneksel Nasreddin Hoca fıkraları kısa biçimde yeniden anlatılmıştır; ilgili balonda kaynak bağlantısı vardır. İnternet sitelerinden çalışma sırasında canlı içerik çekilmez.

Araştırma ve kaynaklar: [Nasreddin Hoca fıkralarına ilişkin TBMM tutanağı](https://cdn.tbmm.gov.tr/TbmmWeb/Tutanak20230120/22/1/102/Tam/1e361c7e-888c-4d44-98d2-7f6c7138e497.html), [yemek mizahı örnekleri](https://psycatgames.com/tr/magazine/conversation-starters/food-puns/), [spor mizahı örnekleri](https://trendicerik.net/spor-yapmak-ile-ilgili-komik-sozler/). Güncel mizah derlemeleri üslup araştırması için incelenmiştir; sayfaların uzun metinleri veya derlemeleri kopyalanmamıştır.

## İlerlemem ve geçmişim

Giriş yapan kullanıcılar /history adresinden veya İlerlemem menüsünden son 7/30 günü ve seçtikleri bir bitiş tarihine göre geçmiş aralıkları görüntüler. Kalori, protein, karbonhidrat ve yağ grafikleri ile erişilebilir günlük değer tablosu, en sık kaydedilen beş ürün ve kayıtlara dayalı Filiz notu bulunur. Bir güne dokunulduğunda kaydedilmiş öğünler açılır; Bu günü düzenle ilgili tarihli günlük takip ekranına gider.

Veriler yalnızca etkin hesabın sunucuda kaydedilmiş tarihsel öğün bilgilerinden hesaplanır. Güncel katalog eski değerlerin yerine geçmez. Kayıt olmayan ve kaydedilmiş boş günler ayrı gösterilir; sıfır tüketim varsayılmaz. Pozitif miktarlı en az bir kayıt bulunan günler kayıt tutulan gün sayılır. Her besinin ortalaması yalnızca o besin bilgisi tam kayıtlı günlerden alınır; eksik günler sayısıyla belirtilir. Gerçek sıfır besin değeri geçerlidir. Çizgili çubuklar bilinen kısmi toplamları gösterir. Kayıtlar tüm günlük tüketimi kapsıyor kabul edilmez. Kaydedilmiş günlük hedefi olan ve ilgili besin bilgisi tam günler, o günün hedefiyle karşılaştırılır. Hedef geçmişi olmayan günlere güncel hedef uygulanmaz; sağlık sonucu çıkarımı yapılmaz.

Geçmiş ve gün detayları salt okunur isteklerle alınır, günlük takipteki taslakları değiştirmez. Geçmişi yenile başka cihazdaki kaydedilmiş verileri tekrar okur. Hesap değişiminde eski yanıtlar gösterilmez. Yeni veritabanı göçü veya ek paket kurulumu gerekmez.

## Kişisel başlangıç

/welcome adresinde atlanabilir dört adım bulunur: Filiz ile tanışma, isteğe bağlı günlük hedef belirleme, Filiz tercihleri ve ilk öğüne/ürünlere geçiş. Bugünüm’e gelen, henüz hesap kaydı bulunmayan yeni kullanıcılar otomatik yönlendirilir; eski hedef/plan/profil veya gün kaydı olan kullanıcıların akışı kesilmez. Devam eden başlangıç kaldığı adımdan açılır. Şimdilik atla ve tamamlanma durumları hesaba kaydedilir; otomatik tekrar açılmaz. Bugünüm ve Hesabım üzerinden elle geri dönülebilir.

Hedef hesaplama mevcut Mifflin–St Jeor hesaplayıcısını kullanır; yalnızca önizleme yapar. Ham yaş/boy/kilo formu bu akışta kaydedilmez; kullanıcı açıkça kaydederse günlük hedefler saklanır. Plan ve asistan profili değişmez. Kaydedilmemiş hedef taslağı varsa üzerine yazılmaz. Son özette sadece kaydedilmiş hedefler gösterilir. Filiz ayarları topluca uygulanır ve bu tarayıcıda hesap kimliğine göre tutulur; başka tarayıcıya eşitlenmez. Başlangıç sayfasında otomatik Filiz mesajları ve dolaşma durur.

Şema: 008_onboarding.sql mevcut user_nutrition tablosuna onboarding belge adını ekler. Yeni kurulumda node server/db/migrate.js ile uygulanır. Eski migration dosyaları değiştirilmez. API belge sürümü çakışmaları, oturum ve hesap sahipliği kontrollerini kullanır; hesap silme, veri dışa aktarma ve yedekleme mevcut mekanizma üzerinden bu durumu da kapsar.

Hesaplayıcı kapsamı için kaynak: [NIDDK yetişkin hesaplayıcı açıklaması](https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner). Bu projenin formülü NIDDK modeliyle aynı değildir; bağlantı yetişkinlik ve özel durum sınırlamaları hakkında bilgi içindir.

## Kayıtlı öğünlerim

/saved-meals adresi, Bugünüm ve Hesabım bağlantılarından açılır. Kullanıcı en fazla 10 adlandırılmış öğün (her birinde 20 farklı ürün) kaydeder; ürünleri ve g/ml miktarlarını düzenleyebilir. Seçilen tarih/öğünün yalnızca kaydedilmiş ürünlerinden de yeni bir şablon hazırlanabilir. Taslaklar kaynağa alınmaz. Öğünü silmek eski günlük kayıtları değiştirmez.

Güne ekleme öncesinde ürünler, miktarlar ve güncel katalogla hesaplanan yaklaşık kalori/makro toplamları gösterilir. Eksik besin değerleri belirtilir. Katalogdan kaldırılmış ürün varsa önce şablon düzenlenmelidir. Aynı ürün seçilen öğünde varsa hiçbir ürün eklenmez; mevcut miktarları değiştirmek için günlük takibe yönlendirilir. Günlük 100 ürün sınırı, revision çakışmaları, hesap sahipliği ve kaydedilmemiş taslak koruması geçerlidir. Yeni günlük kayıtta sunucu kendi etiket verilerini alır; eski günleri değiştirmez. Etiketler önizleme ile kaydetme arasında güncellenmişse kayıtta sunucunun o andaki değeri kullanılır.

009_saved_meals.sql yalnızca izin verilen belge anahtarına meals ekler; mevcut verileri korur. Güncelleme komutu: node server/db/migrate.js. Şablonlar user_nutrition içinde hesaba bağlı tutulur, veri dışa aktarma/hesap silme/yedekleme kapsamına girer. Tarayıcıdan şablon içe aktarımı kapalıdır. Başarılı günlük ekleme sonrası Filiz kayıtlı sunucu sonucuna tepki verir.

## Filiz’in su köşesi

Bugünüm ekranında kişisel hedefe göre dolan şişe, dalga/kabarcıklar, damla tepkisi, hızlı 150/250/500 ml düğmeleri ve özel miktar girişi vardır. Başarılı sunucu kaydından sonra toplam ve doluluk değişir; başarısız kayıt başarı animasyonu veya sesi üretmez. Son kaydı geri alma, tek kaydın miktarını düzeltme ve kaldırma desteklenir. Gün değiştiğinde günlük belge değişir; eski su kayıtları korunur.

Hedef başlangıçta boş bırakılır. Kullanıcı hedefini ve nane/gökyüzü/lavanta rengini seçer; bunlar water-settings belgesinde hesabına kaydedilir. Bir ekleme %25, %50 veya %100 eşiğini geçince küçük Filiz tepkisi oluşur; aynı eklemede yalnızca en yüksek eşik gösterilir. Sayfa açılışında, hedef değişiminde, geri almada ve düzeltmede kutlama başlatılmaz. Aynı açık günlük oturumda geri alıp tekrar eklemek eşik kutlamasını tekrar üretmez. Şişe hedefte %100’de kalır; gerçek toplam aşımı saklanır ama fazla içmeye puan/bonus verilmez. Hedef bir sağlık önerisi değildir. 1–2000 ml/kayıt, 100 kayıt ve 20000 ml/gün sınırları teknik doğrulama sınırlarıdır; tüketim önerisi olarak sunulmaz.

Hatırlatmalar başlangıçta kapalıdır. İstenirse 30/60/90 dakikalık aralıkla, yalnızca Bugünüm açık ve sekme görünürken nazik mola mesajı gelir; kayıt sonrası süre yeniden başlar. Filiz veya otomatik mesajları kapalıysa, başka bir gösterim sürüyorsa veya hedef tamamlanmışsa hatırlatma çıkmaz. Bildirim izni, arka plan servisi veya dış mesaj gönderimi yoktur. Ses/titreşim Filiz tercihlerine, animasyonlar hareket ve cihazın azaltılmış hareket tercihine uyar.

İlerlemem ekranındaki ayrı su tablosu 7/30 günlük kaydedilmiş miktarları ve yalnızca su kaydı olan günlerin ortalamasını gösterir. Kayıtsız günler sıfır varsayılmaz; silinip boşaltılmış gün ayrı gösterilir. Su, kalori/makro ortalamalarına veya öğün kayıt sayısına karışmaz. Tarihsel su hedefine göre başarı hesaplanmaz.

010_water_tracking.sql, water-settings ve water:YYYY-MM-DD anahtarlarını mevcut hesaba özel belge tablosuna ekler. Bu bilgisayarda uygulanmıştır; yeni kurulumda node server/db/migrate.js çalıştırılır. Kayıtlar yedekleme, dışa aktarma ve hesap silme kapsamındadır. Günlük su kayıtları 3660 gün ile sınırlıdır; strict şema, etkin oturum, sahiplik, revision ve taslak koruması kullanılır. Yeni kayıt saatini sunucu belirler; düzenlemede ilk kayıt saati korunur.


Şişe, fare/dokunma ile tutulup taşınabilir; hareket sırasında su yüzeyi eğilir ve bırakıldığında yatışır. Klavyede ok tuşları taşır, boşluk/Enter sallar, Home yerine koyar. Bu dekoratif etkileşimler su kaydı oluşturmaz. Hedef üstündeki başarılı yeni eklemelerin yalnızca aşan kısmı için miktara göre belirginleşen bir su akışı şişeden sayfa kenarına, ardından sayfanın altından dışarı ilerleyip kaybolur. Sayfa açılışı, hedef değişikliği, geri alma, düzenleme veya başarısız kayıt taşma başlatmaz. Aynı anda en fazla üç akış gösterilir; sayfadaki düğmelerin tıklanmasını engellemez.

Su köşesi ayarlarından şişeyi tutma/sallama ve taşma ayrı ayrı kapatılabilir. Tercihler hesaba kaydedilir; eski ayarlar yeni alanlar için varsayılanlarla çalışır. Filiz hareket ayarı veya cihazın azaltılmış hareket tercihi animasyonları durdurur. Eski taşmalar tekrar açılmaz; yeni veritabanı göçü gerekmez.


Bugünüm ekranı Günlük özet, Öğünlerim ve Su takibim bölümlerine ayrılmıştır; aynı anda yalnızca seçilen bölüm görünür. Sekmeler klavyede oklar/Home/End ile kullanılabilir. Öğün ekleme formu gerektiğinde açılır; başlangıç rehberi ve dünden kopyalama alanı açılır başlıklar altındadır. Bölüm değiştirirken form seçimleri ve kayıtlar korunur. Su bölümü görünmüyorken şişe hareketi, taşma ve su hatırlatmaları durur.


## Haftalık ritmim ve küçük başarılar

İlerlemem sayfasındaki pazartesi–pazar takvimi, o hafta pozitif miktarlı öğün ürünü kaydedilmiş günleri işaretler. Gelecek günler ayrı gösterilir. Geçmiş grafik aralığını değiştirmek bu haftanın takvimini değiştirmez. Gün bağlantıları ilgili tarihli günlük takibi açar.

Dört başarı bulunur: İlk filiz (ilk kayıtlı gün), Ritmin oluşuyor (aynı haftada 3 gün), Kök saldın (aynı haftada 5 gün), Yeniden bir adım (arada en az 2 kayıtsız gün varken yeni bir kayıt günü). Mevcut geçmiş kayıtlar da değerlendirilir. Ölçütler günlük kayıt tarihlerine dayanır; giriş sıklığını veya tüm tüketimi ölçmez. Su/kalori miktarından, tekrarlı ürün eklemeden veya başarıya tekrar dokunmaktan ek ödül kazanılmaz. Ara verilen günler cezalandırılmaz.

Başarıya dokunmak koşulunu ve kazanım bilgisini açar; kazanılmış kart Filiz’in seçili üsluplarıyla ortak mesaj sırasına bir tepki ekler. Filiz kapalıysa konuşma/ses/titreşim çıkmaz. Hareket, ses, titreşim ve kişiselleştirme tercihleri ile azaltılmış hareket ayarı gözetilir. Harici yapay zekâ veya izleme servisi kullanılmaz.

İlerlemem açılırken veya Geçmişi yenile seçildiğinde POST /api/v1/nutrition/rhythm, yalnızca oturum sahibinin kaydedilmiş öğünlerinden kazanımları hesaplar. Tek kullanıcı kilidi ve yeniden oturum kontrolüyle aynı başarı bir kez kaydedilir. Tarayıcı başarı listesi gönderemez; genel belge okuma/yazma/içe aktarma yolları rhythm anahtarını kabul etmez. Kazanımlar user_nutrition içindeki hesaba özel rhythm belgesinde saklanır; başka tarayıcıdan da görünür. Kayıt sonradan silinse bile kazanım korunur; takvim güncel verilere göre değişir. Veriyi dışa aktarma, hesap silme ve veritabanı yedekleme bu belgeyi de kapsar.

011_weekly_rhythm.sql mevcut verileri koruyarak yalnızca izin verilen belge adlarını genişletir. Yeni kurulum/güncellemede node server/db/migrate.js çalıştırılır. Yeni paket veya dış hizmet gerekmez.


## Son kullandıklarım

Bugünüm → Öğün ekle içindeki Son kullandıklarım sekmesi, son 30 takvim günündeki kaydedilmiş öğünlerden en fazla 6 farklı ve halen kullanılabilir ürün gösterir. Liste kayıt gününe göre, aynı gün içinde aperatif/akşam/öğle/sabah ve öğündeki son ürün sırasıyla hazırlanır; gerçek ekleme saatlerinin tutulduğu iddia edilmez. Kayıt yoksa mevcut favori/tüm ürünler seçicisine geçilir. Ürün/marka araması kullanılabilir.

Seçim önceki porsiyonu forma önerir; kullanıcı değiştirebilir ve kaydetmeden toplamlar değişmez. Paket sayısı × paket miktarı toplam g/ml değerine çevrilir. Eski ölçü birimi bilinmiyorsa veya güncel ürünün birimi değişmişse miktar boş bırakılır. Miktar sınır dışındaysa da elle giriş gerekir. Yeni kayıt güncel sunucu ürün verisiyle oluşturulur; geçmiş besin değerleri değiştirilmez. Kaydetme anında ürün birimi değişirse işlem tamamen reddedilir. Aynı ürünü aynı öğüne tekrar ekleme, taslak, revision ve hesap sahipliği korumaları geçerlidir. Filiz yalnızca başarılı kayıttan sonra mevcut tercihleriyle tepki verir.

GET /api/v1/nutrition/recent-products?end=YYYY-MM-DD yalnızca oturum sahibinin kayıtlarını okur. En fazla 3000 satır porsiyon meta verisi işlenir; ürün görselleri ve besin snapshotları sorgudan taşınmaz. Silinmiş/erişilemeyen özel ürünler listelenmez. İstek hesabı değişirse eski yanıt gösterilmez; hata halinde yeniden deneme vardır. Başka bir geçmiş/takip belgesi veya açık taslak bu istekle değiştirilmez. Yeni veritabanı göçü, yeni saklama alanı veya paket kurulumu gerekmez.


## Günlük hedef geçmişi

Günlük kalori/makro hedefleri sunucu tarafından target-day:YYYY-MM-DD belgelerine kaydedilir. Gün hesabı Europe/Istanbul saat dilimindedir. Günlük hedef ayarı kaydedilince o günün hedef geçmişi de aynı işlemde güncellenir. Gün içinde son kaydedilen hedef geçerlidir; gün içindeki tüm değişikliklerin ayrı sürüm arşivi tutulmaz. Daha eski günler güncellenmez. Daha önce global hedefi olup henüz günlük hedef kaydı bulunmayan hesaplarda, bugüne ilk başarılı pozitif öğün kaydı veya dünden kopyalama yapıldığında güncel hedef yakalanır. Hedefi hiç belirlenmemiş alanlar null, açıkça sıfır girilen alanlar 0 olarak korunur.

Geçmiş/gelecek tarihli gün düzenleme ve eski öğün içe aktarma mevcut hedeflerden geçmiş üretmez. Kaynak öğünü kopyalamak kaynak günün hedefini taşımaz; yalnızca bugünkü hedef yakalanır. Hedef geçmişi olmayan eski günler bilinmiyor olarak kalır. Tarayıcı, tarihsel hedef belgesini genel okuma/yazma/içe aktarma API’leriyle oluşturamaz veya değiştiremez. Hedef veya öğün ile günlük hedef kaydı tek işlemde tamamlanır; hata, çakışma, kapanmış oturum veya 3660 günlük teknik sınır durumunda yarım kayıt oluşmaz. Plan/asistan hedefleri günlük takip hedefinin yerine kullanılmaz.

İlerlemem’de hedef çizgileri açılıp kapatılabilir. Tabloda her günün kendi hedefi, yüzde ve farkı gösterilir. Hedef geçmişi olmayan, öğün kaydı olmayan, hedefi boş/sıfır olan veya ilgili besin bilgisi eksik günlerde yüzde/fark hesaplanmaz. Gerçek sıfır tüketim kaydı, pozitif hedef varsa yüzde 0 olarak karşılaştırılabilir. Grafik aynı dönemin görünür değer ve hedefleriyle ortak ölçek kullanır. Gün ayrıntısı kaydedilmiş hedefleri gösterir. Filiz yalnızca hedef ve besin bilgisi bilinen kayıt günlerine dayanan sayısal notlar verir; sağlık sonucu çıkarmaz.

012_daily_target_history.sql mevcut kayıtları değiştirmeden ayrılmış hedef belge türünü ekler; bu bilgisayarda uygulanmıştır. Yeni kurulumda node server/db/migrate.js çalıştırılır. Hesaba özel hedef belgeleri mevcut veri dışa aktarma, hesap silme ve şifreli yedek/geri yükleme kapsamındadır. Geçmişi görüntülemek hedef verisi yazmaz veya açık taslakları değiştirmez.


## Kendi tariflerim

Kayıtlı öğünlerim sayfası iki sekmeye ayrılır: mevcut öğün şablonları ve Kendi tariflerim. Sekmeler arasında açık düzenleme taslakları korunur. Kullanıcı en fazla 10 tarif, tarif başına 20 farklı ürün malzemesi ve 1–50 tam porsiyon tanımlar. Her malzeme için etiketin g/ml biriminde toplam 0,1–100000 miktar girilir. Toplam ve bir porsiyonun yaklaşık kalori/makroları gösterilir; bilinmeyen besinler sıfır sayılmaz. Malzeme verisi tamamen bilinmiyorsa ilgili besin Bilgi yok olarak görünür.

Önizlemede 0,1–50 porsiyon, tarih ve öğün seçilir. Malzemeler miktar × yenilen porsiyon / tarif porsiyon sayısı ile ölçeklenir. Pişirme kaybı, yağ emilimi veya gram/ml dönüşümü tahmin edilmez. Tek onayla malzemeler günlük öğüne ayrı satırlar olarak kaydedilir. Aynı malzemeler bu öğünde varsa işlem tümüyle durur; mevcut miktarlar sessizce değiştirilmez. Malzemelerden biri silinmişse veya ölçüsü değişmişse önce tarif düzeltilir. Güncel ölçüyü kullan seçimi miktarı boşaltır; kullanıcı yeni değeri açıkça girer.

Tarif tanımları hesaba özel recipes belgesinde saklanır. POST /api/v1/nutrition/recipes/apply sunucuda mevcut tarif sürümünü, günlük sürümü, oturumu, hesap sahipliğini, katalog erişimini ve onaylanan etiket önizlemesini denetler. Tarayıcıdan besin toplamı kabul edilmez; sunucu güncel ürünlerle kendi snapshotlarını üretir. Önizlemeden sonra etiket değişmişse yeniden önizleme istenir. Günlük 100 ürün, kayıt boyutu ve gün sınırları geçerlidir. Eşzamanlı/tekrarlı istekler günlük revision ile korunur; tüm malzemeler ve varsa günlük hedef aynı transaction içinde kaydedilir. Geçmiş günlere güncel hedef yazılmaz.

Tarifi değiştirmek veya silmek eski öğün miktarlarını ve etiket snapshotlarını değiştirmez. Kullanılamayan ürünlü değişmemiş tarifler, diğer tariflerin eklenmesini/silinmesini engellemez. Tarif içe aktarma kapalıdır; kullanıcı ürünlerinin önce hesaba aktarılmış olması gerekir. Veri dışa aktarma, hesap silme ve şifreli yedekleme tarifleri kapsar. 013_personal_recipes.sql yalnızca yeni belge türünü ekler; mevcut kayıtları korur. Güncelleme komutu node server/db/migrate.js; bu bilgisayarda uygulanmıştır. Yeni paket gerekmez.

Asistan geliştirmesi için kullanıcı onayını her bölüme bağlayan görev belgesi: [Claude yapay zekâ asistanı devir dosyası](docs/CLAUDE_AI_ASSISTANT_HANDOFF.md).


## Kaynaklı içerik analizi

Ürün detayında FitizBaby İçerik Özeti; etiket gözlemini, resmî bilimsel/kamusal dayanağı ve yorumun sınırını ayrı gösterir. Her yorumdaki “Bu yoruma nasıl vardık?” alanı kaynak başlığını, kurumunu, ilgili bölümünü ve inceleme tarihini açar. WHO, EFSA, NHS ve AB ölçütleri tek bir sağlık puanına çevrilmez; kurum bağlantısı ürün onayı veya klinik ürün testi değildir. Genel bilgi ile üretici/satıcı etiket kaynağı birbirinden ayrıdır.

Porsiyon alanı bilinen 100 g/ml değerlerini ölçekler; bilinmeyenler sıfır sayılmaz. Gram/ml dönüşümü, güvenli tüketim miktarı veya kişisel hastalık riski hesaplanmaz. İçindekiler satırları tıklanabilir; kaynaklı açıklaması bulunmayan bileşenlerde bu durum açıkça belirtilir. Ürün kartları, karşılaştırma ve giriş öncesi/sonrası ana sayfa bu keşfe bağlantı verir. Tekrarlayan eski genel fayda/uyarı blokları ürün detayından kaldırılmıştır.

İlk katalog güncellemesinde Alpro Şekersiz Badem İçeceği 1 L üretici verisi ve yerel resmî görseliyle eklendi; katalog 24 üründür. Alpro Original ve İçim Süzme Yoğurt’un üretici sayfasında bulunan eksik alanları tamamlandı. Eski günlük besin snapshotları korunur. Toplu katalog, barkod/OCR ve ortak katkı inceleme kuyruğu henüz uygulanmadı.

Kaynak ve yayın kuralları: [İçerik analizi dayanakları](docs/CONTENT_ANALYSIS_SOURCES.md). `npm run test:content` miktar/eşik/birim/bilinmeyen değer ve yanlış eşleşme denemelerini; `npm run catalog:audit` kategori kapsamını ve yerel katalog bütünlüğünü kontrol eder. Yeni paket veya veritabanı migration’ı gerekmez.


İçerik özetinin ilk görünümü kısa dikkat başlıklarından oluşur. Başlık açılınca açıklama ve sınırlar, “Gerekçe ve resmî kaynaklar” açılınca kanıt zinciri görünür. Katkılar, içerik notları, porsiyon hesabı ve yöntem varsayılan kapalıdır. Bildirilen alerjen adları ve eksik veri işareti ilk görünümde korunur; ürün değişince açık detaylar ve porsiyon alanı sıfırlanır. Karşılaştırmada da dikkat noktaları önce, katkılar isteğe bağlı gösterilir. Açıklamalar mevcut ürün verisi ve kaynaklı değerlendirme kuralları üzerinden üretilir.


İçerik değerlendirmesi bütün ürünlerde yağ, şeker, tuz ve doymuş yağın orta/yüksek miktar bantlarını kullanır. Gıda/içecek türü ve 100 g/ml referansı ayrı ele alınır. Miktarı bilinmeyen tuz/doymuş yağ kaynakları, beyanlı trans yağ/kısmen hidrojenize yağ, kafein ve altı özel renklendirici için dar koşullu başlıklar eklenmiştir. Kaynaklı işlem bilgisi varsa nişastalı ürünlerde akrilamid oluşumu olasılığı ölçümden açıkça ayrılır. MSG ve sıradan E kodları otomatik zarar sayılmaz. Ürün kartında iki başlıktan fazlası varsa kalan dikkat noktası sayısı gösterilir; ayrıntı ve kaynaklar kapalı kalır. Noutos’un eksik etiket alanları üretici/satıcı kaynağıyla tamamlanmış, Doritos etiketi yeniden kontrol edilmiştir. Yeni API, veri tabanı migration’ı veya paket eklenmedi.
