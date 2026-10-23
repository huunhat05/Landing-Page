// Snaf landing — demo chụp món, đổi chu kỳ giá, thanh CTA đáy, hiện dần khi cuộn.
(() => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Demo khung camera ────────────────────────────
  // Số liệu minh họa, không phải kết quả AI thật.
  const DISHES = {
    pho:    { name: 'Phở bò tái',        kcal: 480, p: 28, f: 12, c: 62, score: 8.0, note: 'Cân bằng, hơi nhiều muối từ nước dùng.' },
    comtam: { name: 'Cơm tấm sườn trứng', kcal: 720, p: 34, f: 28, c: 82, score: 6.5, note: 'Nhiều béo từ sườn nướng, thêm đĩa rau nhé.' },
    banhmi: { name: 'Bánh mì thịt',       kcal: 430, p: 18, f: 16, c: 52, score: 7.0, note: 'Ổn cho bữa sáng, nên thêm trái cây.' },
  };
  const BAR_MAX = { p: 40, f: 35, c: 100 }; // thang hiển thị của thanh

  const $ = (id) => document.getElementById(id);
  const chips = [...document.querySelectorAll('.chip')];
  const dishes = [...document.querySelectorAll('.dish')];
  const viewfinder = $('viewfinder');
  const receipt = $('receipt');
  const order = Object.keys(DISHES);
  let current = 'pho';
  let autoTimer = null;
  let runId = 0;

  const countUp = (el, to, suffix = '', decimals = 0) => {
    if (reduceMotion) { el.textContent = to.toFixed(decimals) + suffix; return; }
    const start = performance.now();
    const dur = 700;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (to * eased).toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const fill = (d) => {
    $('r-name').textContent = d.name;
    $('r-note').textContent = d.note;
    $('r-score').parentElement.classList.toggle('is-mid', d.score < 7);
    countUp($('r-kcal'), d.kcal);
    countUp($('r-score'), d.score, '', 1);
    countUp($('r-p'), d.p, 'g');
    countUp($('r-f'), d.f, 'g');
    countUp($('r-c'), d.c, 'g');
    $('b-p').style.width = Math.min(100, (d.p / BAR_MAX.p) * 100) + '%';
    $('b-f').style.width = Math.min(100, (d.f / BAR_MAX.f) * 100) + '%';
    $('b-c').style.width = Math.min(100, (d.c / BAR_MAX.c) * 100) + '%';
  };

  const show = (key) => {
    current = key;
    const id = ++runId;
    chips.forEach((c) => c.setAttribute('aria-selected', String(c.dataset.dish === key)));
    dishes.forEach((d) => d.classList.toggle('is-on', d.dataset.dish === key));

    if (reduceMotion) { fill(DISHES[key]); return; }

    receipt.classList.add('is-hidden');
    ['b-p', 'b-f', 'b-c'].forEach((b) => { $(b).style.width = '0'; });
    viewfinder.classList.remove('is-scanning');
    void viewfinder.offsetWidth; // chạy lại animation
    viewfinder.classList.add('is-scanning');

    setTimeout(() => {
      if (id !== runId) return;
      receipt.classList.remove('is-hidden');
      fill(DISHES[key]);
    }, 1000);
  };

  const stopAuto = () => { clearInterval(autoTimer); autoTimer = null; };

  chips.forEach((chip, i) => {
    chip.addEventListener('click', () => { stopAuto(); show(chip.dataset.dish); });
    chip.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = chips[(i + (e.key === 'ArrowRight' ? 1 : chips.length - 1)) % chips.length];
      next.focus(); next.click();
    });
  });

  // Tự đổi món cho tới khi người dùng chạm vào, chỉ khi demo đang trong màn hình.
  const demo = document.querySelector('.demo');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    let started = false;
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!started) { started = true; show(current); autoTimer = setInterval(() => show(order[(order.indexOf(current) + 1) % order.length]), 5000); }
      } else if (autoTimer) {
        stopAuto(); started = false;
      }
    }, { threshold: 0.4 }).observe(demo);
  } else {
    fill(DISHES[current]);
  }

  // ── Chu kỳ giá Pro ───────────────────────────────
  // Gói năm hiện giá quy ra mỗi tháng cho dễ so, kèm tổng tiền và số tiền tiết kiệm (559.000 vs 12 × 69.000).
  const PRICES = {
    month: { price: '69.000đ', sub: 'Thanh toán từng tháng', ribbon: 'Phổ biến nhất', saving: false },
    year: { price: '46.600đ', sub: 'Trả 559.000đ một lần cho 12 tháng', ribbon: 'Tiết kiệm nhất', saving: true },
  };
  const cycleBtns = [...document.querySelectorAll('.cycle button')];
  cycleBtns.forEach((btn) => btn.addEventListener('click', () => {
    cycleBtns.forEach((b) => b.setAttribute('aria-checked', String(b === btn)));
    const p = PRICES[btn.dataset.cycle];
    $('price').textContent = p.price;
    $('price-sub').textContent = p.sub;
    $('ribbon').textContent = p.ribbon;
    $('saving').hidden = !p.saving;
  }));

  // ── Thanh CTA đáy (mobile): hiện khi nút ở hero đã cuộn qua ──
  const dock = $('dock');
  const heroCta = $('hero-cta');
  const final = document.querySelector('.final');
  if ('IntersectionObserver' in window) {
    let heroVisible = true;
    let finalVisible = false;
    const sync = () => {
      const on = !heroVisible && !finalVisible;
      dock.classList.toggle('is-on', on);
      dock.setAttribute('aria-hidden', String(!on));
      dock.querySelector('a').tabIndex = on ? 0 : -1;
      document.body.style.setProperty('--dock-h', on && getComputedStyle(dock).display !== 'none' ? dock.offsetHeight + 'px' : '0px');
    };
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting || e.boundingClientRect.top > 0; sync(); }).observe(heroCta);
    new IntersectionObserver(([e]) => { finalVisible = e.isIntersecting; sync(); }).observe(final);
  }

  // ── Hiện dần khi cuộn ────────────────────────────
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const items = document.querySelectorAll('.section h2, .values > li, .versus > .card, .steps > li, .bento > .card, .dishes, .plans > .card, .faq details, .contact');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }
})();

// ── Giữ nguồn quảng cáo khi sang webapp ─────────────
// Link chiến dịch (/api/v1/l/...) đưa người dùng tới đây kèm utm_* + sc (mã lượt click).
// Chuyển tiếp nguyên các tham số đó sang mọi nút "Dùng webapp" để webapp gắn đúng
// nguồn khi họ đăng ký.
(() => {
  const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'sc'];
  const params = new URLSearchParams(location.search);
  const carry = KEYS.filter((k) => params.get(k));
  if (!carry.length) return;
  document.querySelectorAll('a[href^="https://snaf-webapp.pages.dev"]').forEach((a) => {
    const url = new URL(a.href);
    carry.forEach((k) => url.searchParams.set(k, params.get(k).slice(0, 100)));
    a.href = url.toString();
  });
})();
