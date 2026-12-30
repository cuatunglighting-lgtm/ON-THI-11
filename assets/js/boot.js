/* Chạy trước khi vẽ trang: áp chủ đề, cỡ chữ, và ẩn màn đăng nhập nếu còn phiên. */
(function (d) {
  try {
    var c = JSON.parse(localStorage.getItem('l11.may') || '{}'), p = JSON.parse(localStorage.getItem('l11.phien') || 'null');
    d.setAttribute('data-chude', c.chude || 'oly'); d.setAttribute('data-co', c.co || 'vua');
    if (p && p.exp > Date.now()) d.className = 'co-phien';
  } catch (e) { }
})(document.documentElement);
