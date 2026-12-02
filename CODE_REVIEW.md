# CODE_REVIEW.md — UniPass Kod İncelemesi

| Alan | Değer |
|---|---|
| Ders | Yazılım Geliştirme Süreçleri |
| Proje | Campus Operations — Team UniPass |
| Takım | Amine Sığırcı, Rabia Düzen, Afnan Mustafa |
| Hazırlayan (taslak) | **Rabia Düzen** (bu hafta kod incelemesi bayrağını Amine'den devraldı) |
| İnceleme durumu | ⏳ **Takım incelemesi bekleniyor** (Rabia + Amine) |
| Tarih | 2026-12-02 |
| İncelenen sürüm | `index.html` — tek dosya istemci prototipi (refaktör öncesi 2.518 satır) |
| İnceleme yöntemi | Ana kod blokları bazında inceleme (satır satır değil) + AI destekli statik analiz + insan doğrulaması + gerçek tarayıcı testi |

> Bu dosya **kod review** çıktısıdır. Uygulanan düzeltmelerin teknik ayrıntısı ve
> regresyon kanıtları `REFACTORING.md` dosyasındadır.

---

## 1. Yönetici Özeti

Uygulama; kütüphane masa haritası, derslik/yoklama ve idari analitik olmak üzere
üç sekmeden oluşan, `localStorage`/backend kullanmayan bir **istemci taraflı
simülasyon prototipidir**. İnceleme sonucunda:

1. **En kritik bulgu kapasite modelidir.** Koltuk istatistikleri sabit
   çarpanlarla (`avail * 28 + 14`, `occ * 31 + 45`, `ghost * 12 + 6`)
   üretiliyordu. Sonuç: gösterilen toplam `378 + 634 + 54 = 1.066` iken sistem
   `1.423` koltuk iddia ediyordu. Hocanın derste anlattığı "20 kişilik kapasiteye
   göre %80 eşiği = 16, gerçek kapasite 80 ise eşik 64'tür" hatasının bu
   prototipteki karşılığı budur.
2. **Zamanlayıcı ve mola akışı çift sayıyordu.** `breakSecondsRemaining` ve
   `desk.breakTime` aynı anda azaltılıyor, aynı masa için iki farklı serbest
   bırakma yolu çalışabiliyordu (çift log / yarış durumu riski).
3. **İnceleme sırasında test raporunda olmayan ek bulgular** da tespit edildi:
   dolu masaya ikinci check-in'i engelleyen bir kontrol yoktu, kullanıcı
   girdileri `innerHTML`'e kaçışsız yazılıyordu (DOM XSS), yoklama durumu
   değişince bayat `time`/`method` alanları kalıyordu.

Toplam **13 bulgu** kayda geçirildi; 13'ü bu hafta düzeltildi, kapsam dışı
bırakılan 5 bilinen sınır ayrıca listelendi.

---

## 2. İncelenen Yapı (Mimari Özet)

- **Tek dosya:** `index.html` içinde HTML + Tailwind (CDN) + vanilla JS.
- **Durum yönetimi:** Global `let/const` değişkenleri (`desks`, `studentSession`,
  `attendanceList`, `ghostLogs`, `issuesList`, `classrooms`). Kalıcılık yok.
- **Veri modeli:** `desks` dizisi (36 denek masa), her kayıt
  `{ id, zone, status, hasPower, user, breakTime }`. Durumlar:
  `available | occupied | ghost_warning`.
- **Render yaklaşımı:** Fonksiyonlar doğrudan DOM'a yazar; sanal DOM / framework yok.
- **Zamanlayıcılar:** `startSessionTimer`, `startOtpTicker`, `initLiveClock`
  (`setInterval`).

---

## 3. Ana Kod Blokları Haritası

Satır numaraları refaktör sonrası `index.html` dosyasına aittir; blok adları
refaktör öncesi/sonrası sabittir.

| # | Blok | Konum (yaklaşık) | Sorumluluk | Bağımlı Olduğu Yapılar |
|---|------|------------------|------------|------------------------|
| 1 | Ses sentezleyici | `playSound` (1527) | Web Audio ile beep/warning/success | `audioCtx` |
| 2 | Global state & mock veri | 1575–1745 | `desks`, `classrooms`, `attendanceList`, `ghostLogs`, `issuesList` | — |
| 3 | Kapasite modeli & yardımcılar | 1647–1710 | `LIBRARY_CAPACITY`, `getSeatStats`, `escapeHtml`, `releaseDeskEntity`, `addGhostLog`, `closeDeskModalIfShowing` | `desks` |
| 4 | Başlatma | 1745 (`DOMContentLoaded`) | İlk render + timer'ları başlatır | tüm render fonksiyonları |
| 5 | Rol değiştirici | `switchRole` (1767) | Öğrenci / akademisyen / idari görünüm | `switchSection`, toast |
| 6 | Sekme değiştirici | `switchSection` (1797) | Bölüm görünürlüğü + adres çubuğu | `section-*`, `address-bar-path` |
| 7 | Masa grid render + filtre | `getFilteredDesks` (1826), `renderDesks` (1839) | Bölge/durum/priz/arama filtresi ve masa kartları | `desks`, `studentSession`, `formatSeconds` |
| 8 | İstatistik özeti | `updateStatsSummary` (1958) | Koltuk/kişi/ghost sayaçları | `getSeatStats`, `desks` |
| 9 | Masa detay modalı | `openDeskModal` (1972) | Masa durumu + rol bazlı aksiyonlar | `desks`, `studentSession`, modal DOM |
| 10 | QR modal & check-in | `openQRModal` (2085), `completeQRScan` (2106) | Masa/derslik check-in akışı | `desks`, `attendanceList`, session |
| 11 | Mola / ghost timeout | `toggleStudentBreak` (2152), `simulateGhostTimeout` (2177), `forceReleaseDesk` (2200), `checkoutStudentSession` (2212) | 15 dk mola, otomatik serbest bırakma, log | `desks`, `ghostLogs`, `studentSession` |
| 12 | Derslik & yoklama | `renderClassrooms` (2254), `renderAttendanceTable` (2284), `toggleStudentAttendanceStatus` (2326), `addNewStudentPrompt` (2347) | Derslik doluluk kartları, yoklama tablosu | `classrooms`, `attendanceList` |
| 13 | OTP ticker | `startOtpTicker` (2388) | Dinamik QR/OTP simülasyonu | `otpCountdown` |
| 14 | Log & arıza yönetimi | `renderGhostLogs` (2405), `renderIssuesList` (2426), `submitNewIssue` (2475) | Hayalet logları ve arıza kayıtları | `ghostLogs`, `issuesList` |
| 15 | Zamanlayıcı & yardımcılar | `startSessionTimer` (2501), `formatSeconds`, `formatHMS` | Süre sayaçları, biçimlendirme | `desks`, `studentSession` |
| 16 | Toast bildirimi | `showToast` (2550) | Windows 7 tarzı bildirim | `toast-container` |

---

## 4. Bulgular (Risk Register)

Önem: **Kritik / Yüksek / Orta / Düşük**.

| ID | Önem | Konum | Bulgu | Etkilenen Modüller | Durum |
|----|------|-------|-------|--------------------|-------|
| CR-01 | **Yüksek** | `updateStatsSummary` | Koltuk sayaçları sabit çarpanlarla üretiliyor; toplam `1.066 ≠ 1.423`. | Dashboard kartları, ghost rozeti, kapasite anlatısı | ✅ Düzeltildi |
| CR-02 | Düşük | `mvp-test-report.md` / `desks` | Test raporu "35 örnek masa" diyor; kodda **36** masa var. | Doküman tutarlılığı | ⚠️ Raporlandı (eski kanıt dosyası değiştirilmedi) |
| CR-03 | Orta | `renderDesks` | Boş filtre sonucunda `return` öncesi `updateStatsSummary()` çağrılmıyor. | İstatistik kartları | ✅ Düzeltildi |
| CR-04 | Orta | `renderDesks`, `openDeskModal` | `isMine` kontrolü `ghost_warning` temasını eziyor; moladaki kendi masa "Sizin" görünüyor. | Masa kartı, detay modalı | ✅ Düzeltildi |
| CR-05 | **Yüksek** | `startSessionTimer`, `simulateGhostTimeout` | Mola süresi iki ayrı değişkende sayılıyor; aynı masa için iki serbest bırakma yolu var (çift log / yarış). | Mola banner'ı, ghost logları, masa durumu | ✅ Düzeltildi |
| CR-06 | Orta | timeout / force release | Masa otomatik boşalırken açık detay modalı güncellenmiyor/kapanmıyor. | `#modal-desk` | ✅ Düzeltildi |
| CR-07 | **Yüksek** | `completeQRScan` | Check-in öncesi "masa müsait mi?" kontrolü yok; doğrudan çağrıda dolu masa işgal edilebiliyor. | Check-in akışı, masa durumu | ✅ Düzeltildi |
| CR-08 | Orta | `toggleStudentAttendanceStatus` | Durum `attended`'dan çıkarken eski `time`/`method` temizlenmiyor. | Yoklama tablosu, ÖBS özeti | ✅ Düzeltildi |
| CR-09 | Orta | `addNewStudentPrompt` | Numara `prompt`'u iptal edilirse `id = null` ile kayıt eklenebiliyor. | Yoklama listesi | ✅ Düzeltildi |
| CR-10 | Düşük | Derslik KPI kartı | "Kayıtlı Öğrenci" değeri statik `65`; liste büyüyünce güncellenmiyor. | Yoklama KPI'ları | ✅ Düzeltildi |
| CR-11 | Düşük | `openDeskModal` | `innerText` içine `&bull;` yazıldığı için ekranda literal `&bull;` görünüyor. | Masa detay özellik satırı | ✅ Düzeltildi |
| CR-12 | **Yüksek (güvenlik)** | `renderAttendanceTable`, `renderIssuesList`, `showToast` | Kullanıcı girdileri `innerHTML`'e kaçışsız yazılıyor → DOM XSS. | Yoklama, arıza listesi, toast | ✅ Düzeltildi |
| CR-13 | Düşük | `submitNewIssue` | Boş konumla arıza kaydı oluşturulabiliyor. | Arıza listesi | ✅ Düzeltildi |

### Kritik bulguların ayrıntısı



**Önce:**
```js
const avail = desks.filter(d => d.status === 'available').length;      // 13
const occ   = desks.filter(d => d.status === 'occupied').length;       // 19
const ghost = desks.filter(d => d.status === 'ghost_warning').length;  // 4

statAvailable.innerHTML = `${avail * 28 + 14} ...`; // 378
statOccupied.innerHTML  = `${occ * 31 + 45} ...`;  // 634
statGhost.innerHTML     = `${ghost * 12 + 6} ...`;  // 54
// 378 + 634 + 54 = 1.066  ≠  1.423
```

**Sorun:** Sihirli sayılar tek bir kapasite kaynağına bağlı değil. Salon bazlı
filtreleme veya masa sayısı değiştiğinde sayaçlar sessizce yanlışlanır. Ayrıca
`SALON A = 450 koltuk` başlığıyla gösterilen değerler birbirini tutmaz.

**Öneri / uygulanan:** Tek bir model (`LIBRARY_CAPACITY = 1423`,
`ZONE_CAPACITY = {A:450,B:420,C:310,D:243}`) ve masa başına türetilmiş koltuk
ağırlığı (`ZONE_SEAT_WEIGHT`) kullanmak. Böylece toplam her zaman 1.423'tür.

#### CR-05 — Çift sayılan mola zamanlayıcısı

**Önce:**
```js
if (studentSession.inBreak) {
  studentSession.breakSecondsRemaining--;       // 1. sayaç
  ...
}
desks.forEach(d => {
  if (d.status === 'ghost_warning' && d.breakTime > 0) {
    d.breakTime--;                              // 2. sayaç (aynı masa)
    ...
  }
});
```

**Sorun:** Kendi masamız moladayken iki sayaç da azalıyor; sıfıra ulaşma anına
göre `simulateGhostTimeout()` ile genel döngü aynı masayı iki kez serbest
bırakabiliyor / iki log üretebiliyor.

**Öneri / uygulanan:** Tek doğruluk kaynağı `desk.breakTime`. Kendi molamızda
süre bitince `simulateGhostTimeout()` (toast + oturum sıfırlama), diğer
masalarda ortak `releaseDeskEntity()` + `addGhostLog()`.

#### CR-07 — Check-in'de müsaitlik kontrolünün olmaması

**Önce:**
```js
if (targetDesk) {
  targetDesk.status = 'occupied'; // ön koşul kontrolü yok
  ...
}
```

**Sorun:** UI akışı yalnızca boş masada buton gösterse de, fonksiyon doğrudan
çağrıldığında (konsol, gelecekteki yeni bir çağıran, yarış durumu) dolu masa
üzerine yazılabiliyordu.

**Öneri / uygulanan:** `status !== 'available'` ve "zaten benim değilse" →
işlemi reddet + hata toast'ı.

#### CR-12 — Kaçışsız kullanıcı girdisi (DOM XSS)

**Önce:** `addNewStudentPrompt()` ile girilen ad ve `submitNewIssue()` alanları
doğrudan `${s.name}` / `${issue.desc}` olarak `innerHTML`'e yazılıyordu.

**Öneri / uygulanan:** `escapeHtml()` yardımcısı; kullanıcı kaynaklı tüm
metinlerde (`attendance`, `issues`, `toast`) uygulanır.

---

## 5. Değişikliklerin Diğer Modüllere Etkisi (Impact Analysis)

Derste istenen "bu değişiklik başka modülü etkiliyor mu?" analizi:

| Değişiklik | Doğrudan dokunduğu | Dolaylı etkilenebilecek modüller | Doğrulama |
|---|---|---|---|
| CR-01 kapasite modeli | `updateStatsSummary` | Dashboard kartları, ghost rozeti, salon başlıkları | `getSeatStats` toplamı 1.423 (test #1) |
| CR-03 early-return | `renderDesks` | İstatistik kartları | Boş filtre testi (test #4) |
| CR-04 isMine / ghost | `renderDesks`, `openDeskModal` | Masa kartı teması, detay modalı | Mola rozeti testi (test #8) |
| CR-05 tek sayaç | `startSessionTimer`, timeout | Mola banner'ı, ghost logları, oturum banner'ı | Mola + timeout testleri (#7, #9) |
| CR-06 modal senkronu | release yolları | `#modal-desk` | Kod incelemesi + timeout testi |
| CR-07 check-in guard | `completeQRScan` | Masa durumu, eski masa serbest bırakma | Check-in testleri (#5, #6) |
| CR-08 yoklama alanları | `toggleStudentAttendanceStatus` | Yoklama tablosu, ÖBS özeti | Durum döngüsü testi (#10) |
| CR-10 dinamik roster | `renderAttendanceTable` | Derslik KPI kartı | Roster testi (#11) |
| CR-12 `escapeHtml` | yoklama/arıza/toast | Görsel metinler (normal girdide değişmez) | `escapeHtml` testi (#2) |

**Sonuç:** Değişikliklerin hiçbiri front-end düzenini veya kullanıcı akışını
yeniden tasarlamıyor; yalnızca iç mantık düzeltiyor. Görünür tek fark, kasıtlı
olarak düzeltilen sayaç değerleri ve hata durumlarındaki reddetme mesajlarıdır.

---

## 6. Kapsam Dışı Bırakılan Bilinen Sınırlar

Bu haftaki refactoring kapsamında **bilinçli olarak** ele alınmayanlar
(davranış/özellik değişikliği gerektirdiği için sonraki iterasyona bırakıldı):

1. **`localStorage` kalıcılığı yok** — sayfa yenilenince tüm oturum sıfırlanır (TEST-H2).
2. **Alt görev çubuğu (Superbar) senkronu yok** — `switchSection` yalnızca üst sekmeleri günceller (TEST-L1).
3. **RBAC yok** — rol geçişi yalnızca görünüm yönlendirmesidir; erişim kısıtı değildir.
4. **Gerçek eşzamanlılık / backend yok** — çok kullanıcılı yarış ve QR suistimali bu mimariyle doğrulanamaz.
5. **Tailwind CDN bağımlılığı ve sekme arka plan throttling'i** — çevrimdışı/dayanıklılık riski sürüyor.

Bunlar sonraki sürümün teknik risk kaydına girer ve bu haftaki refactor kapsamı
dışındadır.

---

## 7. AI Kullanım Beyanı

- **Araç:** Claude Code (AI destekli kod incelemesi).
- **Rol:** Kod bloklarını tarama, risk adaylarını çıkarma, diff önerisi.
- **İnsan doğrulaması:** ⏳ Her bulgunun takım tarafından okunup onaylanması
  bekleniyor. Otomatik davranış kontrolü headless Chrome regresyon testiyle
  yapılmıştır (`qa/`); bu, insan incelemesinin yerine geçmez.
- **İlke:** `AI önerir → İnsan değerlendirir → Evidence doğrular`.
  AI çıktısı, testle doğrulanmadan "geçti" kabul edilmemiştir.

---

## 8. Karar

CR-01…CR-13 düzeltmeleri iç yapıyı iyileştirecek şekilde uygulanmış ve 21
otomatik kontrolün tamamı geçmiştir. Ancak bu bir **taslaktır**: bulguların ve
uygulanan değişikliklerin takım tarafından incelenip onaylanması beklenmektedir.
Ayrıntı ve diff kayıtları için `REFACTORING.md` dosyasına bakınız.

**Hazırlayan (taslak):** Rabia Düzen
**İnceleme durumu:** ⏳ Takım incelemesi bekleniyor
**Tarih:** 2026-12-02
