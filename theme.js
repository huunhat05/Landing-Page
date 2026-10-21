// Giao diện sáng/tối: mặc định luôn là SÁNG (không theo hệ điều hành), chỉ đổi khi người dùng bấm nút.
// Lựa chọn lưu trong localStorage; đoạn script nhỏ trong <head> áp trước khi vẽ để không nháy màu.
(() => {
  const KEY = 'snaf-theme';
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const btn = document.getElementById('theme-toggle');

  const apply = (theme) => {
    if (theme === 'dark') root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#1C1828' : '#E8E4EF');
    if (btn) {
      const dark = theme === 'dark';
      btn.setAttribute('aria-pressed', String(dark));
      btn.setAttribute('aria-label', dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối');
      btn.title = btn.getAttribute('aria-label');
    }
  };

  apply(root.dataset.theme === 'dark' ? 'dark' : 'light');

  btn?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch { /* chế độ riêng tư: bỏ qua */ }
    // Hoà mờ bằng ảnh chụp (GPU) nếu trình duyệt hỗ trợ; không thì đổi ngay, không hiệu ứng.
    if (document.startViewTransition) document.startViewTransition(() => apply(next));
    else apply(next);
  });
})();
