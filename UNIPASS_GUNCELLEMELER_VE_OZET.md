# UniPass — Tüm Eğitmen Geri Bildirimlerine Göre Güncelleme Paketi ve Dönem Sonu Özeti

**Proje:** Campus Operations — Team UniPass (`amine-cd/campus-operations---team-UniPass`)  
**Takım Üyeleri:** Amine Sığırcı, Rabia Düzen, Afnan Mustafa  
**Değerlendiren:** MuratGoksu (Eğitmen Geri Bildirimleri: Code Review, Refactoring, QA, Dönem Sonu)

---

## Bölüm 1: Dönem Sonu Değerlendirmesi ve Yol Haritası (`FEEDBACK_FINAL.md`)

Projenin son hâli incelenmiş ve temel akışlar doğrulanmıştır:
* **Etkileşimli Ürüne Dönüşüm:** Kütüphane, yoklama ve operasyon ekranları ortak bir arayüzde birleştirilmiştir. Mola başlatma, zaman aşımı simülasyonu ve yoklama durumu değiştirme akışlarında kullanıcı işlemlerinin uygulama durumuna ve ilgili ekranlara yansıdığı gözlemlenmiştir.
* **Mühendislik İzlerinin Görünürlüğü:** Kod inceleme raporu, refactoring açıklamaları, test altyapısı ve bilinen sınırlamalar/YZ kullanım kayıtları ile geliştirme sürecinin mühendislik izleri korunmuştur.
* **Mevcut Durum ve Gelecek Aşama:** Mevcut çalışma, sınırları bulunan bir istemci prototipi olarak anlamlı bir mühendislik çıktısıdır. Önceki geri bildirimlerdeki iyileştirme önerileri sonraki aşamaya taşınacak bir **yol haritası** olarak değerlendirilir; gelecek dönem *Yazılım Mimarisi ve Araçları* dersinde harness mühendisliği, YZ ajanlarıyla kontrollü çalışma, doğrulama ve mimari yapı derinleştirilecektir.

---

## Bölüm 2: Kod İnceleme Raporu Güncellemeleri (`CODE_REVIEW.md` / `FEEDBACK_CODE_REVIEW.md`)

> **Durum Notu:** Rapor taslak aşamasındadır ve insan onayı beklemektedir; otomatik kontroller ile insan onayı ayrı tutulur. Bu aşamada yeni özellik eklenmemiş, mevcut bulguların durumunu netleştirmeye ve kanıtları güçlendirmeye odaklanılmıştır.

1. **Bulgu Sayıları ve Durum Tutarlılığı (13 Bulgu):** Özet ve tablo birebir uyumlu hale getirilir. 13 bulgunun tamamının düzeltilmiş sayılması yerine güncel durumları açıkça belirtilir (örneğin `CR-02` yalnızca raporlanmış görünüyorsa özetle çelişmeyecek şekilde güncel durum ve düzeltme notu eklenir); eski kanıt dosyaları korunur ve güncel durum/notlarla ilişkilendirilir.
2. **Takım İncelemesi ve İnsan Onayı:** Raporun taslak ve insan onayı bekliyor olduğu açıkça yazılır. İnceleme tamamlandığında inceleyen kişi, tarih ve karar kaydedilir; otomatik kontroller ile insan onayı ayrı tutulur.
3. **Kanıtların Kesin Sürüme Bağlanması:** İncelenen dosya adının yanında düzeltme commit'i / PR bağlantısı, test edilen commit ve doğrulama kanıtı (ham çalıştırma çıktısı ile birlikte) yer alır.
4. **Kapasite Modeli ve Simülasyon Etiketi:** Toplamın `1.423` olması aritmetik tutarlılık sağlar; ancak 36 temsili masadan ağırlıklandırmayla üretilen değerler gerçek anlık doluluk ölçümü değildir. Bu değerler **simülasyon** olarak etiketlenir ve toplam eşitliğinin yanında durumlara göre beklenen dağılım da kontrol edilir.
5. **Güçlendirilen Testler ve Güvenlik Doğrulamasının Sınırı:**
   * Boş filtre testinde değer/veri değiştirildikten sonra render sonucunda beklenen güncellemenin olduğu doğrulanır.
   * Zaman aşımı testinde doğrudan timeout fonksiyonunu çağırmanın ötesinde, sayacın sıfıra ulaşarak işlemi tetiklediği ve sonraki tetiklemede ikinci log oluşmadığı sınanır.
   * `escapeHtml()` yardımcı fonksiyonunun basit bir girdiyi dönüştürmesini sınamak tüm kullanıcı girdisi yollarının güvenli olduğunu göstermez; yoklama, arıza kaydı ve bildirim ekranlarında girdilerin metin olarak gösterildiği ayrıca doğrulanır ve güvenlik doğrulamasının kapsamı ile kalan sınırlar açıkça belirtilir.

---

## Bölüm 3: Refactoring Raporu Güncellemeleri (`REFACTORING.md` / `FEEDBACK_REFACTORING.md`)

> **Durum Notu:** Rapor taslak aşamasındadır ve insan incelemesi/onayı beklemektedir. Odak noktası yeni özellik eklemek yerine yapılan iyileştirmeleri doğru adlandırmak ve önemli davranışlar için kanıtları güçlendirmektir.

