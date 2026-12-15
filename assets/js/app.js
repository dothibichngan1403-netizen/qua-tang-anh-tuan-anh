/* ==========================================================================
   MÓN QUÀ TRI ÂN ANH TUẤN ANH — 6 TRANG LỘC
   Điều khiển: Thiệp mở đầu, Nhạc nền tiếng Nga, Chuyển trang 4D,
   Trợ năng cỡ chữ A-/A+, Lightbox kỷ niệm, Sao chép số điện thoại
   ========================================================================== */

(function () {
  'use strict';

  const TOTAL_PAGES = 6;
  const MIN_FONT_SCALE = 0.88;
  const MAX_FONT_SCALE = 1.28;
  const FONT_STEP = 0.08;

  let currentPage = 1;
  let fontScale = 1;
  let isMusicPlaying = false;
  let fadeTimer = null;
  let toastTimer = null;
  let lightboxIndex = 0;

  // DOM Elements
  const body = document.body;
  const welcomeOverlay = document.getElementById('welcomeOverlay');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const bgMusic = document.getElementById('bgMusic');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicStatusText = document.getElementById('musicStatusText');

  const pages = Array.from(document.querySelectorAll('.loc-page'));
  const navTabs = Array.from(document.querySelectorAll('.loc-tab'));
  const progressFill = document.getElementById('progressFill');
  const prevPageBtn = document.getElementById('prevPageBtn');
  const nextPageBtn = document.getElementById('nextPageBtn');
  const pagerStatusText = document.getElementById('pagerStatusText');

  const fontDecreaseBtn = document.getElementById('fontDecreaseBtn');
  const fontResetBtn = document.getElementById('fontResetBtn');
  const fontIncreaseBtn = document.getElementById('fontIncreaseBtn');

  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  const toastNotice = document.getElementById('toastNotice');

  // Khóa cuộn nền khi Thiệp Mở Đầu đang hiển thị
  if (welcomeOverlay && !welcomeOverlay.classList.contains('is-opened')) {
    body.classList.add('overlay-locked');
  }

  /* ------------------------------------------------------------------------
     THÔNG BÁO NHANH (TOAST)
  ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastNotice) return;
    toastNotice.textContent = message;
    toastNotice.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotice.hidden = true;
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     ÂM NHẠC NỀN: THỜI THANH NIÊN SÔI NỔI (BẢN TIẾNG NGA GỐC)
  ------------------------------------------------------------------------ */
  function updateMusicUI(playing) {
    isMusicPlaying = playing;
    if (!musicToggleBtn) return;
    musicToggleBtn.classList.toggle('is-playing', playing);
    musicToggleBtn.setAttribute('aria-pressed', String(playing));
    if (musicStatusText) {
      musicStatusText.textContent = playing ? 'Đang phát' : 'Bật nhạc';
    }
  }

  function fadeInVolume(audioEl, targetVolume, durationMs) {
    clearInterval(fadeTimer);
    audioEl.volume = 0.04;
    const steps = 20;
    const stepMs = Math.max(25, Math.round(durationMs / steps));
    const delta = (targetVolume - 0.04) / steps;
    let currentStep = 0;

    fadeTimer = setInterval(() => {
      currentStep += 1;
      const nextVol = Math.min(targetVolume, audioEl.volume + delta);
      audioEl.volume = nextVol;
      if (currentStep >= steps || nextVol >= targetVolume) {
        audioEl.volume = targetVolume;
        clearInterval(fadeTimer);
      }
    }, stepMs);
  }

  function startMusic() {
    if (!bgMusic) return Promise.resolve(false);
    bgMusic.loop = true;
    return bgMusic.play()
      .then(() => {
        fadeInVolume(bgMusic, 0.58, 1600);
        updateMusicUI(true);
        return true;
      })
      .catch(() => {
        updateMusicUI(false);
        return false;
      });
  }

  function pauseMusic() {
    if (!bgMusic) return;
    clearInterval(fadeTimer);
    bgMusic.pause();
    updateMusicUI(false);
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', () => {
      if (isMusicPlaying) {
        pauseMusic();
        showToast('Đã tạm dừng nhạc nền');
      } else {
        startMusic().then((ok) => {
          if (ok) {
            showToast('Đang phát: Thời thanh niên sôi nổi (Bản tiếng Nga)');
          } else {
            showToast('Chạm lại nút Nhạc nền để phát âm thanh');
          }
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     MỞ THIỆP QUÀ TẶNG & PHÁT NHẠC NGAY LẬP TỨC
  ------------------------------------------------------------------------ */
  function openGift() {
    if (!welcomeOverlay) return;
    welcomeOverlay.classList.add('is-opened');
    body.classList.remove('overlay-locked');
    startMusic();
    setTimeout(() => {
      welcomeOverlay.setAttribute('aria-hidden', 'true');
    }, 900);
  }

  if (openGiftBtn) {
    openGiftBtn.addEventListener('click', openGift);
  }

  /* ------------------------------------------------------------------------
     CHUYỂN TRANG 4D — CHUẨN 6 TRANG LỘC
  ------------------------------------------------------------------------ */
  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function goToPage(targetPage, options) {
    const opts = options || {};
    const next = Math.max(1, Math.min(TOTAL_PAGES, Number(targetPage)));
    if (next === currentPage && !opts.force) return;

    const direction = next >= currentPage ? 'next' : 'prev';
    currentPage = next;

    pages.forEach((sec) => {
      const pNum = Number(sec.dataset.page);
      sec.classList.remove('is-active', 'enter-prev');
      if (pNum === currentPage) {
        if (direction === 'prev') {
          sec.classList.add('enter-prev');
        }
        sec.classList.add('is-active');
      }
    });

    navTabs.forEach((tab) => {
      const pNum = Number(tab.dataset.page);
      const active = pNum === currentPage;
      tab.classList.toggle('is-active', active);
      if (active) {
        tab.setAttribute('aria-current', 'page');
        tab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } else {
        tab.removeAttribute('aria-current');
      }
    });

    if (progressFill) {
      progressFill.style.width = ((currentPage / TOTAL_PAGES) * 100).toFixed(3) + '%';
    }

    if (pagerStatusText) {
      pagerStatusText.textContent = `Trang Lộc ${pad2(currentPage)} / ${pad2(TOTAL_PAGES)}`;
    }

    if (prevPageBtn) {
      prevPageBtn.disabled = currentPage <= 1;
    }
    if (nextPageBtn) {
      nextPageBtn.disabled = currentPage >= TOTAL_PAGES;
    }

    if (!opts.skipScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  navTabs.forEach((tab) => {
    tab.addEventListener('click', () => goToPage(tab.dataset.page));
  });

  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => goToPage(btn.dataset.goto));
  });

  if (prevPageBtn) {
    prevPageBtn.addEventListener('click', () => goToPage(currentPage - 1));
  }
  if (nextPageBtn) {
    nextPageBtn.addEventListener('click', () => goToPage(currentPage + 1));
  }

  /* Điều hướng bàn phím (Mũi tên Trái / Phải & ESC cho Lightbox) */
  document.addEventListener('keydown', (e) => {
    if (welcomeOverlay && !welcomeOverlay.classList.contains('is-opened')) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openGift();
      }
      return;
    }

    if (lightboxModal && !lightboxModal.hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showLightbox(lightboxIndex - 1);
      if (e.key === 'ArrowRight') showLightbox(lightboxIndex + 1);
      return;
    }

    if (e.key === 'ArrowRight') {
      goToPage(currentPage + 1);
    } else if (e.key === 'ArrowLeft') {
      goToPage(currentPage - 1);
    }
  });

  /* Vuốt cảm ứng mượt mà trên điện thoại (không cản trở cuộn dọc) */
  let touchStartX = 0;
  let touchStartY = 0;

  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (!e.changedTouches || e.changedTouches.length !== 1) return;
    if (welcomeOverlay && !welcomeOverlay.classList.contains('is-opened')) return;

    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;

    // Chỉ chuyển khi vuốt ngang rõ rệt > 68px và ít lệch dọc
    if (Math.abs(dx) > 68 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      if (lightboxModal && !lightboxModal.hidden) {
        if (dx < 0) showLightbox(lightboxIndex + 1);
        else showLightbox(lightboxIndex - 1);
      } else {
        if (dx < 0 && currentPage < TOTAL_PAGES) goToPage(currentPage + 1);
        else if (dx > 0 && currentPage > 1) goToPage(currentPage - 1);
      }
    }
  }, { passive: true });

  /* ------------------------------------------------------------------------
     TRỢ NĂNG ĐIỀU CHỈNH CỠ CHỮ (A- / Aa / A+)
  ------------------------------------------------------------------------ */
  function applyFontScale(nextScale, announce) {
    fontScale = Math.max(MIN_FONT_SCALE, Math.min(MAX_FONT_SCALE, Number(nextScale.toFixed(2))));
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
    if (announce) {
      showToast(`Cỡ chữ hiện tại: ${Math.round(fontScale * 100)}%`);
    }
  }

  if (fontDecreaseBtn) {
    fontDecreaseBtn.addEventListener('click', () => applyFontScale(fontScale - FONT_STEP, true));
  }
  if (fontResetBtn) {
    fontResetBtn.addEventListener('click', () => applyFontScale(1, true));
  }
  if (fontIncreaseBtn) {
    fontIncreaseBtn.addEventListener('click', () => applyFontScale(fontScale + FONT_STEP, true));
  }

  /* ------------------------------------------------------------------------
     HỘP XEM ẢNH LỚN (LIGHTBOX) CHO TRANG 4
  ------------------------------------------------------------------------ */
  const galleryItems = galleryCards.map((card) => {
    const img = card.querySelector('img');
    const cap = card.querySelector('.cap-text');
    return {
      src: img ? img.getAttribute('src') : '',
      alt: img ? img.getAttribute('alt') : '',
      caption: cap ? cap.textContent.trim() : ''
    };
  });

  function showLightbox(index) {
    if (!lightboxModal || galleryItems.length === 0) return;
    lightboxIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[lightboxIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCaption.textContent = `${pad2(lightboxIndex + 1)} / ${pad2(galleryItems.length)} — ${item.caption}`;
    lightboxModal.hidden = false;
    body.classList.add('overlay-locked');
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.hidden = true;
    body.classList.remove('overlay-locked');
  }

  galleryCards.forEach((card, idx) => {
    card.addEventListener('click', () => showLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showLightbox(idx);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => showLightbox(lightboxIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => showLightbox(lightboxIndex + 1));

  /* ------------------------------------------------------------------------
     SAO CHÉP NHANH SỐ ĐIỆN THOẠI 0902.65.2225
  ------------------------------------------------------------------------ */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  document.querySelectorAll('.copy-phone-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const phone = btn.dataset.phone || '0902.65.2225';
      copyText(phone)
        .then(() => showToast(`Đã sao chép số điện thoại ${phone}`))
        .catch(() => showToast(`Số điện thoại: ${phone}`));
    });
  });

  // Khởi tạo trạng thái Trang 1
  goToPage(1, { force: true, skipScroll: true });
})();
