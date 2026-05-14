/* =========================================================
   STUDIO PORTFOLIO — interactions
   ========================================================= */

(() => {
  'use strict';

  /* ---------- Loader ---------- */
  const loader = document.getElementById('loader');
  const counter = document.getElementById('loaderCount');
  let n = 0;
  const tick = setInterval(() => {
    n += Math.random() * 12 + 4;
    if (n >= 100) {
      n = 100;
      clearInterval(tick);
      counter.textContent = '100';
      setTimeout(() => loader.classList.add('is-done'), 320);
    } else {
      counter.textContent = String(Math.floor(n)).padStart(2, '0');
    }
  }, 90);

  /* ---------- Custom Cursor ---------- */
  const cursor = document.getElementById('cursor');
  const dot = document.getElementById('cursorDot');
  if (cursor && dot) {
    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';
    });
    const animate = () => {
      cursorX += (mouseX - cursorX) * 0.18;
      cursorY += (mouseY - cursorY) * 0.18;
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';
      requestAnimationFrame(animate);
    };
    animate();
    document.querySelectorAll('a, button, input, textarea, label, .project, .chip').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });
  }

  /* ---------- Nav scrolled state ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 32) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('is-open');
      mobileMenu.classList.toggle('is-open');
      document.body.style.overflow = mobileMenu.classList.contains('is-open') ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        burger.classList.remove('is-open');
        mobileMenu.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- Smooth-scroll for hash links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const t = document.querySelector(id);
        if (t) {
          e.preventDefault();
          window.scrollTo({ top: t.offsetTop - 60, behavior: 'smooth' });
        }
      }
    });
  });

  /* ---------- Scroll-reveal ---------- */
  const revealEls = document.querySelectorAll(
    '.section-head, .about__copy, .about__skills, .project, .service, .video__player, .contact__inner'
  );
  revealEls.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => io.observe(el));

  /* ---------- Project filtering ---------- */
  const chips = document.querySelectorAll('.chip');
  const projects = document.querySelectorAll('.project');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      const f = chip.dataset.filter;
      projects.forEach(p => {
        const cat = p.dataset.cat;
        if (f === 'all' || cat === f) p.classList.remove('is-hidden');
        else p.classList.add('is-hidden');
      });
    });
  });

  /* ---------- Lightbox gallery ---------- */
  const lb       = document.getElementById('lightbox');
  const lbImage  = document.getElementById('lbImage');
  const lbTitle  = document.getElementById('lbTitle');
  const lbCat    = document.getElementById('lbCat');
  const lbDesc   = document.getElementById('lbDesc');
  const lbIndex  = document.getElementById('lbIndex');
  const lbTotal  = document.getElementById('lbTotal');
  const lbThumbs = document.getElementById('lbThumbs');
  const lbClose  = document.getElementById('lbClose');
  const lbPrev   = document.getElementById('lbPrev');
  const lbNext   = document.getElementById('lbNext');
  const lbStage  = document.getElementById('lbStage');

  let lbState = { images: [], current: 0 };

  function renderLightbox(i) {
    const total = lbState.images.length;
    lbState.current = (i + total) % total;
    const src = lbState.images[lbState.current];
    // Force a re-animation by clearing first
    lbImage.style.opacity = '0';
    const tmp = new Image();
    tmp.onload = () => {
      lbImage.src = src;
      lbImage.style.opacity = '';
    };
    tmp.src = src;
    lbImage.src = src;
    lbIndex.textContent = String(lbState.current + 1);
    // Update thumb active state
    lbThumbs.querySelectorAll('.lightbox__thumb').forEach((t, idx) => {
      t.classList.toggle('is-active', idx === lbState.current);
      if (idx === lbState.current) {
        t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });
    // Hide nav when only one image
    const single = total <= 1;
    lbPrev.style.display = single ? 'none' : '';
    lbNext.style.display = single ? 'none' : '';
  }

  function openLightbox(project) {
    let data;
    try {
      data = JSON.parse(project.dataset.project);
    } catch (e) {
      return;
    }
    lbState.images = data.images || [];
    if (lbState.images.length === 0) return;

    lbTitle.textContent = data.title || '';
    lbCat.textContent = data.category || '';
    lbDesc.textContent = data.description || '';
    lbTotal.textContent = String(lbState.images.length);

    // Build thumbnails
    lbThumbs.innerHTML = '';
    lbState.images.forEach((src, idx) => {
      const btn = document.createElement('button');
      btn.className = 'lightbox__thumb';
      btn.setAttribute('aria-label', `View image ${idx + 1}`);
      btn.innerHTML = `<img src="${src}" alt="" loading="lazy" />`;
      btn.addEventListener('click', () => renderLightbox(idx));
      lbThumbs.appendChild(btn);
    });
    // Hide thumbs strip if only one image
    lbThumbs.style.display = lbState.images.length > 1 ? '' : 'none';

    renderLightbox(0);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-locked');
  }

  function closeLightbox() {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-locked');
    // Free the image after the transition
    setTimeout(() => { lbImage.src = ''; lbThumbs.innerHTML = ''; }, 400);
  }

  // Open on project card click
  projects.forEach(p => {
    const link = p.querySelector('.project__link');
    if (!link) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(p);
    });
    // Keyboard activation
    link.setAttribute('tabindex', '0');
    link.setAttribute('role', 'button');
    link.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(p);
      }
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => renderLightbox(lbState.current - 1));
  lbNext.addEventListener('click', () => renderLightbox(lbState.current + 1));

  // Click outside the stage / image to close
  lb.addEventListener('click', (e) => {
    if (e.target === lb || e.target === lbStage) closeLightbox();
  });

  // Keyboard controls
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightbox(lbState.current - 1);
    if (e.key === 'ArrowRight') renderLightbox(lbState.current + 1);
  });

  // Swipe support for touch devices
  let touchStartX = 0;
  lbStage.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  lbStage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) {
      if (dx < 0) renderLightbox(lbState.current + 1);
      else renderLightbox(lbState.current - 1);
    }
  });

  /* ---------- Google Drive video embed ---------- */
  const driveInput   = document.getElementById('driveUrl');
  const loadBtn      = document.getElementById('loadVideo');
  const videoIframe  = document.getElementById('videoIframe');
  const placeholder  = document.getElementById('videoPlaceholder');
  const hint         = document.getElementById('videoHint');

  /**
   * Extract a Google Drive file ID from many possible URL shapes:
   *   https://drive.google.com/file/d/FILE_ID/view?usp=sharing
   *   https://drive.google.com/open?id=FILE_ID
   *   https://drive.google.com/uc?id=FILE_ID&export=download
   *   https://docs.google.com/file/d/FILE_ID/preview
   * Returns the file ID string, or null if none can be parsed.
   */
  function extractDriveId(raw) {
    if (!raw) return null;
    const url = raw.trim();
    // /file/d/<ID>/...
    let m = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (m) return m[1];
    // /d/<ID>/...
    m = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (m) return m[1];
    // ?id=<ID>
    m = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (m) return m[1];
    // bare ID
    if (/^[a-zA-Z0-9_-]{20,}$/.test(url)) return url;
    return null;
  }

  function setHint(msg, state) {
    hint.classList.remove('is-error', 'is-ok');
    if (state) hint.classList.add(state === 'error' ? 'is-error' : 'is-ok');
    hint.innerHTML = msg;
  }

  function loadVideo() {
    const id = extractDriveId(driveInput.value);
    if (!id) {
      setHint("Couldn't read a Google Drive file ID from that link. Paste a URL like <code>drive.google.com/file/d/FILE_ID/view</code>.", 'error');
      return;
    }
    const embedUrl = `https://drive.google.com/file/d/${id}/preview`;
    videoIframe.src = embedUrl;
    videoIframe.style.display = 'block';
    placeholder.style.display = 'none';
    setHint(`Loaded file <code>${id.slice(0, 8)}…</code>. If you see a permission error, set sharing to <strong>"Anyone with the link"</strong> in Drive.`, 'ok');
  }

  if (loadBtn && driveInput) {
    loadBtn.addEventListener('click', loadVideo);
    driveInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); loadVideo(); }
    });
  }

  /* ---------- Contact form ---------- */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').trim();
      const email = (data.get('email') || '').trim();
      const message = (data.get('message') || '').trim();
      if (!name || !email || !message) {
        alert('Please fill in your name, email, and a short message.');
        return;
      }
      // Build a mailto fallback so the form works without a backend
      const subject = encodeURIComponent(`New project enquiry — ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\n` +
        `Email: ${email}\n` +
        `Company: ${data.get('company') || '—'}\n` +
        `Budget: ${data.get('budget') || '—'}\n\n` +
        `${message}`
      );
      window.location.href = `mailto:hello@studio.com?subject=${subject}&body=${body}`;
    });
  }

  /* ---------- Footer live time ---------- */
  const time = document.getElementById('footerTime');
  if (time) {
    const update = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      time.textContent = `Local time — ${hh}:${mm}`;
    };
    update();
    setInterval(update, 1000 * 30);
  }
})();
