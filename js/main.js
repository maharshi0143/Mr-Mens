/* ============================================================
   MR MENS — Premium Men's Fashion Landing Page
   Complete JavaScript Application
   ============================================================ */

(function () {
  'use strict';

  // ============================================================
  // CONFIGURATION
  // ============================================================
  const CONFIG = {
    contactEmail: 'hello@mrmens.in',
    storeName: 'Mr Mens',
    toastDuration: 4000,
    scrollOffset: 80,
    stats: {
      animated: false,
      duration: 1500
    }
  };

  // ============================================================
  // DOM REFS — Cached on init
  // ============================================================
  let DOM = {};

  function cacheDOM () {
    DOM = {
      body: document.body,
      header: document.getElementById('header'),
      nav: document.getElementById('nav'),
      navList: document.getElementById('navList'),
      hamburger: document.getElementById('hamburger'),
      hero: document.getElementById('hero'),
      backToTop: document.getElementById('backToTop'),
      contactForm: document.getElementById('contactForm'),
      formSuccess: document.getElementById('formSuccess'),
      formResetBtn: document.getElementById('formResetBtn'),
      formSubmit: document.getElementById('formSubmit'),
      newsletterForm: document.getElementById('newsletterForm'),
      statNumbers: document.querySelectorAll('.stat-card__number[data-count]'),
      revealEls: document.querySelectorAll('.reveal'),
      navLinks: document.querySelectorAll('.nav__link'),
      sections: document.querySelectorAll('section[id]'),
      topBar: document.getElementById('topBar'),
      topBarClose: document.getElementById('topBarClose'),
      themeToggle: document.getElementById('themeToggle'),
      whatsappBtn: document.querySelector('.whatsapp-btn')
    };
  }

  // ============================================================
  // MODULE 1: HEADER — Scroll Effects
  // ============================================================
  const HeaderModule = {
    init () {
      this.onScroll = this.onScroll.bind(this);
      window.addEventListener('scroll', this.onScroll, { passive: true });
      this.onScroll(); // set initial state
    },

    onScroll () {
      const scrollY = window.scrollY;
      if (scrollY > 60) {
        DOM.header.classList.add('scrolled');
      } else {
        DOM.header.classList.remove('scrolled');
      }
    },

    destroy () {
      window.removeEventListener('scroll', this.onScroll);
    }
  };

  // ============================================================
  // MODULE 2: NAVIGATION — Mobile Toggle + Active Link
  // ============================================================
  const NavModule = {
    init () {
      // Hamburger toggle
      DOM.hamburger.addEventListener('click', this.toggleMenu.bind(this));

      // Close menu on link click
      DOM.navList.addEventListener('click', (e) => {
        const link = e.target.closest('.nav__link');
        if (link) this.closeMenu();
      });

      // Close on escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && DOM.nav.classList.contains('open')) {
          this.closeMenu();
        }
      });

      // Track active section via Intersection Observer
      this.initActiveObserver();
    },

    toggleMenu () {
      DOM.nav.classList.toggle('open');
      DOM.hamburger.classList.toggle('active');
      DOM.hamburger.setAttribute(
        'aria-expanded',
        DOM.nav.classList.contains('open')
      );
      DOM.body.style.overflow = DOM.nav.classList.contains('open')
        ? 'hidden'
        : '';
    },

    closeMenu () {
      DOM.nav.classList.remove('open');
      DOM.hamburger.classList.remove('active');
      DOM.hamburger.setAttribute('aria-expanded', 'false');
      DOM.body.style.overflow = '';
    },

    initActiveObserver () {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute('id');
              DOM.navLinks.forEach((link) => {
                link.classList.toggle(
                  'active',
                  link.getAttribute('href') === '#' + id
                );
              });
            }
          });
        },
        { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
      );

      DOM.sections.forEach((section) => observer.observe(section));
    }
  };

  // ============================================================
  // MODULE 3: SCROLL REVEAL — Intersection Observer Animations
  // ============================================================
  const ScrollRevealModule = {
    init () {
      if (!DOM.revealEls.length) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.1,
          rootMargin: '0px 0px -60px 0px'
        }
      );

      DOM.revealEls.forEach((el) => observer.observe(el));
    }
  };

  // ============================================================
  // MODULE 4: STATS COUNTER — Animated Number Counting
  // ============================================================
  const StatsModule = {
    init () {
      if (!DOM.statNumbers.length) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !entry.target.dataset.animated) {
              entry.target.dataset.animated = 'true';
              this.animateNumber(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );

      DOM.statNumbers.forEach((el) => observer.observe(el));
    },

    animateNumber (el) {
      const target = parseFloat(el.dataset.count);
      const isDecimal = target % 1 !== 0;
      const duration = CONFIG.stats.duration;
      const startTime = performance.now();

      function update (currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = eased * target;

        el.textContent = isDecimal
          ? current.toFixed(1)
          : Math.floor(current);

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          el.textContent = isDecimal
            ? target.toFixed(1)
            : target;
        }
      }

      requestAnimationFrame(update);
    }
  };

  // ============================================================
  // MODULE 5: CONTACT FORM — Validation & Submission
  // ============================================================
  const ContactFormModule = {
    init () {
      if (!DOM.contactForm) return;

      DOM.contactForm.addEventListener('submit', this.handleSubmit.bind(this));
      DOM.formResetBtn.addEventListener('click', this.resetForm.bind(this));

      // Real-time validation on blur
      const inputs = DOM.contactForm.querySelectorAll('input, select, textarea');
      inputs.forEach((input) => {
        input.addEventListener('blur', () => {
          this.validateField(input);
        });
        input.addEventListener('input', () => {
          if (input.classList.contains('error')) {
            this.validateField(input);
          }
        });
      });
    },

    validateField (field) {
      const errorEl = field.parentElement.querySelector('.form-error');
      if (!errorEl) return true;

      let isValid = true;
      let message = '';

      // Clear previous state
      field.classList.remove('error', 'success');

      if (field.hasAttribute('required') && !field.value.trim()) {
        isValid = false;
        message = 'This field is required';
      } else if (field.type === 'email' && field.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value.trim())) {
          isValid = false;
          message = 'Please enter a valid email address';
        }
      } else if (field.type === 'tel' && field.value.trim()) {
        const phoneRegex = /^[\+\d\s\-\(\)]{7,20}$/;
        if (!phoneRegex.test(field.value.trim())) {
          isValid = false;
          message = 'Please enter a valid phone number';
        }
      }

      errorEl.textContent = message;
      field.classList.add(isValid ? 'success' : 'error');
      return isValid;
    },

    validateForm () {
      const fields = DOM.contactForm.querySelectorAll('input, select, textarea');
      let isFormValid = true;

      fields.forEach((field) => {
        if (!this.validateField(field)) {
          isFormValid = false;
        }
      });

      return isFormValid;
    },

    handleSubmit (e) {
      e.preventDefault();

      if (!this.validateForm()) {
        // Scroll to first error
        const firstError = DOM.contactForm.querySelector('.error');
        if (firstError) {
          firstError.focus();
        }
        ToastModule.show('Please fix the errors before submitting.', 'error');
        return;
      }

      // Show loading state
      DOM.formSubmit.classList.add('btn--loading');
      DOM.formSubmit.disabled = true;

      // Collect form data
      const formData = new FormData(DOM.contactForm);
      const data = {};
      formData.forEach((value, key) => { data[key] = value; });
      data.timestamp = new Date().toISOString();

      // Simulate API call (stores locally + shows success)
      this.submitForm(data);
    },

    submitForm (data) {
      const delay = 300 + Math.random() * 500;

      setTimeout(() => {
        this.saveToLocalStorage(data);

        DOM.formSubmit.classList.remove('btn--loading');
        DOM.formSubmit.disabled = false;

        DOM.contactForm.style.display = 'none';
        DOM.formSuccess.classList.add('show');

        this.sendToWhatsApp(data);

        ToastModule.show('Message sent successfully! We\'ll be in touch soon.', 'success');
      }, delay);
    },

    sendToWhatsApp (data) {
      const msg =
        `*New Inquiry from MR. MEN'S Website*%0A%0A` +
        `*Name:* ${encodeURIComponent(data.name)}%0A` +
        `*Email:* ${encodeURIComponent(data.email)}%0A` +
        `*Phone:* ${data.phone ? encodeURIComponent(data.phone) : 'Not provided'}%0A` +
        `*Subject:* ${encodeURIComponent(data.subject)}%0A` +
        `*Message:* ${encodeURIComponent(data.message)}`;

      window.open(`https://wa.me/916281979263?text=${msg}`, '_blank');
    },

    saveToLocalStorage (data) {
      try {
        const existing = JSON.parse(
          localStorage.getItem('mrmens_inquiries') || '[]'
        );
        existing.push(data);
        localStorage.setItem('mrmens_inquiries', JSON.stringify(existing));
      } catch (err) {
        console.warn('Could not save to localStorage:', err);
      }
    },

    resetForm () {
      DOM.contactForm.reset();
      DOM.contactForm.style.display = 'flex';
      DOM.formSuccess.classList.remove('show');

      // Clear validation states
      DOM.contactForm.querySelectorAll('input, select, textarea').forEach((el) => {
        el.classList.remove('error', 'success');
      });
      DOM.contactForm.querySelectorAll('.form-error').forEach((el) => {
        el.textContent = '';
      });
    }
  };

  // ============================================================
  // MODULE 6: NEWSLETTER FORM
  // ============================================================
  const NewsletterModule = {
    init () {
      if (!DOM.newsletterForm) return;

      DOM.newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = DOM.newsletterForm.querySelector('input');
        const email = input.value.trim();

        if (!email) {
          ToastModule.show('Please enter your email address.', 'error');
          return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          ToastModule.show('Please enter a valid email address.', 'error');
          return;
        }

        // Store subscriber
        try {
          const subs = JSON.parse(
            localStorage.getItem('mrmens_subscribers') || '[]'
          );
          subs.push({ email, timestamp: new Date().toISOString() });
          localStorage.setItem('mrmens_subscribers', JSON.stringify(subs));
        } catch (err) {
          console.warn('Could not save subscriber:', err);
        }

        input.value = '';
        ToastModule.show('Thanks for subscribing! Stay tuned for updates.', 'success');
      });
    }
  };

  // ============================================================
  // MODULE 7: BACK TO TOP BUTTON
  // ============================================================
  const BackToTopModule = {
    init () {
      if (!DOM.backToTop) return;

      window.addEventListener('scroll', () => {
        DOM.backToTop.classList.toggle('show', window.scrollY > 500);
      }, { passive: true });

      DOM.backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  };

  // ============================================================
  // MODULE 8: TOAST NOTIFICATIONS
  // ============================================================
  const ToastModule = {
    show (message, type) {
      // Remove existing toast
      const existing = document.querySelector('.toast');
      if (existing) existing.remove();

      const toast = document.createElement('div');
      toast.className = `toast toast--${type}`;
      toast.setAttribute('role', 'alert');
      toast.textContent = message;
      document.body.appendChild(toast);

      // Trigger animation
      requestAnimationFrame(() => {
        toast.classList.add('show');
      });

      // Auto remove
      setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
      }, CONFIG.toastDuration);
    }
  };

  // ============================================================
  // MODULE 9: CLICK RIPPLE EFFECT
  // ============================================================
  const RippleModule = {
    init () {
      document.addEventListener('click', this.createRipple.bind(this));
      document.addEventListener('touchstart', this.createTouchRipple.bind(this), { passive: true });
    },

    createRipple (e) {
      this.spawn(e.clientX, e.clientY);
    },

    createTouchRipple (e) {
      if (!e.touches.length) return;
      this.spawn(e.touches[0].clientX, e.touches[0].clientY);
    },

    spawn (x, y) {
      const colors = ['#c9a84c', '#f5e6b8', '#ffffff', '#ffd700'];
      for (let i = 0; i < 8; i++) {
        const spark = document.createElement('div');
        spark.className = 'spark';
        const size = 4 + Math.random() * 6;
        const angle = (Math.PI * 2 / 8) * i + (Math.random() - 0.5) * 0.5;
        const dist = 30 + Math.random() * 50;
        spark.style.width = size + 'px';
        spark.style.height = size + 'px';
        spark.style.background = colors[Math.floor(Math.random() * colors.length)];
        spark.style.left = (x - size / 2) + 'px';
        spark.style.top = (y - size / 2) + 'px';
        spark.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
        spark.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
        document.body.appendChild(spark);
        setTimeout(() => spark.remove(), 600);
      }
    }
  };

  // ============================================================
  // MODULE 10: TOP BAR — Close button
  // ============================================================
  const TopBarModule = {
    init () {
      if (!DOM.topBarClose || !DOM.topBar) return;
      DOM.body.classList.add('top-bar-visible');
      DOM.topBarClose.addEventListener('click', () => {
        DOM.topBar.classList.add('hidden');
        DOM.body.classList.remove('top-bar-visible');
      });
    }
  };

  // ============================================================
  // MODULE 11: THEME TOGGLE — Dark/Light mode
  // ============================================================
  const ThemeModule = {
    init () {
      if (!DOM.themeToggle) return;
      DOM.themeToggle.addEventListener('click', this.toggle.bind(this));
      this.applyTheme();
    },

    toggle () {
      const current = localStorage.getItem('mrmens_theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      localStorage.setItem('mrmens_theme', next);
      this.applyTheme();
    },

    applyTheme () {
      const theme = localStorage.getItem('mrmens_theme') || 'light';
      DOM.body.setAttribute('data-theme', theme);
      const icon = DOM.themeToggle.querySelector('i');
      if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
      }
    }
  };

  // ============================================================
  // MODULE 12: INSTAGRAM DEEP LINK — App redirect on mobile
  // ============================================================
  const InstagramModule = {
    init () {
      const btn = document.getElementById('instagramBtn');
      if (!btn) return;
      const isMobile = /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      if (!isMobile) return;

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const appUrl = 'instagram://user?username=mr.mens.kld';
        const webUrl = 'https://www.instagram.com/mr.mens.kld/';
        const start = Date.now();

        window.location.href = appUrl;

        setTimeout(() => {
          if (Date.now() - start < 1200) {
            window.location.href = webUrl;
          }
        }, 800);
      });
    }
  };

  // ============================================================
  // INIT — Bootstrap the application
  // ============================================================
  function init () {
    cacheDOM();

    // Init all modules
    HeaderModule.init();
    NavModule.init();
    ScrollRevealModule.init();
    StatsModule.init();
    ContactFormModule.init();
    NewsletterModule.init();
    BackToTopModule.init();
    RippleModule.init();
    TopBarModule.init();
    ThemeModule.init();
    InstagramModule.init();

    console.log(`%c ${CONFIG.storeName} `, 'background:#c9a84c;color:#1a1a2e;font-weight:bold;padding:4px 8px;border-radius:4px;font-size:14px;');
    console.log('Landing page initialized successfully.');
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
