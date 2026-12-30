/* Bộ máy dùng chung cho mọi môn: đọc kho câu (KHO), trộn đáp án, ra phiếu ôn và ra đề 4 phần (3 – 2 – 2 – 3 điểm).
   Chủ đề: { id, ten, ngan, nhom, gk (thuộc phạm vi giữa kì), ly, cong, sai, meo, mc, ds, tln, tl, sinh }
   mc: [câu hỏi, đúng, sai, sai, sai, giải thích] · ds: [câu dẫn, [[ý, 1|0, giải thích]×4]] · tln: [câu hỏi, đáp án số hoặc [chữ], đơn vị, giải thích]
   tl: [đề, lời giải, [[ý chấm, tỉ trọng]]] · sinh: { mc:{tên:hàm}, tln:{}, ds:{}, tl:{} } câu tự đổi số
   Ký hiệu: @f{}{} phân số, @s{} căn, ^{} _{} chỉ số, ~CH4~ công thức hoá học */
(function () {
  'use strict';
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function bam(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function sh(r, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function I(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
  function P(r, a) { return a[Math.floor(r() * a.length)]; }
  function NZ(r, a, b) { var v; do v = I(r, a, b); while (!v); return v; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function n(x, d) { if (d == null) d = 6; x = Math.round(x * Math.pow(10, d)) / Math.pow(10, d); return String(x).replace('.', ',').replace('-', '−'); }
  function sg(x) { return x < 0 ? '(' + n(x) + ')' : n(x); }
  function fr(a, b) { if (b < 0) { a = -a; b = -b; } var g = gcd(a, b) || 1; a /= g; b /= g; return b === 1 ? n(a) : (a < 0 ? '−' : '') + '@f{' + Math.abs(a) + '}{' + b + '}'; }
  function lin(cs, vs) { var s = ''; cs.forEach(function (c, i) { if (!c) return; var v = vs[i], m = Math.abs(c), t = m === 1 && v ? v : n(m) + v; s += s ? (c < 0 ? ' − ' : ' + ') + t : (c < 0 ? '−' : '') + t; }); return s || '0'; }
  function mc(r, q, dung, sai, ex, fig) { var o = [String(dung)]; sai.forEach(function (x) { x = String(x); if (o.length < 4 && o.indexOf(x) < 0) o.push(x); }); var t = sh(r, o); return { k: 'mc', q: q, o: t, a: t.indexOf(String(dung)), ex: ex, fig: fig }; }
  function tln(q, a, dv, ex, fig) { return { k: 'tln', q: q, a: a, dv: dv || '', ex: ex, fig: fig }; }
  function ds(q, y, fig) { return { k: 'ds', q: q, y: y, fig: fig }; }
  function tl(q, sol, rub, fig) { return { k: 'essay', q: q, sol: sol, rub: rub, fig: fig }; }
  window.H = { rng: rng, sh: sh, I: I, P: P, NZ: NZ, gcd: gcd, n: n, sg: sg, fr: fr, lin: lin, mc: mc, tln: tln, ds: ds, tl: tl };

  var PHAN = { mc: 12, ds: 2, tln: 4, tl: 3 };
  window.BANK = window.BANK || {};
  window.taoBank = function (m, kho, tuy) {
    tuy = tuy || {}; var TM = {}; kho.forEach(function (t) { TM[t.id] = t; });
    function kq(q, id, t) { q.id = id; q.t = t; return q; }
    function get(id) { // T1:mc:3  hoặc  T1:mc:ten~123
      if (tuy.get) { var z = tuy.get(id); if (z) return z; }
      var p = id.split(':'), t = TM[p[0]], x; if (!t) return null;
      if (p[2].indexOf('~') > 0) { var g = p[2].split('~'), f = t.sinh && t.sinh[p[1]] && t.sinh[p[1]][g[0]]; return f ? kq(f(rng(+g[1])), id, p[0]) : null; }
      x = t[p[1]] && t[p[1]][+p[2]]; if (!x) return null;
      if (p[1] === 'mc') { var o = sh(rng(bam(m + id)), x.slice(1, 5)); return kq({ k: 'mc', q: x[0], o: o, a: o.indexOf(x[1]), ex: x[5] || '', en: tuy.en }, id, p[0]); }
      if (p[1] === 'ds') return kq({ k: 'ds', q: x[0], y: x[1] }, id, p[0]);
      if (p[1] === 'tln') return kq(Array.isArray(x[1]) ? { k: 'fill', q: x[0], a: x[1], pre: x[2] || '', rong: x[1][0].length > 16, ex: x[3] || '', en: tuy.en } : { k: 'tln', q: x[0], a: x[1], dv: x[2] || '', ex: x[3] || '' }, id, p[0]);
      return kq({ k: 'essay', q: x[0], sol: x[1], rub: x[2], en: tuy.en, van: m === 'van', min: x[3] || 0 }, id, p[0]);
    }
    // câu dành riêng cho đề: 40% cuối của kho tĩnh, không xuất hiện khi ôn luyện
    function chia(t, loai) { var a = t[loai] || [], k = tuy.het ? a.length : a.length > 3 ? Math.ceil(a.length * (tuy.ti || 0.6)) : a.length > 1 ? Math.ceil(a.length / 2) : 0; return { on: a.map(function (_, i) { return i; }).slice(0, k || 1), de: a.map(function (_, i) { return i; }).slice(k) }; }
    function sinhId(t, loai, r) { var g = t.sinh && t.sinh[loai]; return g ? sh(r, Object.keys(g)).map(function (k) { return t.id + ':' + loai + ':' + k + '~' + (1 + Math.floor(r() * 1e6)); }) : []; }
    function lay(t, loai, k, r) { var a = sh(r, chia(t, loai).on.filter(function (i) { return t[loai] && t[loai][i]; })).map(function (i) { return t.id + ':' + loai + ':' + i; }), b = sinhId(t, loai, r), o = []; while (o.length < k && (a.length || b.length)) { if (b.length && (!a.length || r() < 0.6)) o.push(b.shift()); else o.push(a.shift()); if (!b.length && t.sinh && t.sinh[loai] && o.length < k && !a.length) b = sinhId(t, loai, r); } return o; }
    function pick(id, k, r, essay) { // phiếu 10 câu: 6 chọn đáp án, 2 đúng/sai, 2 trả lời ngắn; essay: tự luận
      var t = TM[id]; if (!t) return []; if (tuy.pick) { var z = tuy.pick(id, k, r, essay); if (z) return z; }
      if (essay) return lay(t, 'tl', k, r);
      if (k === 1) return lay(t, 'mc', 1, r);
      var d = lay(t, 'ds', Math.round(k * 0.2), r), s = lay(t, 'tln', Math.round(k * 0.2), r), a = lay(t, 'mc', k - d.length - s.length, r); return a.concat(d, s).slice(0, k);
    }
    function exam(st, no, seed) { // st 1: giữa kì, 2: cuối kì
      if (tuy.exam) { var z = tuy.exam(st, no, seed); if (z) return z; }
      var r = rng(seed), goc = seed === st * 1000 + no, rc = rng(bam(m) + st), ds0 = kho.filter(function (t) { return (st === 2 || t.gk) && (!tuy.loc || tuy.loc(t)); });
      function rut(loai, sl) {
        var W = []; ds0.forEach(function (t) { var w = st === 2 && t.gk ? 1 : 2; if (st === 1) w = 1; for (var i = 0; i < w; i++) W.push(t); });
        var tt = [], dem = {}, i = (no - 1) * (loai === 'mc' ? 0 : 1) + (loai === 'tln' ? 1 : 0), an = 0; W = sh(rc, W);
        while (tt.length < sl && an++ < 400) { var t = W[i++ % W.length], g = t.sinh && t.sinh[loai] ? Object.keys(t.sinh[loai]).length : 0, c = (t[loai] || []).length + g; if (an > 200 && g) c = 99; if ((dem[t.id] || 0) < c) { dem[t.id] = (dem[t.id] || 0) + 1; tt.push(t); } }
        var kh = {}, ra = [];
        tt.forEach(function (t) {
          var K = kh[t.id]; if (!K) {
            var c = chia(t, loai), u = function (a, le) { return sh(rng(bam(m + t.id + loai)), a).filter(function (i, j) { return t[loai] && t[loai][i] && (j % 2 === no - 1) === le; }).map(function (i) { return t.id + ':' + loai + ':' + i; }); };
            var x = st === 2 && t.gk ? c.on : c.de, y = st === 2 && t.gk ? c.de : c.on;
            K = kh[t.id] = { t: u(x, true).concat(u(y, true)), s: sinhId(t, loai, r), sau: u(x, false).concat(u(y, false)) }; // hai đề cùng đợt lấy hai nửa khác nhau của kho
          }
          ra.push(K.s.length && (!K.t.length || !goc || r() < 0.6) ? K.s.shift() : K.t.length ? K.t.shift() : K.sau.length ? K.sau.shift() : (K.s = sinhId(t, loai, r)).shift());
        });
        ra = ra.filter(Boolean); var TT = kho.map(function (t) { return t.id; }); return ra.sort(function (a, b) { return TT.indexOf(a.split(':')[0]) - TT.indexOf(b.split(':')[0]); });
      }
      var D = tuy.diem || { mc: 0.25, ds: 1, tln: 0.5, tl: [1, 1, 1] };
      function cau(loai) { return rut(loai, PHAN[loai]).map(function (id, i) { var q = get(id); q.d = loai === 'tl' ? D.tl[i] : D[loai]; return q; }); }
      return { phut: 0, phan: [
        { ten: 'PHẦN I. Chọn một phương án đúng (3,0 điểm)', ngan: 'I. Chọn đáp án', mo: 'Mỗi câu đúng được 0,25 điểm.', cau: cau('mc') },
        { ten: 'PHẦN II. Đúng hay Sai (2,0 điểm)', ngan: 'II. Đúng/Sai', mo: 'Mỗi câu có 4 ý. Đúng 1 ý được 0,1 điểm; 2 ý 0,25; 3 ý 0,5; cả 4 ý được 1 điểm.', cau: cau('ds') },
        { ten: 'PHẦN III. Trả lời ngắn (2,0 điểm)', ngan: 'III. Trả lời ngắn', mo: 'Chỉ ghi kết quả. Mỗi câu đúng được 0,5 điểm.', cau: cau('tln') },
        { ten: 'PHẦN IV. Tự luận (3,0 điểm)', ngan: 'IV. Tự luận', mo: 'Trình bày lời giải ra giấy hoặc gõ vào ô. Nộp bài xong, em tự chấm theo thang điểm.', cau: cau('tl') }] };
    }
    window.BANK[m] = { topics: kho, get: get, pick: pick, exam: exam, loc: tuy.loc || null };
  };
})();
