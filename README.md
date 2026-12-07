# Fikir Fonksiyonu

Kampüste sohbet etmek, ilgi alanlarına göre topluluk bulmak ve birlikte üretmek için hazırlanmış bağımsız öğrenci platformu.

## Geliştirme

```powershell
npm install
npm run dev
```

Arama davranışlarını test et ve üretim sürümünü doğrula:

```powershell
npm test
npm run build
```

## Öğrenci topluluğu kurulumu (Supabase)

Topluluk alanı e-posta/şifre hesabı, e-posta doğrulaması, profil/fotoğraf,
paylaşım akışı, beğeni, topluluk üyeliği ve grup mesajları için Supabase
kullanır. Kayıt herkese açıktır; bu e-posta hesabı Ahi Evran öğrenciliğini
doğrulamaz. Gerçek veriler yalnızca giriş yapmış kullanıcılarca okunabilir.
İçerikler şikâyet edilebilir; şikâyetler otomatik gizlenmez ve moderatör
tarafından incelenir.

1. Supabase'te bir proje oluştur.
2. Supabase SQL Editor'de `supabase/migrations/20261029200000_community.sql`
   dosyasının tamamını çalıştır. Bu migration tabloları, erişim kurallarını,
   özel profil fotoğrafı bucket'ını ve gerçek zamanlı yayın tablolarını kurar.
3. Sonra diğer migration dosyalarını zaman damgası sırasıyla çalıştır:
   `20261116160000_student_network.sql`,
   `20261116223000_profile_bio_university.sql` ve
   `20261117150000_moderation.sql`,
   `20261117151500_site_feedback.sql`.
4. Moderasyon migration'ları tamamlandıktan ve moderatör hesabı kayıt olduktan
   sonra, SQL Editor'de aşağıdaki sorguyu çalıştır. `MODERATOR_EMAIL_HERE`
   yerine moderatör olacak kayıtlı hesabın e-posta adresini yaz. Bu sorgu
   kullanıcıyı yetkilendirir; e-posta adresini uygulama koduna veya Git deposuna
   ekleme.

   ```sql
   insert into public.moderators (user_id)
   select id
   from auth.users
   where lower(email) = lower('MODERATOR_EMAIL_HERE')
   on conflict (user_id) do nothing;
   ```

5. Supabase Project Settings → API bölümünden Project URL ve **publishable**
   (veya eski projelerde `anon`) istemci anahtarını al. `service_role` anahtarını
   asla istemciye, GitHub Pages'a veya bu depoya koyma.
6. `.env.example` dosyasını `.env.local` adıyla kopyalayıp URL ve istemci
   anahtarını doldur. `.env.local` git tarafından yok sayılır.
7. Authentication → URL Configuration altında yerel adresi (`http://localhost:5173`)
   ve yayımdaki adresi (`https://emirksdg.github.io/ahi-evran-makine/`) Site URL /
   Redirect URLs listesine ekle.
8. Authentication → Providers → Email'de e-posta doğrulamasını açık tut. Supabase'in
   varsayılan e-posta servisi deneme amaçlı ve limitlidir; gerçek kullanıcılar için
   kendi SMTP sağlayıcını yapılandır.
9. `npm run dev` ile test et. GitHub deposunda Settings → Secrets and variables →
   Actions → Variables altında `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY`
   değişkenlerini ekle; bunlar tarayıcıda kullanılan herkese açık proje
   bilgileridir. Pages kaynağının GitHub Actions olduğundan emin ol. `master`
   dalına gönderilen her değişiklik test edilir, bu değerlerle derlenir ve Pages'e
   dağıtılır. Yerelde `.env.local` kullanılır.

Supabase istemci anahtarı tarayıcıda görünür olacak şekilde tasarlanmıştır; güvenlik
Row Level Security kurallarına dayanır. Burada parola veya service-role anahtarı
tutulmaz. Profiller yalnızca giriş yapan kullanıcılara açıktır; avatar bucket'ı
özel tutulur ve oturum açmış kullanıcılar için süreli görüntü bağlantıları üretilir.
Şikâyetler hesap başına günde 20 ile sınırlıdır; aynı kullanıcı aynı içeriği
yalnızca bir kez bildirebilir. Moderatör kuyruğundan içerik gizlenebilir,
yeniden görünür yapılabilir veya şikâyet reddedilebilir. Topluluk mesajları,
gönderiler ve profil alanları kişisel veri içerebileceğinden gizlilik metni ve
veri saklama/silme politikasını ayrıca belirleyin. Geri bildirimleri yalnızca
giriş yapan kullanıcılar gönderebilir; günde 5 gönderiyle sınırlıdır ve
moderatör panelinden okunup incelendi olarak işaretlenebilir. Geri bildirim için
e-posta bildirimi gönderilmez. İlgili migration'lar veritabanında etkinleşmeden
güncellenmiş arayüzü yayımlamayın.