1. **Yapısal İyileştirmeler ile Davranış Düzeltmelerinin Ayrılması:** Önceki yapı, yapılan değişiklik ve gerekçe arasındaki bağ korunur; tabloda yapısal düzenlemeler ile hata/davranış düzeltmeleri **"Değişiklik Türü"** (`Yapısal İyileştirme` / `Davranış Düzeltmesi`) sütunuyla ayrılır (örneğin ortak fonksiyona ayırma refactor iken dolu masaya check-in'in reddedilmesi ayrı bir davranış düzeltmesidir).
2. **`getFilteredDesks()` Adlandırması:** Arama değerini DOM'dan ve filtreleri global değişkenlerden okuduğu için "saf fonksiyon" yerine **"render işleminden ayrılmış filtreleme fonksiyonu"** ifadesi kullanılır (istenirse veri ve filtreleri parametre olarak alan yapıya dönüştürülebilir).
3. **Kapasite Modelinin Ayrı Değerlendirilmesi:** Kapasite modelinin doğruluğu toplam eşitliğinden (`1.423`) ayrı değerlendirilir; dolu koltukların diğer durumlar çıkarılarak hesaplandığı belirtilir, temsili masaların ağırlıklandırılması açıklanır ve küçük örneklerle boş/dolu/mola dağılımları kontrol edilir; değerler gerçek doluluk gibi sunulmaz.
4. **Regresyon Kontrolleri ve Çalıştırıcı Çıkış Kodu:**
   * Boş filtre testinde önce değer değiştirilip render sonrası beklenen değere dönüş kontrol edilir.
   * Zaman aşımı testinde sayaç yolu ve ikinci log oluşmaması değerlendirilir; öğrenci sayısı testinde kayıt ekleme/çıkarma sonrası dinamik güncelleme gösterilir.
   * `run-selftest.sh` başarısız kontrol, `FAIL`, eksik sonuç bloğu veya eksik kontrol sayısında **başarısız çıkış kodu** üretir; çalıştırma ortamı (`pwd -W` ve varsayılan Chrome) belirtilir.
5. **Doğrulama Kapsamı ve İzlenebilirlik:** Geniş genellemeler yerine her önemli değişiklik ilgili kontrolle eşleştirilir, otomatik sınanmayanlar belirtilir ve refaktör öncesi/sonrası commit bağlantıları, test edilen commit ve ham çıktı eklenir; prototip sınırları ve bekleyen insan incelemesi açıkça vurgulanır.

---

## Bölüm 4: QA ve Regresyon Doğrulama Güncellemeleri (`qa/run-selftest.sh`, `selftest.js`, `README.md`)

1. **Çalıştırıcının Başarısızlığı Doğru Bildirmesi (`qa/run-selftest.sh`):** `FAIL` bulunması, eksik başlangıç/bitiş işareti veya beklenen kontrol sayısından (21) az kontrol çalışması durumlarında başarısız çıkış kodu döndürülür; geçici başarısız kontrol ile komutun başarısız bittiği doğrulanır.
2. **Test Beklentilerinin Güçlendirilmesi:**
   * **Boş filtre:** Önce farklı değer oluşturup render sonrasında beklenen değere döndüğü kontrol edilir.
   * **Kapasite:** Toplam eşitliğine ek olarak küçük, beklenen sonucu bilinen verilerle durum dağılımları sınanır.
   * **Zaman aşımı:** Sayacın sıfıra ulaşarak işlemi tetiklediği ve sonraki tetiklemede ikinci log oluşmadığı doğrulanır.
   * **Öğrenci sayısı:** Kayıt ekleme/çıkarma sonrası sayacın değiştiği kontrol edilir.
   * **Mola görünümü:** Metinde `"Mola"` bulunması ile görsel tema/CSS sınıfı ayrı ayrı kontrol edilir.
3. **Güvenlik Testi Kapsamı:** `escapeHtml()` tek örnek dönüşümünün tüm XSS risklerini gidermediği belirtilir; yoklama, arıza kaydı ve bildirim alanlarında girdinin HTML olarak yorumlanmadan metin olarak gösterildiği kontrol edilir ve `README.md` güvenlik iddiası bu kapsamla sınırlandırılır.
4. **Senaryo Başlangıç Koşulları ve İzolasyon:** Ardışık senaryoların birbirini etkilememesi için başlangıç koşulları ve temizlik netleştirilir (örneğin dolu masaya check-in testinde hedef masanın dolu olduğu test başında açıkça ayarlanır); tek `try/catch` içindeki hata kalan kontrolleri başarılı saymaz.
5. **Test Kodu ile Çalıştırma Kanıtının Ayrılması:** `selftest.js` ve çalıştırma betiği nasıl yapılacağını gösterir; gerçek çalıştırma kanıtında test edilen commit, tarih, ortam, tarayıcı sürümü, komut, ham çıktı ve sonuç özeti yer alır. `README.md` içindeki "beklenen çıktı" örneği gerçek çalıştırma kaydıyla karıştırılmaz; 12 senaryo grubu ile 21 kontrolün farklı sayımlar olduğu ve test kapsamı yüzdesi olmadığı açıklanır.
6. **Çalıştırma Ortamı ve Kapsam Dışı Konular:** Varsayılan Chrome yolu ve `pwd -W` kullanımının Windows/Git Bash ortamına özgü olduğu `README.md` içinde açıkça yazılır; gerçek çok kullanıcılı eşzamanlılık, kalıcılık ve QR suistimali kapsam dışı bırakılır.