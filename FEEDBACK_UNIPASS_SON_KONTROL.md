# UniPass — Güncellenen Raporlar ve Son Kontrol Geri Bildirimi

**Takım:** Amine Sığırcı, Rabia Düzen, Afnan Mustafa  
**Değerlendiren:** Murat Göksu  
**İncelenen sürüm:** `2389ebf9ed7e5bdfb3700f751074fa0eb268b2df`

Sevgili UniPass ekibi,

Önceki geri bildirimleri yeniden ele almanız ve raporlarınızı düzenlemeniz olumlu bir adım. Prototipin sınırlarını açıklamanız, yapısal iyileştirmeler ile davranış düzeltmelerini ayırmanız ve insan incelemesinin önemini vurgulamanız dersimizin hedefleriyle uyumlu.

Bu değerlendirme belgeler ve değişiklik geçmişi üzerinden yapılmıştır. Bu incelemede uygulama ve testler yeniden çalıştırılmamış, yeni bir PASS sonucu üretilmemiştir. Önceki olumlu dönem sonu değerlendirmem geçerlidir.

## 1. Güncellenmiş Kod İnceleme Raporu

### Olumlu yönler

- Raporun taslak ve insan onayı bekleyen durumda olduğunun belirtilmesi yerinde.
- Kapasite toplamının aritmetik tutarlılığı ile gerçek doluluk ölçümünün farklı olduğunun açıklanması doğru.
- Tek bir `escapeHtml()` kontrolünün bütün kullanıcı girdisi yollarını doğrulamayacağının belirtilmesi önemli.
- Zaman aşımı fonksiyonunu doğrudan çağırmak ile sayacın doğal olarak sıfıra ulaşmasını sınamak arasındaki fark doğru ele alınmış.

### Tamamlanması gerekenler

Bulgu sayıları hâlâ `[X]`, `[Y]`, `[Z]` olarak bırakılmış. Test edilen commit ve düzeltme commit/PR alanları da doldurulmamış. Dolayısıyla rapor, 13 bulgunun hangilerinin doğrulandığını henüz göstermiyor.

Önceki ayrıntılı bulgu tablosuyla bağlantı kurarak her bulgunun gerçek durumunu belirtmeniz yeterli: **doğrulandı, açık, kısmen ele alındı veya henüz sınanmadı**.

Ayrıca “YZ çıktıları insan incelemesinden geçirilmiştir” ifadesi ile “insan onayı bekleniyor” durumu açıklığa kavuşturulmalı. Taslağın okunması, teknik bulguların doğrulanması ve nihai onay farklı aşamalardır.

## 2. Güncellenmiş Refactoring Raporu

### Olumlu yönler

Ortak yardımcı fonksiyonlara geçişin yapısal iyileştirme, dolu masaya check-in’in engellenmesinin davranış düzeltmesi olarak ayrılması doğru.

`getFilteredDesks()` için “saf fonksiyon” yerine “render işleminden ayrılmış filtreleme fonksiyonu” ifadesinin kullanılması mevcut kodu daha doğru anlatıyor. Kapasite dağılımının doğruluğunun yalnızca toplam eşitliğine dayandırılmaması da olumlu.

### Tamamlanması gerekenler

Refactoring öncesi/sonrası commit, test edilen commit ve ham test çıktısı alanları henüz doldurulmamış.

“Güçlendirilen regresyon kontrolleri” bölümünde anlatılan sayaç, öğrenci sayısı ve çalıştırıcı çıkış kodu kontrollerine ilişkin yeni test kodu veya çalıştırma kaydı bu güncellemede bulunmuyor. Son iki commit yalnızca belge ekliyor.

Bu maddeleri gerçek durumlarına göre **uygulandı, manuel kontrol edildi, planlandı veya henüz doğrulanmadı** şeklinde ayırın. Özellikle çalıştırıcının başarısız testleri doğru çıkış koduyla bildirdiği, uygulama ve kanıt olmadan tamamlanmış bir iyileştirme gibi sunulmamalı.

Kapsamlı yeniden düzenleme beklemiyorum; raporun mevcut durumla tutarlı olması yeterli.

