/* Lớp gọi máy chủ, phiên đăng nhập và kho dữ liệu trên máy (chạy được khi mất mạng) */
(function () {
  'use strict';
  var C = window.APP_CONFIG, NGAY = 864e5;
  /* Dữ liệu học tách theo từng tài khoản trên cùng một máy; admin giữ tên khoá cũ để không mất bài đã làm */
  var AI = 'admin';
  function ten(k) { return 'l11.' + (AI !== 'admin' && /^(lams|kv|cho|cot|danglam)$/.test(k) ? AI + ':' : '') + k; }
  function doc(k, m) { try { var v = localStorage.getItem(ten(k)); return v ? JSON.parse(v) : m; } catch (e) { return m; } }
  function ghi(k, v) { try { localStorage.setItem(ten(k), JSON.stringify(v)); return true; } catch (e) { return false; } }
  function xoa(k) { try { localStorage.removeItem(ten(k)); } catch (e) { } }

  var Phien = {
    lay: function () { var p = doc('phien', null); return p && p.exp > Date.now() ? p : null; },
    dat: function (p) { p.exp = Date.now() + 30 * NGAY; ghi('phien', p); },
    giaHan: function () { var p = doc('phien', null); if (p) { p.exp = Date.now() + 30 * NGAY; ghi('phien', p); } },
    xoa: function () { xoa('phien'); }
  };

  function loi(msg, code) { var e = new Error(msg); e.code = code; return e; }
  function api(action, params, ms) {
    if (!C.API_URL) return Promise.reject(loi('Chưa cấu hình đường dẫn máy chủ trong config.js.', 'NOCONFIG'));
    var ct = new AbortController(), t = setTimeout(function () { ct.abort(); }, ms || C.REQUEST_TIMEOUT_MS), p = Phien.lay();
    return fetch(C.API_URL, { method: 'POST', redirect: 'follow', credentials: 'omit', signal: ct.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action, token: p && p.token, params: params || {} }) })
      .then(function (r) { return r.text(); }, function (e) { throw loi(e.name === 'AbortError' ? 'Máy chủ phản hồi quá chậm. Hãy thử lại.' : 'Không có mạng hoặc máy chủ không phản hồi.', 'NET'); })
      .then(function (s) { var j; try { j = JSON.parse(s); } catch (e) { throw loi('Máy chủ trả dữ liệu lạ. Kiểm tra Apps Script đã Triển khai với quyền “Bất kỳ ai”.', 'JSON'); } if (!j.ok) throw loi(j.error || 'Có lỗi xảy ra.', j.code); Phien.giaHan(); return j.data; })
      .finally(function () { clearTimeout(t); });
  }

  AI = (doc('phien', null) || {}).user || 'admin';
  /* Kho: mọi lần làm bài (lams) + các cặp khoá–giá trị (kv). Ghi trên máy trước, gửi sau. */
  var Kho = {
    lams: doc('lams', {}), kv: doc('kv', {}), cho: doc('cho', { l: {}, k: {} }), cot: doc('cot', 0), pb: 1, nghe: null, dang: null, loi: '', choDuyet: 0,
    doiNguoi: function (u) { if (u === AI) return; AI = u; clearTimeout(this.hg); this.lams = doc('lams', {}); this.kv = doc('kv', {}); this.cho = doc('cho', { l: {}, k: {} }); this.cot = doc('cot', 0); this.dang = null; this.laiNua = false; this.loi = ''; this.maLoi = ''; this.choDuyet = 0; this.pb++; },
    luuMay: function () {
      this.pb++;
      if (!ghi('lams', this.lams)) { // hết chỗ: bỏ phần trả lời của bài cũ đã gửi, khi cần sẽ tải lại
        var K = this, cu = Object.keys(K.lams).filter(function (i) { return !K.cho.l[i] && K.lams[i].ans; }).sort(function (a, b) { return K.lams[a].kt - K.lams[b].kt; });
        while (cu.length) { cu.splice(0, 20).forEach(function (i) { delete K.lams[i].ans; delete K.lams[i].rb; K.lams[i].thieu = 1; }); if (ghi('lams', K.lams)) break; }
      }
      ghi('kv', this.kv); ghi('cho', this.cho);
    },
    luuBai: function (b) { b.u = Date.now(); this.lams[b.id] = b; this.cho.l[b.id] = 1; this.luuMay(); this.hen(); },
    lay: function (k, m) { return this.kv[k] ? this.kv[k].v : m; },
    dat: function (k, v) { this.kv[k] = { v: v, t: Date.now() }; this.cho.k[k] = 1; this.luuMay(); this.hen(); },
    soCho: function () { return Object.keys(this.cho.l).length + Object.keys(this.cho.k).length; },
    hen: function () { var K = this; clearTimeout(K.hg); K.hg = setTimeout(function () { K.dongBo(); }, 1500); if (K.nghe) K.nghe(); },
    dongBo: function () {
      var K = this, p = Phien.lay();
      if (!C.API_URL || !p || p.thu || !p.token || p.macDinh) return Promise.resolve(false);
      if (K.dang) { K.laiNua = true; return K.dang; }
      var ids = Object.keys(K.cho.l).filter(function (i) { return K.lams[i]; }).slice(0, 15), ks = Object.keys(K.cho.k), gui = { cot: K.cot, lams: ids.map(function (i) { return K.lams[i]; }), kv: {} };
      ks.forEach(function (k) { gui.kv[k] = K.kv[k]; });
      var ai = AI, uG = {}, tG = {}; ids.forEach(function (i) { uG[i] = K.lams[i].u; }); ks.forEach(function (k) { tG[k] = K.kv[k].t; });
      K.dang = api('dongBo', gui).then(function (r) {
        if (ai !== AI) return false; // đã đổi sang tài khoản khác trong lúc chờ
        ids.forEach(function (i) { if (K.lams[i].u === uG[i]) delete K.cho.l[i]; });
        ks.forEach(function (k) { if (K.kv[k].t === tG[k]) delete K.cho.k[k]; });
        var moi = (r.choDuyet || 0) !== K.choDuyet; K.choDuyet = r.choDuyet || 0;
        (r.lams || []).forEach(function (b) { var c = K.lams[b.id]; if (!c || b.u > c.u || (c.thieu && b.ans && b.u >= c.u)) { K.lams[b.id] = b; moi = true; } });
        Object.keys(r.kv || {}).forEach(function (k) { if (!K.kv[k] || r.kv[k].t > K.kv[k].t) { K.kv[k] = r.kv[k]; moi = true; } });
        K.cot = r.cot; ghi('cot', K.cot); K.loi = ''; K.luuMay(); K.dang = null;
        if (K.nghe) K.nghe(moi);
        if (K.laiNua || Object.keys(K.cho.l).length) { K.laiNua = false; return K.dongBo(); }
        return true;
      }, function (e) { if (ai !== AI) return false; K.dang = null; K.loi = e.message; K.maLoi = e.code; if (K.nghe) K.nghe(); clearTimeout(K.hg); if (e.code === 'NET') K.hg = setTimeout(function () { K.dongBo(); }, 30000); throw e; });
      K.dang.catch(function () { });
      return K.dang;
    }
  };
  window.V10 = { api: api, Phien: Phien, Kho: Kho, doc: doc, ghi: ghi, xoa: xoa, NGAY: NGAY };
})();
