# UniPass — Refactoring Raporu (Güncellenmiş Taslak)

> **Durum Notu:** Bu rapor şu anda **taslak** aşamasındadır ve **insan incelemesi / onayı beklemektedir**. Bu aşamada odak noktası yeni özellik eklemek yerine yapılan iyileştirmeleri doğru adlandırmak, yapısal düzenlemelerle davranış değişikliklerini ayırmak ve önemli davranışlar için kanıtları güçlendirmektir.

---

## 1. İnceleme Kapsamı, İzlenebilirlik ve Çalıştırma Ortamı

* **İncelenen Proje:** Campus Operations — Team UniPass (`amine-cd/campus-operations---team-UniPass`)
* **Önceki Yapı — Değişiklik — Gerekçe Bağlantısı:** Tekrarlanan masa serbest bırakma ve log işlemlerinin ortak yardımcılara taşınması, mola süresinin tek kaynaktan yönetilmesi ve davranış değişikliklerinin ayrı açıklanması ders hedefleriyle uyumlu şekilde kaydedilmiştir.
* **Sürüm ve Kanıt İzlenebilirliği:**
  * **Refaktör Öncesi Commit:** `[Refaktör Öncesi Commit Bağlantısı / Hash]`
  * **Refaktör Sonrası Commit:** `[Refaktör Sonrası Commit Bağlantısı / Hash]`
  * **Test Edilen Commit:** `[Test Edilen Commit Hash]`
  * **Ham Çalıştırma Çıktısı:** `[Ham Test Çıktısı Bağlantısı / Kaydı]`
  * **İnceleme ve Onay Kaydı (Takım İncelemesi Tamamlandığında):** İnceleyen kişi, tarih ve karar ayrı olarak kaydedilir; insan onayı bekleyen taslak durumu açıkça belirtilir.
* **Çalıştırma Ortamı:** Test betiğinde kullanılan `pwd -W` ve varsayılan Chrome tarayıcı ortamı raporda belirtilir.

---

## 2. Uygulanan Refaktörler ve Hata Düzeltmeleri (Yapısal vs. Davranış)

Tabloda yapısal iyileştirmeler ile davranış/hata düzeltmeleri ayrı tutulur ve **"Değişiklik Türü"** (`Yapısal İyileştirme` / `Davranış Düzeltmesi`) sütunu ile görünür kılınır. Örneğin ortak fonksiyona ayırma refactor kapsamındayken, dolu masaya check-in işleminin reddedilmesi ayrı bir davranış düzeltmesi olarak sınıflandırılır.

| Refaktör / Düzenleme | Önceki Durum | Yapılan Değişiklik | Değişiklik Türü | Gerekçe / Kapsam |
| :--- | :--- | :--- | :--- | :--- |
| Ortak Yardımcılar ve Mola Süresi | Dağınık masa serbest bırakma, log ve mola süresi | Ortak yardımcılara taşıma ve tek kaynaktan yönetim | Yapısal İyileştirme | Tekrarı azaltma ve tek doğruluk kaynağı |
| Dolu Masaya Check-in Kontrolü | Dolu masaya check-in akışı | Dolu masaya check-in'in reddedilmesi | Davranış Düzeltmesi | Davranış doğruluğu (ayrı davranış düzeltmesi) |
| `getFilteredDesks()` | Render ile iç içe filtreleme | Render işleminden ayrılmış filtreleme fonksiyonu | Yapısal İyileştirme | Render işleminden ayrılmış filtreleme fonksiyonu (veri ve filtreleri parametre olarak alan yapıya dönüştürülebilir; sırf ifade için kapsamlı yeniden yazım zorunlu değildir) |

*(Not: `getFilteredDesks()` için rapordaki kod arama değerini DOM'dan ve filtreleri global değişkenlerden okuduğundan "saf fonksiyon" olarak adlandırılmaz; bunun yerine **"render işleminden ayrılmış filtreleme fonksiyonu"** ifadesi kullanılır.)*

---

## 3. Kapasite Modeli ve Simülasyon Değerlendirmesi

* Kapasite modelinin doğruluğu, toplamın `1.423` çıkmasından **ayrı** değerlendirilir.
* Dolu koltuk sayısı toplam kapasiteden diğer durumlar çıkarılarak hesaplandığından, toplamın `1.423` çıkması dağılımın doğru modellendiğini tek başına göstermez.
* Temsili masaların koltuklara nasıl ağırlıklandırıldığı açıkça açıklanır.
* Küçük, beklenen sonucu önceden bilinen örneklerde boş, dolu ve mola durumları ayrı ayrı kontrol edilir.
* Üretilen değerler gerçek anlık doluluk ölçümü gibi sunulmaz; simülasyon kapsamı açıkça belirtilir.

---

## 4. Güçlendirilen Regresyon Kontrolleri ve Test Çalıştırıcısı

* **Boş Filtre Testi:** Filtre değeri veya veri değiştirildikten sonra render sonucunda beklenen değere döndüğü doğrulanır (önceki değerin de koşulu sağlaması ihtimaline karşı önce değer değiştirilir).
* **Zaman Aşımı (Timeout) Testi:** Doğrudan `simulateGhostTimeout()` çağırmanın ötesinde, sayacın sıfıra ulaşıp otomatik işlemi tetiklediği durum, sayaç yolu ve bir sonraki tetiklemede ikinci log oluşmadığı birlikte değerlendirilir.
* **Öğrenci Sayısı Kontrolü:** Listeye kayıt ekleme veya çıkarma sonrasında kontrol tekrarlanarak sayacın dinamik güncellendiği gösterilir.
* **Test Çalıştırıcısı (`run-selftest.sh`) Çıkış Kodu:** Tarayıcı işlemi başarılı bitse dahi kontroller başarısızsa komutun başarısız çıkış kodu üretmesi sağlanır. Başarısız kontrol, `FAIL` bulunması, beklenen sonuç bloğunun hiç oluşmaması veya eksik kontrol sayısı durumlarında başarısız çıkış kodu döndürülerek otomasyonda yanlış yeşil sonuç önlenir.

---

## 5. Doğrulama Kapsamı, Sınırlar ve Prototip Notları

* Sonuç iddiaları yalnızca doğrulama kapsamıyla sınırlandırılır; *"Tüm iddialar test çıktısıyla desteklenmiştir"* gibi geniş ifadeler yerine her önemli değişiklik ilgili kontrolle eşleştirilir ve otomatik sınanmayanlar açıkça belirtilir.
* Bir yardımcı fonksiyonun varlığının kontrol edilmesi davranışının doğrulandığı anlamına gelmez; basit bir kaçış testi de tüm kullanıcı girdisi yollarının güvenli olduğunu göstermez.
* Prototipin sınırları ve bekleyen insan incelemesi açıkça belirtilir.