## 3. Tüm Eğitmen Geri Bildirimleri ve Güncelleme Özeti

### Olumlu yönler

Kod inceleme, refactoring, QA ve dönem sonu geri bildirimlerini tek yerde toplamanız sonraki adımları görmeyi kolaylaştırıyor. Prototipin sınırlarını ve gelecek dönem geliştirilebilecek alanları korumanız da yerinde.

### Tamamlanması gerekenler

Belge, öneriler ile tamamlanmış işleri yer yer aynı anlatımla sunuyor. Test çalıştırıcısı ve güçlendirilmiş test senaryolarına ilişkin ifadeler, bunların uygulanıp çalıştırıldığı izlenimini verebiliyor. Ancak yeni commit’lerde ilgili dosyalar değiştirilmemiş.

Manuel kontrol yapılmış olabilir; bunun için tarih, sürüm ve gözlem kaydı eklenmeli. Özeti şu yapıda kısa bir tabloyla tamamlayabilirsiniz:

| Madde | Güncel durum | Kanıt veya açıklama | Kontrol eden |
|---|---|---|---|
| İlgili geri bildirim veya kontrol | Tamamlandı / Planlandı / Sınanmadı / Engellendi | Gerçek bağlantı veya gözlem | Ad soyad |

Önceki eğitmen değerlendirmesinden aktarılan gözlemler, yeni bir takım testi gibi sunulmamalı; kaynakları belirtilmelidir.

## 4. Afnan’ın Son Kontrol Katkısı

Yeni iki belge yükleme commit’i `rn2dw8jb5m-star` hesabından yapılmış. Hesabın herkese açık profilinde ad-soyad bulunmadığından, hesabı yalnızca depo kayıtlarıyla Afnan’a kesin olarak bağlayamıyorum. Hesap Afnan’a aitse belge düzenleme katkısı görünür durumdadır.

Afnan’dan beklediğim son kontrol katkısı için yeni özellik geliştirmesi gerekmiyor. Kendi adıyla kısa bir kayıt eklemesi yeterli:

- Kullandığı GitHub hesabı ve kontrol ettiği commit.
- Gerçekten denediği 3–5 temel akış.
- Her akış için beklenen sonuç, gözlenen sonuç ve PASS, FAIL, NOT RUN veya BLOCKED durumu.
- Fark ettiği sorunlar, sınırlar ve kısa kişisel değerlendirmesi.

Mola başlatma, zaman aşımı simülasyonu ve yoklama durumu değiştirme gibi mevcut akışlar seçilebilir. Elle tetiklenen zaman aşımı simülasyonu ile sayacın doğal olarak sıfıra ulaşması ayrı kontroller olarak kaydedilmelidir.

Kod değişikliği olmaması tek başına katkı olmadığı anlamına gelmez. İnceleme ve doğrulama katkısının da kime ait olduğu ve neye dayandığı anlaşılmalıdır.

## 5. Dönem Sonu Değerlendirmesi

UniPass’ın çalışan bir istemci prototipi ve geliştirme sürecini anlatan mühendislik kayıtları ortaya koymasını olumlu değerlendiriyorum. Son belgeler, geri bildirimleri takip ettiğinizi gösteriyor.

Beklediğim küçük tamamlayıcı adım; boş alanların gerçek bilgilerle doldurulması, planlanan işlerin tamamlananlardan ayrılması ve Afnan’ın son kontrol gözlemlerinin kendi adıyla kaydedilmesidir.

Amacımız bütün eksikleri dönem bitmeden kapatmak değil; neyin yapıldığını, neyin doğrulandığını ve neyin sonraki aşamaya kaldığını açıkça anlatabilmek.

Emeğinize sağlık.

## İnceleme Kaynakları

- [14 Aralık belge ekleme commit’i](https://github.com/amine-cd/campus-operations---team-UniPass/commit/3cad245696d053cf6b3c479c589ed40c49873bba)
- [21 Aralık güncellenmiş raporların eklendiği commit](https://github.com/amine-cd/campus-operations---team-UniPass/commit/2389ebf9ed7e5bdfb3700f751074fa0eb268b2df)
