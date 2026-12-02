/*
 * UniPass — Refactoring Regression Self-Test
 * ------------------------------------------
 * index.html'in içine enjekte edilerek tarayıcıda (tercihen headless Chrome)
 * çalıştırılır. Sonuçlar sayfaya <pre id="SELFTEST"> olarak yazılır.
 *
 * Çalıştırma: qa/run-selftest.sh (bkz. qa/README.md)
 */
window.addEventListener('DOMContentLoaded', function () {
  var results = [];
  function ok(name, cond, detail) {
    results.push((cond ? 'PASS' : 'FAIL') + ' :: ' + name + (detail ? (' :: ' + detail) : ''));
  }
  function txt(id) {
    var e = document.getElementById(id);
    return e ? e.innerText.trim() : '<missing>';
  }

  try {
    /* 1. Tek kapasite modeli: koltuk toplamı 1.423 olmalı */
    var s = getSeatStats(desks);
    ok('stats toplami = LIBRARY_CAPACITY', s.available + s.occupied + s.ghost === LIBRARY_CAPACITY, JSON.stringify(s));
    ok('avail+occ+ghost = 1423', (s.available + s.occupied + s.ghost) === 1423);
    ok('stat-available DOM guncel', txt('stat-available-count').indexOf(String(s.available)) === 0, txt('stat-available-count'));

    /* 2. XSS kaçış yardımcısı */
    ok('escapeHtml <b>', escapeHtml('<b>x</b>') === '&lt;b&gt;x&lt;/b&gt;', escapeHtml('<b>x</b>'));

    /* 3. Saf filtre fonksiyonu */
    currentZone = 'A'; statusFilter = 'all'; filterPowerOnly = false;
    var fa = getFilteredDesks();
    ok('getFilteredDesks zone A', fa.length > 0 && fa.every(function (d) { return d.zone === 'A'; }), 'len=' + fa.length);
    currentZone = 'all';

    /* 4. Boş filtrede istatistik güncellenmeli (early-return hatası) */
    currentZone = 'Z'; renderDesks();
    ok('bos filtrede stats guncel', txt('stat-available-count') !== '<missing>' && txt('stat-available-count').length > 0, txt('stat-available-count'));
    currentZone = 'all'; renderDesks();

    /* 5. Boş masaya check-in */
    var d01 = desks.find(function (d) { return d.id === 'A-01'; });
    var d14 = desks.find(function (d) { return d.id === 'A-14'; });
    d01.status = 'available'; d01.user = null; d01.breakTime = 0;
    studentSession.isSeated = true; studentSession.deskId = 'A-14'; studentSession.inBreak = false;
    completeQRScan('desk', 'A-01');
    ok('check-in A-01 -> occupied', d01.status === 'occupied' && studentSession.deskId === 'A-01');
    ok('eski masa A-14 serbest', d14.status === 'available');

    /* 6. Dolu masaya ikinci check-in reddi */
    var d02 = desks.find(function (d) { return d.id === 'A-02'; });
    var stBefore = d02.status;
    completeQRScan('desk', 'A-02');
    ok('dolu masaya 2. check-in reddedildi', d02.status === stBefore && studentSession.deskId === 'A-01', 'A-02=' + d02.status);

    /* 7. Mola: tek sayaç kaynağı */
    toggleStudentBreak();
    ok('mola ghost_warning + 900sn', d01.status === 'ghost_warning' && d01.breakTime === 900 && studentSession.inBreak === true);
    ok('breakSecondsRemaining kaldirildi', typeof studentSession.breakSecondsRemaining === 'undefined');

    /* 8. Kendi molamda ghost teması ezilmemeli */
    renderDesks();
    var tiles = document.querySelectorAll('#desks-grid .desk-tile');
    var mineTile = null;
    tiles.forEach(function (t) { if (t.innerText.indexOf('A-01') >= 0) mineTile = t; });
    ok('kendi molamda badge Mola gorunur', !!mineTile && mineTile.innerText.indexOf('Mola') >= 0, mineTile ? mineTile.innerText.replace(/\s+/g, ' ') : 'yok');

    /* 9. Zaman aşımı: masa serbest + oturum sıfır + log */
    var logsBefore = ghostLogs.length;
    d01.breakTime = 1; simulateGhostTimeout();
    ok('timeout masa serbest', d01.status === 'available' && d01.user === null);
    ok('timeout oturum sifirlandi', studentSession.isSeated === false && studentSession.deskId === null);
    ok('timeout log eklendi', ghostLogs.length === logsBefore + 1, 'logs=' + ghostLogs.length);

    /* 10. Yoklama: bayat time/method temizliği */
    var aidx = attendanceList.findIndex(function (x) { return x.status === 'attended'; });
    var st = attendanceList[aidx];
    toggleStudentAttendanceStatus(aidx);
    ok('attended->excused time/method temiz', st.status === 'excused' && st.time === '—' && st.method === 'Raporlu', st.status + '|' + st.time + '|' + st.method);
    toggleStudentAttendanceStatus(aidx);
    ok('excused->absent alanlar temiz', st.status === 'absent' && st.time === '—' && st.method === '—', st.status + '|' + st.time + '|' + st.method);
    toggleStudentAttendanceStatus(aidx);
    ok('absent->attended time atandi', st.status === 'attended' && st.time !== '—', st.status + '|' + st.time + '|' + st.method);

    /* 11. Kayıtlı öğrenci sayısı dinamik */
    ok('roster count = liste uzunlugu', txt('stat-roster-count') === String(attendanceList.length), txt('stat-roster-count') + ' vs ' + attendanceList.length);


    /* 12. Yeni yardımcılar mevcut */
    ok('getFilteredDesks fonksiyonu var', typeof getFilteredDesks === 'function');
    ok('releaseDeskEntity fonksiyonu var', typeof releaseDeskEntity === 'function');
  } catch (e) {
    results.push('FAIL :: EXCEPTION :: ' + (e && e.message ? e.message : e));
  }

  var pre = document.createElement('pre');
  pre.id = 'SELFTEST';
  pre.textContent = '\nBEGIN_SELFTEST\n' + results.join('\n') + '\nEND_SELFTEST';
  document.body.appendChild(pre);
});
