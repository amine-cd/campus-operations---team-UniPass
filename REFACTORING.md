# REFACTORING.md — UniPass Refactoring Raporu

| Alan | Değer |
|---|---|
| Ders | Yazılım Geliştirme Süreçleri |
| Proje | Campus Operations — Team UniPass |
| Takım | Amine Sığırcı, Rabia Düzen, Afnan Mustafa |
| Hazırlayan (taslak) | **Rabia Düzen** |
| İnceleme durumu | ⏳ **Takım incelemesi bekleniyor** (Rabia + Amine) |
| Tarih | 2026-12-02 |
| Dosya | `index.html` (tek dosya prototip) |
| Dayanak | `CODE_REVIEW.md` bulguları CR-01…CR-13 |
| Doğrulama | `qa/run-selftest.sh` — headless Chrome, **21/21 PASS** |

---

## 1. Amaç ve İlke

Bu haftanın hedefi, **dış davranışı (front-end görünümü ve ana kullanıcı akışı)
bozmadan iç yapıyı iyileştirmek** ve kod incelemesinde tespit edilen riskleri
gidermektir.

Uygulanan ilkeler:

1. **Tek doğruluk kaynağı (single source of truth):** Aynı bilgiyi iki yerde
   tutma (kapasite, mola süresi gibi).
2. **Saf fonksiyonlara ayırma:** Filtreleme (`getFilteredDesks`) render'dan
   bağımsız hale getirildi.
3. **Ortak yardımcılar:** Tekrarlanan serbest bırakma/log/toast kodları
   `releaseDeskEntity`, `addGhostLog`, `escapeHtml` altında toplandı.
4. **Davranış düzeltmeleri ayrıca beyan edilir:** Refactor "davranışı
   değiştirmez" ilkesine sadık kalmak için, bilinçli olarak değişen her gözlemlenebilir
   davranış §5'te listelenmiştir.

---

## 2. Uygulanan Refaktörler

| ID | Refaktör | Önce | Sonra | Gerekçe |
|----|----------|------|-------|---------|
| R-01 | Kapasite modeli | `avail*28+14`, `occ*31+45`, `ghost*12+6` | `LIBRARY_CAPACITY`, `ZONE_CAPACITY`, `ZONE_SEAT_WEIGHT`, `getSeatStats()` | Sihirli sayıları kaldır; toplam 1.423'e sabitle |
| R-02 | Filtre ayrımı | `renderDesks` içinde inline filtre | `getFilteredDesks()` saf fonksiyonu | Test edilebilirlik + okunabilirlik |
| R-03 | Boş sonuç | `return` öncesi stats güncellenmiyordu | `updateStatsSummary()` her iki yolda | Sayaç tutarlılığı |
| R-04 | Masa serbest bırakma | 4 yerde kopyalanmış `status/user/breakTime` ataması | `releaseDeskEntity(desk)` | Tekrarı kaldır, tutarlılık |
| R-05 | Ghost log | 4 yerde kopyalanmış `unshift` bloğu | `addGhostLog(id, user, note)` | Tekrarı kaldır |
| R-06 | Modal senkronu | Otomatik boşalmada modal açık kalıyordu | `closeDeskModalIfShowing(deskId)` | State/DOM tutarlılığı |
| R-07 | Mola sayacı | `breakSecondsRemaining` + `desk.breakTime` | Yalnız `desk.breakTime` | Çift sayımı bitir |
| R-08 | Check-in ön koşulu | Kontrol yoktu | `status === 'available'` guard | Veri bütünlüğü |
| R-09 | `isMine` önceliği | Ghost teması eziliyordu | Mola durumunda ghost teması korunur | Görsel risk görünürlüğü |
| R-10 | Yoklama temizliği | Bayat `time/method` kalıyordu | Durum geçişinde temizle | Veri tutarlılığı |
| R-11 | Girdi doğrulama | Boş/iptal edilmiş id kabul ediliyordu | `null`/boş id reddi + toast | Veri bütünlüğü |
| R-12 | XSS kaçışı | Escape yoktu | `escapeHtml()` + kullanım | Güvenlik |
| R-13 | Dinamik roster | Statik `65` | `stat-roster-count` | Doğru KPI |
| R-14 | HTML entity | `innerText` + `&bull;` | `•` işareti | Görsel hata düzeltmesi |
| R-15 | Boş arıza konumu | Kabul ediliyordu | Reddet + toast | Girdi kalitesi |

---

## 3. Öne Çıkan Diff Kayıtları (Before → After)

### 3.1 R-01 — Tek kapasite modeli

**Before**
```js
function updateStatsSummary() {
  const avail = desks.filter(d => d.status === 'available').length;
  const occ   = desks.filter(d => d.status === 'occupied').length;
  const ghost = desks.filter(d => d.status === 'ghost_warning').length;

  statAvailable.innerHTML = `${avail * 28 + 14} ...`; // 378
  statOccupied.innerHTML  = `${occ * 31 + 45} ...`;   // 634
  statGhost.innerHTML     = `${ghost * 12 + 6} ...`;  // 54
}
// 378 + 634 + 54 = 1.066 ≠ 1.423
```

