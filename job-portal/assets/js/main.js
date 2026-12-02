/**
 * Shared UI utilities, theme switcher & hero constellation — Trần Hữu Thành (Nhóm 5 UTH)
 */

(function initThemeImmediately() {
  try {
    const savedTheme = localStorage.getItem('jobportal_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme === 'dark' ? 'dark' : 'light');
  } catch (_) {}
})();

document.addEventListener('DOMContentLoaded', function () {
  const THEME_STORAGE_KEY = 'jobportal_theme';

  // 0. KHỞI TẠO & ĐỒNG BỘ CHẾ ĐỘ SÁNG / TỐI (LIGHT / DARK THEME SWITCH)
  function getCurrentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    const safeTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', safeTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, safeTheme);
    } catch (_) {}

    document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
      const isDark = safeTheme === 'dark';
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối');
      btn.setAttribute('title', isDark ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối');
      btn.innerHTML = isDark
        ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
    });
  }

  const headerActions = document.querySelector('.header-actions');
  if (headerActions && !document.getElementById('themeToggleBtn')) {
    const themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.id = 'themeToggleBtn';
    themeBtn.className = 'theme-toggle-btn';
    const mobileToggle = headerActions.querySelector('.mobile-toggle-btn');
    if (mobileToggle) {
      headerActions.insertBefore(themeBtn, mobileToggle);
    } else {
      headerActions.appendChild(themeBtn);
    }
  }

  document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', function () {
      const nextTheme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  });

  applyTheme(getCurrentTheme());

  // 1. HIỆU ỨNG HEADER KÍNH MỜ, THANH TIẾN TRÌNH CUỘN & NÚT VỀ ĐẦU TRANG
  const siteHeader = document.querySelector('.site-header');
  let progressBar = null;
  if (siteHeader) {
    progressBar = siteHeader.querySelector('.scroll-progress-bar');
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.className = 'scroll-progress-bar';
      progressBar.setAttribute('aria-hidden', 'true');
      siteHeader.appendChild(progressBar);
    }
  }

  let backToTopBtn = document.getElementById('backToTopBtn');
  if (!backToTopBtn && !document.body.classList.contains('auth-page')) {
    backToTopBtn = document.createElement('button');
    backToTopBtn.type = 'button';
    backToTopBtn.id = 'backToTopBtn';
    backToTopBtn.className = 'back-to-top-btn';
    backToTopBtn.setAttribute('aria-label', 'Quay về đầu trang');
    backToTopBtn.setAttribute('title', 'Lên đầu trang');
    backToTopBtn.innerHTML = '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>';
    document.body.appendChild(backToTopBtn);

    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function handleHeaderScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    if (siteHeader) {
      if (scrollTop > 20) {
        siteHeader.classList.add('is-scrolled');
      } else {
        siteHeader.classList.remove('is-scrolled');
      }
    }

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + '%';
    }

    if (backToTopBtn) {
      if (scrollTop > 420) {
        backToTopBtn.classList.add('is-visible');
      } else {
        backToTopBtn.classList.remove('is-visible');
      }
    }
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // 2. ĐIỀU HƯỚNG MENU TRÊN THIẾT BỊ DI ĐỘNG (MOBILE DRAWER TOGGLE)
  const mobileToggleBtn = document.querySelector('.mobile-toggle-btn');
  const headerNav = document.querySelector('.header-nav');

  if (mobileToggleBtn && headerNav) {
    mobileToggleBtn.addEventListener('click', function () {
      const isExpanded = mobileToggleBtn.getAttribute('aria-expanded') === 'true';
      mobileToggleBtn.setAttribute('aria-expanded', String(!isExpanded));
      headerNav.classList.toggle('is-open');

      if (!isExpanded) {
        mobileToggleBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        mobileToggleBtn.setAttribute('aria-label', 'Đóng menu điều hướng');
      } else {
        mobileToggleBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
        mobileToggleBtn.setAttribute('aria-label', 'Mở menu điều hướng');
      }
    });
  }

  // 3. MICRO-INTERACTION: SCROLL REVEAL AN TOÀN CHO CÁC KHỐI NỘI DUNG
  window.initScrollReveal = function (selectorList) {
    const selectors = selectorList || [
      '.section-header-bar',
      '.feature-box',
      '.team-member-card',
      '.cta-banner',
      '.telemetry-box'
    ];
    const targets = document.querySelectorAll(selectors.join(','));
    if (!targets.length) return;

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    targets.forEach((el, idx) => {
      if (!el.classList.contains('reveal-item')) {
        el.classList.add('reveal-item');
        el.style.transitionDelay = `${(idx % 6) * 45}ms`;
      }
    });

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-revealed');
      } else {
        observer.observe(el);
      }
    });

    // Fallback an toàn để không có phần tử nào bị ẩn nếu layout thay đổi bất ngờ
    setTimeout(() => {
      targets.forEach((el) => el.classList.add('is-revealed'));
    }, 1800);
  };

  window.initScrollReveal();

  // 4. PHÔNG NỀN HOẠT HỌA MẠNG LƯỚI KẾT NỐI TƯƠNG TÁC (CAREER CONSTELLATION CANVAS)
  function initCareerConstellation() {
    const canvases = document.querySelectorAll('canvas.career-constellation-canvas');
    if (!canvases.length) return;

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    canvases.forEach((canvas) => {
      const host = canvas.parentElement;
      const ctx = canvas.getContext('2d');
      if (!host || !ctx) return;

      let width = 0;
      let height = 0;
      let dpr = 1;
      let particles = [];
      let rafId = null;
      let isVisible = true;
      const pointer = { x: -9999, y: -9999, active: false };

      function createParticles() {
        const area = width * height;
        const count = width < 640
          ? Math.min(22, Math.max(16, Math.round(area / 16000)))
          : Math.min(56, Math.max(26, Math.round(area / 14000)));
        particles = [];
        for (let i = 0; i < count; i++) {
          const isEmployer = i % 5 === 0 || i % 5 === 2; // ~40% Doanh nghiệp (Emerald), ~60% Ứng viên (Blue)
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.42,
            vy: (Math.random() - 0.5) * 0.42,
            r: isEmployer ? (2.1 + Math.random() * 1.4) : (1.5 + Math.random() * 1.2),
            isEmployer,
            pulsePhase: Math.random() * Math.PI * 2
          });
        }
      }

      function resizeCanvas() {
        const rect = host.getBoundingClientRect();
        const nextW = Math.max(1, Math.round(rect.width));
        const nextH = Math.max(1, Math.round(rect.height));
        if (nextW === width && nextH === height) return;
        width = nextW;
        height = nextH;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        createParticles();
      }

      function drawFrame(now) {
        ctx.clearRect(0, 0, width, height);
        const linkDist = 128;
        const linkDistSq = linkDist * linkDist;
        const pointerDist = 165;
        const pointerDistSq = pointerDist * pointerDist;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!reduceMotion) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -10) p.x = width + 10;
            else if (p.x > width + 10) p.x = -10;
            if (p.y < -10) p.y = height + 10;
            else if (p.y > height + 10) p.y = -10;
          }

          // Dây nối giữa các điểm gần nhau
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < linkDistSq) {
              const alpha = (1 - Math.sqrt(distSq) / linkDist) * 0.24;
              ctx.strokeStyle = (p.isEmployer || q.isEmployer)
                ? `rgba(52, 211, 153, ${alpha.toFixed(3)})`
                : `rgba(96, 165, 250, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }

          // Tương tác nối tia sáng tới con trỏ chuột
          if (pointer.active && !reduceMotion) {
            const pdx = p.x - pointer.x;
            const pdy = p.y - pointer.y;
            const pDistSq = pdx * pdx + pdy * pdy;
            if (pDistSq < pointerDistSq) {
              const strength = 1 - Math.sqrt(pDistSq) / pointerDist;
              ctx.strokeStyle = p.isEmployer
                ? `rgba(52, 211, 153, ${(strength * 0.55).toFixed(3)})`
                : `rgba(125, 211, 252, ${(strength * 0.5).toFixed(3)})`;
              ctx.lineWidth = 1.25;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.stroke();
            }
          }
        }

        // Quầng sáng mềm dưới con trỏ chuột
        if (pointer.active && !reduceMotion) {
          const grad = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 90);
          grad.addColorStop(0, 'rgba(52, 211, 153, 0.14)');
          grad.addColorStop(0.5, 'rgba(59, 130, 246, 0.08)');
          grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pointer.x, pointer.y, 90, 0, Math.PI * 2);
          ctx.fill();
        }

        // Vẽ các hạt sáng (Ứng viên & Doanh nghiệp)
        const t = (now || 0) * 0.002;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const glow = 0.55 + 0.35 * Math.sin(t + p.pulsePhase);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.isEmployer
            ? `rgba(52, 211, 153, ${glow.toFixed(3)})`
            : `rgba(147, 197, 253, ${glow.toFixed(3)})`;
          ctx.fill();
        }
      }

      function tick(now) {
        if (!isVisible || document.hidden || reduceMotion) {
          rafId = null;
          return;
        }
        drawFrame(now);
        rafId = requestAnimationFrame(tick);
      }

      function startLoop() {
        if (reduceMotion) {
          drawFrame(0);
          return;
        }
        if (!rafId && isVisible && !document.hidden) {
          rafId = requestAnimationFrame(tick);
        }
      }

      function stopLoop() {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }

      host.addEventListener('pointermove', (e) => {
        const rect = host.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      }, { passive: true });

      host.addEventListener('pointerleave', () => {
        pointer.active = false;
      }, { passive: true });

      if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(() => {
          resizeCanvas();
          if (reduceMotion) drawFrame(0);
        });
        ro.observe(host);
      } else {
        window.addEventListener('resize', resizeCanvas, { passive: true });
      }

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible) startLoop();
            else stopLoop();
          });
        }, { threshold: 0.02 });
        io.observe(host);
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopLoop();
        else startLoop();
      });

      resizeCanvas();
      startLoop();
    });
  }

  initCareerConstellation();
});

/**
 * 4. HÀM HIỂN THỊ THÔNG BÁO TOAST TOÀN CỤC (GLOBAL TOAST NOTIFICATION)
 * Cho phép các thành viên trong nhóm gọi ở bất kỳ trang nào:
 * window.showToast('Nộp hồ sơ thành công!', 'success');
 */
window.showToast = function (message, type = 'success') {
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  let icon = '<i class="fa-solid fa-circle-check" style="color: #10b981;"></i>';
  if (type === 'warning') icon = '<i class="fa-solid fa-triangle-exclamation" style="color: #f59e0b;"></i>';
  if (type === 'error') icon = '<i class="fa-solid fa-circle-xmark" style="color: #ef4444;"></i>';

  toast.innerHTML = `
    <span style="font-size: 1.1rem; flex-shrink: 0;">${icon}</span>
    <span style="flex: 1;">${message}</span>
  `;

  toastContainer.appendChild(toast);

  // Tự động biến mất sau 3.5 giây
  setTimeout(() => {
    toast.style.transition = 'all 0.3s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3500);
};
