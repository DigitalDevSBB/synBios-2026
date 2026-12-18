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

  /**
   * Strip limited inline formatting tags (<em>, <sub>, <sup>) for plain-text contexts
   * such as <meta name="description"> and catalog search indexing.
   */
  function stripInlineTags(value) {
    return String(value || '').replace(/<\/?(?:em|sub|sup)>/gi, '');
  }

  /**
   * Safely append text containing limited inline tags (<em>, <sub>, <sup>)
   * using DOM nodes without raw innerHTML injection.
   */
  function appendFormattedText(parentEl, rawText) {
    const text = String(rawText || '');
    const tokenPattern = /<(em|sub|sup)>([\s\S]*?)<\/\1>/gi;
    let lastIndex = 0;
    let match;

    while ((match = tokenPattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parentEl.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const tagEl = document.createElement(match[1].toLowerCase());
      tagEl.textContent = match[2];
      parentEl.appendChild(tagEl);
      lastIndex = tokenPattern.lastIndex;
    }

    if (lastIndex < text.length) {
      parentEl.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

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

    function normalizeText(value) {
      return stripInlineTags(value)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    }

    function handleSearchSubmit(query) {
      const trimmed = query.trim();
      if (!trimmed) return;

      // Custom event hook for future site-wide search indexing
      document.dispatchEvent(
        new CustomEvent('synbios:search', { detail: { query: trimmed } })
      );

      if (window.SYNBIOS_CATALOG && Array.isArray(window.SYNBIOS_CATALOG.products)) {
        const needle = normalizeText(trimmed);
        const match = window.SYNBIOS_CATALOG.products.find((item) => {
          const haystack = normalizeText(
            `${item.producto} ${item.especie_pagina} ${item.tipo_producto} ${item.fabricante} ${item.descripcion_banner} ${item.descripcion_resto}`
          );
          return haystack.includes(needle);
        });

        if (match) {
          window.location.href = `producto.html?id=${encodeURIComponent(match.id_slug)}`;
          return;
        }
      }

      showFeedback(`No encontramos resultados para "${trimmed}" en el catálogo actual.`);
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
      if (link.tagName === 'A') {
        link.addEventListener('click', () => {
          setActiveLink(link);
        });
      }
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
      const dropdown = item.querySelector('.navbar__dropdown');
      if (!trigger) return;

      trigger.addEventListener('click', (event) => {
        event.stopPropagation();
        const isOpen = item.classList.contains('is-open');
        closeAllDropdowns(item);
        if (!isOpen && dropdown && typeof dropdown._resetMegaMenu === 'function') {
          dropdown._resetMegaMenu();
        }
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
     9. 3-Column Cascading Mega-Menus (Especies, Productos, Fabricantes)
     ======================================================================== */
  function initCatalogMenus() {
    if (!window.SYNBIOS_CATALOG || !Array.isArray(window.SYNBIOS_CATALOG.products)) {
      return;
    }

    const { products, MENU_MASTER, COMING_SOON = [] } = window.SYNBIOS_CATALOG;
    const currentSlug = new URLSearchParams(window.location.search).get('id') || '';
    const currentProduct = currentSlug
      ? products.find((item) => item.id_slug === currentSlug) || null
      : null;

    function buildThreeColMegaMenu(container, config) {
      if (!container) return;

      const col1Items = config.getCol1Items();
      let selected1 = '';
      let selected2 = '';

      container.innerHTML = '';
      const wrapperLi = document.createElement('li');
      wrapperLi.setAttribute('role', 'none');

      const grid = document.createElement('div');
      grid.className = 'megamenu__grid';

      const col1 = document.createElement('div');
      col1.className = 'megamenu__col';
      const col2 = document.createElement('div');
      col2.className = 'megamenu__col';
      const col3 = document.createElement('div');
      col3.className = 'megamenu__col';

      grid.appendChild(col1);
      grid.appendChild(col2);
      grid.appendChild(col3);
      wrapperLi.appendChild(grid);
      container.appendChild(wrapperLi);

      function addColLabel(colEl, text) {
        const label = document.createElement('span');
        label.className = 'megamenu__col-label';
        label.textContent = text;
        colEl.appendChild(label);
      }

      function renderCol3() {
        col3.innerHTML = '';
        addColLabel(col3, config.colLabels[2]);

        if (!selected1 || !selected2) return;

        const links = config.getCol3Links(selected1, selected2);
        if (links.length === 0) {
          const empty = document.createElement('span');
          empty.className = 'megamenu__empty';
          empty.textContent = 'Próximamente';
          col3.appendChild(empty);
          return;
        }

        links.forEach((linkInfo) => {
          if (linkInfo.comingSoon) {
            const item = document.createElement('span');
            item.className = 'megamenu__coming-soon';
            item.setAttribute('aria-disabled', 'true');
            const labelSpan = document.createElement('span');
            labelSpan.textContent = linkInfo.label;
            const badge = document.createElement('span');
            badge.className = 'megamenu__badge';
            badge.textContent = 'Próximamente';
            item.appendChild(labelSpan);
            item.appendChild(badge);
            col3.appendChild(item);
            return;
          }
          const a = document.createElement('a');
          a.setAttribute('role', 'menuitem');
          a.className = 'megamenu__link';
          a.href = linkInfo.href;
          a.textContent = linkInfo.label;
          col3.appendChild(a);
        });
      }

      function renderCol2() {
        col2.innerHTML = '';
        addColLabel(col2, config.colLabels[1]);

        if (!selected1) {
          selected2 = '';
          renderCol3();
          return;
        }

        const col2Items = config.getCol2Items(selected1);
        if (col2Items.length === 0) {
          selected2 = '';
          const empty = document.createElement('span');
          empty.className = 'megamenu__empty';
          empty.textContent = 'Próximamente';
          col2.appendChild(empty);
          renderCol3();
          return;
        }

        col2Items.forEach((entry) => {
          const value = typeof entry === 'string' ? entry : entry.value;
          const isComingSoon = typeof entry === 'object' && entry !== null && Boolean(entry.comingSoon);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'megamenu__item';
          btn.dataset.value = value;
          if (isComingSoon) {
            const labelSpan = document.createElement('span');
            labelSpan.className = 'megamenu__item-label';
            labelSpan.textContent = value;
            const badge = document.createElement('span');
            badge.className = 'megamenu__badge';
            badge.textContent = 'Próximamente';
            btn.appendChild(labelSpan);
            btn.appendChild(badge);
          } else {
            btn.textContent = value;
          }
          if (value === selected2) btn.classList.add('is-selected');

          const selectCol2 = (event) => {
            if (event) event.stopPropagation();
            if (selected2 === value) return;
            selected2 = value;
            col2.querySelectorAll('.megamenu__item').forEach((el) => {
              el.classList.toggle('is-selected', el.dataset.value === selected2);
            });
            renderCol3();
          };

          btn.addEventListener('click', selectCol2);
          btn.addEventListener('mouseenter', () => {
            if (window.innerWidth > BREAKPOINT_MOBILE) selectCol2();
          });
          btn.addEventListener('focus', selectCol2);

          col2.appendChild(btn);
        });

        renderCol3();
      }

      function renderCol1() {
        col1.innerHTML = '';
        addColLabel(col1, config.colLabels[0]);

        col1Items.forEach((value) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'megamenu__item';
          btn.textContent = value;
          if (value === selected1) btn.classList.add('is-selected');

          const selectCol1 = (event) => {
            if (event) event.stopPropagation();
            if (selected1 === value) return;
            selected1 = value;
            selected2 = '';
            col1.querySelectorAll('.megamenu__item').forEach((el) => {
              el.classList.toggle('is-selected', el.textContent === selected1);
            });
            renderCol2();
          };

          btn.addEventListener('click', selectCol1);
          btn.addEventListener('mouseenter', () => {
            if (window.innerWidth > BREAKPOINT_MOBILE) selectCol1();
          });
          btn.addEventListener('focus', selectCol1);

          col1.appendChild(btn);
        });

        renderCol2();
      }

      container._resetMegaMenu = () => {
        selected1 = '';
        selected2 = '';
        renderCol1();
      };

      renderCol1();
    }

    // Helper: merge master order with any additional values found in catalog rows
    function mergeOrdered(masterList, dynamicValues) {
      const seen = new Set(masterList);
      const merged = [...masterList];
      dynamicValues.forEach((v) => {
        if (v && !seen.has(v)) {
          seen.add(v);
          merged.push(v);
        }
      });
      return merged;
    }

    const getSpeciesGroup = (p) => p.grupo_especie || p.especie_pagina;

    // 1. Especies Mega-Menu: Especies (grupo) -> Subespecies -> Productos
    buildThreeColMegaMenu(document.getElementById('dropdown-especies'), {
      colLabels: ['Especies', 'Subespecies', 'Productos'],
      defaultCol1: currentProduct ? getSpeciesGroup(currentProduct) : 'Aves',
      getCol1Items() {
        return mergeOrdered(
          MENU_MASTER.especies,
          products.map(getSpeciesGroup)
        );
      },
      getCol2Items(selectedGroup) {
        const subSet = new Set();
        products
          .filter((p) => getSpeciesGroup(p) === selectedGroup)
          .forEach((p) => {
            const subs =
              Array.isArray(p.subespecies) && p.subespecies.length > 0
                ? p.subespecies
                : [p.especie_pagina];
            subs.forEach((s) => subSet.add(s));
          });
        COMING_SOON
          .filter((item) => item.grupo_especie === selectedGroup)
          .forEach((item) => {
            (item.subespecies || []).forEach((s) => subSet.add(s));
          });
        return Array.from(subSet);
      },
      getCol3Links(selectedGroup, selectedSub) {
        const seen = new Set();
        const activeLinks = products
          .filter((p) => {
            if (getSpeciesGroup(p) !== selectedGroup) return false;
            const subs =
              Array.isArray(p.subespecies) && p.subespecies.length > 0
                ? p.subespecies
                : [p.especie_pagina];
            return subs.includes(selectedSub);
          })
          .filter((p) => {
            if (seen.has(p.id_slug)) return false;
            seen.add(p.id_slug);
            return true;
          })
          .map((p) => ({
            label: p.producto,
            href: `producto.html?id=${encodeURIComponent(p.id_slug)}`,
            slug: p.id_slug,
          }));
        const upcomingLinks = COMING_SOON
          .filter(
            (item) =>
              item.grupo_especie === selectedGroup &&
              Array.isArray(item.subespecies) &&
              item.subespecies.includes(selectedSub)
          )
          .map((item) => ({
            label: item.producto,
            comingSoon: true,
          }));
        return [...activeLinks, ...upcomingLinks];
      },
    });

    // 2. Productos Mega-Menu: Categoría (Tipo_producto) -> Especies -> Productos
    buildThreeColMegaMenu(document.getElementById('dropdown-productos'), {
      colLabels: ['Categorías', 'Especies', 'Productos'],
      defaultCol1: currentProduct ? currentProduct.tipo_producto : 'Prebióticos',
      getCol1Items() {
        return mergeOrdered(
          MENU_MASTER.tipos_producto,
          products.map((p) => p.tipo_producto)
        );
      },
      getCol2Items(selectedType) {
        const matchingGroups = new Set(
          products
            .filter((p) => p.tipo_producto === selectedType)
            .map(getSpeciesGroup)
        );
        COMING_SOON
          .filter((item) => item.tipo_producto === selectedType)
          .forEach((item) => matchingGroups.add(item.grupo_especie));
        return mergeOrdered(
          MENU_MASTER.especies,
          Array.from(matchingGroups)
        ).filter((sp) => matchingGroups.has(sp));
      },
      getCol3Links(selectedType, selectedGroup) {
        const matches = products.filter(
          (p) =>
            p.tipo_producto === selectedType && getSpeciesGroup(p) === selectedGroup
        );
        const countsByProduct = new Map();
        matches.forEach((p) => {
          countsByProduct.set(p.producto, (countsByProduct.get(p.producto) || 0) + 1);
        });
        const activeLinks = matches.map((p) => ({
          label:
            countsByProduct.get(p.producto) > 1
              ? `${p.producto} · ${p.especie_pagina}`
              : p.producto,
          href: `producto.html?id=${encodeURIComponent(p.id_slug)}`,
          slug: p.id_slug,
        }));
        const upcomingLinks = COMING_SOON
          .filter(
            (item) =>
              item.tipo_producto === selectedType &&
              item.grupo_especie === selectedGroup
          )
          .map((item) => ({
            label: item.producto,
            comingSoon: true,
          }));
        return [...activeLinks, ...upcomingLinks];
      },
    });

    // 3. Fabricantes Mega-Menu: Fabricantes -> Productos -> Especies
    buildThreeColMegaMenu(document.getElementById('dropdown-fabricantes'), {
      colLabels: ['Fabricantes', 'Productos', 'Especies'],
      defaultCol1: currentProduct ? currentProduct.fabricante : 'Arm & Hammer',
      getCol1Items() {
        return mergeOrdered(
          MENU_MASTER.fabricantes,
          products.map((p) => p.fabricante)
        );
      },
      getCol2Items(selectedBrand) {
        const prodSet = new Set();
        products
          .filter((p) => p.fabricante === selectedBrand)
          .forEach((p) => prodSet.add(p.producto));
        const items = Array.from(prodSet);
        COMING_SOON
          .filter((item) => item.fabricante === selectedBrand && !prodSet.has(item.producto))
          .forEach((item) => {
            items.push({ value: item.producto, comingSoon: true });
          });
        return items;
      },
      getCol3Links(selectedBrand, selectedProduct) {
        return products
          .filter(
            (p) =>
              p.fabricante === selectedBrand && p.producto === selectedProduct
          )
          .map((p) => ({
            label: p.especie_pagina,
            href: `producto.html?id=${encodeURIComponent(p.id_slug)}`,
            slug: p.id_slug,
          }));
      },
    });
  }

  /* ========================================================================
     10. Product Detail Page Renderer & Lead-Gated Downloads (Conoce más)
     ======================================================================== */
  function initProductPage() {
    const productPageRoot = document.querySelector('[data-product-page]');
    if (!productPageRoot || !window.SYNBIOS_CATALOG) return;

    const LEAD_STORAGE_KEY = 'synbios_lead_unlocked_v1';
    const params = new URLSearchParams(window.location.search);
    const requestedSlug = params.get('id') || 'a-max-ultra-aves';
    const product = window.SYNBIOS_CATALOG.getBySlug(requestedSlug);

    if (!product) return;

    // Update page title & meta description
    document.title = `${product.producto} - ${product.especie_pagina} | synBios`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        stripInlineTags(`${product.descripcion_lead}${product.descripcion_resto}`)
      );
    }

    // 1. Species Banner with graceful fallback chain
    const bannerImg = document.getElementById('product-banner-img');
    if (bannerImg) {
      bannerImg.alt = `${product.producto} para ${product.especie_pagina}`;
      bannerImg.classList.remove('is-hidden');

      let triedFallback = false;
      bannerImg.onerror = () => {
        if (!triedFallback && product.banner_fallback) {
          triedFallback = true;
          bannerImg.src = product.banner_fallback;
        } else {
          bannerImg.classList.add('is-hidden');
        }
      };

      bannerImg.src = product.banner_especie;
    }

    // 2. Blue Banner Header
    const speciesTagEl = document.getElementById('product-species-tag');
    const bannerDescEl = document.getElementById('product-banner-desc');
    if (speciesTagEl) speciesTagEl.textContent = product.especie_pagina;
    if (bannerDescEl) bannerDescEl.textContent = product.descripcion_banner;

    // 3. Product Logo (or crisp typographic wordmark if dedicated product logo not uploaded yet) & Description
    const productLogoEl = document.getElementById('product-logo-img');
    const productWordmarkEl = document.getElementById('product-wordmark');
    const productDescWrap = document.getElementById('product-description-wrap');

    if (productLogoEl && productWordmarkEl) {
      if (product.logo_producto) {
        productLogoEl.hidden = false;
        productWordmarkEl.hidden = true;
        productLogoEl.src = product.logo_producto;
        productLogoEl.alt = product.producto;
        productLogoEl.onerror = () => {
          productLogoEl.hidden = true;
          productWordmarkEl.textContent = product.producto;
          productWordmarkEl.hidden = false;
        };
      } else {
        productLogoEl.hidden = true;
        productWordmarkEl.textContent = product.producto;
        productWordmarkEl.hidden = false;
      }
    }

    if (productDescWrap) {
      productDescWrap.innerHTML = '';
      const paragraphs = (product.descripcion_resto || '').split(/\n\s*\n/);
      paragraphs.forEach((paraText, index) => {
        const pEl = document.createElement('p');
        pEl.className = 'product-sheet__description';
        if (index === 0 && product.descripcion_lead) {
          const strong = document.createElement('strong');
          strong.textContent = product.descripcion_lead;
          pEl.appendChild(strong);
          appendFormattedText(pEl, paraText);
        } else {
          appendFormattedText(pEl, paraText.trim());
        }
        productDescWrap.appendChild(pEl);
      });
    }

    // 4. Manufacturer Logo
    const manufacturerLogoEl = document.getElementById('manufacturer-logo-img');
    if (manufacturerLogoEl && product.logo_fabricante) {
      manufacturerLogoEl.src = product.logo_fabricante;
      manufacturerLogoEl.alt = product.fabricante;
    }

    // 5. Uso y Dosificación Table + Precaución (hide cleanly for non-dosed items like physical covers)
    const dosageBlockEl = document.getElementById('dosage-block');
    const unitHeaderEl = document.getElementById('dosage-unit-header');
    const tableBodyEl = document.getElementById('dosage-table-body');
    const cautionEl = document.getElementById('dosage-caution');
    const hasDosageRows =
      Array.isArray(product.uso_dosificacion) && product.uso_dosificacion.length > 0;

    if (dosageBlockEl) {
      dosageBlockEl.hidden = !hasDosageRows;
    }
    if (hasDosageRows) {
      if (unitHeaderEl) unitHeaderEl.textContent = product.unidad_dosificacion;
      if (tableBodyEl) {
        tableBodyEl.innerHTML = '';
        product.uso_dosificacion.forEach((row) => {
          const tr = document.createElement('tr');
          const tdSpecies = document.createElement('td');
          tdSpecies.textContent = row.especie;
          const tdDose = document.createElement('td');
          appendFormattedText(tdDose, row.dosis);
          tr.appendChild(tdSpecies);
          tr.appendChild(tdDose);
          tableBodyEl.appendChild(tr);
        });
      }
    }
    if (cautionEl) {
      if (product.precaucion) {
        cautionEl.textContent = product.precaucion;
        cautionEl.hidden = false;
      } else {
        cautionEl.hidden = true;
      }
    }

    // 6. Presentaciones
    const presentationsEl = document.getElementById('product-presentations');
    if (presentationsEl) presentationsEl.textContent = product.presentaciones;

    // 7. Sibling Species Switcher
    const speciesNav = document.getElementById('product-species-nav');
    const speciesNavLabel = document.getElementById('product-species-nav-label');
    const speciesLinksWrap = document.getElementById('product-species-links');
    const siblings = window.SYNBIOS_CATALOG.getSiblingSpecies(product.producto);

    if (speciesNav && speciesLinksWrap) {
      if (siblings.length <= 1) {
        speciesNav.hidden = true;
        if (speciesNavLabel) speciesNavLabel.textContent = '';
        speciesLinksWrap.innerHTML = '';
      } else {
        speciesNav.hidden = false;
        if (speciesNavLabel) {
          speciesNavLabel.textContent = `Ver ${product.producto} por especie:`;
        }
        speciesLinksWrap.innerHTML = '';
        siblings.forEach((item) => {
          const a = document.createElement('a');
          a.href = `producto.html?id=${encodeURIComponent(item.id_slug)}`;
          a.className = 'product-species-chip';
          a.textContent = item.especie_pagina;
          if (item.id_slug === product.id_slug) {
            a.classList.add('is-active');
            a.setAttribute('aria-current', 'page');
          }
          speciesLinksWrap.appendChild(a);
        });
      }
    }

    // 8. Conoce más: Lead Capture Modal + Gated PDF Downloads
    const docsListEl = document.getElementById('product-docs-list');
    const openModalBtn = document.getElementById('open-lead-modal');
    const docsStatusEl = document.getElementById('product-docs-status');

    const modalEl = document.getElementById('lead-modal');
    const modalContextEl = document.getElementById('lead-modal-product-context');
    const modalFormView = document.getElementById('lead-form-view');
    const modalDownloadsView = document.getElementById('lead-downloads-view');
    const modalDownloadsList = document.getElementById('lead-downloads-list');
    const modalUnlockedProd = document.getElementById('lead-unlocked-product');
    const leadForm = document.getElementById('lead-capture-form');
    const leadSubmitBtn = document.getElementById('lead-submit');

    function isLeadUnlocked() {
      try {
        return Boolean(window.localStorage.getItem(LEAD_STORAGE_KEY));
      } catch (_err) {
        return false;
      }
    }

    function markLeadUnlocked(leadData) {
      try {
        window.localStorage.setItem(
          LEAD_STORAGE_KEY,
          JSON.stringify({
            email: leadData.email,
            perfil: leadData.perfil,
            unlockedAt: new Date().toISOString(),
          })
        );
      } catch (_err) {
        // Ignore storage errors in private browsing modes
      }
    }

    const hasDocs = Array.isArray(product.documentos) && product.documentos.length > 0;
    const defaultDocLabels = ['Hoja de Producto', 'Hoja de Seguridad', 'Hoja Técnica'];

    function renderInlineDocs() {
      if (!docsListEl) return;
      const unlocked = isLeadUnlocked();
      docsListEl.innerHTML = '';

      if (hasDocs) {
        product.documentos.forEach((doc) => {
          const li = document.createElement('li');
          if (unlocked) {
            const a = document.createElement('a');
            a.href = doc.file;
            a.download = doc.filename;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.className = 'product-docs__download-link';
            a.textContent = `${doc.label} (PDF)`;
            li.appendChild(a);
          } else {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'product-docs__item-trigger';
            btn.textContent = doc.label;
            btn.addEventListener('click', () => openLeadModal());
            li.appendChild(btn);
          }
          docsListEl.appendChild(li);
        });

        if (openModalBtn) {
          openModalBtn.textContent = unlocked ? 'Ver descargas' : 'Descarga aquí';
        }
        if (docsStatusEl) {
          docsStatusEl.textContent = 'Documentos desbloqueados. Haz clic en cualquiera para descargar.';
          docsStatusEl.hidden = !unlocked;
        }
      } else {
        defaultDocLabels.forEach((label) => {
          const li = document.createElement('li');
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'product-docs__item-trigger';
          btn.textContent = label;
          btn.addEventListener('click', () => openLeadModal());
          li.appendChild(btn);
          docsListEl.appendChild(li);
        });

        if (openModalBtn) {
          openModalBtn.textContent = 'Solicitar fichas';
        }
        if (docsStatusEl) {
          docsStatusEl.hidden = true;
        }
      }
    }

    function renderModalDownloads() {
      if (!modalDownloadsList) return;
      modalDownloadsList.innerHTML = '';
      const successMsgEl = document.getElementById('lead-success-msg');

      if (hasDocs) {
        if (successMsgEl) {
          successMsgEl.innerHTML = `¡Gracias! Tus datos fueron registrados. Ya puedes descargar la documentación disponible de <strong>${product.producto} (${product.especie_pagina})</strong>:`;
        }
        product.documentos.forEach((doc) => {
          const li = document.createElement('li');
          li.className = 'lead-downloads__item';

          const meta = document.createElement('div');
          meta.className = 'lead-downloads__meta';

          const label = document.createElement('span');
          label.className = 'lead-downloads__label';
          label.textContent = doc.label;

          const fileSpan = document.createElement('span');
          fileSpan.className = 'lead-downloads__file';
          fileSpan.textContent = doc.filename;

          meta.appendChild(label);
          meta.appendChild(fileSpan);

          const link = document.createElement('a');
          link.href = doc.file;
          link.download = doc.filename;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.className = 'lead-downloads__btn';
          link.textContent = 'Descargar PDF';

          li.appendChild(meta);
          li.appendChild(link);
          modalDownloadsList.appendChild(li);
        });
      } else if (successMsgEl) {
        successMsgEl.innerHTML = `¡Gracias! Recibimos tu solicitud para <strong>${product.producto} (${product.especie_pagina})</strong>. Nuestro equipo te enviará las fichas técnicas directamente a tu correo electrónico.`;
      }
    }

    function openLeadModal() {
      if (!modalEl) return;
      if (modalContextEl) {
        modalContextEl.textContent = `${product.producto} · ${product.especie_pagina}`;
      }

      const unlocked = hasDocs && isLeadUnlocked();
      if (modalFormView) modalFormView.hidden = unlocked;
      if (modalDownloadsView) modalDownloadsView.hidden = !unlocked;
      if (unlocked) renderModalDownloads();

      modalEl.hidden = false;
      document.body.style.overflow = 'hidden';

      if (!unlocked) {
        const firstInput = document.getElementById('lead-email');
        if (firstInput) window.setTimeout(() => firstInput.focus(), 60);
      }
    }

    function closeLeadModal() {
      if (!modalEl) return;
      modalEl.hidden = true;
      document.body.style.overflow = '';
    }

    if (openModalBtn) {
      openModalBtn.addEventListener('click', openLeadModal);
    }

    if (modalEl) {
      modalEl.querySelectorAll('[data-close-lead-modal]').forEach((el) => {
        el.addEventListener('click', closeLeadModal);
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !modalEl.hidden) {
          closeLeadModal();
        }
      });
    }

    if (leadForm) {
      const emailInput = document.getElementById('lead-email');
      const roleSelect = document.getElementById('lead-role');
      const recipient = leadForm.dataset.recipient || 'informacion@synbios.com.mx';
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      function setLeadError(inputEl, errorId, message) {
        const errorEl = document.getElementById(errorId);
        if (inputEl) {
          inputEl.classList.toggle('is-invalid', Boolean(message));
          inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
        }
        if (errorEl) errorEl.textContent = message || '';
      }

      [
        [emailInput, 'error-lead-email', 'input'],
        [roleSelect, 'error-lead-role', 'change'],
      ].forEach(([el, errId, evt]) => {
        if (!el) return;
        el.addEventListener(evt, () => setLeadError(el, errId, ''));
      });

      leadForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        let valid = true;

        if (!emailInput || !emailInput.value.trim()) {
          setLeadError(emailInput, 'error-lead-email', 'Ingresa tu correo electrónico.');
          valid = false;
        } else if (!emailPattern.test(emailInput.value.trim())) {
          setLeadError(emailInput, 'error-lead-email', 'Ingresa un correo electrónico válido.');
          valid = false;
        }

        if (!roleSelect || !roleSelect.value) {
          setLeadError(roleSelect, 'error-lead-role', 'Selecciona tu perfil.');
          valid = false;
        }

        if (!valid) {
          const firstInvalid = leadForm.querySelector('.is-invalid');
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        const payload = {
          email: emailInput.value.trim(),
          perfil: roleSelect.value,
          producto: product.producto,
          especie: product.especie_pagina,
          fabricante: product.fabricante,
          origen: window.location.href,
          _subject: `Nuevo Lead Descarga PDF - ${product.producto} (${product.especie_pagina}) | synBios`,
          _template: 'table',
        };

        if (leadSubmitBtn) {
          leadSubmitBtn.disabled = true;
          leadSubmitBtn.textContent = 'Habilitando descargas...';
        }

        // Send lead to synBios asynchronously when hosted over HTTP/HTTPS
        const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
        if (isHttp) {
          try {
            await fetch(`https://formsubmit.co/ajax/${recipient}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
              body: JSON.stringify(payload),
            });
          } catch (_err) {
            // Do not block the visitor from accessing PDFs if network delivery fails
          }
        }

        // Emit custom event hook for future CRM / analytics integration
        document.dispatchEvent(new CustomEvent('synbios:lead', { detail: payload }));

        markLeadUnlocked(payload);
        renderInlineDocs();
        renderModalDownloads();

        if (modalFormView) modalFormView.hidden = true;
        if (modalDownloadsView) modalDownloadsView.hidden = false;

        if (leadSubmitBtn) {
          leadSubmitBtn.disabled = false;
          leadSubmitBtn.textContent = 'Desbloquear descargas';
        }
      });
    }

    renderInlineDocs();
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initCatalogMenus();
    initNavigation();
    initSearch();
    initHeroCarousel();
    initBackToTop();
    initContactForm();
    initScrollReveal();
    initPurposeCards();
    initPartnersTimeline();
    initProductPage();
  });
})();
