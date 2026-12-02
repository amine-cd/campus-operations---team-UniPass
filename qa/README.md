# QA — Refactoring Regression Self-Test

Bu klasör, `index.html` refaktöründen sonra davranışların bozulmadığını
doğrulayan tekrar üretilebilir bir duman/regresyon testi içerir.

## Ne test ediliyor?

`selftest.js`, uygulamanın gerçek fonksiyonlarını ve global state'ini
tarayıcı içinde çağırır. Sahte test sonucu üretmez; her kontrol gerçek
DOM/state değerine bakar.

| # | Kontrol |
|---|---------|
| 1 | Koltuk istatistikleri toplamı `1.423` ve tek kapasite modelinden gelir |
| 2 | `escapeHtml()` XSS kaçışı doğru çalışır |
| 3 | `getFilteredDesks()` bölge filtresini doğru uygular |
| 4 | Boş filtre sonucunda bile istatistikler güncellenir |
| 5 | Boş masaya check-in yapılabilir, eski masa serbest kalır |
| 6 | Dolu masaya ikinci check-in reddedilir |
| 7 | Mola `ghost_warning` + `900 sn` üretir, ikinci sayaç yoktur |
| 8 | Kendi molamızda masada "Mola" rozeti görünür (tema ezilmez) |
| 9 | Zaman aşımı masayı serbest bırakır, oturumu sıfırlar, log ekler |
| 10 | Yoklama durumu değişince bayat `time`/`method` temizlenir |
| 11 | "Kayıtlı Öğrenci" sayısı dinamiktir |
| 12 | Yeni yardımcı fonksiyonlar tanımlıdır |

## Çalıştırma

```bash
bash qa/run-selftest.sh
```

Farklı bir Chrome yolu için:

```bash
CHROME="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" bash qa/run-selftest.sh
```

Beklenen çıktı:

```text
BEGIN_SELFTEST
PASS :: ...
...
END_SELFTEST
```

> Not: Bu harness yalnızca istemci-içi mantığı doğrular. Gerçek çok kullanıcılı
> eşzamanlılık, QR suistimali ve kalıcılık (`localStorage`) bu prototipte
> kapsam dışıdır; bkz. `REFACTORING.md` "Bilinen Sınırlar".
