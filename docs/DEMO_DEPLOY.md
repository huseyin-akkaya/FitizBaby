# FitizBaby ders demosunu yayınlama

Bu notlar düşük trafikli bir ders demosu içindir. Kişisel kullanıcıları, sağlık kayıtlarını, yerel e-posta kutusunu ve yedekleri taşımadan boş bir demo veritabanı kullanın. Kayıt kodları Neon Auth ile gönderilir. Parola kurtarma kapalıdır. Bu kurulum genel kullanıma hazır bir üretim hizmeti sayılmaz.

## 1. Yerel doğrulama

Web projesinin kökünde Node.js 24 ile çalıştırın. PostgreSQL araçlarının yolunu bilgisayarınıza göre düzenleyin.

```powershell
npm ci --include=dev
npm run build
node --test server/tests/site.smoke.js
npm run test:integration -- --pg-bin "D:\postgare\bin"
```

İlk test derlenmiş arayüzü, kayıt sayfasını ve API yönlendirmesini denetler. Entegrasyon testleri geçici bir veritabanında yeni hesapla ayrı bir oturum açıp mobil istemcinin kullandığı katalog, kişisel ürün ve favori isteklerini sınar.

## 2. Neon veritabanı

[Neon Free](https://neon.com/pricing) üzerinde Render hizmetine yakın, mümkünse Frankfurt bölgesinde yeni bir proje oluşturun. Sahip hesabının doğrudan bağlantısını seçin. [Neon rol belgelerine](https://neon.com/docs/manage/roles) göre panelde oluşturulan normal roller yönetici ayrıcalıkları taşıyabildiği için API rolünü SQL ile oluşturun.

Aşağıdaki komutta HOST, DB ve OWNER değerlerini yeni Neon projesinden alın. Komut sahip parolasını ayrıca sorar. [TLS doğrulaması](https://neon.com/docs/connect/connect-securely) için güncel psql kullanın.

```powershell
& "D:\postgare\bin\psql.exe" "host=HOST dbname=DB user=OWNER sslmode=verify-full sslrootcert=system" -W
```

Yalnızca yeni demo veritabanında, bir kez çalıştırın. [Parola komutu](https://www.postgresql.org/docs/current/app-psql.html) yeni rolün parolasını gizli olarak sorar. Benzersiz bir parola kullanın.

```sql
CREATE ROLE fitizbaby_app LOGIN;
\password fitizbaby_app
GRANT USAGE ON SCHEMA public TO fitizbaby_app;
SELECT has_schema_privilege('fitizbaby_app', 'public', 'CREATE');
\q
```

Sonuç false olmalı. Sahip hesabı ve fitizbaby_app için aynı veritabanına ait ayrı bağlantı adreslerini hazırlayın. URL içindeki özel karakterleri kodlayın. Adreslerde sslmode=verify-full kullanın. Şema geçişleri için [doğrudan bağlantı](https://neon.com/docs/connect/connection-pooling) gerekir.

Yeni bir PowerShell 7 oturumunda web dizininden çalıştırın. Adresleri komuta yazmadan gizli giriş alanlarına yapıştırın. Bu işlem mevcut yerel .env dosyalarını değiştirmez.

```powershell
try {
  $env:MIGRATION_DATABASE_URL = Read-Host 'Neon sahip URL' -MaskInput
  $env:DATABASE_URL = Read-Host 'Neon fitizbaby_app URL' -MaskInput
  $owner = [uri]$env:MIGRATION_DATABASE_URL
  $app = [uri]$env:DATABASE_URL
  if (!$owner.Host.EndsWith('.neon.tech') -or $owner.Host.Contains('-pooler.') -or
      $owner.Host -ne $app.Host -or $owner.AbsolutePath -ne $app.AbsolutePath -or
      !$app.UserInfo.StartsWith('fitizbaby_app:') -or
      $owner.Query -notmatch 'sslmode=verify-full' -or $app.Query -notmatch 'sslmode=verify-full') {
    throw 'Aynı doğrudan Neon adresini, veritabanı adını ve rolü kontrol edin.'
  }
  npm run db:migrate
  if ($LASTEXITCODE -ne 0) { throw 'Şema geçişi başarısız' }
} finally {
  $env:MIGRATION_DATABASE_URL = $null
  $env:DATABASE_URL = $null
  $owner = $app = $null
}
```

## 3. Web ve API için tek Render hizmeti

1. Yayına hazırlanan dosyaların web GitHub deposunda doğru dalda bulunduğunu kontrol edin. Özellikle render.yaml, server/site.js ve katalog rotası gerekli. Yerel .env dosyalarını, kişisel verileri ve sahip bağlantısını paylaşmayın.
2. [Render Blueprint](https://render.com/docs/blueprint-spec) ile web deposunu ve güncel dalı seçin. Hizmet planını Free olarak kontrol edin. DATABASE_URL alanına yalnızca sınırlı fitizbaby_app bağlantısını girin. MIGRATION_DATABASE_URL Render'a eklenmez.
3. Render adresi ve portu otomatik okunur. Web uygulaması ve API aynı HTTPS adresinde çalışır. Otomatik dağıtım kapalıdır. Değişiklikleri sonraki dağıtımlarda elle yayınlayın.
4. Ana sayfayı, ardından /register ve /api/health yollarını doğrulayın. Sağlık yanıtında database değeri connected olmalı. Render'ın düzenli sağlık kontrolü, gereksiz veritabanı sorgularını önlemek için ana sayfaya gider.
5. [Ücretsiz plan](https://render.com/docs/free) 15 dakika trafik almayınca uyuyabilir. İlk açılış yaklaşık bir dakika sürebilir. Sunumdan önce kayıt sayfasını kontrol edin. Kota ve harcama ayarlarını hesap panelinde doğrulayın.

## 4. Kayıt doğrulaması

Üretimde yeni kayıtlar için Neon Auth zorunludur. Demo, kendi genel Neon Auth adresini kullanır. Başka bir kurulumda NEON_AUTH_URL değerini ilgili projenin Auth URL adresine ayarlayın. Veritabanı bağlantısını bu alana yazmayın. Neon Auth ayarlarında Domains listesine APP_PUBLIC_URL ile aynı HTTPS site adresini ekleyin. 014_neon_verification.sql dahil tüm migration dosyalarını uygulayın. Yerel geliştirmede de doğrulama için NEON_AUTH_URL tanımlanabilir.

Paylaşımlı e-posta sağlayıcısı demo amaçlıdır. Kodla giriş Neon Auth içinde de bir kimlik oluşturur. FitizBaby parolası Neon Auth'a gönderilmez. Hesap silme işlemi ayrı Neon kimliğini silmez. MAIL_MODE eski parola kurtarma ve bağlantı gönderme akışını yönetir.

## 5. Mobil teslim

Flutter tarafında FITIZBABY_URL tek HTTPS kök adresidir. Sonuna eğik çizgi, /register veya /api eklemeyin. GitHub kopyasında parametresiz çalışması için mobil depodaki DEMO.md yönergesini izleyin. Son olarak bilgisayardaki servisler kapalıyken başka ağdaki bir cihazla kayıt, giriş, katalog, favori ve öğün akışını sınayın.
