/**
 * synBios Website - Main Interactive Script
 * Modules:
 *  1. Navbar Expandable Search (Desktop inline pill + Tablet/Mobile tray)
 *  2. Navbar Dropdowns & Mobile Menu Drawer
 *  3. Hero Banner Carousel (5 slides, autoplay, dots, arrows, swipe, keyboard)
 */

(function () {
  'use strict';

  const BREAKPOINT_TABLET = 1024;
  const BREAKPOINT_MOBILE = 767;
  const CAROUSEL_INTERVAL_MS = 5000;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. Navbar Expandable Search
     ======================================================================== */
  let closeSearchTrayIfOpen = () => {};

  function initSearch() {
    const searchForm = document.getElementById('navbar-search');
    const searchToggle = document.getElementById('search-toggle');
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');

    const searchTray = document.getElementById('search-tray');
    const mobileSearchForm = document.getElementById('mobile-search-form');
    const mobileSearchInput = document.getElementById('mobile-search-input');
    const mobileSearchClose = document.getElementById('mobile-search-close');

    const feedbackEl = document.getElementById('search-feedback');
    let feedbackTimer = null;

    if (!searchForm || !searchToggle || !searchInput) return;

    const isNarrowViewport = () => window.innerWidth <= BREAKPOINT_TABLET;

    function showFeedback(message) {
      if (!feedbackEl) return;
      feedbackEl.textContent = message;
      feedbackEl.hidden = false;
      clearTimeout(feedbackTimer);
      feedbackTimer = setTimeout(() => {
        feedbackEl.hidden = true;
      }, 3600);
    }

    function openDesktopSearch() {
      searchForm.classList.add('is-expanded');
      searchToggle.setAttribute('aria-expanded', 'true');
      searchToggle.setAttribute('aria-label', 'Buscar');
      searchInput.setAttribute('tabindex', '0');
      if (searchClear) searchClear.setAttribute('tabindex', '0');
      window.setTimeout(() => searchInput.focus(), 120);
    }

    function closeDesktopSearch() {
      searchForm.classList.remove('is-expanded');
      searchToggle.setAttribute('aria-expanded', 'false');
      searchToggle.setAttribute('aria-label', 'Abrir buscador');
      searchInput.setAttribute('tabindex', '-1');
      if (searchClear) searchClear.setAttribute('tabindex', '-1');
    }

    function openTraySearch() {
      if (!searchTray) return;
      closeMobileNavIfOpen();
      searchTray.classList.add('is-open');
      searchTray.setAttribute('aria-hidden', 'false');
      searchToggle.setAttribute('aria-expanded', 'true');
      window.setTimeout(() => {
        if (mobileSearchInput) mobileSearchInput.focus();
      }, 150);
    }

    function closeTraySearch() {
      if (!searchTray) return;
      searchTray.classList.remove('is-open');
      searchTray.setAttribute('aria-hidden', 'true');
      searchToggle.setAttribute('aria-expanded', 'false');
    }

    closeSearchTrayIfOpen = () => {
      if (searchTray && searchTray.classList.contains('is-open')) {
        closeTraySearch();
      }
    };

    function handleSearchSubmit(query) {
      const trimmed = query.trim();
      if (!trimmed) return;

      // Custom event hook for future site-wide search indexing
      document.dispatchEvent(
        new CustomEvent('synbios:search', { detail: { query: trimmed } })
      );

      showFeedback(`Buscando "${trimmed}" en synBios...`);
    }

    searchToggle.addEventListener('click', (event) => {
      event.stopPropagation();

      if (isNarrowViewport()) {
        const isTrayOpen = searchTray && searchTray.classList.contains('is-open');
        if (isTrayOpen) {
          closeTraySearch();
        } else {
          openTraySearch();
        }
        return;
      }

      const isExpanded = searchForm.classList.contains('is-expanded');
      if (!isExpanded) {
        openDesktopSearch();
      } else if (searchInput.value.trim()) {
        handleSearchSubmit(searchInput.value);
      } else {
        closeDesktopSearch();
      }
    });

    if (searchClear) {
      searchClear.addEventListener('click', (event) => {
        event.stopPropagation();
        if (searchInput.value) {
          searchInput.value = '';
          searchInput.focus();
        } else {
          closeDesktopSearch();
          searchToggle.focus();
        }
      });
    }

    if (mobileSearchClose) {
      mobileSearchClose.addEventListener('click', () => {
        if (mobileSearchInput) mobileSearchInput.value = '';
        closeTraySearch();
        searchToggle.focus();
      });
    }

    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      handleSearchSubmit(searchInput.value);
    });

    if (mobileSearchForm && mobileSearchInput) {
      mobileSearchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        handleSearchSubmit(mobileSearchInput.value);
      });
    }

    // Close search when clicking outside
    document.addEventListener('click', (event) => {
      const clickedDesktopSearch = searchForm.contains(event.target);
      const clickedTray = searchTray && searchTray.contains(event.target);

      if (!clickedDesktopSearch && searchForm.classList.contains('is-expanded')) {
        closeDesktopSearch();
      }

      if (!clickedTray && !clickedDesktopSearch && searchTray && searchTray.classList.contains('is-open')) {
        closeTraySearch();
      }
    });

    // Close search on Escape key
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (searchForm.classList.contains('is-expanded')) {
        closeDesktopSearch();
        searchToggle.focus();
      }
      if (searchTray && searchTray.classList.contains('is-open')) {
        closeTraySearch();
        searchToggle.focus();
      }
    });

    // Reset search UI cleanly when crossing desktop/tablet breakpoint
    window.addEventListener('resize', () => {
      if (isNarrowViewport()) {
        closeDesktopSearch();
      } else {
        closeTraySearch();
      }
    });
  }

  /* ========================================================================
     2. Navbar Dropdowns & Mobile Drawer
     ======================================================================== */
  let closeMobileNavIfOpen = () => {};

  function initNavigation() {
    const nav = document.getElementById('primary-nav');
    const navToggle = document.getElementById('nav-toggle');
    const dropdownItems = Array.from(
      document.querySelectorAll('.navbar__item--has-dropdown')
    );
    const navLinks = Array.from(document.querySelectorAll('.navbar__link'));

    function setActiveLink(activeLink) {
      navLinks.forEach((link) => {
        link.classList.toggle('navbar__link--active', link === activeLink);
      });
    }

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        setActiveLink(link);
      });
    });

    function closeAllDropdowns(exceptItem = null) {
      dropdownItems.forEach((item) => {
        if (item === exceptItem) return;
        item.classList.remove('is-open');
        const btn = item.querySelector('.navbar__dropdown-toggle');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }

    function setMobileNavOpen(open) {
      if (!nav || !navToggle) return;
      if (open) closeSearchTrayIfOpen();
      nav.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute(
        'aria-label',
        open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
      );
      if (!open) closeAllDropdowns();
    }

    closeMobileNavIfOpen = () => {
      if (nav && nav.classList.contains('is-open')) {
        setMobileNavOpen(false);
      }
    };

    if (navToggle && nav) {
      navToggle.addEventListener('click', (event) => {
        event.stopPropagation();
        const isOpen = nav.classList.contains('is-open');
        setMobileNavOpen(!isOpen);
      });
    }

    dropdownItems.forEach((item) => {
      const trigger = item.querySelector('.navbar__dropdown-toggle');
      if (!trigger) return;

      trigger.addEventListener('click', (event) => {
        event.stopPropagation();
        const isOpen = item.classList.contains('is-open');
        closeAllDropdowns(item);
        item.classList.toggle('is-open', !isOpen);
        trigger.setAttribute('aria-expanded', String(!isOpen));
      });
    });

    // Close dropdowns / mobile menu on outside click
    document.addEventListener('click', (event) => {
      const header = document.getElementById('site-header');
      if (header && !header.contains(event.target)) {
        closeAllDropdowns();
        if (window.innerWidth <= BREAKPOINT_MOBILE) {
          setMobileNavOpen(false);
        }
      }
    });

    // Close dropdowns / mobile menu on Escape
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      closeAllDropdowns();
      if (nav && nav.classList.contains('is-open')) {
        setMobileNavOpen(false);
        if (navToggle) navToggle.focus();
      }
    });

    // Clean up mobile drawer state if viewport widens past mobile breakpoint
    window.addEventListener('resize', () => {
      if (window.innerWidth > BREAKPOINT_MOBILE && nav && nav.classList.contains('is-open')) {
        setMobileNavOpen(false);
      }
    });
  }

  /* ========================================================================
     3. Hero Banner Carousel (5 Images)
     ======================================================================== */
  function initHeroCarousel() {
    const carousel = document.getElementById('hero-carousel');
    if (!carousel) return;

    const slides = Array.from(carousel.querySelectorAll('.hero-carousel__slide'));
    const dots = Array.from(carousel.querySelectorAll('.hero-carousel__dot'));
    const heroTitle = carousel.querySelector('.hero-carousel__title');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');

    if (slides.length <= 1) return;

    let currentIndex = 0;
    let autoplayId = null;
    let touchStartX = 0;
    let touchEndX = 0;

    function replayHeroTitleAnimation() {
      if (!heroTitle || prefersReducedMotion) return;
      heroTitle.classList.remove('is-animating');
      heroTitle.style.animation = 'none';
      // Force reflow so the top-to-bottom transparent-to-white transition replays cleanly
      void heroTitle.offsetWidth;
      heroTitle.style.animation = '';
      heroTitle.classList.add('is-animating');
    }

    function goToSlide(targetIndex, shouldAnimateTitle = true) {
      const total = slides.length;
      const nextIndex = ((targetIndex % total) + total) % total;

      slides.forEach((slide, idx) => {
        const isActive = idx === nextIndex;
        slide.classList.toggle('is-active', isActive);
        slide.setAttribute('aria-hidden', String(!isActive));
      });

      dots.forEach((dot, idx) => {
        const isActive = idx === nextIndex;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-selected', String(isActive));
      });

      if (shouldAnimateTitle && nextIndex !== currentIndex) {
        replayHeroTitleAnimation();
      }

      currentIndex = nextIndex;
    }

    function startAutoplay() {
      if (prefersReducedMotion) return;
      stopAutoplay();
      autoplayId = window.setInterval(() => {
        goToSlide(currentIndex + 1);
      }, CAROUSEL_INTERVAL_MS);
    }

    function stopAutoplay() {
      if (autoplayId !== null) {
        window.clearInterval(autoplayId);
        autoplayId = null;
      }
    }

    function resetAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    // Pagination dots
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const index = Number(dot.dataset.slideTo);
        if (!Number.isNaN(index)) {
          goToSlide(index);
          resetAutoplay();
        }
      });
    });

    // Previous / Next buttons
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToSlide(currentIndex - 1);
        resetAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToSlide(currentIndex + 1);
        resetAutoplay();
      });
    }

    // Pause autoplay on hover or keyboard focus
    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);
    carousel.addEventListener('focusin', stopAutoplay);
    carousel.addEventListener('focusout', (event) => {
      if (!carousel.contains(event.relatedTarget)) {
        startAutoplay();
      }
    });

    // Keyboard arrow support when interacting with carousel controls
    carousel.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goToSlide(currentIndex - 1);
        resetAutoplay();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goToSlide(currentIndex + 1);
        resetAutoplay();
      }
    });

    // Touch swipe support for Mobile & Tablet
    carousel.addEventListener(
      'touchstart',
      (event) => {
        touchStartX = event.changedTouches[0].screenX;
        stopAutoplay();
      },
      { passive: true }
    );

    carousel.addEventListener(
      'touchend',
      (event) => {
        touchEndX = event.changedTouches[0].screenX;
        const deltaX = touchEndX - touchStartX;
        const SWIPE_THRESHOLD = 40;

        if (Math.abs(deltaX) >= SWIPE_THRESHOLD) {
          if (deltaX < 0) {
            goToSlide(currentIndex + 1);
          } else {
            goToSlide(currentIndex - 1);
          }
        }
        startAutoplay();
      },
      { passive: true }
    );

    // Pause autoplay when tab is hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });

    // Initialize state (CSS animation already runs on initial paint)
    goToSlide(0, false);
    startAutoplay();
  }

  /* ========================================================================
     4. Back-to-Top Button (Aviso de Privacidad & long pages)
     ======================================================================== */
  function initBackToTop() {
    const backToTopBtn = document.getElementById('back-to-top');
    if (!backToTopBtn) return;

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  /* ========================================================================
     5. Contact Form Validation & Email Delivery (informacion@synbios.com.mx)
     ======================================================================== */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const recipient = form.dataset.recipient || 'informacion@synbios.com.mx';
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const interestSelect = document.getElementById('contact-interest');
    const messageInput = document.getElementById('contact-message');
    const submitBtn = document.getElementById('contact-submit');
    const statusBox = document.getElementById('contact-status');

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setFieldError(inputEl, errorId, message) {
      const errorEl = document.getElementById(errorId);
      if (inputEl) {
        inputEl.classList.toggle('is-invalid', Boolean(message));
        inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
      }
      if (errorEl) {
        errorEl.textContent = message || '';
      }
    }

    function showStatus(message, isError = false) {
      if (!statusBox) return;
      statusBox.textContent = message;
      statusBox.classList.toggle('is-error', isError);
      statusBox.hidden = false;
    }

    function validateForm() {
      let valid = true;

      if (!nameInput || !nameInput.value.trim()) {
        setFieldError(nameInput, 'error-contact-name', 'Por favor ingresa tu nombre.');
        valid = false;
      } else {
        setFieldError(nameInput, 'error-contact-name', '');
      }

      if (!emailInput || !emailInput.value.trim()) {
        setFieldError(emailInput, 'error-contact-email', 'Por favor ingresa tu correo electrónico.');
        valid = false;
      } else if (!emailPattern.test(emailInput.value.trim())) {
        setFieldError(emailInput, 'error-contact-email', 'Ingresa un correo electrónico válido.');
        valid = false;
      } else {
        setFieldError(emailInput, 'error-contact-email', '');
      }

      if (!interestSelect || !interestSelect.value) {
        setFieldError(interestSelect, 'error-contact-interest', 'Selecciona un área de interés.');
        valid = false;
      } else {
        setFieldError(interestSelect, 'error-contact-interest', '');
      }

      if (!messageInput || !messageInput.value.trim()) {
        setFieldError(messageInput, 'error-contact-message', 'Por favor escribe tu mensaje.');
        valid = false;
      } else {
        setFieldError(messageInput, 'error-contact-message', '');
      }

      return valid;
    }

    // Clear individual field errors as the user edits values
    [
      [nameInput, 'error-contact-name', 'input'],
      [emailInput, 'error-contact-email', 'input'],
      [interestSelect, 'error-contact-interest', 'change'],
      [messageInput, 'error-contact-message', 'input'],
    ].forEach(([el, errorId, eventName]) => {
      if (!el) return;
      el.addEventListener(eventName, () => setFieldError(el, errorId, ''));
    });

    function openMailtoFallback(payload) {
      const subject = `Contacto Web synBios - ${payload.interes}`;
      const bodyLines = [
        `Nombre: ${payload.nombre}`,
        `Email: ${payload.email}`,
        `Interés: ${payload.interes}`,
        '',
        'Mensaje:',
        payload.mensaje,
      ];
      const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
      window.location.href = mailtoUrl;
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (statusBox) statusBox.hidden = true;

      if (!validateForm()) {
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const payload = {
        nombre: nameInput.value.trim(),
        email: emailInput.value.trim(),
        interes: interestSelect.value,
        mensaje: messageInput.value.trim(),
        _subject: `Nuevo mensaje de contacto - ${interestSelect.value} | synBios`,
      };

      const isHttpProtocol = window.location.protocol === 'http:' || window.location.protocol === 'https:';

      if (!isHttpProtocol) {
        openMailtoFallback(payload);
        showStatus(
          `Se abrió tu aplicación de correo para enviar los datos a ${recipient}.`
        );
        form.reset();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
      }

      try {
        const response = await fetch(`https://formsubmit.co/ajax/${recipient}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error('No se pudo completar el envío automático.');
        }

        showStatus(
          `¡Gracias por contactarnos! Tu mensaje ha sido enviado correctamente a ${recipient}.`
        );
        form.reset();
      } catch (_err) {
        openMailtoFallback(payload);
        showStatus(
          `Se abrió tu cliente de correo para completar el envío a ${recipient}.`
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Enviar';
        }
      }
    });
  }

  /* ========================================================================
     6. Scroll Reveal (Top-to-Bottom Transitions for Headers, Text & Logos)
     ======================================================================== */
  function initScrollReveal() {
    const revealEls = Array.from(document.querySelectorAll('.reveal-down'));
    if (revealEls.length === 0) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    document.documentElement.classList.add('js-reveal-enabled');

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -24px 0px',
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     7. Nuestro Propósito Interactive Expandable Boxes (Somos Page)
     ======================================================================== */
  function initPurposeCards() {
    const cards = Array.from(document.querySelectorAll('[data-purpose-card]'));
    if (cards.length === 0) return;

    cards.forEach((card) => {
      const header = card.querySelector('.purpose-card__header');
      const toggleBtn = card.querySelector('[data-purpose-toggle]');
      const collapse = card.querySelector('.purpose-card__collapse');
      const titleEl = card.querySelector('.purpose-card__title');

      if (!toggleBtn || !collapse) return;

      const titleText = titleEl ? titleEl.textContent.trim() : '';

      function toggleCard() {
        const willExpand = !card.classList.contains('is-expanded');
        card.classList.toggle('is-expanded', willExpand);
        toggleBtn.setAttribute('aria-expanded', String(willExpand));
        toggleBtn.setAttribute(
          'aria-label',
          willExpand
            ? `Ocultar descripción de ${titleText}`
            : `Mostrar descripción de ${titleText}`
        );
        collapse.setAttribute('aria-hidden', String(!willExpand));
      }

      toggleBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleCard();
      });

      if (header) {
        header.addEventListener('click', (event) => {
          if (event.target.closest('[data-purpose-toggle]')) return;
          toggleCard();
        });
      }
    });
  }

  /* ========================================================================
     8. Partners Vertical Timeline (Scroll-Driven Line + Choreographed Reveal)
     ======================================================================== */
  function initPartnersTimeline() {
    const timeline = document.getElementById('partners-timeline');
    const lineFill = document.getElementById('timeline-line-fill');
    if (!timeline || !lineFill) return;

    const items = Array.from(timeline.querySelectorAll('[data-timeline-item]'));
    if (items.length === 0) return;

    if (prefersReducedMotion) {
      lineFill.style.height = '100%';
      items.forEach((item) => item.classList.add('is-active'));
      return;
    }

    document.documentElement.classList.add('js-timeline-enabled');

    let rafPending = false;

    function updateTimelineOnScroll() {
      rafPending = false;

      const timelineRect = timeline.getBoundingClientRect();
      const totalHeight = timelineRect.height;
      if (totalHeight <= 0) return;

      const viewportH = window.innerHeight;
      const triggerY = viewportH * 0.72;
      const atPageBottom =
        window.scrollY + viewportH >= document.documentElement.scrollHeight - 40;

      let filledPx = triggerY - timelineRect.top;
      if (atPageBottom && timelineRect.top < viewportH) {
        filledPx = totalHeight;
      }
      filledPx = Math.max(0, Math.min(totalHeight, filledPx));

      const progressPct = (filledPx / totalHeight) * 100;
      lineFill.style.height = `${progressPct.toFixed(2)}%`;

      items.forEach((item) => {
        if (item.classList.contains('is-active')) return;
        const dot = item.querySelector('.timeline-item__dot');
        const dotRect = dot ? dot.getBoundingClientRect() : item.getBoundingClientRect();
        const dotCenterOffset = dotRect.top - timelineRect.top + dotRect.height / 2;

        if (filledPx >= dotCenterOffset - 12 || atPageBottom) {
          item.classList.add('is-active');
        }
      });
    }

    function requestTimelineUpdate() {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(updateTimelineOnScroll);
    }

    window.addEventListener('scroll', requestTimelineUpdate, { passive: true });
    window.addEventListener('resize', requestTimelineUpdate, { passive: true });

    // Initial evaluation in case timeline is already in view
    updateTimelineOnScroll();
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initSearch();
    initHeroCarousel();
    initBackToTop();
    initContactForm();
    initScrollReveal();
    initPurposeCards();
    initPartnersTimeline();
  });
})();
