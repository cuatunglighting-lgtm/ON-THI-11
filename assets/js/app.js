/* Giao diện và luồng học. Nội dung câu hỏi nằm ở assets/data, chỉ tải khi mở môn. */
(function () {
  'use strict';
  var V = window.V10, Kho = V.Kho, C = window.APP_CONFIG, NGAY = V.NGAY, App = document.getElementById('app'), DN = document.getElementById('dangnhap');
  var DM = '12 chọn đáp án · 2 đúng/sai · 4 trả lời ngắn · 3 tự luận';
  var MON = { toan: { ten: 'Toán', phut: 90, kt: 'T', mo: DM }, van: { ten: 'Ngữ văn', phut: 90, kt: 'V', mo: '5 câu đọc hiểu · 2 bài viết' }, anh: { ten: 'Tiếng Anh', phut: 60, kt: 'A', mo: '6 phần · 32 câu và 1 đoạn văn' }, su: { ten: 'Lịch sử', phut: 45, kt: 'S', mo: DM }, li: { ten: 'Vật lí', phut: 45, kt: 'L', mo: DM }, hoa: { ten: 'Hoá học', phut: 45, kt: 'H', mo: DM }, dia: { ten: 'Địa lí', phut: 45, kt: 'Đ', mo: DM }, tin: { ten: 'Tin học', phut: 45, kt: 'Ti', mo: DM } };
  var TT = ['toan', 'van', 'anh', 'su', 'li', 'hoa', 'dia', 'tin'], DOISO = { toan: 1, li: 1, hoa: 1 };
  var GD = { 1: { ten: 'Giữa học kì 2', ngan: 'giữa kì 2', pv: { toan: 'chương VI và phần đầu chương VII', van: 'bài 6, 7 và tiếng Việt', anh: 'Unit 6 – 8', su: 'bài 7 – 10', li: 'chương III Điện trường', hoa: 'chương Hydrocarbon', dia: 'Hoa Kỳ, Liên bang Nga, Nhật Bản', tin: 'bài 10 – 14' } }, 2: { ten: 'Cuối học kì 2', ngan: 'cuối kì 2', pv: { toan: 'chương VI – IX', van: 'bài 6 – 9', anh: 'Unit 6 – 10', su: 'bài 7 – 13', li: 'chương III, IV', hoa: 'chương 4 – 6', dia: 'cả sáu quốc gia', tin: 'cả học kì 2' } } };

  /* ---------- tiện ích ---------- */
  function $(s, g) { return (g || document).querySelector(s); }
  function $$(s, g) { return [].slice.call((g || document).querySelectorAll(s)); }
  function E(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function so(x, d) { var p = Math.pow(10, d == null ? 2 : d); return String(Math.round(x * p) / p).replace('.', ','); }
  function ngay(t, day) { var d = new Date(t), z = function (n) { return (n < 10 ? '0' : '') + n; }; return z(d.getDate()) + '/' + z(d.getMonth() + 1) + (day ? '/' + d.getFullYear() : '') + (day === 2 ? ' ' + z(d.getHours()) + ':' + z(d.getMinutes()) : ''); }
  function khoaNgay(t) { var d = new Date(t || Date.now()); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / NGAY); }
  function uid() { return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9); }
  function tam(s, xau) { var t = $('#tam'); t.innerHTML = '<div class="' + (xau ? 'xau' : '') + '">' + E(s) + '</div>'; clearTimeout(tam.h); tam.h = setTimeout(function () { t.innerHTML = ''; }, 3600); }
  var IC = { may: 'M7 9V3h10v6M7 18H4v-8h16v8h-3M7 14h10v7H7z', home: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', on: 'M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5z', thi: 'M12 8v5l3 2M9 2h6M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', kq: 'M4 20V10M10 20V4M16 20v-7M22 20H2', cd: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6', loa: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11', lui: 'M15 5l-7 7 7 7', co: 'M5 21V4h12l-2 4 2 4H5' };
  function ic(n) { return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + IC[n] + '"/></svg>'; }

  /* ký hiệu toán: @f{}{} phân số, @s{} căn, @c{} căn bậc ba, @h{}{} hệ, ^{} _{} */
  function ngoac(s, i) { var n = 0, b = i; for (; i < s.length; i++) { if (s[i] === '{') n++; else if (s[i] === '}' && --n === 0) return [s.slice(b + 1, i), i + 1]; } return [s.slice(b + 1), s.length]; }
  var MU = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '−': '⁻', '+': '⁺', n: 'ⁿ', x: 'ˣ' };
  /* công thức hoá học trong dấu ~ ~: số sau kí hiệu là chỉ số dưới, dấu + − ở cuối là điện tích */
  function hoaHoc(f, thuan) { if (thuan === 1) return f; var d = ''; if (/[A-Za-z0-9)][+−]$/.test(f)) { d = '<sup>' + f.slice(-1) + '</sup>'; f = f.slice(0, -1); } return f.replace(/^Cn/.test(f) ? /([A-Za-z)])(\d*n(?:[+−]\d+)?|\d+)/g : /([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>') + d; }
  // thuan: 0 = hiển thị đẹp, 1 = chữ thuần, 2 = cho tệp PDF/Word (phân số viết ngang, giữ số mũ)
  function M(s, thuan) {
    s = String(s == null ? '' : s); if (s.indexOf('~') >= 0) s = s.replace(/~([^~]+)~/g, function (_, f) { return hoaHoc(f, thuan); });
    if (s.indexOf('{') < 0) return s; var o = '', i = 0;
    while (i < s.length) {
      var c = s[i], k = s[i + 1];
      if (c === '@' && s[i + 2] === '{' && 'fsch'.indexOf(k) >= 0) {
        var a = ngoac(s, i + 2), x = M(a[0], thuan), y; i = a[1]; if (k === 'f' || k === 'h') { a = ngoac(s, i); y = M(a[0], thuan); i = a[1]; }
        if (thuan) { var g = function (z) { return /^[\w,πa-zA-ZÀ-ỹ°²³]+$/.test(z) ? z : '(' + z + ')'; }; o += k === 'f' ? g(x) + '/' + g(y) : k === 's' ? '√' + g(x) : k === 'c' ? '∛' + g(x) : '{ ' + x + ' ; ' + y + ' }'; }
        else o += k === 'f' ? '<span class="ps"><span>' + x + '</span><span>' + y + '</span></span>' : k === 's' ? '<span class="can"><i>√</i><span>' + x + '</span></span>' : k === 'c' ? '<span class="can"><sup>3</sup><i>√</i><span>' + x + '</span></span>' : '<span class="he"><span>' + x + '</span><span>' + y + '</span></span>';
      } else if ((c === '^' || c === '_') && k === '{') {
        var b = ngoac(s, i + 1), z = M(b[0], thuan); i = b[1];
        if (thuan === 1) o += c === '_' ? z : z.split('').every(function (w) { return MU[w]; }) ? z.split('').map(function (w) { return MU[w]; }).join('') : '^(' + z + ')';
        else o += (c === '^' ? '<sup>' : '<sub>') + z + (c === '^' ? '</sup>' : '</sub>');
      } else { o += c; i++; }
    }
    return o;
  }

  /* ---------- tải ngân hàng câu hỏi ---------- */
  var tai = {};
  function js(src) { if (!tai[src]) tai[src] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = function () { delete tai[src]; no(new Error('Không tải được nội dung. Kiểm tra mạng rồi thử lại.')); }; document.head.appendChild(s); }); return tai[src]; }
  function nap(m) { return js('assets/data/chung.js?v=' + C.FRONTEND_VERSION).then(function () { return js('assets/data/' + m + '.js?v=' + C.FRONTEND_VERSION); }).then(function () { return window.BANK[m]; }); }
  function B(m) { return window.BANK && window.BANK[m]; }
  function TP(m) { var b = B(m); return b.loc ? b.topics.filter(b.loc) : b.topics; } // các phần thuộc định hướng đang học
  function tim(m, id) { return B(m).topics.filter(function (t) { return t.id === id; })[0]; }

  /* ---------- chấm ---------- */
  function chuan(s) {
    s = String(s || '').toLowerCase().replace(/[‘’´`]/g, "'").replace(/[“”"]/g, '').replace(/[.,!?;:]/g, ' ').replace(/[–—]/g, '-');
    return s.replace(/\bcan't\b/g, 'cannot').replace(/\bcan not\b/g, 'cannot').replace(/\bwon't\b/g, 'will not').replace(/\blet's\b/g, 'let us').replace(/n't\b/g, ' not').replace(/\b(i)'m\b/g, '$1 am').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/'re\b/g, ' are').replace(/\b(it|he|she|that|what|there)'s\b/g, '$1 is').replace(/\s+/g, ' ').trim();
  }
  function trong(q, a) { return a == null || a === '' || (Array.isArray(a) && a.every(function (x) { return x == null; })); }
  function boDau(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/-/g, ' ').replace(/\s+/g, ' ').trim(); }
  function docSo(t) { // đọc số kiểu Việt Nam: dấu phẩy thập phân, dấu chấm nhóm nghìn, phân số a/b
    t = String(t).toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/^[a-zđ_₀]{1,3}=/, ''); var m = t.match(/^([+-]?\d+(?:[.,]\d+)*)(?:\/(\d+(?:[.,]\d+)?))?/); if (!m) return [];
    var d = m[2] ? parseFloat(m[2].replace(',', '.')) : 1, r = [parseFloat(m[1].replace(',', '.')) / d]; if (/^[+-]?\d{1,3}([.,]\d{3})+$/.test(m[1])) r.push(parseFloat(m[1].replace(/[.,]/g, '')) / d); return r;
  }
  function dsDung(q, a) { return q.y.filter(function (y, i) { return a && a[i] === y[1]; }).length; }
  function cham(q, a) {
    if (q.k === 'essay') return null; if (trong(q, a)) return 0;
    if (q.k === 'mc') return a === q.a ? 1 : 0;
    if (q.k === 'ds') return [0, 0.1, 0.25, 0.5, 1][dsDung(q, a)];
    if (q.k === 'tln') return docSo(a).some(function (x) { return x === q.a || (!(x % 1 === 0 && q.a % 1 === 0) && Math.abs(x - q.a) <= Math.abs(q.a) * 0.001 + 1e-9); }) ? 1 : 0;
    if (q.k === 'order') { var s = chuan(a.map(function (i) { return q.w[i]; }).join(' ')); return q.a.some(function (x) { return chuan(x) === s; }) ? 1 : 0; }
    var t = chuan(a);
    if (q.k === 'kw') return q.kw.every(function (g) { return g.some(function (k) { return t.indexOf(chuan(k)) >= 0; }); }) ? 1 : 0;
    if (q.pre) { var p = chuan(q.pre); if (t.indexOf(p + ' ') === 0) t = t.slice(p.length + 1); }
    return q.a.some(function (x) { return chuan(x) === t || (!q.en && boDau(chuan(x)) === boDau(t)); }) ? 1 : 0;
  }
  function dapAn(q, thuan) { if (q.k === 'mc') return M(q.o[q.a], thuan); if (q.k === 'ds') return q.y.map(function (y, i) { return 'abcd'[i] + ') ' + (y[1] ? 'Đúng' : 'Sai'); }).join(' · '); if (q.k === 'tln') return so(q.a, 6).replace('-', '−') + (q.dv ? ' ' + M(q.dv, thuan) : ''); if (q.k === 'essay') return M(q.sol, thuan); return E((q.pre ? q.pre + ' ' : '') + q.a[0] + (q.pre ? '.' : '')); }
  function traLoi(q, a, thuan) { if (trong(q, a)) return '<i class="mo">Chưa trả lời</i>'; if (q.k === 'mc') return M(q.o[a], thuan); if (q.k === 'ds') return q.y.map(function (y, i) { return 'abcd'[i] + ') ' + (a[i] == null ? 'bỏ trống' : a[i] ? 'Đúng' : 'Sai'); }).join(' · '); if (q.k === 'order') return E(a.map(function (i) { return q.w[i]; }).join(' ')); return E(a).replace(/\n/g, '<br>'); }
  function tyLeRub(q, m) { var t = 0, d = 0; q.rub.forEach(function (r, i) { t += r[1]; d += r[1] * (m && m[i] || 0); }); return t ? d / t : 0; }

  /* Tính lại điểm một lần làm; cần ngân hàng của môn đã tải */
  function deThi(b) { // giữ đúng bộ câu lúc làm, kể cả khi sau này kho câu được bổ sung
    var p = b.ref.split('.'), cu = window.DH_TIN; if (b.dh) window.DH_TIN = b.dh; var de = B(b.mon).exam(+p[0], +p[1], b.seed); window.DH_TIN = cu;
    if (b.cau) de.phan.forEach(function (x, i) { x.cau = (b.cau[i] || []).map(function (id, j) { var q = B(b.mon).get(id), c = x.cau[j]; if (!q) return c; q.d = c ? c.d : 0.25; return q; }).filter(Boolean); });
    return de;
  }
  function dsCau(b) { if (b.loai === 'thi') { var o = []; deThi(b).phan.forEach(function (p) { p.cau.forEach(function (q) { o.push(q); }); }); return o; } return b.ds.map(function (i) { var q = B(b.mon).get(i); if (q) q.d = 1; return q; }).filter(Boolean); }
  function tinh(b) {
    var tk = {}, d = 0, mx = 0, cho = 0;
    dsCau(b).forEach(function (q) {
      var k = b.sua && b.sua[q.id] != null ? b.sua[q.id] : cham(q, b.ans[q.id]);
      if (q.k === 'essay') { k = b.rb && b.rb[q.id] ? tyLeRub(q, b.rb[q.id]) : trong(q, b.ans[q.id]) && b.loai === 'thi' && !b.giayNhap ? 0 : null; if (k == null) cho++; }
      b.kq[q.id] = k; mx += q.d; if (k != null) d += k * q.d;
      if (k != null) [q.t, q.t2].forEach(function (t) { if (!t) return; var w = q.k === 'essay' ? 3 : 1; tk[t] = tk[t] || [0, 0]; tk[t][0] += k * w; tk[t][1] += w; });
    });
    b.tk = tk; b.cho = cho; b.diem = mx ? Math.round(d / mx * 1000) / 100 : 0; return b;
  }

  /* ---------- thống kê (suy ra từ các lần làm, nên không bao giờ lệch giữa hai máy) ---------- */
  var nho = {}, XEM = null; // XEM: admin đang xem (chỉ đọc) kết quả của một bạn đã cho phép
  function khoBai() { return XEM ? XEM.lams : Kho.lams; }
  function luuB(b) { if (!XEM) Kho.luuBai(b); }
  function laAdmin() { var p = V.Phien.lay(); return !!p && !p.thu && p.user === 'admin'; }
  function dsBai() { if (nho.pb !== Kho.pb) nho = { pb: Kho.pb }; if (!nho.bai) nho.bai = Object.keys(khoBai()).map(function (i) { return khoBai()[i]; }).filter(function (b) { return !b.xoa; }).sort(function (a, b) { return b.kt - a.kt; }); return nho.bai; }
  function vung(m) {
    var bs = dsBai(), k = 'v' + m; if (nho[k]) return nho[k]; var r = {};
    bs.forEach(function (b) { if (b.mon !== m || !b.tk) return; Object.keys(b.tk).forEach(function (t) { var x = r[t] = r[t] || { d: 0, n: 0 }; if (x.n >= 20) return; x.d += b.tk[t][0]; x.n += b.tk[t][1]; }); });
    return nho[k] = r;
  }
  function muc(m, t) { var x = vung(m)[t]; if (!x || x.n < 5) return { c: 'chua', ten: x ? 'Mới bắt đầu' : 'Chưa luyện', p: x ? x.d / x.n : 0, n: x ? x.n : 0 }; var p = x.d / x.n; return p < 0.5 ? { c: 'yeu', ten: 'Còn yếu', p: p, n: x.n } : p < 0.8 ? { c: 'kha', ten: 'Khá', p: p, n: x.n } : { c: 'vung', ten: 'Vững', p: p, n: x.n }; }
  function soSai(m) {
    var bs = dsBai(), k = 's' + m; if (nho[k]) return nho[k]; var r = {};
    for (var i = bs.length - 1; i >= 0; i--) { var b = bs[i]; if (b.mon !== m || !b.kq) continue; Object.keys(b.kq).forEach(function (q) { var v = b.kq[q]; if (v == null) return; delete r[q]; if (v < 0.5) r[q] = b.kt; }); }
    return nho[k] = Object.keys(r).sort(function (a, c) { return r[c] - r[a]; });
  }
  function hoc(m) { return Kho.lay('hoc.' + m, null) || TP(m).filter(function (t) { return t.gk || gdNay() === 2; }).map(function (t) { return t.id; }); }
  function chuoi() { var s = {}; dsBai().forEach(function (b) { s[khoaNgay(b.kt)] = 1; }); var tv = Kho.lay('tvngay', {}); Object.keys(tv).forEach(function (k) { s[k] = 1; }); var h = khoaNgay(), n = 0; if (!s[h]) h--; while (s[h]) { n++; h--; } return n; }
  function soCauNgay(k) { var n = 0; dsBai().forEach(function (b) { if (khoaNgay(b.kt) === k) n += Object.keys(b.kq || {}).length; }); return n; }
  function thiTotNhat(m, ref) { var r = { n: 0, d: null }; dsBai().forEach(function (b) { if (b.loai === 'thi' && b.mon === m && b.ref === ref && !b.doiSo) { r.n++; if (r.d == null || b.diem > r.d) r.d = b.diem; } }); return r; }
  function ngayGK() { return Kho.lay('ngaygk', '2027-03-15'); }
  function ngayCK() { return Kho.lay('ngayck', '2027-05-10'); }
  function moc(s) { return new Date(s + 'T00:00:00').getTime(); }
  function gdNay() { return Date.now() < moc(ngayGK()) + 6 * NGAY ? 1 : 2; }
  function phutThi(m) { return +Kho.lay('phut', {})[m] || MON[m].phut; }

  /* ---------- khung ---------- */
  var TAB = [['home', 'Trang chủ', 'home'], ['mon', 'Môn học', 'on'], ['in', 'In, xuất file', 'may'], ['kq', 'Kết quả', 'kq'], ['cd', 'Cài đặt', 'cd']];
  function khung(tab, tieu, than, lui) {
    if (tab === 'on' || tab === 'thi') tab = 'mon';
    App.className = 'khung' + (XEM ? ' chixem' : '');
    App.innerHTML = '<nav class="tab">' + '<div class="hieu"><img src="assets/images/logo.svg" width="36" height="36" alt=""><b>Bứt Phá 11</b></div>' + TAB.map(function (t) { return '<a href="#/' + t[0] + '"' + (t[0] === tab ? ' class="on" aria-current="page"' : '') + '>' + ic(t[2]) + '<span>' + t[1] + '</span></a>'; }).join('') + '</nav><div class="phai"><header class="dau">' + (lui ? '<a class="lui" href="' + lui + '" aria-label="Quay lại">' + ic('lui') + '</a>' : '') + '<h1>' + tieu + '</h1><span id="ddb"></span></header><section class="than">' + than + '</section></div>';
    trangThai(); scrollTo(0, 0); giuaMon();
  }
  function trangThai() { var x = $('#ddb'); if (!x) return; var p = V.Phien.lay(), n = Kho.soCho(); x.innerHTML = !C.API_URL || p && p.thu ? '<span class="cham vang">Lưu trên máy</span>' : !p || !p.token ? '<button class="cham do" data-a="dnlai">Đăng nhập lại</button>' : n ? (Kho.loi || navigator.onLine === false ? '<button class="cham vang" data-a="dongbo">Chờ mạng để gửi ' + n + '</button>' : '<span class="cham vang">Đang lưu…</span>') : '<span class="cham xanh">Đã lưu</span>'; }
  function cho(tab, tieu, lui) { khung(tab, tieu, '<div class="rong"><div class="quay"></div><p>Đang mở nội dung…</p></div>', lui); }
  function monTab(goc, m) { return '<div class="mon8">' + TT.map(function (x) { return '<a class="' + x + (x === m ? ' on" aria-current="true' : '') + '" href="#/' + goc + '/' + x + '">' + MON[x].ten + '</a>'; }).join('') + '</div>'; }
  function phan3(goc, m) { return monTab(goc, m) + '<div class="p3" role="tablist">' + [['kt', 'Kiến thức cần nhớ'], ['on', 'Ôn luyện'], ['thi', 'Bộ đề thi']].map(function (x) { return '<a role="tab" aria-selected="' + (x[0] === goc) + '" class="' + m + (x[0] === goc ? ' on' : '') + '" href="#/' + x[0] + '/' + m + '">' + x[1] + '</a>'; }).join('') + '</div>'; }
  function giuaMon() { var x = $('.mon8 .on'); if (x) x.parentNode.scrollLeft = x.offsetLeft - x.parentNode.offsetWidth / 2 + x.offsetWidth / 2; }
  function thanh(p, c) { return '<span class="thanh ' + c + '"><i style="width:' + Math.round(p * 100) + '%"></i></span>'; }

  /* ---------- trang chủ ---------- */
  function vHome() {
    var hn = new Date().setHours(0, 0, 0, 0), la1 = moc(ngayGK()) >= hn, dk = la1 ? 'ngaygk' : 'ngayck', dn = la1 ? ngayGK() : ngayCK(), dt = Math.max(0, Math.round((moc(dn) - hn) / NGAY)), ch = chuoi(), h = khoaNgay(), d = V.doc('danglam', null), nay = dsBai().filter(function (b) { return khoaNgay(b.kt) === h; });
    var m1 = TT[h % 8], m2 = TT[(h + 3) % 8], tv = Kho.lay('tvngay', {})[h] || 0;
    var xong = function (m) { return nay.some(function (b) { return b.mon === m; }); };
    var viec = [['#/yeu/' + m1, m1, 'Ôn phần yếu môn ' + MON[m1].ten, '12 câu, ưu tiên chương còn yếu', xong(m1)], ['#/on/' + m2, m2, 'Luyện một chương ' + MON[m2].ten, 'Chọn chương bất kì, 10 câu', xong(m2)], ['#/tuvung', 'anh', 'Ôn 10 từ tiếng Anh', tv ? 'Hôm nay đã ôn ' + tv + ' từ' : 'Thẻ từ có phát âm', tv >= 10]];
    var ss = TT.map(function (m) { return [m, soSai(m).length]; }).filter(function (x) { return x[1]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
    if (ss) viec.push(['#/sosai/' + ss[0], ss[0], 'Sửa câu sai môn ' + MON[ss[0]].ten, 'Còn ' + ss[1] + ' câu chưa làm đúng', false]);
    var mx = 1, cot = [6, 5, 4, 3, 2, 1, 0].map(function (i) { var n = soCauNgay(h - i); mx = Math.max(mx, n); return [i, n]; });
    khung('home', 'Bứt Phá 11', (laAdmin() && Kho.choDuyet ? '<a class="tiep" href="#/ql"><div><b>' + Kho.choDuyet + ' bạn đang chờ duyệt</b><span>Bấm để xem và duyệt tài khoản</span></div><span class="nut chinh">Xem</span></a>' : '') + (d ? '<a class="tiep ' + d.mon + '" href="#/lambai"><div><b>Đang làm dở: ' + E(d.ten) + '</b><span id="tiepgio"></span></div><span class="nut chinh">Làm tiếp</span></a>' : '') +
      '<div class="dem"><div class="so"><b>' + dt + '</b><span>ngày nữa đến kiểm tra ' + (la1 ? 'giữa' : 'cuối') + ' kì 2</span><small>' + ngay(moc(dn), 1) + (Kho.lay(dk) ? '' : ' (dự kiến, sửa trong Cài đặt)') + '</small></div><div class="lua"><b>' + ch + '</b><span>ngày học liên tiếp</span></div></div>' +
      '<h2>Việc hôm nay</h2><div class="viec">' + viec.map(function (v) { return '<a href="' + v[0] + '" class="' + v[1] + (v[4] ? ' xong' : '') + '"><i>' + (v[4] ? '✓' : MON[v[1]].kt) + '</i><span><b>' + v[2] + '</b><small>' + v[3] + '</small></span></a>'; }).join('') + '</div>' +
      '<h2>Các môn học</h2><div class="luoi8">' + TT.map(function (m) { var v = vung(m), ks = Object.keys(v), n = ks.filter(function (t) { return muc(m, t).c === 'vung'; }).length, y = ks.filter(function (t) { return muc(m, t).c === 'yeu'; }).length, t = dsBai().filter(function (b) { return b.mon === m && b.loai === 'thi'; })[0]; return '<a class="the mon ' + m + '" href="#/kt/' + m + '"><i>' + MON[m].kt + '</i><span><b>' + MON[m].ten + '</b><small>' + (ks.length ? n + ' chương vững, ' + y + ' yếu' : 'Chưa luyện') + (t ? '<br>Đề gần nhất: <em class="diem">' + so(t.diem) + '</em>' : '') + '</small></span></a>'; }).join('') + '</div>' +
      '<h2>Số câu đã làm 7 ngày qua</h2><div class="the cot7">' + cot.map(function (c) { return '<div><em>' + (c[1] || '') + '</em><i style="height:' + Math.round(c[1] / mx * 76) + 'px"></i><span>' + (c[0] ? ngay(Date.now() - c[0] * NGAY) : 'Nay') + '</span></div>'; }).join('') + '</div>');
    if (d) { var f = function () { var x = $('#tiepgio'); if (!x) return clearInterval(vHome.h); var s = d.han - Date.now(); x.textContent = s > 0 ? 'Còn ' + dongho(s) : 'Đã hết giờ, mở để nộp bài'; }; clearInterval(vHome.h); f(); vHome.h = setInterval(f, 1000); }
  }
  function dongho(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), z = function (n) { return (n < 10 ? '0' : '') + n; }; return (h ? h + ':' + z(m) : m) + ':' + z(s % 60); }

  /* ---------- ôn tập ---------- */
  function vOn(m) {
    m = m || V.doc('mon', 'toan'); V.ghi('mon', m); if (!B(m)) cho('on', MON[m].ten);
    return nap(m).then(function (b) {
      var h = hoc(m), s = soSai(m).length, da = [], ch = [];
      function the(t) { var x = muc(m, t.id); return '<a class="mang" href="#/mang/' + m + '/' + t.id + '"><span class="nhom">' + t.nhom + '</span><b>' + t.ten + '</b><span class="chan">' + thanh(x.p, x.c) + '<small class="' + x.c + '">' + x.ten + (x.n >= 5 ? ' ' + Math.round(x.p * 100) + '%' : '') + '</small></span></a>'; }
      TP(m).forEach(function (t) { (h.indexOf(t.id) >= 0 ? da : ch).push(the(t)); });
      khung('on', MON[m].ten, phan3('on', m) + '<div class="nhanh"><a class="nut chinh ' + m + '" href="#/yeu/' + m + '">Ôn phần yếu</a><a class="nut phu" href="#/sosai/' + m + '">Sổ câu sai' + (s ? ' (' + s + ')' : '') + '</a>' + (m === 'anh' ? '<a class="nut phu" href="#/tuvung">Thẻ từ vựng</a>' : '') + '<a class="nut phu" href="#/in/' + m + '/on">In phiếu ôn</a></div>' +
        '<h2>Phần đang học</h2><div class="mangs">' + (da.join('') || '<p class="mo">Chưa chọn phần nào.</p>') + '</div>' + (ch.length ? '<h2>Phần học sau</h2><p class="mo">Em vẫn mở trước được. Khi lớp học tới, vào <a href="#/cd">Cài đặt</a> đánh dấu để app đưa vào phần ôn chung.</p><div class="mangs nhat">' + ch.join('') + '</div>' : ''));
    });
  }
  /* ---------- kiến thức cần nhớ ---------- */
  function ktHtml(t, k) { function ds(a) { return '<ul>' + a.map(function (l) { return '<li>' + M(l, k) + '</li>'; }).join('') + '</ul>'; } return '<div class="ly">' + ds(t.ly) + (t.cong ? '<h4>Công thức, cấu trúc</h4>' + ds(t.cong).replace('<ul>', '<ul class="cong">') : '') + (t.sai ? '<h4>Lỗi hay gặp</h4>' + ds(t.sai).replace('<ul>', '<ul class="loisai">') : '') + '</div>' + (t.meo ? '<p class="meo2"><b>Mẹo nhớ:</b> ' + M(t.meo, k) + '</p>' : ''); }
  function vKt(m) {
    m = m || V.doc('mon', 'toan'); V.ghi('mon', m); if (!B(m)) cho('on', MON[m].ten);
    return nap(m).then(function () {
      khung('on', MON[m].ten, phan3('kt', m) + '<div class="nhanh"><a class="nut chinh ' + m + '" href="#/in/' + m + '/kt">In bảng kiến thức</a>' + (m === 'anh' ? '<a class="nut phu" href="#/tuvung">Thẻ từ vựng</a>' : '') + '<button class="nut phu" id="moHet">Mở tất cả</button></div>' + TP(m).map(function (t, i) { return '<details class="the kt"' + (i ? '' : ' open') + '><summary><small>' + t.nhom + (t.gk ? '' : ' · sau giữa kì') + '</small><b>' + t.ten + '</b></summary>' + ktHtml(t, 0) + '<div class="hang"><a class="nut nho phu" href="#/mang/' + m + '/' + t.id + '">Luyện phần này</a><a class="nut nho phu" href="#/in/' + m + '/kt/' + t.id + '">In phần này</a></div></details>'; }).join(''));
      $('#moHet').onclick = function () { var d = $$('details.kt'), mo = d.some(function (x) { return !x.open; }); d.forEach(function (x) { x.open = mo; }); this.textContent = mo ? 'Thu gọn' : 'Mở tất cả'; };
    });
  }
  function vMang(m, id) {
    if (!B(m)) cho('on', MON[m].ten, '#/on/' + m);
    return nap(m).then(function (b) {
      var t = tim(m, id); if (!t) return di('#/on/' + m); var x = muc(m, id), tl = b.pick(id, 1, Math.random, true).length;
      khung('on', t.ngan, '<div class="dauMang ' + m + '"><span class="nhom">' + t.nhom + '</span><h2>' + t.ten + '</h2>' + thanh(x.p, x.c) + '<small>' + x.ten + (x.n >= 5 ? ': đúng ' + Math.round(x.p * 100) + '% trong các câu gần đây' : '') + '</small></div>' +
        '<div class="nhanh dinh"><button class="nut chinh ' + m + '" data-a="luyen" data-m="' + m + '" data-t="' + id + '">Luyện 10 câu</button>' + (tl ? '<button class="nut phu" data-a="luyen" data-e="1" data-m="' + m + '" data-t="' + id + '">' + (m === 'van' || m === 'anh' ? 'Luyện viết' : 'Bài tự luận') + '</button>' : '') + (t.tu ? '<a class="nut phu" href="#/tuvung/' + id + '">Thẻ từ vựng</a>' : '') + '<a class="nut phu" href="#/in/' + m + '/on/' + id + '">In phiếu ôn</a></div>' +
        '<div class="the"><h3>Kiến thức cần nhớ</h3>' + ktHtml(t, 0) + '</div>' +
        (t.tu ? '<div class="the"><h3>Từ vựng</h3><div class="tus">' + t.tu.map(function (w) { return '<div><button class="loa" data-a="noi" data-s="' + E(w.w) + '" aria-label="Nghe ' + E(w.w) + '">' + ic('loa') + '</button><span><b>' + E(w.w) + '</b> <i>' + w.loai + '</i><br>' + E(w.nghia) + '</span></div>'; }).join('') + '</div></div>' : ''), '#/on/' + m);
    });
  }
  function noi(s, r) { try { var u = new SpeechSynthesisUtterance(s), g = speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang); }); u.lang = 'en-GB'; if (g.length) { u.voice = g.filter(function (v) { return /GB/.test(v.lang); })[0] || g[0]; u.lang = u.voice.lang; } u.rate = +r || 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { tam('Máy này chưa có giọng đọc tiếng Anh.', 1); } }

  /* chọn câu theo mảng yếu: mảng càng sai nhiều càng được nhiều câu */
  function chonYeu(m, k) {
    var b = B(m), h = hoc(m), T = TP(m).filter(function (t) { return h.indexOf(t.id) >= 0; }), w = T.map(function (t) { var x = muc(m, t.id); return x.c === 'chua' ? 0.45 : Math.pow(1 - x.p, 1.5) + 0.04; }), dem = {}, i; if (!T.length) return [];
    for (i = 0; i < k; i++) { var s = w.reduce(function (a, c) { return a + c; }, 0), r = Math.random() * s, j = 0; while (j < w.length - 1 && (r -= w[j]) > 0) j++; dem[T[j].id] = (dem[T[j].id] || 0) + 1; w[j] *= 0.8; }
    var o = []; Object.keys(dem).forEach(function (t) { b.pick(t, dem[t], Math.random, false, h).forEach(function (q) { if (o.indexOf(q) < 0) o.push(q); }); }); return o;
  }
  function vYeu(m) { cho('on', 'Ôn phần yếu', '#/on/' + m); return nap(m).then(function () { batLuyen(m, chonYeu(m, 12), 'Ôn phần yếu', '#/on/' + m); }); }
  function vSai(m) {
    if (!B(m)) cho('on', 'Sổ câu sai', '#/on/' + m);
    return nap(m).then(function (b) {
      var s = soSai(m).map(function (i) { return b.get(i); }).filter(Boolean), tn = s.filter(function (q) { return q.k !== 'essay'; }), tl = s.filter(function (q) { return q.k === 'essay'; });
      khung('on', 'Sổ câu sai', monTab('sosai', m) + (s.length ? '<p class="mo">Câu nào làm lại đúng sẽ tự rời khỏi sổ.</p><div class="nhanh">' + (tn.length ? '<button class="nut chinh ' + m + '" data-a="suasai" data-m="' + m + '">Làm lại ' + Math.min(10, tn.length) + ' câu</button>' : '') + (tl.length ? '<button class="nut phu" data-a="suasai" data-e="1" data-m="' + m + '">Làm lại tự luận (' + tl.length + ')</button>' : '') + '<a class="nut phu" href="#/in/' + m + '/sai">In câu sai</a></div>' + s.slice(0, 40).map(function (q) { return '<details class="the cs"><summary>' + (q.nl2 || q.nl ? '<small class="mo">Câu theo bài đọc · </small>' : '') + M(q.q) + '</summary>' + (q.nl2 || q.nl ? '<div class="nl">' + (q.nl2 || q.nl) + '</div>' : '') + '<p class="dung"><b>Đáp án:</b> ' + dapAn(q) + '</p>' + (q.ex ? '<p>' + M(q.ex) + '</p>' : '') + '</details>'; }).join('') + (s.length > 40 ? '<p class="mo">Còn ' + (s.length - 40) + ' câu nữa.</p>' : '') : '<div class="rong"><img src="assets/images/logo.svg" width="72" alt=""><p>Sổ đang trống. Làm bài xong, câu sai sẽ tự về đây.</p><a class="nut chinh" href="#/on/' + m + '">Chọn phần để luyện</a></div>'), '#/on/' + m);
    });
  }

  /* ---------- hiển thị một câu ---------- */
  function veCau(q, a, i, o) { // o: {khoa, kq}
    var s = '<div class="de">' + (i ? '<b class="stt">Câu ' + i + (o && o.d ? ' <small>(' + so(q.d) + ' điểm)</small>' : '') + '.</b> ' : '') + M(q.q) + '</div>' + (q.fig || ''), k = o && o.khoa;
    if (q.k === 'mc') s += '<div class="lc' + (q.o.every(function (x) { return M(x, 1).length < 18; }) ? ' ngan' : '') + '" role="radiogroup">' + q.o.map(function (x, j) { return '<button type="button" role="radio" aria-checked="' + (a === j) + '" data-lc="' + j + '"' + (k ? ' disabled' : '') + ' class="' + (a === j ? 'chon ' : '') + (k ? (j === q.a ? 'dung' : a === j ? 'sai' : '') : '') + '"><i>' + 'ABCDE'[j] + '</i><span>' + M(x) + '</span></button>'; }).join('') + '</div>';
    else if (q.k === 'ds') s += '<div class="dss">' + q.y.map(function (y, j) { var v = a ? a[j] : null; return '<div class="dsy' + (k ? (v === y[1] ? ' dung' : ' sai') : '') + '"><p><b>' + 'abcd'[j] + ')</b> ' + M(y[0]) + (k ? '<small>' + (y[1] ? 'Đúng' : 'Sai') + (y[2] ? ': ' + M(y[2]) : '') + '</small>' : '') + '</p><div role="radiogroup" aria-label="Ý ' + 'abcd'[j] + '">' + [[1, 'Đúng'], [0, 'Sai']].map(function (z) { return '<button type="button" role="radio" aria-checked="' + (v === z[0]) + '" data-y="' + j + '" data-v="' + z[0] + '"' + (k ? ' disabled' : '') + ' class="' + (v === z[0] ? 'chon' : '') + '">' + z[1] + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>';
    else if (q.k === 'tln') s += '<div class="tln"><input data-go type="text" inputmode="text" value="' + E(a || '') + '" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Ghi số, ví dụ 2,5"' + (k ? ' readonly' : '') + '>' + (q.dv ? '<span>' + M(q.dv) + '</span>' : '') + '</div>';
    else if (q.k === 'order') { a = a || []; s += '<div class="xep"><div class="dong">' + (a.length ? a.map(function (j, n) { return '<button type="button" data-bo="' + n + '"' + (k ? ' disabled' : '') + '>' + E(q.w[j]) + '</button>'; }).join('') : '<span class="mo">Chạm vào từng từ bên dưới</span>') + '<b>' + q.end + '</b></div>' + (k ? '' : '<div class="kho">' + q.w.map(function (w, j) { return '<button type="button" data-them="' + j + '"' + (a.indexOf(j) >= 0 ? ' disabled' : '') + '>' + E(w) + '</button>'; }).join('') + '</div>') + '</div>'; }
    else if (q.k === 'essay') s += '<textarea data-go rows="' + (q.min > 200 ? 14 : q.min ? 8 : 4) + '" ' + (q.en ? 'lang="en" spellcheck="false" autocorrect="off"' : 'lang="vi"') + ' placeholder="' + (q.van || q.en ? 'Viết câu trả lời ở đây…' : 'Gõ lời giải, hoặc làm ra giấy và ghi kết quả ở đây…') + '"' + (k ? ' readonly' : '') + '>' + E(a || '') + '</textarea>' + (q.min || q.van || q.en ? '<small class="dem-chu mo" data-min="' + (q.min || 0) + '">' + demChu(a, q.min) + '</small>' : '');
    else s += (q.pre ? '<div class="pre">' + E(q.pre) + ' …</div>' : '') + '<input data-go type="text" class="' + (q.rong ? 'dai' : '') + '" value="' + E(a || '') + '" lang="' + (q.en ? 'en' : 'vi') + '" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="' + (q.rong && q.pre ? 'Viết phần còn lại…' : 'Điền từ, cụm từ…') + '"' + (k ? ' readonly' : '') + '>';
    return s;
  }
  function demChu(a, min) { var n = String(a || '').trim().split(/\s+/).filter(Boolean).length; return n + ' chữ' + (min ? ' / nên viết từ ' + min + ' chữ' : ''); }
  // gắn thao tác cho một câu trong khung g; ghi trả lời qua hàm dat
  function ganCau(g, q, lay, dat, ve) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return; var a;
      if (b.dataset.lc != null) { dat(+b.dataset.lc); $$('[data-lc]', g).forEach(function (x) { var y = x === b; x.classList.toggle('chon', y); x.setAttribute('aria-checked', y); }); }
      else if (b.dataset.y != null) { a = (lay() || [null, null, null, null]).slice(); a[+b.dataset.y] = +b.dataset.v; dat(a); $$('button', b.parentNode).forEach(function (x) { var y = x === b; x.classList.toggle('chon', y); x.setAttribute('aria-checked', y); }); }
      else if (b.dataset.them != null) { a = (lay() || []).concat([+b.dataset.them]); dat(a); ve(); }
      else if (b.dataset.bo != null) { a = lay().slice(); a.splice(+b.dataset.bo, 1); dat(a); ve(); }
    });
    g.addEventListener('input', function (e) { if (!('go' in e.target.dataset)) return; dat(e.target.value); var d = $('.dem-chu', g); if (d) d.textContent = demChu(e.target.value, +d.dataset.min); });
  }

  /* ---------- luyện từng câu, có đáp án ngay ---------- */
  var L = null;
  function batLuyen(m, ids, ten, ve) { if (!ids.length) { tam('Chưa có câu phù hợp để luyện.', 1); return di(ve); } L = { mon: m, ds: ids, ten: ten, ve: ve, i: 0, ans: {}, kq: {}, rb: {}, sua: {}, bd: Date.now() }; di('#/luyen', true); }
  function vLuyen() {
    if (!L) return di('#/on'); var q = B(L.mon).get(L.ds[L.i]), xong = L.kq[q.id] !== undefined;
    q.d = 1; App.className = 'lam ' + L.mon;
    App.innerHTML = '<header class="dau lamdau"><button class="lui" data-a="thoatluyen" aria-label="Dừng luyện">' + ic('lui') + '</button><div class="tien"><span>' + E(L.ten) + '</span><i><b style="width:' + (L.i + (xong ? 1 : 0)) / L.ds.length * 100 + '%"></b></i></div><b class="dem2">' + (L.i + 1) + '/' + L.ds.length + '</b></header><section class="than hep">' + (q.nl || q.nl2 ? '<div class="nl">' + (q.nl || q.nl2) + '</div>' : '') + '<div class="cau" id="cau">' + veCau(q, L.ans[q.id], 0, { khoa: xong }) + '</div><div id="phan"></div></section><footer class="chanlam"><button class="nut chinh to ' + L.mon + '" id="nutL">' + '</button></footer>';
    scrollTo(0, 0); var g = $('#cau');
    ganCau(g, q, function () { return L.ans[q.id]; }, function (a) { if (L.kq[q.id] !== undefined) return; L.ans[q.id] = a; nutL(q); if (q.k === 'mc') kiem(q); }, vLuyen);
    if (xong) phanHoi(q); nutL(q);
    $('#nutL').onclick = function () { if (L.kq[q.id] === undefined) return kiem(q); if (L.i + 1 < L.ds.length) { L.i++; vLuyen(); } else ketLuyen(); };
    var ip = $('input[data-go]', g); if (ip && !xong) { ip.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); kiem(q); } }; if (innerWidth > 800) ip.focus(); }
  }
  function nutL(q) { var b = $('#nutL'), x = L.kq[q.id] !== undefined; b.hidden = !x && q.k === 'mc'; b.textContent = x ? (L.i + 1 < L.ds.length ? 'Câu tiếp theo' : 'Xem kết quả') : q.k === 'essay' ? 'Xem lời giải và tự chấm' : 'Kiểm tra'; b.disabled = !x && q.k !== 'essay' && (trong(q, L.ans[q.id]) || q.k === 'ds' && L.ans[q.id].indexOf(null) >= 0); }
  function kiem(q) { if (q.k !== 'essay' && trong(q, L.ans[q.id])) return; if (q.k === 'essay') { L.rb[q.id] = L.rb[q.id] || q.rub.map(function () { return 0; }); L.kq[q.id] = 0; } else L.kq[q.id] = cham(q, L.ans[q.id]); if (document.activeElement) document.activeElement.blur(); var y = scrollY; vLuyen(); scrollTo(0, y); var p = $('#phan'); if (p) p.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  function phanHoi(q) {
    var p = $('#phan'), k = L.kq[q.id];
    if (q.k === 'essay') { p.innerHTML = '<div class="gt"><h3>Lời giải tham khảo</h3><div>' + M(q.sol) + '</div></div>' + tuCham(q, L.rb[q.id]); ganCham(p, q, L.rb[q.id], function () { L.kq[q.id] = tyLeRub(q, L.rb[q.id]); }); return; }
    var ok = k === 1, op = q.k === 'fill' && !ok;
    p.innerHTML = '<div class="gt ' + (ok ? 'ok' : 'ko') + '"><h3>' + (ok ? 'Đúng rồi!' : q.k === 'ds' ? 'Đúng ' + dsDung(q, L.ans[q.id]) + '/4 ý' : 'Chưa đúng') + '</h3>' + (ok && q.k !== 'order' || q.k === 'ds' ? '' : '<p><b>Đáp án:</b> ' + dapAn(q) + '</p>') + (q.ex ? '<p>' + M(q.ex) + '</p>' : '') + (q.en && q.k === 'fill' ? '<button class="loa" data-a="noi" data-s="' + E(dapAn(q, 1).replace(/<[^>]+>/g, '')) + '" aria-label="Nghe đáp án">' + ic('loa') + '</button>' : '') + (op ? '<button class="nut nho" id="tinhd">Câu của em cũng đúng</button>' : '') + '</div>';
    if (op) $('#tinhd').onclick = function () { L.sua[q.id] = 1; L.kq[q.id] = 1; vLuyen(); };
  }
  function ketLuyen() {
    var ds = L.ds.filter(function (i) { return L.kq[i] !== undefined; }); if (!ds.length) { var v = L.ve; L = null; return di(v); }
    var b = { id: uid(), mon: L.mon, loai: 'luyen', ref: '', ten: L.ten, bd: L.bd, kt: Date.now(), giay: Math.round((Date.now() - L.bd) / 1000), ds: ds, ans: L.ans, kq: {}, rb: L.rb, sua: L.sua };
    tinh(b); Kho.luuBai(b); L = null; di('#/bai/' + b.id, true);
  }

  /* ---------- tự chấm theo thang điểm ---------- */
  function tuCham(q, m, d) { return '<div class="tc"><h3>Tự chấm theo thang điểm</h3>' + q.rub.map(function (r, i) { var t = q.rub.reduce(function (a, x) { return a + x[1]; }, 0), mx = (d || (q.van ? t : 1)) * r[1] / t; return '<div class="tcd"><span>' + M(r[0]) + (d || q.van ? ' <small>' + so(mx) + 'đ</small>' : '') + '</span><div data-r="' + i + '">' + [[0, 'Chưa'], [0.5, 'Một nửa'], [1, 'Đủ']].map(function (x) { return '<button type="button" data-v="' + x[0] + '" class="' + ((m && m[i] || 0) === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>'; }
  function ganCham(g, q, m, xong) { $$('.tcd [data-v]', g).forEach(function (b) { b.onclick = function () { var p = b.parentNode; m[+p.dataset.r] = +b.dataset.v; $$('button', p).forEach(function (x) { x.classList.toggle('on', x === b); }); xong(); }; }); }

  /* ---------- từ vựng ---------- */
  var T = null;
  function saiTu(w) { var x = Kho.lay('tv', {})[w.w]; return !!x && x[0] === 0; }
  function kieuTu() { return V.doc('may', {}).tukieu === 'the' ? 'the' : 'nghe'; }
  function batTu(k, w, i, u, ten) { T = { k: k, w: w, i: i || 0, kq: {}, u: u, ten: ten, lat: false }; di('#/the', true); }
  function vTu(u) {
    if (!B('anh')) cho('on', 'Từ vựng', '#/on/anh');
    return nap('anh').then(function (b) {
      var h = hoc('anh'), H = Kho.lay('tv', {}), n = khoaNgay(), us = b.topics.filter(function (t) { return t.tu && (u ? t.id === u : h.indexOf(t.id) >= 0); }), W = [], k = kieuTu(), ten = u && us[0] ? us[0].ngan : 'Các Unit đã học';
      us.forEach(function (t) { t.tu.forEach(function (w) { W.push(w); }); });
      var den = W.filter(function (w) { var x = H[w.w]; return !x || x[1] <= n; }), thuoc = W.filter(function (w) { return H[w.w] && H[w.w][0] >= 3; }).length, sai = W.filter(saiTu), so1 = 0;
      den.sort(function (a, c) { return (H[c.w] ? 1 : 0) - (H[a.w] ? 1 : 0) || Math.random() - 0.5; });
      khung('on', u && us[0] ? us[0].ngan + ': từ vựng' : 'Từ vựng', '<div class="chips">' + '<a href="#/tuvung" class="' + (u ? '' : 'on') + '">Đã học</a>' + b.topics.filter(function (t) { return t.tu; }).map(function (t) { return '<a href="#/tuvung/' + t.id + '" class="' + (t.id === u ? 'on' : '') + '">' + t.ngan + '</a>'; }).join('') + '</div><div class="the"><p><b class="to2">' + thuoc + '</b> / ' + W.length + ' từ đã thuộc</p>' + thanh(W.length ? thuoc / W.length : 0, 'vung') + '<div class="chon3" id="tk2">' + [['nghe', 'Nghe và viết'], ['the', 'Lật thẻ']].map(function (x) { return '<button data-v="' + x[0] + '" class="' + (k === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="nhanh"><button class="nut chinh anh" id="tuDau">Từ đầu (' + W.length + ' từ)</button><button class="nut phu" id="tuSai"' + (sai.length ? '' : ' disabled') + '>Từ cần luyện lại (' + sai.length + ')</button>' + (den.length ? '<button class="nut phu" id="tuDen">' + Math.min(10, den.length) + ' từ đến lượt ôn</button>' : '') + '</div></div>' +
        '<h2>Bắt đầu từ một từ bất kì</h2><p class="mo">Chạm vào từ muốn bắt đầu. Từ tô đỏ là từ em đang viết sai hoặc chưa nhớ.</p>' + us.map(function (t) { return (u ? '' : '<h3 class="tenu">' + t.ngan + ': ' + t.ten + '</h3>') + '<div class="dstu">' + t.tu.map(function (w) { var x = H[w.w]; so1++; return '<button data-tu="' + (so1 - 1) + '" class="' + (saiTu(w) ? 'sai' : x && x[0] >= 3 ? 'thuoc' : '') + '"><small>' + so1 + '</small><span><b>' + E(w.w) + '</b><br>' + E(w.nghia) + '</span></button>'; }).join('') + '</div>'; }).join(''), '#/on/anh');
      $$('#tk2 button').forEach(function (x) { x.onclick = function () { var m = V.doc('may', {}); m.tukieu = k = x.dataset.v; V.ghi('may', m); $$('#tk2 button').forEach(function (y) { y.classList.toggle('on', y === x); }); }; });
      $('#tuDau').onclick = function () { if (W.length) batTu(k, W, 0, u, ten); }; $('#tuSai').onclick = function () { batTu(k, sai, 0, u, 'Từ cần luyện lại'); };
      if ($('#tuDen')) $('#tuDen').onclick = function () { batTu(k, den.slice(0, 10), 0, u, 'Từ đến lượt ôn'); };
      $$('[data-tu]').forEach(function (x) { x.onclick = function () { batTu(k, W, +x.dataset.tu, u, ten); }; });
    });
  }
  function ghiTu(w, ok) { var h = JSON.parse(JSON.stringify(Kho.lay('tv', {}))), x = h[w.w] || [0, 0], n = khoaNgay(), nn = JSON.parse(JSON.stringify(Kho.lay('tvngay', {}))); x[0] = ok ? Math.min(5, x[0] + 1) : 0; x[1] = n + (ok ? [0, 1, 3, 7, 21, 45][x[0]] : 0); h[w.w] = x; nn[n] = (nn[n] || 0) + 1; Kho.dat('tv', h); Kho.dat('tvngay', nn); }
  function toiTu(i) { T.i = i; T.lat = false; delete T.kq[i]; vThe(); } // quay lại từ nào thì được viết lại từ đó
  function dsTu() { hop('Danh sách từ', '<p class="mo">Chạm vào từ muốn luyện.</p><div class="dstu">' + T.w.map(function (w, i) { var r = T.kq[i]; return '<button data-toi="' + i + '" class="' + (r ? (r.ok ? 'thuoc' : 'sai') : '') + (i === T.i ? ' nay' : '') + '"><small>' + (r ? (r.ok ? '✓' : '✗') : i + 1) + '</small><span>' + (T.k === 'the' || r ? '<b>' + E(w.w) + '</b><br>' : '') + E(w.nghia) + '</span></button>'; }).join('') + '</div>', [['Đóng', 'phu']]); $$('.hop [data-toi]').forEach(function (x) { x.onclick = function () { dongHop(); toiTu(+x.dataset.toi); }; }); var y = $('.hop .nay'); if (y) y.scrollIntoView({ block: 'center' }); }
  function vThe() {
    if (!T) return di('#/tuvung'); var w = T.w[T.i], r = T.kq[T.i]; App.className = 'lam anh';
    var dau = '<header class="dau lamdau"><button class="lui" data-a="thoatthe" aria-label="Dừng ôn từ">' + ic('lui') + '</button><div class="tien"><span>' + (T.k === 'the' ? 'Lật thẻ' : 'Nghe và viết') + ' · ' + E(T.ten) + '</span><i><b style="width:' + T.i / T.w.length * 100 + '%"></b></i></div><b class="dem2">' + Math.min(T.i + 1, T.w.length) + '/' + T.w.length + '</b></header>';
    if (!w) {
      var ks = Object.keys(T.kq), hg = T.w.filter(function (_, i) { return T.kq[i] && !T.kq[i].ok; });
      App.innerHTML = dau + '<section class="than hep"><div class="rong ktu"><div class="tron ' + (hg.length ? 'kha' : 'vung') + '"><b>' + (ks.length - hg.length) + '</b><small>/' + ks.length + '</small></div><p>từ em ' + (T.k === 'the' ? 'nhớ được' : 'viết đúng') + ' ở lượt này.</p></div>' + (hg.length ? '<h2>Từ cần luyện lại</h2><div class="the tus">' + hg.map(function (x) { return '<div><button class="loa" data-a="noi" data-s="' + E(x.w) + '" aria-label="Nghe ' + E(x.w) + '">' + ic('loa') + '</button><span><b>' + E(x.w) + '</b><br>' + E(x.nghia) + '</span></div>'; }).join('') + '</div>' : '') + '<div class="nhanh">' + (hg.length ? '<button class="nut chinh anh" id="lsai">Luyện lại từ sai (' + hg.length + ')</button>' : '') + '<button class="nut ' + (hg.length ? 'phu' : 'chinh anh') + '" id="lca">Làm lại cả lượt</button><button class="nut phu" data-a="thoatthe">Chọn từ khác</button></div></section>';
      if (hg.length) $('#lsai').onclick = function () { batTu(T.k, hg, 0, T.u, 'Từ cần luyện lại'); }; $('#lca').onclick = function () { batTu(T.k, T.w, 0, T.u, T.ten); }; return;
    }
    var tc = '<div class="dktu"><button class="nut nho phu" id="tTruoc"' + (T.i ? '' : ' disabled') + '>Từ trước</button><button class="nut nho phu" id="tLai">Làm lại từ đầu</button><button class="nut nho phu" id="tDs">Danh sách từ</button></div>';
    var loa = '<div class="haloa"><button class="loa to" data-a="noi" data-s="' + E(w.w) + '" aria-label="Nghe phát âm">' + ic('loa') + '</button><button class="nut nho" data-a="noi" data-r="0.5" data-s="' + E(w.w) + '">Nghe chậm</button></div>';
    function tiep() { T.i++; T.lat = false; vThe(); }
    if (T.k === 'the') {
      App.innerHTML = dau + '<section class="than hep">' + tc + '<button class="lat' + (T.lat ? ' mo2' : '') + '" id="lat"><b>' + E(w.w) + '</b><i>' + w.loai + '</i>' + (T.lat ? '<span class="nghia">' + E(w.nghia) + '</span><q>' + E(w.vd) + '</q>' : '<span class="mo">Chạm để xem nghĩa</span>') + '</button>' + loa + '</section><footer class="chanlam doi">' + (T.lat ? '<button class="nut phu to" id="qN">Chưa nhớ</button><button class="nut chinh to anh" id="nh">Đã nhớ</button>' : '<button class="nut chinh to anh" id="xem">Xem nghĩa</button>') + '</footer>';
      var l = function () { T.lat = !T.lat; if (T.lat) noi(w.w); vThe(); }, g = function (ok) { T.kq[T.i] = { ok: ok }; ghiTu(w, ok); tiep(); }; $('#lat').onclick = l; if (T.lat) { $('#qN').onclick = function () { g(false); }; $('#nh').onclick = function () { g(true); }; } else $('#xem').onclick = l;
    } else {
      App.innerHTML = dau + '<section class="than hep">' + tc + '<div class="lat tinh">' + loa + '<span class="nghia">' + E(w.nghia) + '</span><i>' + w.loai + ' · ' + w.w.length + ' kí tự</i></div><input id="gv" class="dai" type="text" lang="en" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Viết từ em nghe được…" enterkeyhint="done"' + (r ? ' readonly value="' + E(r.a) + '"' : '') + '>' + (r ? '<div class="gt gtu ' + (r.ok ? 'ok' : 'ko') + '"><h3>' + (r.ok ? 'Đúng rồi!' : 'Viết đúng là: ' + E(w.w)) + '</h3><p>' + E(w.vd) + '</p></div>' : '') + '</section><footer class="chanlam">' + (r && !r.ok ? '<button class="nut phu to" id="vl">Viết lại từ này</button>' : '') + '<button class="nut chinh to anh" id="kt">' + (r ? (T.i + 1 < T.w.length ? 'Từ tiếp theo' : 'Xem kết quả') : 'Kiểm tra') + '</button></footer>';
      var k = function () { if (T.kq[T.i]) return tiep(); var a = $('#gv').value; if (!a.trim()) return; var ok = chuan(a) === chuan(w.w); T.kq[T.i] = { a: a, ok: ok }; ghiTu(w, ok); vThe(); }; $('#kt').onclick = k; $('#gv').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); k(); } }; if ($('#vl')) $('#vl').onclick = function () { toiTu(T.i); }; if (!r) { noi(w.w); if (innerWidth > 800) $('#gv').focus(); } else if (innerWidth > 800) $('#kt').focus();
    }
    $('#tTruoc').onclick = function () { toiTu(T.i - 1); }; $('#tLai').onclick = function () { T.kq = {}; toiTu(0); }; $('#tDs').onclick = dsTu;
  }

  /* ---------- luyện thi ---------- */
  function vThi(m) {
    m = m || V.doc('mon', 'toan'); V.ghi('mon', m); var g = gdNay();
    khung('thi', MON[m].ten, phan3('thi', m) + '<div class="thongtin ' + m + '"><b>' + phutThi(m) + ' phút</b><span>' + MON[m].mo + '</span></div>' + [1, 2].map(function (s) {
      var x = GD[s]; return '<section class="gd' + (s === g ? ' nay' : '') + '"><div class="gdd"><h2>' + x.ten + '</h2><p>Phạm vi: ' + x.pv[m] + (s === g ? ' <em>Hợp với thời điểm này</em>' : '') + '</p></div><div class="des">' + [1, 2].map(function (n) { var r = thiTotNhat(m, s + '.' + n); return '<a class="dethi" href="#/de/' + m + '/' + s + '.' + n + '"><b>Đề ' + n + '</b>' + (r.n ? '<span class="diem">' + so(r.d) + '</span><small>' + r.n + ' lần làm</small>' : '<span class="mo">–</span><small>Chưa làm</small>') + '</a>'; }).join('') + (DOISO[m] ? '<a class="dethi them" href="#/de/' + m + '/' + s + '.' + (1 + Math.floor(Math.random() * 2)) + '/moi"><b>Đề mới</b><span>↻</span><small>Đổi số liệu</small></a>' : '') + '</div></section>';
    }).join('') + '<div class="nhanh"><a class="nut phu" href="#/in/' + m + '/de">In đề ra giấy</a></div>');
  }
  function tenDe(m, ref, moi) { var p = ref.split('.'); return MON[m].ten + (moi ? ' – Đề đổi số ' : ' – Đề ' + p[1] + ' ') + GD[p[0]].ngan; }
  function vDe(m, ref, moi) {
    var p = ref.split('.'), d = V.doc('danglam', null), cu = dsBai().filter(function (b) { return b.loai === 'thi' && b.mon === m && b.ref === ref && !!b.doiSo === !!moi; }); nap(m).catch(function () { });
    khung('thi', tenDe(m, ref, moi), '<div class="the vaothi ' + m + '"><div class="tron"><b>' + phutThi(m) + '</b><small>phút</small></div><h2>' + GD[p[0]].ten + '</h2><p>Phạm vi: ' + GD[p[0]].pv[m] + '. ' + MON[m].mo + '.</p><ul><li>Đồng hồ chạy liên tục, kể cả khi em thoát ra. Hết giờ app tự nộp bài.</li><li>Bài làm được lưu sau mỗi lần trả lời. Lỡ tắt máy, mở lại là làm tiếp.</li><li>' + (DOISO[m] ? 'Chuẩn bị giấy nháp và máy tính cầm tay. Phần tự luận làm ra giấy cũng được.' : m === 'van' ? 'Nên viết ra giấy như thi thật, hoặc gõ vào app. Dành khoảng 25 phút cho phần Đọc hiểu.' : m === 'anh' ? 'Không tra từ điển. Dành khoảng 15 phút cuối cho phần viết.' : 'Không mở sách vở. Phần tự luận làm ra giấy cũng được.') + '</li></ul>' + (d ? '<p class="canh">Em đang làm dở “' + E(d.ten) + '”. Hãy nộp bài đó trước.</p><a class="nut chinh to ' + m + '" href="#/lambai">Làm tiếp bài dở</a>' : '<button class="nut chinh to ' + m + '" data-a="batdau" data-m="' + m + '" data-ref="' + ref + '" data-moi="' + (moi ? 1 : '') + '">Bắt đầu tính giờ</button><a class="nut phu to" href="#/in/' + m + '/de/' + ref + (moi ? '/moi' : '') + '">In đề ra giấy</a>') + '</div>' + (cu.length ? '<h2>Các lần đã làm</h2>' + dsLan(cu) : ''), '#/thi/' + m);
  }
  function dsLan(bs) { return '<div class="ds">' + bs.map(function (b) { return '<a href="#/bai/' + b.id + '" class="' + b.mon + '"><i>' + MON[b.mon].kt + '</i><span><b>' + E(b.ten) + '</b><small>' + ngay(b.kt, 2) + ' · ' + Math.max(1, Math.round(b.giay / 60)) + ' phút' + (b.cho ? ' · <em>còn ' + b.cho + ' câu chờ chấm</em>' : '') + '</small></span><strong class="diem">' + so(b.diem) + '</strong></a>'; }).join('') + '</div>'; }

  var X = null, hX = null;
  function batDau(m, ref, moi) { return nap(m).then(function () { var p = ref.split('.'), n = Date.now(); X = { mon: m, ref: ref, seed: moi ? 1 + Math.floor(Math.random() * 1e6) : p[0] * 1000 + +p[1], doiSo: moi ? 1 : 0, ten: tenDe(m, ref, moi), ans: {}, co: {}, ph: 0, bd: n, han: n + phutThi(m) * 60000 }; if (m === 'tin') X.dh = window.DH_TIN; X.cau = deThi(X).phan.map(function (x) { return x.cau.map(function (q) { return q.id; }); }); V.ghi('danglam', X); di('#/lambai', true); }); }
  function vLam() {
    X = X || V.doc('danglam', null); if (!X) return di('#/thi'); if (!B(X.mon)) { App.className = 'lam'; App.innerHTML = '<div class="rong"><div class="quay"></div></div>'; }
    return nap(X.mon).then(function () {
      var de = deThi(X), P = de.phan, n = 0, dau = P.map(function (p) { var x = n; n += p.cau.length; return x; }), p = P[X.ph];
      App.className = 'lam ' + X.mon; App.innerHTML = '<header class="dau lamdau"><button class="lui" data-a="thoatthi" aria-label="Tạm thoát">' + ic('lui') + '</button><button class="gio" id="gio" data-a="bang" aria-label="Thời gian còn lại">0:00</button><button class="nut nho" data-a="bang"><span id="dalam"></span></button><button class="nut nho chinh ' + X.mon + '" data-a="nop">Nộp bài</button></header>' + (P.length > 1 ? '<div class="phans" role="tablist">' + P.map(function (y, i) { return '<button role="tab" aria-selected="' + (i === X.ph) + '" data-ph="' + i + '" class="' + (i === X.ph ? 'on' : '') + '">' + y.ngan + '</button>'; }).join('') + '</div>' : '') +
        '<section class="than ' + (p.nl ? 'doi2' : 'hep') + '"><div class="phand"><h2>' + p.ten + '</h2><p class="mo">' + p.mo + '</p></div>' + (p.nl ? '<div class="nl dinh2">' + p.nl + '</div>' : '') + '<div class="caus">' + p.cau.map(function (q, i) { return '<article class="cau" data-i="' + i + '" id="c' + (dau[X.ph] + i) + '"></article>'; }).join('') + '<div class="hang">' + (X.ph ? '<button class="nut phu" data-ph="' + (X.ph - 1) + '">Phần trước</button>' : '') + (X.ph + 1 < P.length ? '<button class="nut chinh ' + X.mon + '" data-ph="' + (X.ph + 1) + '">Phần tiếp theo</button>' : '<button class="nut chinh ' + X.mon + '" data-a="nop">Nộp bài</button>') + '</div></div></section>';
      $$('.cau').forEach(function (g, i) { var q = p.cau[i], ve = function () { g.innerHTML = '<button class="cobt' + (X.co[q.id] ? ' on' : '') + '" data-co aria-label="Đánh dấu xem lại">' + ic('co') + '</button>' + veCau(q, X.ans[q.id], dau[X.ph] + i + 1, { d: q.k === 'essay' }); }; ve(); ganCau(g, q, function () { return X.ans[q.id]; }, function (a) { if (!X) return; X.ans[q.id] = a; luuX(); }, ve); g.addEventListener('click', function (e) { var b = e.target.closest('[data-co]'); if (b) { if (X.co[q.id]) delete X.co[q.id]; else X.co[q.id] = 1; b.classList.toggle('on'); luuX(); } }); });
      $$('[data-ph]').forEach(function (b) { b.onclick = function () { X.ph = +b.dataset.ph; V.ghi('danglam', X); vLam(); scrollTo(0, 0); }; }); var on = $('.phans .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
      X.tong = n; demX(); clearInterval(hX); hX = setInterval(nhip, 500); nhip();
    });
  }
  function luuX() { V.ghi('danglam', X); demX(); }
  function demX() { var x = $('#dalam'); if (x) x.textContent = Object.keys(X.ans).filter(function (k) { return !trong(null, X.ans[k]); }).length + '/' + X.tong + ' câu'; }
  function nhip() { var g = $('#gio'); if (!X || !g) return clearInterval(hX); var s = X.han - Date.now(); g.textContent = dongho(s); g.classList.toggle('gap', s < 300000); if (s < 900000 && !X.b15 && s > 890000) { X.b15 = 1; tam('Còn 15 phút.'); } if (s < 300000 && !X.b5 && s > 290000) { X.b5 = 1; tam('Còn 5 phút. Soát lại các câu chưa làm.', 1); } if (s <= 0) { clearInterval(hX); hop('Hết giờ làm bài', '<p>App đã nộp bài giúp em.</p>', [['Xem kết quả', 'chinh', function () { }]], true); nopBai(true); } }
  function bang() { var P = deThi(X).phan, n = 0; hop('Bảng câu hỏi', '<p class="mo">Ô đậm là câu đã làm, viền đỏ là câu đánh dấu xem lại.</p>' + P.map(function (p, i) { return '<h4>' + p.ten + '</h4><div class="obang">' + p.cau.map(function (q) { n++; return '<button data-toi="' + i + '" data-c="c' + (n - 1) + '" class="' + (trong(q, X.ans[q.id]) ? '' : 'da ') + (X.co[q.id] ? 'co' : '') + '">' + n + '</button>'; }).join('') + '</div>'; }).join(''), [['Đóng', 'phu']]); $$('[data-toi]').forEach(function (b) { b.onclick = function () { X.ph = +b.dataset.toi; V.ghi('danglam', X); dongHop(); vLam().then(function () { var c = document.getElementById(b.dataset.c); if (c) c.scrollIntoView({ block: 'center' }); }); }; }); }
  function hoiNop() { var P = deThi(X).phan, tn = 0, tl = 0; P.forEach(function (p) { p.cau.forEach(function (q) { if (trong(q, X.ans[q.id])) { if (q.k === 'essay') tl++; else tn++; } }); }); var giay = tl && X.mon !== 'anh'; hop('Nộp bài?', (tn ? '<p>Còn <b>' + tn + ' câu</b> chưa trả lời.</p>' : '<p>Em đã trả lời hết các câu trong app.</p>') + (giay ? '<label class="tich"><input type="checkbox" id="giayN" checked> Em đã làm ' + tl + ' câu tự luận ra giấy và sẽ tự chấm</label>' : tl ? '<p>Phần viết đoạn văn còn trống.</p>' : ''), [['Làm tiếp', 'phu'], ['Nộp bài', 'chinh', function () { var g = $('#giayN'); nopBai(false, g && g.checked); }]]); }
  function nopBai(het, giay) {
    if (!X) return; clearInterval(hX); var kt = Math.min(Date.now(), X.han), b = { id: uid(), mon: X.mon, loai: 'thi', ref: X.ref, seed: X.seed, dh: X.dh, cau: X.cau, doiSo: X.doiSo, ten: X.ten, bd: X.bd, kt: kt, giay: Math.round((kt - X.bd) / 1000), ans: X.ans, kq: {}, rb: {}, sua: {}, giayNhap: het || giay ? 1 : 0 };
    tinh(b); Kho.luuBai(b); X = null; V.xoa('danglam'); di('#/bai/' + b.id, true);
  }

  /* ---------- xem lại bài ---------- */
  var loc = 'all';
  function vBai(id) {
    var b = khoBai()[id]; if (!b || b.xoa) return di(XEM ? '#/xem/' + XEM.tk : '#/kq'); cho('kq', 'Kết quả', XEM ? '#/xem/' + XEM.tk : '#/kq');
    return Promise.all([nap(b.mon), b.ans ? null : V.api('layBai', { id: id }).then(function (r) { khoBai()[id] = b = r; })]).then(function () { b.rb = b.rb || {}; b.sua = b.sua || {}; veBai(b); });
  }
  function veBai(b) {
    var P = b.loai === 'thi' ? deThi(b).phan : [{ ten: '', cau: dsCau(b) }], n = 0, sai = 0, tot = 0, y = scrollY;
    P.forEach(function (p) { p.cau.forEach(function (q) { tot++; if (b.kq[q.id] != null && b.kq[q.id] < 0.5) sai++; }); });
    var tk = Object.keys(b.tk || {}).map(function (t) { var x = b.tk[t], T = B(b.mon).topics.filter(function (z) { return z.id === t; })[0]; return { t: t, ten: T ? T.ngan : t, p: x[0] / x[1] }; }).sort(function (a, c) { return a.p - c.p; }), c = b.diem >= 8 ? 'vung' : b.diem >= 5 ? 'kha' : 'yeu';
    khung('kq', b.loai === 'thi' ? 'Kết quả bài thi' : 'Kết quả luyện tập', '<div class="the kqd ' + b.mon + '"><div class="tron ' + c + '" id="td"><b>' + so(b.diem) + '</b><small>/10</small></div><div><h2>' + E(b.ten) + '</h2><p class="mo">' + ngay(b.kt, 2) + ' · làm trong ' + Math.floor(b.giay / 60) + ' phút ' + b.giay % 60 + ' giây</p><p id="nx">' + nhanXet(b) + '</p></div></div>' +
      (b.cho ? '<div class="canh"><b>Còn ' + b.cho + ' câu tự luận chưa chấm.</b> So bài của em với lời giải rồi chọn mức điểm ở từng ý.</div>' : '') +
      '<div class="nhanh"><button class="nut phu" data-a="pdfbai" data-id="' + b.id + '">Xuất PDF</button>' + (sai ? '<button class="nut chinh ' + b.mon + '" data-a="lamsai" data-id="' + b.id + '">Làm lại câu sai</button>' : '') + (b.loai === 'thi' ? '<a class="nut phu" href="#/de/' + b.mon + '/' + b.ref + (b.doiSo ? '/moi' : '') + '">Làm lại cả đề</a>' : '') + '</div>' +
      (tk.length > 1 ? '<div class="the"><h3>Theo phần kiến thức</h3><div class="tkm">' + tk.map(function (x) { var k = x.p < 0.5 ? 'yeu' : x.p < 0.8 ? 'kha' : 'vung'; return '<a href="#/mang/' + b.mon + '/' + x.t + '"><span>' + x.ten + '</span>' + thanh(x.p, k) + '<b>' + Math.round(x.p * 100) + '%</b></a>'; }).join('') + '</div></div>' : '') +
      '<div class="locs"><button data-loc="all" class="' + (loc === 'all' ? 'on' : '') + '">Tất cả ' + tot + ' câu</button><button data-loc="sai" class="' + (loc === 'sai' ? 'on' : '') + '">Câu sai (' + sai + ')</button>' + (b.loai === 'thi' ? '<label class="tich"><input type="checkbox" id="duyet"' + (b.duyet ? ' checked' : '') + '> Bố mẹ đã xem</label>' : '') + '</div>' +
      P.map(function (p) { var h = p.cau.map(function (q) { n++; var k = b.kq[q.id], an = loc === 'sai' && !(k != null && k < 0.5); return an ? '' : '<article class="cau xem ' + (k == null ? 'cho' : k >= 0.99 ? 'dung' : k >= 0.5 ? 'nua' : 'sai') + '" data-q="' + E(q.id) + '" data-n="' + n + '"></article>'; }).join(''); return h ? (p.ten ? '<h2>' + p.ten + '</h2>' : '') + (p.nl ? '<details class="nl"' + (loc === 'sai' ? '' : ' open') + '><summary>Bài đọc</summary>' + p.nl + '</details>' : '') + h : ''; }).join('') + '<button class="nut do nho" data-a="xoabai" data-id="' + b.id + '">Xoá lần làm này</button>', XEM ? '#/xem/' + XEM.tk : '#/kq');
    scrollTo(0, veBai.giu ? y : 0); veBai.giu = 0;
    var M2 = {}; P.forEach(function (p) { p.cau.forEach(function (q) { M2[q.id] = q; }); });
    $$('.cau.xem').forEach(function (g) { var q = M2[g.dataset.q]; veXem(g, q, b); });
    $$('[data-loc]').forEach(function (x) { x.onclick = function () { loc = x.dataset.loc; veBai.giu = 1; veBai(b); }; });
    var dy = $('#duyet'); if (dy) dy.onchange = function () { b.duyet = dy.checked ? 1 : 0; luuB(b); };
  }
  function veXem(g, q, b) {
    var k = b.kq[q.id], a = b.ans[q.id], h;
    if (q.k === 'essay') h = '<div class="de"><b class="stt">Câu ' + g.dataset.n + '.</b> ' + M(q.q) + '</div>' + (q.fig || '') + '<div class="bl"><b>Bài làm:</b><br>' + (trong(q, a) && b.giayNhap ? '<i class="mo">Làm ra giấy</i>' : traLoi(q, a)) + '</div><details class="gt"' + (k == null ? ' open' : '') + '><summary>Lời giải và thang điểm</summary><div>' + M(q.sol) + '</div></details>' + tuCham(q, b.rb[q.id], q.d) + '<p class="dcau">Điểm câu này: <b>' + (k == null ? 'chưa chấm' : so(k * q.d) + ' / ' + so(q.d)) + '</b></p>';
    else h = (b.loai !== 'thi' && (q.nl || q.nl2) ? '<details class="nl"><summary>Bài đọc</summary>' + (q.nl || q.nl2) + '</details>' : '') + veCau(q, a, g.dataset.n, { khoa: 1 }) + (q.k === 'mc' || q.k === 'ds' ? (trong(q, a) ? '<p class="mo">Chưa trả lời</p>' : q.k === 'ds' ? '<p class="mo">Đúng ' + dsDung(q, a) + '/4 ý</p>' : '') : '<p class="' + (k ? 'dung' : 'saic') + '"><b>Đáp án:</b> ' + dapAn(q) + '</p>') + (q.ex ? '<p class="giai">' + M(q.ex) + '</p>' : '') + (q.k === 'fill' && !trong(q, a) ? '<button class="nut nho phu" data-dd>' + (k ? 'Tính là sai' : 'Tính là đúng') + '</button>' : '');
    g.innerHTML = h;
    function cap() { tinh(b); luuB(b); var t = $('#td b'); if (t) t.textContent = so(b.diem); $('#nx').innerHTML = nhanXet(b); }
    if (q.k === 'essay') { var m = (b.rb[q.id] || q.rub.map(function () { return 0; })).slice(); ganCham(g, q, m, function () { b.rb[q.id] = m; cap(); g.querySelector('.dcau b').textContent = so(b.kq[q.id] * q.d) + ' / ' + so(q.d); var v = b.kq[q.id]; g.className = 'cau xem ' + (v >= 0.99 ? 'dung' : v >= 0.5 ? 'nua' : 'sai'); }); }
    var d = $('[data-dd]', g); if (d) d.onclick = function () { b.sua[q.id] = k ? 0 : 1; cap(); g.className = 'cau xem ' + (b.kq[q.id] ? 'dung' : 'sai'); veXem(g, q, b); };
  }
  function nhanXet(b) { if (b.cho) return 'Điểm tạm tính, chưa gồm phần chờ chấm.'; var y = Object.keys(b.tk || {}).filter(function (t) { return b.tk[t][0] / b.tk[t][1] < 0.5; }).map(function (t) { var T = B(b.mon).topics.filter(function (z) { return z.id === t; })[0]; return T ? '<a href="#/mang/' + b.mon + '/' + t + '">' + T.ngan + '</a>' : ''; }).filter(Boolean).slice(0, 3); return y.length ? 'Nên ôn thêm: ' + y.join(', ') + '.' : b.diem >= 8 ? 'Bài làm rất chắc. Giữ nhịp này nhé!' : 'Không có phần nào quá yếu, luyện thêm để tăng điểm.'; }

  /* ---------- kết quả, báo cáo ---------- */
  var bl = { m: 'all', k: 30 };
  function chonBai() { var t = bl.k ? Date.now() - bl.k * NGAY : 0; return dsBai().filter(function (b) { return (bl.m === 'all' || b.mon === bl.m) && b.kt >= t; }); }
  function vKq() {
    var bs = chonBai(), th = bs.filter(function (b) { return b.loai === 'thi'; }), tb = th.length ? th.reduce(function (a, b) { return a + b.diem; }, 0) / th.length : null, g = bs.reduce(function (a, b) { return a + b.giay; }, 0);
    khung('kq', XEM ? 'Kết quả của ' + E(XEM.ten) : 'Kết quả', (XEM ? '<p class="canh">Đang xem kết quả của ' + E(XEM.ten) + '. Chỉ xem, không sửa được.</p>' : '') + '<div class="locb"><select id="lm" aria-label="Môn"><option value="all">Tất cả môn</option>' + TT.map(function (m) { return '<option value="' + m + '"' + (bl.m === m ? ' selected' : '') + '>' + MON[m].ten + '</option>'; }).join('') + '</select><select id="lk" aria-label="Khoảng thời gian">' + [[7, '7 ngày qua'], [30, '30 ngày qua'], [0, 'Từ đầu']].map(function (x) { return '<option value="' + x[0] + '"' + (bl.k === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select><button class="nut phu" data-a="bcpdf">Xuất PDF</button><button class="nut phu" data-a="bcxls">Xuất Excel</button></div>' +
      (bs.length ? '<div class="so4"><div><b>' + (tb == null ? '–' : so(tb)) + '</b><span>điểm thi trung bình</span></div><div><b>' + th.length + '</b><span>đề đã làm</span></div><div><b>' + bs.reduce(function (a, b) { return a + Object.keys(b.kq || {}).length; }, 0) + '</b><span>câu đã làm</span></div><div><b>' + so(g / 3600, 1) + '</b><span>giờ học</span></div></div>' + bieuDo(th) + '<h2>Mức vững từng phần</h2><div id="mv" class="the"><div class="quay"></div></div><h2>Lịch sử làm bài</h2>' + dsLan(bs.slice(0, 60)) + (bs.length > 60 ? '<p class="mo">Hiện 60 lần gần nhất. Bản Excel có đủ ' + bs.length + ' lần.</p>' : '') : '<div class="rong"><img src="assets/images/logo.svg" width="72" alt=""><p>Chưa có bài nào trong khoảng này.</p>' + (XEM ? '' : '<a class="nut chinh" href="#/on">Bắt đầu ôn tập</a>') + '</div>'), XEM ? '#/ql' : '');
    $('#lm').onchange = function () { bl.m = this.value; vKq(); }; $('#lk').onchange = function () { bl.k = +this.value; vKq(); };
    if (bs.length) return Promise.all((bl.m === 'all' ? TT : [bl.m]).map(nap)).then(function () { var x = $('#mv'); if (x) x.innerHTML = mangVung().map(function (r) { return '<h3>' + MON[r.m].ten + '</h3><div class="tkm">' + r.ds.map(function (t) { return '<a href="#/mang/' + r.m + '/' + t.id + '"><span>' + t.ngan + '</span>' + thanh(t.x.p, t.x.c) + '<b class="' + t.x.c + '">' + (t.x.n >= 5 ? Math.round(t.x.p * 100) + '%' : t.x.ten) + '</b></a>'; }).join('') + '</div>'; }).join('') || '<p class="mo">Chưa có phần nào được luyện.</p>'; });
  }
  function mangVung() { return (bl.m === 'all' ? TT : [bl.m]).map(function (m) { return { m: m, ds: B(m).topics.filter(function (t) { return vung(m)[t.id]; }).map(function (t) { return { id: t.id, ten: t.ten, ngan: t.ngan, x: muc(m, t.id) }; }).sort(function (a, b) { return a.x.p - b.x.p; }) }; }).filter(function (r) { return r.ds.length; }); }
  function bieuDo(th) {
    var d = th.slice(0, 12).reverse(); if (d.length < 2) return ''; var W = innerWidth < 700 ? 360 : 760, H = 226, x = function (i) { return 44 + i * (W - 66) / (d.length - 1); }, y = function (v) { return 192 - v * 16.5; }, ms = TT.filter(function (m) { return d.some(function (b) { return b.mon === m; }); });
    return '<h2>Điểm các đề gần đây</h2><div class="the bd"><div class="chu">' + ms.map(function (m) { return '<span class="' + m + '"><i></i>' + MON[m].ten + '</span>'; }).join('') + '</div><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Biểu đồ điểm">' + [0, 5, 8, 10].map(function (v) { return '<line x1="34" x2="' + (W - 14) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="ke"/><text x="24" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>'; }).join('') + ms.map(function (m) { var p = []; d.forEach(function (b, i) { if (b.mon === m) p.push([x(i), y(b.diem), b]); }); return '<g class="' + m + '"><polyline points="' + p.map(function (q) { return q[0] + ',' + q[1]; }).join(' ') + '"/>' + p.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="6"><title>' + E(q[2].ten) + ': ' + so(q[2].diem) + '</title></circle><text x="' + q[0] + '" y="' + (q[1] - 11) + '" text-anchor="middle">' + so(q[2].diem, 1) + '</text>'; }).join('') + '</g>'; }).join('') + d.map(function (b, i) { return '<text x="' + x(i) + '" y="218" text-anchor="middle" class="nh">' + (d.length < 8 || W > 700 || i % 2 === 0 ? ngay(b.kt) : '') + '</text>'; }).join('') + '</svg></div>';
  }
  function xuat() { return js('assets/js/export.js?v=' + C.FRONTEND_VERSION).then(function () { return window.XUAT; }); }
  function giao(bl2, ten) { if (!bl2) return; hop('Tệp đã sẵn sàng', '<p>' + E(ten) + '</p>', [['Để sau', 'phu'], ['Chọn nơi lưu', 'chinh', function () { window.XUAT.luu(bl2, ten).then(function (k) { if (k) tam('Đã lưu tệp.'); }); }]]); }
  function tenBc() { return (XEM ? XEM.ten + ', ' : '') + (bl.m === 'all' ? 'Tất cả môn' : MON[bl.m].ten) + ', ' + (bl.k ? bl.k + ' ngày qua' : 'từ đầu') + ', lập ngày ' + ngay(Date.now(), 1); }
  function bcXls() { return Promise.all([xuat()].concat((bl.m === 'all' ? TT : [bl.m]).map(nap))).then(function (r) { var bs = chonBai(), t = [{ ten: 'Lich su', tieuDe: 'Lịch sử làm bài: ' + tenBc(), rong: [18, 12, 34, 12, 8, 10, 12, 14, 12], dau: ['Thời gian nộp', 'Môn', 'Bài', 'Loại', 'Điểm', 'Số phút', 'Số câu', 'Câu sai', 'Bố mẹ xem'], dong: bs.map(function (b) { var k = Object.keys(b.kq || {}); return [ngay(b.kt, 2), MON[b.mon].ten, b.ten, b.loai === 'thi' ? 'Đề thi' : 'Ôn tập', b.diem, Math.round(b.giay / 6) / 10, k.length, k.filter(function (q) { return b.kq[q] != null && b.kq[q] < 0.5; }).length, b.loai === 'thi' ? (b.duyet ? 'Đã xem' : 'Chưa') : '']; }) }, { ten: 'Muc vung', tieuDe: 'Mức vững từng phần kiến thức', rong: [14, 52, 14, 14], dau: ['Môn', 'Phần', 'Tỉ lệ đúng (%)', 'Đánh giá'], dong: [].concat.apply([], mangVung().map(function (x) { return x.ds.map(function (y) { return [MON[x.m].ten, y.ten, Math.round(y.x.p * 100), y.x.ten]; }); })) }]; giao(r[0].excel(t), 'Bao cao on thi ' + ngay(Date.now(), 1).replace(/\//g, '-') + '.xlsx'); }); }
  function bcPdf() { tam('Đang tạo PDF…'); return Promise.all([xuat()].concat((bl.m === 'all' ? TT : [bl.m]).map(nap))).then(function (r) { var bs = chonBai(), th = bs.filter(function (b) { return b.loai === 'thi'; }), h = '<h1>Báo cáo ôn thi học kì 2 lớp 11</h1><p class="g">' + tenBc() + '</p><p>Số đề đã làm: <b>' + th.length + '</b>. Điểm trung bình: <b>' + (th.length ? so(th.reduce(function (a, b) { return a + b.diem; }, 0) / th.length) : 'chưa có') + '</b>. Tổng thời gian học: <b>' + so(bs.reduce(function (a, b) { return a + b.giay; }, 0) / 3600, 1) + ' giờ</b>.</p><h2>Mức vững từng phần</h2><table><tr><th>Môn</th><th>Phần</th><th>Tỉ lệ đúng</th><th>Đánh giá</th></tr>' + mangVung().map(function (x) { return x.ds.map(function (y) { return '<tr><td>' + MON[x.m].ten + '</td><td>' + y.ten + '</td><td>' + Math.round(y.x.p * 100) + '%</td><td>' + y.x.ten + '</td></tr>'; }).join(''); }).join('') + '</table><h2>Lịch sử làm bài</h2><table><tr><th>Thời gian</th><th>Môn</th><th>Bài</th><th>Điểm</th><th>Phút</th></tr>' + bs.slice(0, 200).map(function (b) { return '<tr><td>' + ngay(b.kt, 2) + '</td><td>' + MON[b.mon].ten + '</td><td>' + E(b.ten) + '</td><td>' + so(b.diem) + '</td><td>' + Math.round(b.giay / 60) + '</td></tr>'; }).join('') + '</table>'; return r[0].pdf('Bao cao on thi', h).then(function (p) { giao(p, 'Bao cao on thi ' + ngay(Date.now(), 1).replace(/\//g, '-') + '.pdf'); }); }); }
  function baiPdf(id) { var b = khoBai()[id]; tam('Đang tạo PDF…'); return Promise.all([xuat(), nap(b.mon)]).then(function (r) { var n = 0, P = b.loai === 'thi' ? deThi(b).phan : [{ ten: '', cau: dsCau(b) }], th = function (s) { return M(s, 2).replace(/<svg[\s\S]*?<\/svg>/g, ''); }; var h = '<h1>' + E(b.ten) + '</h1><p class="g">Nộp lúc ' + ngay(b.kt, 2) + ', làm trong ' + Math.round(b.giay / 60) + ' phút</p><p>Điểm: <b>' + so(b.diem) + ' / 10</b>' + (b.cho ? ' (còn ' + b.cho + ' câu chưa chấm)' : '') + '</p>' + P.map(function (p) { return '<h2>' + p.ten + '</h2>' + (p.nl ? '<div>' + p.nl + '</div>' : '') + p.cau.map(function (q) { n++; var k = b.kq[q.id]; return '<div class="cau"><p><b>Câu ' + n + '.</b> ' + th(q.q) + (q.k === 'mc' ? '<br>' + q.o.map(function (o, i) { return 'ABCDE'[i] + '. ' + th(o); }).join(' &nbsp; ') : q.k === 'ds' ? '<br>' + q.y.map(function (y, i) { return 'abcd'[i] + ') ' + th(y[0]); }).join('<br>') : '') + '</p><p class="' + (k == null ? 'g' : k >= 0.5 ? 'd' : 's') + '"><b>Bài làm:</b> ' + (q.k === 'mc' && b.ans[q.id] != null ? 'ABCDE'[b.ans[q.id]] + '. ' : '') + traLoi(q, b.ans[q.id], 2) + ' (' + (k == null ? 'chưa chấm' : so(k * q.d) + '/' + so(q.d) + ' điểm') + ')</p>' + (k >= 0.99 ? '' : '<p><b>Đáp án:</b> ' + (q.k === 'mc' ? 'ABCDE'[q.a] + '. ' : '') + dapAn(q, 2) + '</p>') + '</div>'; }).join(''); }).join(''); return r[0].pdf(b.ten, h).then(function (p) { giao(p, b.ten.replace(/[^\p{L}\d ]/gu, '').replace(/\s+/g, ' ') + '.pdf'); }); }); }

  /* ---------- quản lý tài khoản (chỉ admin) ---------- */
  var QL = null;
  function vQl(giu) {
    if (!laAdmin()) return di('#/home');
    if (!giu || !QL) { cho('cd', 'Quản lý tài khoản', '#/cd'); return V.api('dsTaiKhoan').then(function (r) { QL = r; vQl(true); }); }
    var nhom = [['cho', 'Chờ duyệt'], ['mo', 'Đang học'], ['khoa', 'Đang khoá']], y = scrollY; Kho.choDuyet = QL.filter(function (t) { return t.tt === 'cho'; }).length;
    khung('cd', 'Quản lý tài khoản', '<div class="the"><h3>Mời bạn vào học</h3><p>Gửi đường dẫn này, bạn mở lên và bấm <b>Đăng ký</b>:</p><p class="lienket">' + E(location.origin + location.pathname) + '</p><button class="nut phu" id="cplk">Sao chép đường dẫn</button></div>' + nhom.map(function (n) {
      var ds = QL.filter(function (t) { return t.tt === n[0]; }); if (!ds.length && n[0] === 'khoa') return '';
      return '<h2>' + n[1] + ' (' + ds.length + ')</h2>' + (ds.length ? '<div class="qls">' + ds.map(function (t) {
        var nut = function (v, c, x) { return '<button class="nut nho ' + c + '" data-ql="' + v + '" data-tk="' + E(t.tk) + '">' + x + '</button>'; };
        return '<div class="the ql"><b>' + E(t.hoTen || t.tk) + '</b><p class="mo">Lớp ' + E(t.lop || '–') + ' · ' + E(t.tk) + '<br>Đăng ký ' + E(String(t.tao).slice(8, 10) + '/' + String(t.tao).slice(5, 7) + '/' + String(t.tao).slice(0, 4)) + (t.tt === 'mo' ? ' · ' + (t.choXem ? 'Cho xem kết quả' : 'Không cho xem kết quả') : '') + '</p><div class="hang">' + (t.tt === 'cho' ? nut('duyet', 'chinh', 'Duyệt') + nut('tuchoi', 'do', 'Từ chối') : (t.tt === 'mo' && t.choXem ? '<a class="nut nho phu" href="#/xem/' + E(t.tk) + '">Xem kết quả</a>' : '') + nut('datlai', 'phu', 'Đặt lại mật khẩu') + (t.tt === 'mo' ? nut('khoa', 'do', 'Khoá') : nut('mo', 'chinh', 'Mở khoá'))) + '</div></div>';
      }).join('') + '</div>' : '<p class="mo">Chưa có bạn nào.</p>');
    }).join(''), '#/cd');
    scrollTo(0, y);
    $('#cplk').onclick = function () { var l = location.origin + location.pathname; (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(function () { tam('Đã sao chép đường dẫn.'); }, function () { tam('Hãy giữ tay vào đường dẫn để sao chép.', 1); }); };
    $$('[data-ql]').forEach(function (b) { b.onclick = function () {
      var t = QL.filter(function (x) { return x.tk === b.dataset.tk; })[0], v = b.dataset.ql, ten = E(t.hoTen || t.tk);
      function lam() { b.disabled = true; V.api('suaTaiKhoan', { tk: t.tk, viec: v }).then(function (r) { if (v === 'tuchoi') QL = QL.filter(function (x) { return x !== t; }); else if (v === 'khoa') t.tt = 'khoa'; else if (v !== 'datlai') t.tt = 'mo'; if (location.hash === '#/ql') vQl(true); if (v === 'datlai') hop('Mật khẩu mới của ' + ten, '<p class="lienket"><b>' + E(r.mk) + '</b></p><p>Hãy ghi lại và đưa riêng cho bạn. Mật khẩu này chỉ hiện một lần. Bạn nên đổi lại trong Cài đặt sau khi đăng nhập.</p>', [['Đã ghi lại', 'chinh']], true); else tam({ duyet: 'Đã duyệt ', tuchoi: 'Đã từ chối ', khoa: 'Đã khoá ', mo: 'Đã mở khoá ' }[v] + (t.hoTen || t.tk) + '.'); }, function (e) { b.disabled = false; tam(e.message, 1); }); }
      if (v === 'duyet' || v === 'mo') return lam();
      hop({ tuchoi: 'Từ chối ', khoa: 'Khoá ', datlai: 'Đặt lại mật khẩu của ' }[v] + ten + '?', '<p>' + { tuchoi: 'Đăng ký này sẽ bị xoá. Bạn có thể đăng ký lại.', khoa: 'Bạn sẽ bị thoát ở lần app kết nối máy chủ kế tiếp. Bài đã nộp vẫn được giữ, mở khoá là học tiếp.', datlai: 'Mật khẩu cũ hết tác dụng và bạn phải đăng nhập lại.' }[v] + '</p>', [['Thôi', 'phu'], [{ tuchoi: 'Từ chối', khoa: 'Khoá', datlai: 'Đặt lại' }[v], v === 'datlai' ? 'chinh' : 'do', lam]]);
    }; });
  }
  function vXem(tk) {
    if (!laAdmin()) return di('#/home'); if (XEM && XEM.tk === tk) { nho = {}; return vKq(); }
    XEM = null; cho('kq', 'Kết quả', '#/ql');
    return Promise.all([V.api('xemBai', { tk: tk }), QL || V.api('dsTaiKhoan').then(function (r) { return QL = r; })]).then(function (r) { if (location.hash !== '#/xem/' + tk) return; var t = QL.filter(function (x) { return x.tk === tk; })[0], l = {}; r[0].forEach(function (b) { l[b.id] = b; }); XEM = { tk: tk, ten: t && t.hoTen || tk, lams: l }; nho = {}; return vKq(); });
  }

  /* ---------- cài đặt ---------- */
  function vCd() {
    var c = V.doc('may', {}), p = V.Phien.lay(), ip = /iPhone|iPad/.test(navigator.userAgent), sa = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    khung('cd', 'Cài đặt', (laAdmin() ? '<div class="the"><h3>Quản lý tài khoản</h3><p>' + (Kho.choDuyet ? '<b class="yeu">' + Kho.choDuyet + ' bạn đang chờ duyệt.</b>' : 'Duyệt, khoá, đặt lại mật khẩu cho các bạn học cùng.') + '</p><a class="nut chinh" href="#/ql">Mở danh sách</a></div>' : p && !p.thu ? '<div class="the"><h3>Quyền riêng tư</h3><label class="tich"><input type="checkbox" id="cxem"' + (Kho.lay('choxem', false) ? ' checked' : '') + '> Cho quản trị xem kết quả</label><p class="mo">Khi tắt, chỉ mình em xem được bài và điểm của mình trong app.</p></div>' : '') + '<div class="the"><h3>Lịch kiểm tra</h3><label>Giữa học kì 2<input type="date" id="ngaygk" value="' + ngayGK() + '"></label><label>Cuối học kì 2<input type="date" id="ngayck" value="' + ngayCK() + '"></label><p class="mo">Đang để ngày dự kiến. Khi trường báo lịch thì sửa lại.</p></div><div class="the"><h3>Thời gian làm đề (phút)</h3><div class="phuts">' + TT.map(function (m) { return '<label>' + MON[m].ten + '<input type="number" inputmode="numeric" min="10" max="180" data-ph2="' + m + '" value="' + phutThi(m) + '"></label>'; }).join('') + '</div></div><div class="the"><h3>Môn Tin học của em</h3><div class="chon3" id="dhtin">' + [['ICT', 'Tin học ứng dụng'], ['CS', 'Khoa học máy tính']].map(function (x) { return '<button data-v="' + x[0] + '" class="' + (window.DH_TIN === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><p class="mo">Xem bìa sách Tin học 11 để chọn đúng định hướng.</p></div><div class="the"><h3>Đã học đến đâu?</h3><p class="mo">Đánh dấu phần lớp đã học. Phần ôn chung chỉ lấy câu trong phạm vi này.</p><div id="dh"><div class="quay"></div></div></div>' +
      '<div class="the"><h3>Hiển thị</h3><div class="chon3" data-n="chude">' + [['oly', 'Xanh rừng'], ['phuong', 'Hoa phượng'], ['dem', 'Ban đêm']].map(function (x) { return '<button data-v="' + x[0] + '" class="' + ((c.chude || 'oly') === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="chon3" data-n="co">' + [['vua', 'Chữ vừa'], ['lon', 'Chữ lớn'], ['ratlon', 'Rất lớn']].map(function (x) { return '<button data-v="' + x[0] + '" class="' + ((c.co || 'vua') === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      (p && !p.thu ? '<form class="the" id="fmk"><h3>Đổi mật khẩu</h3><input type="text" name="u" value="' + E(p.user) + '" autocomplete="username" hidden><label>Mật khẩu hiện tại<input type="password" name="cu" autocomplete="current-password" required></label><label>Mật khẩu mới (từ 8 kí tự)<input type="password" name="moi" minlength="8" autocomplete="new-password" required></label><label class="tich"><input type="checkbox" id="hmk"> Hiện mật khẩu</label><p class="loi" id="lmk" role="alert"></p><button class="nut chinh">Đổi mật khẩu</button></form>' : '') +
      (sa ? '' : '<div class="the"><h3>Đưa app ra màn hình chính</h3><p>' + (ip ? 'Mở bằng Safari, bấm nút Chia sẻ, chọn “Thêm vào MH chính”.' : 'Trên iPhone: mở bằng Safari, bấm Chia sẻ, chọn “Thêm vào MH chính”. Trên Android, máy tính: mở trình đơn của Chrome, chọn “Cài đặt ứng dụng”.') + '</p></div>') +
      '<div class="the"><h3>Tài khoản</h3><p>' + (p && p.thu ? 'Đang dùng thử, kết quả chỉ lưu trên máy này. Khi nối máy chủ, kết quả sẽ được gửi lên.' : 'Đang dùng: <b>' + E(p ? (p.hoTen ? p.hoTen + ' (' + p.user + ')' : p.user) : '') + '</b>') + '</p><p class="mo">' + (Kho.loi ? E(Kho.loi) : Kho.soCho() ? 'Còn ' + Kho.soCho() + ' mục chờ gửi.' : 'Dữ liệu đã được lưu.') + ' Phiên bản ' + C.FRONTEND_VERSION + '.</p><div class="hang">' + (p && !p.thu ? '<button class="nut phu" data-a="dongbo">Đồng bộ ngay</button>' : '') + '<button class="nut do" data-a="dangxuat">Đăng xuất</button></div></div>');
    if ($('#cxem')) $('#cxem').onchange = function () { Kho.dat('choxem', this.checked); tam(this.checked ? 'Quản trị có thể xem kết quả của em.' : 'Đã tắt. Quản trị không xem được nữa.'); };
    ['ngaygk', 'ngayck'].forEach(function (k) { $('#' + k).onchange = function () { if (this.value) { Kho.dat(k, this.value); tam('Đã lưu ngày kiểm tra.'); } }; });
    $$('[data-ph2]').forEach(function (x) { x.onchange = function () { var v = Math.round(+x.value), o = JSON.parse(JSON.stringify(Kho.lay('phut', {}))); if (!(v >= 10 && v <= 180)) { x.value = phutThi(x.dataset.ph2); return tam('Thời gian từ 10 đến 180 phút.', 1); } o[x.dataset.ph2] = v; Kho.dat('phut', o); tam('Đã lưu thời gian làm đề.'); }; });
    $$('#dhtin button').forEach(function (b) { b.onclick = function () { Kho.dat('dhtin', b.dataset.v); window.DH_TIN = b.dataset.v; vCd(); }; });
    $$('.chon3[data-n] button').forEach(function (b) { b.onclick = function () { var n = b.parentNode.dataset.n, m = V.doc('may', {}); m[n] = b.dataset.v; V.ghi('may', m); document.documentElement.setAttribute('data-' + n, b.dataset.v); $$('button', b.parentNode).forEach(function (x) { x.classList.toggle('on', x === b); }); mauThanh(); }; });
    var f = $('#fmk'); if (f) { $('#hmk').onchange = function () { var t = this.checked ? 'text' : 'password'; f.cu.type = f.moi.type = t; }; f.onsubmit = function (e) { e.preventDefault(); var b = $('button', f); b.disabled = true; $('#lmk').textContent = ''; V.api('doiMatKhau', { cu: f.cu.value, moi: f.moi.value }).then(function (r) { var q = V.Phien.lay(); q.token = r.token; q.macDinh = false; V.Phien.dat(q); f.reset(); tam('Đã đổi mật khẩu.'); }, function (x) { $('#lmk').textContent = x.message; }).then(function () { b.disabled = false; }); }; }
    return Promise.all(TT.map(nap)).then(function () { var g = $('#dh'); if (!g) return; g.innerHTML = TT.map(function (m) { var h = hoc(m), ts = TP(m); return '<details><summary>' + MON[m].ten + ' <small class="mo">' + ts.filter(function (t) { return h.indexOf(t.id) >= 0; }).length + '/' + ts.length + ' phần</small></summary>' + ts.map(function (t) { return '<label class="tich"><input type="checkbox" data-m="' + m + '" value="' + t.id + '"' + (h.indexOf(t.id) >= 0 ? ' checked' : '') + '> ' + (m === 'anh' ? '' : t.nhom + ': ') + t.ten + '</label>'; }).join('') + '</details>'; }).join(''); g.onchange = function (e) { var m = e.target.dataset.m, v = $$('input[data-m=' + m + ']', g).filter(function (x) { return x.checked; }).map(function (x) { return x.value; }); Kho.dat('hoc.' + m, v); }; });
  }

  /* ---------- buộc đổi mật khẩu ở lần đăng nhập đầu ---------- */
  function vDoi() {
    var p = V.Phien.lay(); App.className = 'dn2';
    App.innerHTML = '<form class="dn-the" id="fdoi"><img src="assets/images/logo.svg" width="72" height="72" alt=""><h1>Đặt mật khẩu mới</h1><p class="mo">Em đang dùng mật khẩu tạm. Đặt mật khẩu của riêng mình rồi mới vào học.</p><input type="text" name="u" value="' + E(p.user) + '" autocomplete="username" hidden><label>Mật khẩu tạm<input type="password" name="cu" autocomplete="current-password" required></label><label>Mật khẩu mới (từ 8 kí tự)<input type="password" name="moi" minlength="8" autocomplete="new-password" required></label><label>Nhập lại mật khẩu mới<input type="password" name="lai" minlength="8" autocomplete="new-password" required></label><label class="tich"><input type="checkbox" id="hdoi"> Hiện mật khẩu</label><p class="loi" id="ldoi" role="alert"></p><button class="nut chinh to">Lưu và vào học</button><button type="button" class="nut phu to" id="thoiD">Đăng xuất</button></form>';
    var f = $('#fdoi'), l = $('#ldoi'); $('#hdoi').onchange = function () { f.cu.type = f.moi.type = f.lai.type = this.checked ? 'text' : 'password'; };
    $('#thoiD').onclick = function () { V.api('dangXuat').catch(function () { }); setTimeout(function () { V.Phien.xoa(); hienDN(); }, 50); };
    f.onsubmit = function (e) { e.preventDefault(); if (f.moi.value !== f.lai.value) { l.textContent = 'Hai lần nhập mật khẩu mới chưa giống nhau.'; return; } if (f.moi.value === f.cu.value) { l.textContent = 'Mật khẩu mới phải khác mật khẩu tạm.'; return; } var b = $('.chinh', f); b.disabled = true; l.textContent = ''; V.api('doiMatKhau', { cu: f.cu.value, moi: f.moi.value }).then(function (r) { var q = V.Phien.lay(); q.token = r.token; q.macDinh = false; V.Phien.dat(q); Kho.dongBo(); di('#/home', true); tam('Đã đặt mật khẩu mới.'); }, function (x) { b.disabled = false; if (x.code === 'AUTH') { V.Phien.xoa(); return hienDN(x.message); } l.textContent = x.message; }); };
  }

  /* ---------- in, xuất file để ôn trên giấy ---------- */
  var IN = { m: null, loai: 'kt', tp: null, n: 20, tl: 1, de: '1.1', seed: 0, dap: 'giai', dong: 1, hat: 1 };
  var LOAI = [['kt', 'Kiến thức'], ['on', 'Phiếu ôn luyện'], ['de', 'Đề thi'], ['sai', 'Câu em làm sai'], ['tu', 'Từ vựng']];
  function vIn(m, loai, ref, moi) {
    m = MON[m] ? m : V.doc('mon', 'toan'); V.ghi('mon', m); var co = LOAI.some(function (x) { return x[0] === loai; });
    if (co) { IN.loai = loai; IN.tp = null; IN.seed = 0; if (loai === 'de' && /^[12]\.[12]$/.test(ref || '')) { IN.de = ref; if (moi && DOISO[m]) IN.seed = 1 + Math.floor(Math.random() * 1e6); } else if (ref) IN.tp = [ref]; }
    if (IN.m !== m) { IN.m = m; if (!co) { IN.tp = null; IN.seed = 0; } } if (IN.loai === 'tu' && m !== 'anh') IN.loai = 'kt';
    if (!B(m)) cho('in', 'In, xuất file'); return Promise.all([nap(m), xuat()]).then(function () { if (!/^#\/in/.test(location.hash)) return; veIn(); });
  }
  function veIn() {
    var m = IN.m, T = TP(m).filter(function (t) { return IN.loai !== 'tu' || t.tu; }), y = scrollY, kho = function (n, ds, v) { return '<div class="chon3 cuon" data-k="' + n + '">' + ds.map(function (x) { return '<button data-v="' + x[0] + '" class="' + (String(v) === String(x[0]) ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
    if (!IN.tp) IN.tp = T.filter(function (t) { return IN.loai === 'kt' || hoc(m).indexOf(t.id) >= 0; }).map(function (t) { return t.id; });
    var cp = IN.loai === 'kt' || IN.loai === 'on' || IN.loai === 'tu', cau = IN.loai === 'on' || IN.loai === 'de' || IN.loai === 'sai';
    khung('in', 'In, xuất file', monTab('in', m) + '<div class="the inn"><h3>In phần nào?</h3>' + kho('loai', LOAI.filter(function (x) { return x[0] !== 'tu' || m === 'anh'; }), IN.loai) +
      (cp ? '<details' + (IN.loai === 'on' || IN.tp.length < 2 ? ' open' : '') + ' id="ctp"><summary>Chọn phần (' + IN.tp.length + '/' + T.length + ')</summary><button class="nut nho phu" id="tpHet">' + (IN.tp.length === T.length ? 'Bỏ chọn hết' : 'Chọn hết') + '</button>' + T.map(function (t) { return '<label class="tich"><input type="checkbox" data-tp value="' + t.id + '"' + (IN.tp.indexOf(t.id) >= 0 ? ' checked' : '') + '> ' + t.ten + '</label>'; }).join('') + '</details>' : '') +
      (IN.loai === 'on' ? '<h4>Số câu</h4>' + kho('n', [[10, '10'], [20, '20'], [30, '30'], [40, '40']], IN.n) + '<h4>Bài tự luận kèm theo</h4>' + kho('tl', [[0, 'Không'], [1, '1 bài'], [3, '3 bài']], IN.tl) : '') +
      (IN.loai === 'de' ? '<h4>Đề</h4>' + kho('de', [['1.1', 'Giữa kì, đề 1'], ['1.2', 'Giữa kì, đề 2'], ['2.1', 'Cuối kì, đề 1'], ['2.2', 'Cuối kì, đề 2']], IN.de) : '') +
      (cau ? '<h4>Đáp án</h4>' + kho('dap', [['khong', 'Không in'], ['gon', 'Chỉ đáp án'], ['giai', 'Kèm lời giải']], IN.dap) + '<h4>Chừa dòng kẻ để viết</h4>' + kho('dong', [[1, 'Có'], [0, 'Không']], IN.dong) : '') +
      '<div class="nhanh"><button class="nut chinh ' + m + '" id="inIn">In ngay</button><button class="nut phu" id="inPdf">Tải PDF</button><button class="nut phu" id="inDoc">Tải Word</button>' + (IN.loai === 'on' || IN.loai === 'de' && DOISO[m] ? '<button class="nut phu" id="inMoi">' + (IN.loai === 'on' ? 'Đổi câu khác' : 'Đổi số liệu') + '</button>' : '') + '</div><p class="mo">' + (cau && IN.dap !== 'khong' ? 'Đáp án nằm ở trang riêng cuối tệp, có thể cất đi trước khi làm.' : 'Khổ A4. Trên iPhone nên chọn Tải PDF rồi in từ tệp đó.') + '</p></div><h2>Xem trước</h2><div class="giay"><div class="bi" id="xemin"></div></div>');
    window.XUAT.napCss(); scrollTo(0, veIn.giu ? y : 0); veIn.giu = 0; var bn = noiDungIn(0); $('#xemin').innerHTML = bn.html || '<p>Chưa có nội dung. Hãy chọn ít nhất một phần.</p>';
    ['inIn', 'inPdf', 'inDoc'].forEach(function (i) { $('#' + i).disabled = !bn.html; });
    function lai() { veIn.giu = 1; veIn(); }
    $$('.inn .chon3').forEach(function (g) { $$('button', g).forEach(function (b) { b.onclick = function () { var k = g.dataset.k, v = b.dataset.v; if (k === 'loai') { IN.tp = null; } if (k === 'loai' || k === 'de') { IN.seed = 0; IN[k] = v; } else IN[k] = k === 'dap' ? v : +v; lai(); }; }); });
    $$('[data-tp]').forEach(function (x) { x.onchange = function () { IN.tp = $$('[data-tp]').filter(function (z) { return z.checked; }).map(function (z) { return z.value; }); veIn.mo = 1; lai(); }; });
    if (veIn.mo && $('#ctp')) { $('#ctp').open = true; veIn.mo = 0; } if ($('#tpHet')) $('#tpHet').onclick = function () { IN.tp = IN.tp.length === T.length ? [] : T.map(function (t) { return t.id; }); veIn.mo = 1; lai(); };
    if ($('#inMoi')) $('#inMoi').onclick = function () { if (IN.loai === 'on') IN.hat = 1 + Math.floor(Math.random() * 1e6); else IN.seed = 1 + Math.floor(Math.random() * 1e6); lai(); };
    var ten = bn.ten.replace(/[^\p{L}\d ]/gu, ' ').replace(/\s+/g, ' ').trim();
    $('#inIn').onclick = function () { window.XUAT.inNgay(bn.html); };
    $('#inPdf').onclick = function () { var b = this; b.disabled = true; tam('Đang tạo PDF…'); window.XUAT.pdf(ten, '<div class="bi">' + noiDungIn(2).html + '</div>', bn.html).then(function (p) { giao(p, ten + '.pdf'); }).catch(function (e) { tam(e.message, 1); }).then(function () { b.disabled = false; }); };
    $('#inDoc').onclick = function () { giao(window.XUAT.word(ten, noiDungIn(2).html), ten + '.doc'); };
  }
  function noiDungIn(k) { // k = 0: xem trước và in; k = 2: cho PDF, Word
    var m = IN.m, b = B(m), r = window.H.rng(IN.hat), bo = function (s) { return k ? s.replace(/<svg[\s\S]*?<\/svg>/g, '') : s; }, TM = b.topics.filter(function (t) { return IN.tp.indexOf(t.id) >= 0; }), ten, h = '', P;
    var dau = function (t, phu) { return '<h1>' + t + '</h1>' + (phu ? '<p class="phu">' + phu + '</p>' : ''); }, ho = '<table class="ho"><tr><td><b>Họ và tên:</b> …………………………</td><td><b>Lớp:</b> ………</td><td><b>Điểm:</b> ………</td></tr></table>';
    if (IN.loai === 'kt') { ten = MON[m].ten + ' 11 Kiến thức cần nhớ'; if (!TM.length) return { ten: ten, html: '' }; return { ten: ten, html: dau(MON[m].ten + ' 11 – Kiến thức cần nhớ', 'Học kì 2') + TM.map(function (t) { return '<div class="phanin"><h2>' + t.ten + '</h2><p class="phu">' + t.nhom + '</p>' + ktHtml(t, k) + '</div>'; }).join('') }; }
    if (IN.loai === 'tu') { ten = 'Tiếng Anh 11 Từ vựng'; if (!TM.length) return { ten: ten, html: '' }; return { ten: ten, html: dau('Tiếng Anh 11 – Từ vựng học kì 2') + TM.map(function (t) { return '<h2>' + t.ten + '</h2><table class="ke"><tr><th style="width:26%">Từ</th><th style="width:9%">Loại</th><th style="width:27%">Nghĩa</th><th>Ví dụ</th></tr>' + t.tu.map(function (w) { return '<tr><td><b>' + E(w.w) + '</b></td><td>' + w.loai + '</td><td>' + E(w.nghia) + '</td><td>' + E(w.vd) + '</td></tr>'; }).join('') + '</table>'; }).join('') }; }
    if (IN.loai === 'de') { var p = IN.de.split('.'), x = { mon: m, ref: IN.de, seed: IN.seed || p[0] * 1000 + +p[1] }; P = deThi(x).phan; ten = tenDe(m, IN.de, IN.seed); h = '<p class="phu giua">ĐỀ KIỂM TRA ' + GD[p[0]].ten.toUpperCase() + ' – LỚP 11</p>' + dau('Môn: ' + MON[m].ten + (IN.seed ? ' (đề đổi số ' + IN.seed + ')' : ' (đề ' + p[1] + ')'), 'Thời gian làm bài: ' + phutThi(m) + ' phút') + ho; }
    else {
      var ids = [], K = { mc: [], ds: [], ngan: [], tl: [] };
      if (IN.loai === 'on') { ten = MON[m].ten + ' 11 Phiếu ôn luyện'; if (!TM.length) return { ten: ten, html: '' }; var lan = 0; while (ids.length < IN.n && lan++ < 12) TM.forEach(function (t, i) { if (ids.length >= IN.n) return; b.pick(t.id, Math.min(IN.n - ids.length, Math.max(2, Math.ceil(IN.n / TM.length))), r, false).forEach(function (q) { if (ids.indexOf(q) < 0 && ids.length < IN.n) ids.push(q); }); }); var tl = []; lan = 0; while (tl.length < IN.tl && lan++ < 20) { var t1 = TM[(lan - 1) % TM.length]; b.pick(t1.id, 1, r, true).forEach(function (q) { if (tl.indexOf(q) < 0) tl.push(q); }); } ids = ids.concat(tl.slice(0, IN.tl)); h = dau(MON[m].ten + ' 11 – Phiếu ôn luyện', TM.length > 3 ? TM.length + ' phần, học kì 2' : TM.map(function (t) { return t.ten; }).join(' · ')) + ho; }
      else { ten = MON[m].ten + ' 11 Câu cần làm lại'; ids = soSai(m).slice(0, 60); if (!ids.length) return { ten: ten, html: '' }; h = dau(MON[m].ten + ' 11 – Những câu cần làm lại', 'Lấy từ sổ câu sai, ngày ' + ngay(Date.now(), 1)) + ho; }
      ids.forEach(function (i) { var q = b.get(i); if (q) K[q.k === 'mc' ? 'mc' : q.k === 'ds' ? 'ds' : q.k === 'essay' ? 'tl' : 'ngan'].push(q); });
      P = [['mc', 'Chọn một phương án đúng'], ['ds', 'Mỗi ý sau đúng hay sai?'], ['ngan', 'Trả lời ngắn'], ['tl', m === 'van' || m === 'anh' ? 'Viết' : 'Tự luận']].filter(function (x) { return K[x[0]].length; }).map(function (x, i) { return { ten: ['I', 'II', 'III', 'IV'][i] + '. ' + x[1], cau: K[x[0]] }; });
    }
    var n = 0, da = '', nlT = '', mt = function (s) { return bo(M(s, k)); }, dong = function (c) { var s = ''; while (c--) s += '<p class="dongke">' + (k ? '…………………………………………………………………………………………………………' : '&nbsp;') + '</p>'; return s; };
    P.forEach(function (p) {
      h += '<h2>' + p.ten + '</h2>' + (p.nl ? '<div class="nlin">' + mt(p.nl) + '</div>' : ''); da += '<h2>' + p.ten + '</h2>'; var gon = [];
      p.cau.forEach(function (q) {
        n++; if (!p.nl && q.nl2 && q.nl2 !== nlT) { h += '<div class="nlin">' + mt(q.nl2) + '</div>'; nlT = q.nl2; }
        h += '<div class="ch"><p><b>Câu ' + n + '.</b> ' + mt(q.q) + '</p>' + (k ? '' : q.fig || '');
        if (q.k === 'mc') { var dai = Math.max.apply(null, q.o.map(function (o) { return M(o, 1).replace(/<[^>]+>/g, '').length; })), c = dai < 17 ? 4 : dai < 42 ? 2 : 1, o = q.o.map(function (o, i) { return '<td style="width:' + 100 / c + '%"><b>' + 'ABCD'[i] + '.</b> ' + mt(o) + '</td>'; }), t = ''; for (var i = 0; i < 4; i += c) t += '<tr>' + o.slice(i, i + c).join('') + '</tr>'; h += '<table class="pa">' + t + '</table>'; }
        else if (q.k === 'ds') h += '<table class="ke"><tr><th>Phát biểu</th><th style="width:10%">Đúng</th><th style="width:10%">Sai</th></tr>' + q.y.map(function (y, i) { return '<tr><td>' + 'abcd'[i] + ') ' + mt(y[0]) + '</td><td></td><td></td></tr>'; }).join('') + '</table>';
        else if (q.k === 'essay') h += '</div>' + (IN.dong ? dong(q.min > 300 ? 28 : q.min >= 150 ? 14 : q.min ? 8 : q.van ? 4 : 7) : '') + '<div>';
        else h += '<p>' + (q.pre ? E(q.pre) + ' ' : 'Trả lời: ') + '………………………………………………' + (q.dv ? ' ' + mt(q.dv) : '') + '</p>';
        h += '</div>';
        if (IN.dap === 'gon' && q.k !== 'essay') gon.push('<b>Câu ' + n + ':</b> ' + (q.k === 'mc' ? 'ABCD'[q.a] : mt(dapAn(q, k))));
        else da += '<div class="ch"><p><b>Câu ' + n + '.</b> ' + (q.k === 'mc' ? '<b>' + 'ABCD'[q.a] + '</b>. ' : '') + (q.k === 'ds' ? q.y.map(function (y, i) { return 'abcd'[i] + ') <b>' + (y[1] ? 'Đúng' : 'Sai') + '</b>' + (y[2] ? ': ' + mt(y[2]) : ''); }).join('<br>') : mt(q.k === 'essay' ? q.sol : dapAn(q, k))) + '</p>' + (q.ex ? '<p class="phu">' + mt(q.ex) + '</p>' : '') + '</div>';
      });
      if (gon.length) da += '<p>' + gon.join(' &nbsp;&nbsp; ') + '</p>';
    });
    if (IN.dap !== 'khong') h += '<div class="ngat" style="page-break-before:always"></div><h1>Đáp án' + (IN.dap === 'giai' ? ' và lời giải' : '') + '</h1><p class="phu">' + ten + '</p>' + da;
    return { ten: ten, html: h };
  }

  /* ---------- hộp thoại ---------- */
  function hop(t, than, nut, giu) {
    dongHop(); var d = document.createElement('div'); d.className = 'hop'; d.innerHTML = '<div role="dialog" aria-modal="true" aria-label="' + E(t) + '"><h2>' + t + '</h2>' + than + '<div class="hang">' + nut.map(function (n, i) { return '<button class="nut ' + n[1] + '" data-n="' + i + '">' + n[0] + '</button>'; }).join('') + '</div></div>';
    document.body.appendChild(d); d.onclick = function (e) { var b = e.target.closest('[data-n]'); if (b) { var f = nut[+b.dataset.n][2]; if (f) f(); d.remove(); } else if (e.target === d && !giu) d.remove(); }; var l = $$('[data-n]', d); if (l.length) l[l.length - 1].focus();
  }
  function dongHop() { $$('.hop').forEach(function (x) { x.remove(); }); }

  /* ---------- điều hướng ---------- */
  function di(h, thay) { if (location.hash === h) return ve(); if (thay) { history.replaceState(null, '', h); ve(); } else location.hash = h; }
  function ve() {
    var P1 = V.Phien.lay(); if (!P1) return hienDN(); if (!P1.token && !P1.thu && !/^#\/(lambai|luyen|bai|the)/.test(location.hash)) { V.Phien.xoa(); return hienDN('Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.'); }
    var p = location.hash.replace(/^#\/?/, '').split('/'), r; clearInterval(vHome.h); clearInterval(hX); if (p[0] !== 'bai') loc = 'all'; if (XEM && p[0] !== 'bai' && p[0] !== 'xem') { XEM = null; nho = {}; }
    DN.hidden = true; App.hidden = false; document.documentElement.classList.add('co-phien'); window.DH_TIN = Kho.lay('dhtin', 'ICT');
    if (P1.macDinh && P1.token) return vDoi();
    try {
      switch (p[0]) { case 'mon': case 'kt': r = vKt(MON[p[1]] ? p[1] : null); break; case 'in': r = vIn(p[1], p[2], p[3], p[4]); break; case 'on': r = vOn(MON[p[1]] ? p[1] : null); break; case 'mang': r = vMang(p[1], p[2]); break; case 'yeu': r = vYeu(p[1]); break; case 'sosai': r = vSai(p[1]); break; case 'luyen': r = vLuyen(); break; case 'tuvung': r = vTu(p[1]); break; case 'the': r = vThe(); break; case 'thi': r = vThi(MON[p[1]] ? p[1] : null); break; case 'de': r = vDe(p[1], p[2], p[3]); break; case 'lambai': r = vLam(); break; case 'bai': r = vBai(p[1]); break; case 'kq': r = vKq(); break; case 'cd': r = vCd(); break; case 'ql': r = vQl(); break; case 'xem': r = vXem(p[1]); break; default: r = vHome(); }
    } catch (e) { hong(e); }
    if (r && r.catch) r.catch(hong);
  }
  function hong(e) { if (window.console) console.error(e); khung('home', 'Có trục trặc', '<div class="rong"><p>' + E(e.message || 'Không mở được trang này.') + '</p><button class="nut chinh" data-a="tailai">Thử lại</button></div>'); }
  var VIEC = {
    noi: function (d) { noi(d.s, d.r); }, tailai: function () { ve(); }, dongbo: function () { Kho.dongBo().then(function (k) { if (k) tam('Đã đồng bộ.'); ve(); }, function (e) { tam(e.message, 1); }); }, dnlai: function () { V.Phien.xoa(); hienDN(); },
    luyen: function (d) { var t = tim(d.m, d.t), e = !!d.e; batLuyen(d.m, B(d.m).pick(d.t, e ? 1 : 10, Math.random, e), t.ngan + (e ? ' – tự luận' : ''), '#/mang/' + d.m + '/' + d.t); },
    suasai: function (d) { var b = B(d.m), e = !!d.e, s = soSai(d.m).filter(function (i) { var q = b.get(i); return q && (q.k === 'essay') === e; }).slice(0, e ? 3 : 10); batLuyen(d.m, s, 'Sửa câu sai', '#/sosai/' + d.m); },
    lamsai: function (d) { var b = Kho.lams[d.id], s = Object.keys(b.kq).filter(function (i) { return b.kq[i] != null && b.kq[i] < 0.5 && B(b.mon).get(i); }); batLuyen(b.mon, s, 'Làm lại câu sai', '#/bai/' + b.id); },
    thoatluyen: function () { var n = Object.keys(L.kq).length; if (!n) { var v = L.ve; L = null; return di(v, true); } hop('Dừng luyện?', '<p>Em đã làm ' + n + ' câu. Kết quả các câu này vẫn được lưu.</p>', [['Luyện tiếp', 'phu'], ['Dừng và lưu', 'chinh', ketLuyen]]); },
    thoatthe: function () { di('#/tuvung' + (T.u ? '/' + T.u : ''), true); }, batdau: function (d) { batDau(d.m, d.ref, d.moi).catch(hong); }, bang: bang, nop: hoiNop,
    thoatthi: function () { hop('Tạm thoát bài thi?', '<p>Bài làm đã được lưu, nhưng <b>đồng hồ vẫn chạy</b>. Em có thể làm tiếp từ Trang chủ.</p>', [['Ở lại', 'chinh'], ['Thoát', 'phu', function () { di('#/home', true); }]]); },
    xoabai: function (d) { hop('Xoá lần làm này?', '<p>Kết quả sẽ mất khỏi lịch sử và thống kê.</p>', [['Giữ lại', 'phu'], ['Xoá', 'do', function () { var b = Kho.lams[d.id]; Kho.luuBai({ id: b.id, mon: b.mon, loai: b.loai, ten: b.ten, kt: b.kt, giay: b.giay, diem: b.diem, xoa: 1 }); di('#/kq', true); }]]); },
    pdfbai: function (d) { baiPdf(d.id).catch(function (e) { tam(e.message, 1); }); }, bcpdf: function () { bcPdf().catch(function (e) { tam(e.message, 1); }); }, bcxls: function () { bcXls().catch(function (e) { tam(e.message, 1); }); },
    dangxuat: function () { hop('Đăng xuất?', '<p>' + (Kho.soCho() && C.API_URL ? 'Còn ' + Kho.soCho() + ' mục chưa gửi lên máy chủ. Chúng vẫn nằm trên máy này và sẽ được gửi khi đăng nhập lại.' : 'Lần sau cần nhập lại mật khẩu.') + '</p>', [['Ở lại', 'phu'], ['Đăng xuất', 'do', function () { var p = V.Phien.lay(); if (p && !p.thu) V.api('dangXuat').catch(function () { }); setTimeout(function () { V.Phien.xoa(); hienDN(); }, 50); }]]); }
  };
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b && VIEC[b.dataset.a]) { e.preventDefault(); VIEC[b.dataset.a](b.dataset); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') return dongHop(); if (!L || location.hash !== '#/luyen' || /INPUT|TEXTAREA/.test(e.target.tagName) || $('.hop')) return; var k = '1234'.indexOf(e.key); if (k < 0) k = 'abcd'.indexOf(e.key.toLowerCase()); var b = k >= 0 && $('[data-lc="' + k + '"]'); if (b) b.click(); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { var n = $('#nutL'); if (n && !n.hidden && !n.disabled) n.click(); } });

  /* ---------- đăng nhập ---------- */
  function doiForm(dk, l) { $('#fDN').hidden = dk; $('#fDK').hidden = !dk; $('#loiDN').textContent = l || ''; $('#loiDK').textContent = ''; }
  function hienDN(l) { doiForm(false, l); X = L = T = XEM = QL = null; nho = {}; clearInterval(hX); document.documentElement.classList.remove('co-phien'); App.hidden = true; DN.hidden = false; $('#nutThu').hidden = !!C.API_URL; dongHop(); }
  $('#mat').onclick = function () { var m = $('#mk'), h = m.type === 'password'; m.type = h ? 'text' : 'password'; this.textContent = h ? 'Ẩn' : 'Hiện'; };
  $('#nutThu').onclick = function () { V.Phien.dat({ token: '', user: 'admin', thu: 1 }); Kho.doiNguoi('admin'); di('#/home'); };
  $('#nutDK').onclick = function () { doiForm(true); }; $('#nutVe').onclick = function () { doiForm(false); }; $('#hkmk').onchange = function () { $('#kmk').type = this.checked ? 'text' : 'password'; };
  $('#fDK').onsubmit = function (e) {
    e.preventDefault(); var n = $('#nutGui'), l = $('#loiDK'), tk = $('#ktk').value.trim().toLowerCase(); l.textContent = ''; n.disabled = true; n.textContent = 'Đang gửi…';
    V.api('dangKy', { hoTen: $('#kten').value, lop: $('#klop').value, tk: tk, mk: $('#kmk').value }).then(function () { $('#fDK').reset(); $('#kmk').type = 'password'; doiForm(false); $('#tk').value = tk; hop('Đã gửi đăng ký', '<p>Tên đăng nhập của em là <b>' + E(tk) + '</b>. Khi quản trị duyệt xong, em đăng nhập bằng mật khẩu vừa đặt.</p>', [['Đã hiểu', 'chinh']]); }, function (x) { l.textContent = x.code === 'AUTH' ? 'Máy chủ chưa cập nhật bản mới nên chưa đăng ký được.' : x.message; }).then(function () { n.disabled = false; n.textContent = 'Gửi đăng ký'; });
  };
  $('#fDN').onsubmit = function (e) {
    e.preventDefault(); var n = $('#nutDN'), l = $('#loiDN'); l.textContent = ''; n.disabled = true; n.textContent = 'Đang đăng nhập…';
    V.api('dangNhap', { tk: $('#tk').value.trim(), mk: $('#mk').value }).then(function (r) { V.Phien.dat({ token: r.token, user: r.user, hoTen: r.hoTen, macDinh: r.macDinh }); Kho.doiNguoi(r.user); X = L = T = XEM = QL = null; nho = {}; $('#mk').value = ''; Kho.cot = 0; Kho.dongBo(); di('#/home'); if (+r.apiMajor !== C.EXPECTED_API_MAJOR) setTimeout(function () { tam('Máy chủ và giao diện khác phiên bản, cần cập nhật.', 1); }, 4500); }, function (x) { l.textContent = x.message; }).then(function () { n.disabled = false; n.textContent = 'Đăng nhập'; });
  };
  function mauThanh() { var m = $('meta[name=theme-color]'); m.content = getComputedStyle(document.documentElement).getPropertyValue('--thanh').trim() || '#0f4c46'; }

  Kho.nghe = function (moi) { if (Kho.maLoi === 'AUTH' && Kho.loi && V.Phien.lay()) { Kho.maLoi = ''; var cu = V.Phien.lay(); V.Phien.xoa(); if (X || L) V.Phien.dat({ token: '', user: cu.user, hoTen: cu.hoTen }); else return hienDN(Kho.loi); } if (Kho.maLoi === 'DOIMK' && V.Phien.lay()) { Kho.maLoi = ''; var pd = V.Phien.lay(); pd.macDinh = true; V.Phien.dat(pd); if (!X && !L) return ve(); } trangThai(); if (moi && !document.hidden && /^(#\/(home|kq|thi|on))?$/.test(location.hash.split('/').slice(0, 2).join('/'))) ve(); };
  addEventListener('hashchange', function () { dongHop(); if (location.hash !== '#/lambai') X = null; ve(); });
  addEventListener('online', function () { Kho.dongBo(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) Kho.dongBo(); });
  var P0 = V.Phien.lay(); if (P0 && P0.thu && C.API_URL) V.Phien.xoa();
  mauThanh(); ve(); if (V.Phien.lay()) setTimeout(function () { Kho.dongBo(); }, 800);
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  window.V10.kt = { cham: cham, chuan: chuan, tinh: tinh, M: M };
})();