**After**
```js
const LIBRARY_CAPACITY = 1423;
const ZONE_CAPACITY = { A: 450, B: 420, C: 310, D: 243 };
const ZONE_SEAT_WEIGHT = /* salon kapasitesi / o salondaki masa sayısı */;

function getSeatStats(list) {
  let available = 0, ghost = 0;
  list.forEach(d => {
    const weight = ZONE_SEAT_WEIGHT[d.zone] || 0;
    if (d.status === 'available') available += weight;
    else if (d.status === 'ghost_warning') ghost += weight;
  });
  available = Math.round(available);
  ghost = Math.round(ghost);
  const occupied = Math.max(0, LIBRARY_CAPACITY - available - ghost);
  return { available, occupied, ghost, total: LIBRARY_CAPACITY };
}
```

**Sonuç (test #1):** `{"available":511,"occupied":738,"ghost":174,"total":1423}`
→ `511 + 738 + 174 = 1.423` ✅

### 3.2 R-02 / R-03 — Saf filtre + boş sonuç

**Before:** filtre `renderDesks` içinde; `filtered.length === 0` olunca
`updateStatsSummary()` çağrılmadan `return`.

**After:**
```js
function getFilteredDesks() {
  const searchEl = document.getElementById('desk-search');
  const query = (searchEl && searchEl.value ? searchEl.value : '').toLowerCase();
  return desks.filter(d => { /* zone, status, power, query */ });
}

function renderDesks() {
  const filtered = getFilteredDesks();
  if (filtered.length === 0) {
    grid.innerHTML = `...boş durum...`;
    updateStatsSummary();   // artık her yolda çağrılıyor
    return;
  }
  ...
}
```

### 3.3 R-07 — Tek sayaçlı mola

**Before:** `studentSession.breakSecondsRemaining--` **ve** `d.breakTime--`
aynı masada birlikte çalışıyordu.

**After:**
```js
desks.forEach(d => {
  if (d.status !== 'ghost_warning' || d.breakTime <= 0) return;
  d.breakTime--;

  const isMyBreak = studentSession.isSeated && studentSession.inBreak && studentSession.deskId === d.id;
  if (isMyBreak) {
    if (d.breakTime <= 0) simulateGhostTimeout();
    else breakCountdown.innerText = formatSeconds(d.breakTime);
    return;
  }
  if (d.breakTime <= 0) {
    releaseDeskEntity(d);
    addGhostLog(d.id, 'Sistem', '15 dk mola süresi tamamlandı...');
    closeDeskModalIfShowing(d.id);
    renderDesks();
  }
});
```

`studentSession.breakSecondsRemaining` alanı tamamen kaldırıldı.

### 3.4 R-08 — Check-in ön koşulu

**After:**
```js
if (targetDesk.status !== 'available' &&
    !(studentSession.isSeated && studentSession.deskId === id)) {
  showToast(`${id} numaralı masa müsait değil. Check-in yapılamadı.`, 'error');
  return;
}
```

### 3.5 R-12 — XSS kaçışı

**After:**
```js
function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
// renderAttendanceTable, renderIssuesList, showToast içinde kullanılır
```

---

## 4. Regresyon Testi (Gerçek Sonuçlar)

### 4.1 Ortam

- **Tarayıcı:** Chrome (headless, `--headless=new`, `--dump-dom`)
- **URL:** `file:///…/index.html` (uygulama CDN dışında yerel çalışır; test
  fonksiyonları CDN beklemez)
- **Komut:** `bash qa/run-selftest.sh`
- **Tarih:** 2026-12-02

### 4.2 Sonuç — 21/21 PASS

```text
BEGIN_SELFTEST
PASS :: stats toplami = LIBRARY_CAPACITY :: {"available":511,"occupied":738,"ghost":174,"total":1423}
PASS :: avail+occ+ghost = 1423
PASS :: stat-available DOM guncel :: 511 Koltuk
PASS :: escapeHtml <b>
PASS :: getFilteredDesks zone A :: len=18
PASS :: bos filtrede stats guncel :: 511 Koltuk
PASS :: check-in A-01 -> occupied
PASS :: eski masa A-14 serbest
PASS :: dolu masaya 2. check-in reddedildi :: A-02=occupied
PASS :: mola ghost_warning + 900sn
PASS :: breakSecondsRemaining kaldirildi
PASS :: kendi molamda badge Mola gorunur :: A-01 ⚡ Sizin • Mola (15:00)
PASS :: timeout masa serbest
PASS :: timeout oturum sifirlandi
PASS :: timeout log eklendi :: logs=5
PASS :: attended->excused time/method temiz :: excused|—|Raporlu
PASS :: excused->absent alanlar temiz :: absent|—|—
PASS :: absent->attended time atandi :: attended|14:17|Manuel (Öğr. Üyesi)
PASS :: roster count = liste uzunlugu :: 10 vs 10
PASS :: getFilteredDesks fonksiyonu var
PASS :: releaseDeskEntity fonksiyonu var
END_SELFTEST
```

> Bu sonuçlar elle yazılmamıştır; `qa/selftest.js` uygulamanın gerçek
> fonksiyonlarını çağırıp DOM/state değerlerini kontrol ederek üretmiştir.
> Test edilmeyen bir davranış PASS olarak işaretlenmemiştir.

### 4.3 Ek statik kontroller

```text
$ grep -n "breakSecondsRemaining\|\* 28\|\* 31\|\* 12" index.html
# (sonuç yok)  → eski sihirli sayılar ve ikinci sayaç tamamen kaldırıldı
```

- `index.html`: refaktör öncesi 2.518 satır → sonrası 2.593 satır.
- `git diff --stat`: `index.html | 285 ++++----` (180 ekleme, 105 silme).

---

## 5. Bilinçli Davranış Değişiklikleri (Refactor Dışı Düzeltmeler)

"Refactoring dış davranışı değiştirmez" ilkesine rağmen, kod incelemesinde
**hata** olarak sınıflandırılan şu davranışlar kasıtlı olarak düzeltilmiştir:

| Davranış | Önce | Sonra | Neden |
|---|---|---|---|
| Koltuk sayaçları | 378 / 634 / 54 (toplam 1.066) | 511 / 738 / 174 (toplam 1.423) | Yanlış veri |
| Sayaç etiketi | "Masa" | "Koltuk" | 1.423 koltuk modeliyle tutarlılık |
| Dolu masaya check-in | Sessizce işgal edebiliyordu | Reddedilir + toast | Veri bütünlüğü |
| Moladaki kendi masa | "Sizin" (mola görünmüyor) | "Sizin • Mola (mm:ss)" | Risk görünürlüğü |
| Otomatik boşalmada modal | Açık kalıyordu | Kapanır | State/DOM senkronu |
| Yoklama durumu değişimi | Eski saat/yöntem kalıyordu | Temizlenir | Veri tutarlılığı |
| Boş/iptal öğrenci no | `null` ile kayıt | Reddedilir + toast | Veri bütünlüğü |
| Kullanıcı metinleri | `innerHTML`'e ham | `escapeHtml` ile | Güvenlik (XSS) |

Front-end düzeni, renkler, sekmeler ve ana kullanıcı akışı korunmuştur.

---

## 6. Definition of Done Kontrolü

- [x] Kabul kriterleri (kod review bulguları) karşılandı.
- [x] Kod değişiklikleri izlenebilir (tek `index.html` diff'i + bu rapor).
- [x] Testler gerçek tarayıcıda çalıştırıldı ve sonuçlar belgelendi.
- [x] Kanıtlar repoya eklendi (`qa/selftest.js`, `qa/run-selftest.sh`).
- [x] Bilinen sınırlar ve ertelenen işler açıkça yazıldı.
- [ ] Takım incelemesi (Rabia + Amine) — *gözden geçirme ve onay bekleniyor.*
- [ ] Instructor feedback — *PR/commit linki paylaşıldıktan sonra.*

---

## 7. Bilinen Sınırlar ve Sonraki İşler

1. `localStorage` kalıcılığı (TEST-H2) — sayfa yenilemede state sıfırlanıyor.
2. Superbar/sekme senkronu (TEST-L1).
3. RBAC / gerçek rol yetkilendirmesi.
4. Gerçek backend, eşzamanlılık ve QR suistimali doğrulaması.
5. Tailwind CDN bağımlılığı ve sekme arka plan zamanlayıcı gecikmesi.

Bunlar özellik/mimari değişikliği gerektirdiğinden bu haftaki refactor kapsamı
dışında bırakılmıştır.

---

## 8. AI Kullanım Beyanı

- **Araç:** Claude Code.
- **Rol:** Refaktör önerileri, diff'lerin hazırlanması, test harness'inin
  oluşturulması.
- **İnsan rolü:** Bulguların seçimi, kapsam kararı ve davranış değişikliklerinin
  onayı **takım incelemesi bekliyor**. Test sonuçları otomatik harness ile
  üretilmiştir; takım onayı olmadan "kesinleşti" sayılmaz.
- **Doğrulama:** Tüm iddialar `qa/run-selftest.sh` çıktısıyla desteklenmiştir;
  çalıştırılmamış hiçbir test PASS olarak işaretlenmemiştir.

---

**Hazırlayan (taslak):** Rabia Düzen — 2026-12-02
**İnceleme durumu:** ⏳ Takım incelemesi bekleniyor
