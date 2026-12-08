/* Trạng thái chung: mẫu đang đứng trước, màu của từng mẫu, size, số lượng. Mọi phần của trang đọc từ đây */
(() => {
  const A = window.MB, N = A.length, $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)], tien = (n) => n.toLocaleString('vi-VN') + '₫', mod = (x) => ((x % N) + N) % N;
  const goc3 = document.documentElement, tu = $('#tu'), san = $('#san'), it = matchMedia('(prefers-reduced-motion: reduce)').matches, anh = (a) => `img/${a.so}-${a.mau[a.c][0]}.webp`; goc3.classList.add('co-js');
  let goc = 0, dich = 0, toc = 0, keo = null, size = 36, sl = 1, chay = !it, dongHo = 0, nghiToi = 0, thayBan = true, cu = -1, canh = null;
  const CHO = 5200, chi = () => mod(Math.round(dich)), nghi = (ms = 12000) => { nghiToi = performance.now() + ms; dongHo = 0; };
  const toi = (i) => { const c = Math.round(dich); let d = mod(i - c); if (d > N / 2) d -= N; dich = c + d; if (it) goc = dich; nghi(); hien(); };

  /* ---------- Hiện thông tin ---------- */
  const duPhong = $$('.ao'); let anhCu = A.map(anh);
  function hien() {
    const i = chi(), a = A[i], m = a.mau[a.c], n = a.nen[m[3] ? 1 : 0], b = document.body.style; if (!a.size.includes(size)) size = a.size[a.size.length - 1];
    [['--nen', n[0]], ['--san', n[1]], ['--chu', n[2]], ['--dam', a.nen[0][0]], ['--nhe', a.nhe]].forEach(([k, v]) => b.setProperty(k, v)); $('meta[name=theme-color]').content = n[0]; document.body.classList.toggle('sang', !!m[3]);
    if (i !== cu) {
      cu = i; $$('.lop > article').forEach((e, k) => { e.classList.toggle('hien', k === i); e.inert = k !== i; }); $$('#mota article').forEach((e, k) => e.classList.toggle('hien', k === i));
      $$('.dm').forEach((g) => { g.innerHTML = a.mau.map((x, k) => `<button type="button" data-c="${k}"><i style="--m:${x[2]}"></i>${x[1]}</button>`).join(''); }); $$('.ds').forEach((g) => { g.innerHTML = a.size.map((s) => `<button type="button" data-s="${s}" aria-label="Size ${s}">${s}</button>`).join(''); });
      $$('[data-ten]').forEach((e) => { e.textContent = a.ten; }); $('#tu-van form').dataset.sp = a.id; $('[data-ghi]').hidden = !a.ghiMau; $('[data-phi]').textContent = a.ghiMau ? 'Chưa gồm phí giao. Ghi màu vào ghi chú khi đặt.' : 'Chưa gồm phí giao. Công dụng theo nhà sản xuất.';
    }
    $$('[data-i]').forEach((e) => { if (!e.dataset.len) e.setAttribute('aria-pressed', +e.dataset.i === i); }); $$('[data-c]').forEach((e) => e.setAttribute('aria-pressed', +e.dataset.c === a.c)); $$('[data-s]').forEach((e) => e.setAttribute('aria-pressed', +e.dataset.s === size)); $$('[data-chon]').forEach((e) => e.setAttribute('aria-pressed', e.dataset.chon === `${i},${size}`));
    $('[data-sl]').textContent = sl; $('[data-tong]').textContent = tien(a.gia * sl); $('[data-gia]').textContent = tien(a.gia);
    $$('[data-mua]').forEach((e) => { e.href = a.url; if (!('day' in e.dataset)) e.textContent = `Mua size ${size}`; e.setAttribute('aria-label', `Mua ${a.ten}, màu ${m[1]}, size ${size}`); });
    const u = anh(a); if (anhCu[i] !== u) { anhCu[i] = u; duPhong[i].src = u; if (canh) canh.nap(i, u).catch(() => {}); }
  }

  /* ---------- Chạm: ngón tay nhận ở pointerup, vì trình duyệt có lúc bỏ click ngay sau khi vuốt ---------- */
  const lam = (el) => {
    const b = el.closest('button'); if (!b) return; const d = b.dataset;
    if (d.i) { toi(+d.i); if (d.len) scrollTo({ top: 0, behavior: it ? 'auto' : 'smooth' }); } else if (d.ke) { toi(+d.ke); $('#mota').scrollIntoView({ behavior: it ? 'auto' : 'smooth' }); } else if (d.c) { A[chi()].c = +d.c; nghi(); hien(); } else if (d.s) { size = +d.s; nghi(); hien(); }
    else if (d.chon) { const [i, s] = d.chon.split(',').map(Number); size = s; toi(i); } else if (d.luong) { sl = Math.min(20, Math.max(1, sl + +d.luong)); hien(); } else if (b.id === 'ngung') { chay = !chay; dongHo = 0; nghiToi = 0; nut(); }
  };
  let xuong = null, vua = -1e4; document.addEventListener('pointerdown', (e) => { xuong = [e.clientX, e.clientY]; }); document.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse' && xuong && Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) < 10 && e.target.closest('button')) { vua = performance.now(); lam(e.target); } }); document.addEventListener('click', (e) => { if (performance.now() - vua > 700) lam(e.target); });
  const nut = () => { $('#hinh').setAttribute('d', chay ? 'M4 2h3.5v14H4zM10.500 2H14v14h-3.500z' : 'M4 2l11 7-11 7z'); $('#ngung').setAttribute('aria-label', chay ? 'Dừng tự xoay' : 'Cho tự xoay'); };

  /* ---------- Vuốt ngang trên cả màn đầu ---------- */
  const rong = () => Math.min(san.clientWidth, 640) * .52;
  tu.addEventListener('pointerdown', (e) => { if (e.button || keo || e.target.closest('button, a')) return; keo = { id: e.pointerId, x: e.clientX, y: e.clientY, d: goc, g: false, v: [] }; });
  tu.addEventListener('pointermove', (e) => { if (!keo || e.pointerId !== keo.id) return; const dx = e.clientX - keo.x; if (!keo.g) { if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - keo.y)) return; keo.g = true; keo.x = e.clientX; keo.d = goc; tu.setPointerCapture(e.pointerId); return; } keo.v.push([performance.now(), e.clientX]); if (keo.v.length > 5) keo.v.shift(); dich = keo.d - dx / rong(); if (chi() !== cu) hien(); });
  const tha = (e) => { if (!keo || e.pointerId !== keo.id) return; const k = keo; keo = null; if (!k.g) return; const a = k.v[0], b = k.v[k.v.length - 1], vx = a && b && b[0] > a[0] && performance.now() - b[0] < 90 ? (b[1] - a[1]) / (b[0] - a[0]) : 0, g = Math.round(k.d); let d = Math.round(dich - vx * 190 / rong()); if (d === g && Math.abs(vx) > .3) d = g - Math.sign(vx); dich = Math.min(g + 2, Math.max(g - 2, d)); if (it) goc = dich; nghi(); hien(); };
  tu.addEventListener('pointerup', tha); tu.addEventListener('pointercancel', tha);
  document.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k && thayBan && !e.target.closest('#mua, #size, #tu-van')) toi(mod(Math.round(dich) + k)); });

  /* ---------- Khung hình ---------- */
  let truoc = 0; const khung = (t) => {
    requestAnimationFrame(khung); if (!thayBan || document.hidden) { truoc = 0; return; } const dt = truoc ? Math.min(60, t - truoc) : 16; truoc = t;
    if (chay && !keo && t > nghiToi) { dongHo += dt; if (dongHo > CHO) { dongHo = 0; dich = Math.round(dich) + 1; hien(); } }
    const g0 = goc; goc = it ? dich : goc + (dich - goc) * (1 - Math.exp(-dt / (keo ? 40 : 200))); if (Math.abs(dich - goc) < 1e-4) goc = dich; toc += ((goc - g0) / dt * 1000 - toc) * .2;
    if (canh && goc3.classList.contains('co-3d')) canh.ve(trang(t, dt)); else phang();
  };
  const trang = (t, dt) => { const a = A[chi()], n = a.nen[a.mau[a.c][3] ? 1 : 0], h = san.clientHeight; return { goc, toc, t, dt, it, nen: n[0], san: n[1], dayY: san.offsetTop + h * .79, caoAo: h * .76 }; };
  const phang = () => { const R = Math.min(san.clientWidth * .46, 390), h = san.clientHeight; duPhong.forEach((e, k) => { const g = (k - goc) * 2 * Math.PI / N, x = Math.sin(g), z = (Math.cos(g) + 1) / 2; e.style.visibility = 'visible'; e.style.transform = `translate(${x * R}px,${-(1 - z) * h * .16}px) perspective(900px) rotateY(${x * 36}deg) scale(${.34 + .66 * z})`; e.style.zIndex = Math.round(z * 20); }); };
  new IntersectionObserver((L) => { thayBan = L[0].isIntersecting; }, { threshold: .15 }).observe($('.tren'));

  /* ---------- 3D: hiện khi đủ năm áo; hỏng ở bước nào cũng quay về ảnh phẳng ---------- */
  const tat3 = (e) => { console.warn('Dùng ảnh phẳng thay bàn xoay 3D', e || ''); goc3.classList.remove('co-3d'); canh = null; };
  try { canh = window.MBcanh($('#c3'), A); if (canh) { $('#c3').addEventListener('webglcontextlost', (e) => { e.preventDefault(); tat3(); }); Promise.all(A.map((a, i) => canh.nap(i, anh(a)))).then(() => { if (!canh) return; canh.thu(() => canh.ve(trang(performance.now(), 0))); goc3.classList.add('co-3d'); }).catch(tat3); new ResizeObserver(() => canh && canh.lai()).observe($('.tren')); } } catch (e) { tat3(e); }

  /* ---------- Mua: trên polome.vn thì cho đúng mẫu, màu, size vào giỏ rồi mở giỏ; nơi khác thì mở trang sản phẩm ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mua]'); if (!b || !/(^|\.)polome\.vn$/.test(location.hostname) || e.ctrlKey || e.metaKey) return; const a = A[chi()], v = (a.ghiMau ? 0 : a.c * a.size.length) + a.size.indexOf(size), q = 'day' in b.dataset ? sl : 1;
    try { const g = JSON.parse(localStorage.getItem('cart') || '[]'), co = g.find((x) => x.id == a.id && x.v == v); if (co) co.q += q; else g.push({ id: String(a.id), v, q }); localStorage.setItem('cart', JSON.stringify(g)); e.preventDefault(); location.href = '/gio-hang'; } catch { /* trình duyệt chặn lưu: đi theo link sản phẩm */ }
  });

  /* thanh mua dính: ẩn khi đã thấy nút mua khác */
  const dinh = $('#dinh'), thay = new Map(), q = new IntersectionObserver((L) => { L.forEach((x) => thay.set(x.target, x.isIntersecting)); const len = ![...thay.values()].some(Boolean); dinh.classList.toggle('len', len); dinh.inert = !len; }); [tu, $('#mua'), $('#tu-van'), $('.chan')].forEach((e) => q.observe(e));
  nut(); hien(); phang(); requestAnimationFrame(khung);
})();
