/* ==========================================================================
   EDITORIAL PERSONAL SITE SCRIPT - JORGE CONTRERAS
   ========================================================================== */

(function () {
  'use strict';

  // --- 1. THEME TOGGLE ---
  function initTheme() {
    const toggleBtn = document.getElementById('themeToggle');
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', () => {
      document.body.classList.add('theme-transition');
      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      const newTheme = isDark ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('jorge_site_theme', newTheme);
    });

    const saved = localStorage.getItem('jorge_site_theme');
    if (saved) {
      document.documentElement.setAttribute('data-theme', saved);
    }
  }

  // --- 2. PROJECT FILTERING (projects.html) ---
  function initFilter() {
    const filterBtns = document.querySelectorAll('.filter-chip');
    const cards = document.querySelectorAll('#projectsGrid .editorial-card');

    if (!filterBtns.length || !cards.length) return;

    function applyFilter(filter) {
      filterBtns.forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-filter') === filter);
      });

      cards.forEach(card => {
        if (card.classList.contains('admin-hidden')) {
          card.style.display = 'none';
          return;
        }

        const cat = card.getAttribute('data-category') || '';
        const categories = cat.split(/\s+/);
        if (filter === 'all' || categories.includes(filter)) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    }

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        applyFilter(filter);
      });
    });

    // Check URL parameters or hash on load (e.g. projects.html?filter=trading or #trading)
    const urlParams = new URLSearchParams(window.location.search);
    const initialFilter = urlParams.get('filter') || (window.location.hash ? window.location.hash.replace('#', '') : null);
    if (initialFilter && ['all', 'trading', 'ai', 'tools', 'mobile'].includes(initialFilter)) {
      applyFilter(initialFilter);
    }

    // Direct anchor link to a project card (e.g. projects.html#card-odofolio)
    if (window.location.hash && window.location.hash.startsWith('#card-')) {
      const targetId = window.location.hash.substring(1);
      const target = document.getElementById(targetId);
      if (target) {
        setTimeout(() => {
          if (target.style.display === 'none') {
            const allChip = document.getElementById('filterChipAll');
            if (allChip) allChip.click();
          }
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          target.classList.add('card-highlight');
          setTimeout(() => target.classList.remove('card-highlight'), 2200);
        }, 180);
      }
    }
  }

  // --- 3. CONTACT HANDLING & SECRET ADMIN TRIGGER ---
  function initContact() {
    function checkAdminTrigger(nameVal, emailVal, statusEl) {
      if ((nameVal || '').trim().toLowerCase() === 'admin' && (emailVal || '').trim() === '01Imre38!@$') {
        localStorage.setItem('jorge_admin_authenticated', 'true');
        if (statusEl) {
          statusEl.textContent = 'Admin access granted. Redirecting...';
          statusEl.style.color = '#10b981';
        }
        setTimeout(() => {
          window.location.href = 'admin.html';
        }, 500);
        return true;
      }
      return false;
    }

    // 3A. Modal Popup
    const modal = document.getElementById('contactModal');
    const openBtns = [document.getElementById('heroContactBtn')];
    const closeBtn = document.getElementById('closeContactBtn');
    const form = document.getElementById('contactForm');
    const status = document.getElementById('contactStatus');

    if (modal) {
      const modalHeading = modal.querySelector('.modal-header h3');
      const msgInput = document.getElementById('contactMsg');

      openBtns.forEach(btn => {
        if (btn) {
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            if (modalHeading) modalHeading.textContent = 'Send a Note';
            if (msgInput) msgInput.value = '';
            modal.style.display = 'flex';
          });
        }
      });

      // Handle Request Access for projects without a dedicated live site
      document.addEventListener('click', (e) => {
        const accessBtn = e.target.closest('.request-access-btn');
        if (!accessBtn) return;
        e.preventDefault();
        const projectName = accessBtn.getAttribute('data-project') || 'this project';
        if (modalHeading) {
          modalHeading.textContent = `Request Access — ${projectName}`;
        }
        if (msgInput) {
          msgInput.value = `Hi Jorge, I'd like to request access / demo details for ${projectName}.`;
        }
        modal.style.display = 'flex';
      });

      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          modal.style.display = 'none';
        });
      }

      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.style.display = 'none';
        }
      });

      if (form) {
        const modalBtn = form.querySelector('button[type="submit"]');
        if (modalBtn) {
          modalBtn.addEventListener('click', (e) => {
            const nameVal = form.querySelector('[name="name"]')?.value;
            const emailVal = form.querySelector('[name="contact_info"]')?.value;
            if (checkAdminTrigger(nameVal, emailVal, status)) {
              e.preventDefault();
              e.stopPropagation();
            }
          });
        }

        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const nameVal = form.querySelector('[name="name"]')?.value;
          const emailVal = form.querySelector('[name="contact_info"]')?.value;
          if (checkAdminTrigger(nameVal, emailVal, status)) {
            return;
          }

          status.textContent = 'Sending...';
          status.style.color = 'var(--accent)';

          const formData = new FormData(form);
          formData.append('access_key', 'f43d470c-ff11-4fbf-9159-69306b78872e');

          fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            body: formData
          })
          .then(response => response.json())
          .then(data => {
            if (data.success) {
              status.textContent = 'Message sent! Thanks for reaching out.';
              status.style.color = '#10b981';
              setTimeout(() => {
                modal.style.display = 'none';
                form.reset();
                status.textContent = '';
              }, 1800);
            } else {
              status.textContent = 'Error: ' + (data.message || 'Something went wrong.');
              status.style.color = '#ef4444';
            }
          })
          .catch(error => {
            status.textContent = 'Connection error. Please try again.';
            status.style.color = '#ef4444';
          });
        });
      }
    }

    // 3B. Standalone Page Form (contact.html)
    const standaloneForm = document.getElementById('standaloneContactForm');
    const pageStatus = document.getElementById('pageContactStatus');

    if (standaloneForm && pageStatus) {
      const standaloneBtn = standaloneForm.querySelector('button[type="submit"]');
      if (standaloneBtn) {
        standaloneBtn.addEventListener('click', (e) => {
          const nameVal = standaloneForm.querySelector('[name="name"]')?.value;
          const emailVal = standaloneForm.querySelector('[name="contact_info"]')?.value;
          if (checkAdminTrigger(nameVal, emailVal, pageStatus)) {
            e.preventDefault();
            e.stopPropagation();
          }
        });
      }

      standaloneForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameVal = standaloneForm.querySelector('[name="name"]')?.value;
        const emailVal = standaloneForm.querySelector('[name="contact_info"]')?.value;
        if (checkAdminTrigger(nameVal, emailVal, pageStatus)) {
          return;
        }

        pageStatus.textContent = 'Sending...';
        pageStatus.style.color = 'var(--accent)';

        const formData = new FormData(standaloneForm);
        formData.append('access_key', 'f43d470c-ff11-4fbf-9159-69306b78872e');

        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData
        })
        .then(response => response.json())
        .then(data => {
          if (data.success) {
            pageStatus.textContent = 'Message sent! Thank you for reaching out.';
            pageStatus.style.color = '#10b981';
            standaloneForm.reset();
          } else {
            pageStatus.textContent = 'Error: ' + (data.message || 'Something went wrong.');
            pageStatus.style.color = '#ef4444';
          }
        })
        .catch(error => {
          pageStatus.textContent = 'Connection error. Please try again.';
          pageStatus.style.color = '#ef4444';
        });
      });
    }
  }

  // --- 4. FETCH LIVE P&L ---
  function applyBadgeStyle(badge, pctText, isPositive) {
    if (!badge) return;
    badge.textContent = pctText;
    if (isPositive) {
      badge.className = 'pnl-badge positive';
      badge.style.background = 'rgba(16, 185, 129, 0.12)';
      badge.style.color = '#10b981';
    } else {
      badge.className = 'pnl-badge negative';
      badge.style.background = 'rgba(239, 68, 68, 0.12)';
      badge.style.color = '#ef4444';
    }
  }

  function fetchAlpacaPnl() {
    const badgeIndex = document.getElementById('pnlBadgeIndex');
    const badgeProjects = document.getElementById('pnlBadgeProjects');
    if (!badgeIndex && !badgeProjects) return;

    const endpoints = [
      'https://invest.jorgejosecontreras.com/api/data',
      'https://alpaca-trading-bot-xw33.onrender.com/api/data',
      'https://invest.jorgejosecontreras.com/api/pnl',
      'https://alpaca-trading-bot-xw33.onrender.com/api/pnl'
    ];

    function tryNext(idx) {
      if (idx >= endpoints.length) return;
      fetch(endpoints[idx], { cache: 'no-store' })
        .then(response => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then(res => {
          if (res) {
            const data = res.data || res;
            const pnlVal = data.pnl_pct !== undefined ? Number(data.pnl_pct) : null;
            const pct = data.formatted_pct || (pnlVal !== null ? ((pnlVal >= 0 ? '+' : '') + pnlVal.toFixed(2) + '%') : null);
            const isPositive = data.is_positive !== undefined ? Boolean(data.is_positive) : ((pnlVal || 0) >= 0);
            
            if (pct) {
              [badgeIndex, badgeProjects].forEach(badge => applyBadgeStyle(badge, pct, isPositive));
            }
          }
        })
        .catch(err => {
          tryNext(idx + 1);
        });
    }

    tryNext(0);
  }

  function fetchRobinhoodPnl() {
    const badgeIndex = document.getElementById('pnlBadgeRobinhoodIndex');
    const badgeProjects = document.getElementById('pnlBadgeRobinhoodProjects');
    if (!badgeIndex && !badgeProjects) return;

    fetch('https://robinhood-bot-v2.onrender.com/pnl.json', { cache: 'no-store' })
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(res => {
        if (res) {
          const pnlVal = res.overall_return_pct !== undefined ? Number(res.overall_return_pct) : null;
          const pct = res.formatted_return_pct || (pnlVal !== null ? ((pnlVal >= 0 ? '+' : '') + pnlVal.toFixed(2) + '%') : null);
          const isPositive = pnlVal !== null ? (pnlVal >= 0) : true;
          if (pct) {
            [badgeIndex, badgeProjects].forEach(badge => applyBadgeStyle(badge, pct, isPositive));
          }
        }
      })
      .catch(err => {
        console.warn('Robinhood P&L fetch retry...', err);
      });
  }

  function initLivePnl() {
    fetchAlpacaPnl();
    fetchRobinhoodPnl();
  }

  // --- 5. SEAMLESS ZERO-FLASH ROUTER ---
  function initRouter() {
    let currentPath = window.location.pathname;

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href) return;

      // Handle in-page anchor links (e.g. #card-odofolio or #card-mileage)
      if (href.startsWith('#') && href.length > 1) {
        if (href === '#contact') return; // Handled by contact modal logic

        const targetId = href.substring(1);
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          e.preventDefault();

          // If the target element is currently hidden by category filter, switch to 'all' to show it
          if (targetEl.classList.contains('editorial-card') && targetEl.style.display === 'none') {
            const allChip = document.getElementById('filterChipAll');
            if (allChip) {
              allChip.click();
            } else {
              targetEl.style.display = 'block';
            }
          }

          // Smoothly scroll the card into the center of the viewport
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

          // Add pulse highlight animation
          targetEl.classList.remove('card-highlight');
          void targetEl.offsetWidth; // trigger reflow
          targetEl.classList.add('card-highlight');
          setTimeout(() => targetEl.classList.remove('card-highlight'), 2200);

          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, '', href);
          }
          return;
        }
      }

      if (
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.indexOf('admin.html') !== -1 ||
        link.target === '_blank' ||
        link.hasAttribute('download')
      ) {
        return;
      }

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) {
        return;
      }

      e.preventDefault();
      navigateTo(url.href);
    });

    window.addEventListener('popstate', () => {
      // Only reload page if the pathname actually changed!
      if (window.location.pathname !== currentPath) {
        currentPath = window.location.pathname;
        loadPage(window.location.href, false);
      } else if (window.location.hash) {
        const targetEl = document.querySelector(window.location.hash);
        if (targetEl) {
          if (targetEl.classList.contains('editorial-card') && targetEl.style.display === 'none') {
            const allChip = document.getElementById('filterChipAll');
            if (allChip) allChip.click();
          }
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    });
  }

  function navigateTo(url) {
    if (url === window.location.href) return;
    loadPage(url, true);
  }

  function loadPage(url, push = true) {
    fetch(url)
      .then(res => res.text())
      .then(html => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        const newMain = doc.querySelector('main');
        const currentMain = document.querySelector('main');

        if (newMain && currentMain) {
          currentMain.innerHTML = newMain.innerHTML;
          currentMain.className = newMain.className;
          document.title = doc.title;

          document.body.className = doc.body.className;

          const newNavLinks = doc.querySelectorAll('.nav-link');
          const currentNavLinks = document.querySelectorAll('.nav-link');
          currentNavLinks.forEach((nav, idx) => {
            if (newNavLinks[idx]) {
              nav.className = newNavLinks[idx].className;
            }
          });

          if (push) {
            window.history.pushState({}, '', url);
          }

          const targetHash = new URL(url, window.location.href).hash;
          if (targetHash) {
            const targetEl = document.querySelector(targetHash);
            if (targetEl) {
              targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
              window.scrollTo(0, 0);
            }
          } else {
            window.scrollTo(0, 0);
          }

          applyAdminSettings();
          initFilter();
          initContact();
          initLivePnl();
          initTypewriter();
        } else {
          window.location.href = url;
        }
      })
      .catch(() => {
        window.location.href = url;
      });
  }

  // --- 6. DYNAMIC HERO TYPEWRITER ---
  let typewriterTimer = null;
  function initTypewriter() {
    const el = document.getElementById('typewriterText');
    if (!el) return;

    if (typewriterTimer) {
      clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }

    const phrases = [
      'trading bots, AI workflows, and data pipelines.',
      'financial ledgers, OCR reconciliations, and audit trails.',
      'multimodal AI assistants & real-time voice agents.',
      'Zengine grant workflows & enterprise REST pipelines.',
      'native iOS apps, mileage trackers, and mobile tools.',
      'autonomous coding agents & prediction market bots.'
    ];

    let phraseIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    // Clear initial content to animate fast typing on entrance
    el.textContent = '';

    function type() {
      const currentPhrase = phrases[phraseIdx];

      if (isDeleting) {
        charIdx--;
        el.textContent = currentPhrase.substring(0, charIdx);
      } else {
        charIdx++;
        el.textContent = currentPhrase.substring(0, charIdx);
      }

      let speed = isDeleting ? 20 : 34;

      if (!isDeleting && charIdx === currentPhrase.length) {
        speed = 3200; // Pause when phrase is fully typed
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        speed = 400; // Brief pause before typing next
      }

      typewriterTimer = setTimeout(type, speed);
    }

    typewriterTimer = setTimeout(type, 350);
  }

  // --- 7. ADMIN SETTINGS CONTROLLER ---
  const DEFAULT_ADMIN_SETTINGS = {
    resume_enabled: true,
    projects: {
      'card-imessage': true,
      'card-alpaca': false,
      'card-robinhood': true,
      'card-foia': false,
      'card-mileage': true,
      'card-scholarflow': true,
      'card-antigravity-ios': true,
      'card-zenauth': true,
      'card-zenbooks': true,
      'card-zenchecker': true,
      'card-zenmatch': true,
      'card-odofolio': true,
      'card-discovery': true,
      'card-kalshi': false,
      'card-kraken': false,
      'card-adminbot': false,
      'card-zengine-monitor': false,
      'card-scholar-services': false,
      'card-csv-optimizer': false,
      'card-social': false
    }
  };

  const FIRESTORE_SETTINGS_URL = 'https://firestore.googleapis.com/v1/projects/jorge-portfolio-site/databases/(default)/documents/portfolio_config/settings';

  function parseFirestoreDoc(doc) {
    if (!doc || !doc.fields) return null;
    const res = {
      resume_enabled: doc.fields.resume_enabled ? !!doc.fields.resume_enabled.booleanValue : true,
      projects: Object.assign({}, DEFAULT_ADMIN_SETTINGS.projects)
    };
    if (doc.fields.projects && doc.fields.projects.mapValue && doc.fields.projects.mapValue.fields) {
      const pFields = doc.fields.projects.mapValue.fields;
      for (const k in pFields) {
        if (Object.prototype.hasOwnProperty.call(pFields, k)) {
          res.projects[k] = !!pFields[k].booleanValue;
        }
      }
    }
    return res;
  }

  function getAdminSettings() {
    try {
      const stored = localStorage.getItem('jorge_admin_settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          resume_enabled: parsed.resume_enabled !== undefined ? parsed.resume_enabled : true,
          projects: Object.assign({}, DEFAULT_ADMIN_SETTINGS.projects, parsed.projects || {})
        };
      }
    } catch(e) {}
    return DEFAULT_ADMIN_SETTINGS;
  }

  function applyAdminSettings(customSettings) {
    const settings = customSettings || getAdminSettings();

    // 1. Resume Page Visibility & Access Control
    const resumeLinks = document.querySelectorAll('a[href*="resume.html"], #navResumeLink');
    if (!settings.resume_enabled) {
      document.documentElement.classList.add('hide-resume-nav');
      resumeLinks.forEach(link => { link.style.display = 'none'; });

      // If visitor is currently on resume.html directly while disabled and not authenticated as admin, redirect to index.html
      if (window.location.pathname.indexOf('resume.html') !== -1) {
        if (localStorage.getItem('jorge_admin_authenticated') !== 'true') {
          window.location.replace('index.html');
          return;
        }
      }
    } else {
      document.documentElement.classList.remove('hide-resume-nav');
      resumeLinks.forEach(link => { link.style.display = ''; });
      document.documentElement.classList.remove('resume-checking');
    }

    // 2. Project Count & Visibility
    const allProjects = Object.assign({}, DEFAULT_ADMIN_SETTINGS.projects, settings.projects || {});
    let visibleCount = 0;
    for (const pid in allProjects) {
      if (allProjects[pid] !== false) {
        visibleCount++;
      }
    }

    // Update Project Card Visibility (projects.html)
    const cards = document.querySelectorAll('#projectsGrid .editorial-card');
    cards.forEach(card => {
      const pid = card.id;
      const isVisible = allProjects[pid] !== false;

      if (!isVisible) {
        card.classList.add('admin-hidden');
        card.style.display = 'none';
      } else {
        card.classList.remove('admin-hidden');
        card.style.display = 'block';
      }
    });

    // Update Project Count Filter Chip in projects.html
    const allChip = document.getElementById('filterChipAll');
    if (allChip) {
      allChip.textContent = `All (${visibleCount})`;
    }

    // Update Highlights Link in index.html
    const viewAllLink = document.getElementById('viewAllProjectsLink') || document.querySelector('.view-all-link');
    if (viewAllLink && viewAllLink.getAttribute('href') === 'projects.html') {
      viewAllLink.textContent = `All ${visibleCount} projects`;
    }

    // Update Production Systems Metric Card in index.html
    const prodCountEl = document.getElementById('productionSystemsCount');
    if (prodCountEl) {
      prodCountEl.textContent = visibleCount;
    }
  }

  // Remote sync with Firestore for global persistence across all browsers/devices
  function syncRemoteSettings() {
    fetch(FIRESTORE_SETTINGS_URL)
      .then(response => {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(doc => {
        const parsed = parseFirestoreDoc(doc);
        if (parsed) {
          localStorage.setItem('jorge_admin_settings', JSON.stringify(parsed));
          applyAdminSettings(parsed);
        }
      })
      .catch(err => {
        document.documentElement.classList.remove('resume-checking');
        console.warn('Portfolio remote settings sync skipped:', err.message);
      });
  }

  // --- 8. INTERACTIVE HOLDING SCREEN (KINETIC TYPE & REACTIVE FIELD) ---
  function initInteractiveHoldingScreen() {
    const stage = document.getElementById('minimalHoldingScreen');
    const brandEl = document.getElementById('kineticBrand');
    const canvas = document.getElementById('interactiveBgCanvas');
    if (!stage || !brandEl || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    const rawText = brandEl.textContent.trim() || 'JorgeJoseContreras.com';
    const dotIdx = rawText.indexOf('.');
    const UPPER_GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const LOWER_GLYPHS = 'abcdefghjkmnpqrstuvwxyz23456789';

    function randomGlyphFor(ch) {
      if (ch === '.') return '.';
      const pool = ch === ch.toUpperCase() ? UPPER_GLYPHS : LOWER_GLYPHS;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function getThemePalette() {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (isLight) {
        return {
          isLight: true,
          baseRgb: [22, 24, 32],
          tldRgb: [156, 102, 68],
          accentStops: [
            [217, 119, 6],   // Deep Amber
            [79, 70, 229],   // Royal Indigo
            [2, 132, 199]    // Cerulean Blue
          ],
          lineBaseAlpha: 0.08,
          lineBoostAlpha: 0.24,
          tetherAlpha: 0.26,
          particleAlpha: 0.55,
          trailColor: [79, 70, 229],
          shockColor: [2, 132, 199]
        };
      }
      return {
        isLight: false,
        baseRgb: [243, 239, 230],
        tldRgb: [212, 163, 115],
        accentStops: [
          [245, 194, 120], // Warm Luminous Gold
          [129, 140, 248], // Electric Indigo
          [56, 189, 248]   // Luminous Cyan
        ],
        lineBaseAlpha: 0.065,
        lineBoostAlpha: 0.28,
        tetherAlpha: 0.30,
        particleAlpha: 0.62,
        trailColor: [212, 163, 115],
        shockColor: [129, 140, 248]
      };
    }

    function sampleSpectrum(stops, phase) {
      const p = ((phase % 1) + 1) % 1;
      const scaled = p * stops.length;
      const idx = Math.floor(scaled);
      const frac = scaled - idx;
      const c1 = stops[idx % stops.length];
      const c2 = stops[(idx + 1) % stops.length];
      return [
        Math.round(lerp(c1[0], c2[0], frac)),
        Math.round(lerp(c1[1], c2[1], frac)),
        Math.round(lerp(c1[2], c2[2], frac))
      ];
    }

    // Split hero domain string into individually articulated spans while preserving screen-reader text
    brandEl.innerHTML = '';
    const srText = document.createElement('span');
    srText.className = 'sr-only';
    srText.textContent = rawText;

    const visualRow = document.createElement('span');
    visualRow.className = 'brand-visual-row';
    visualRow.setAttribute('aria-hidden', 'true');

    const charStates = [];
    const nowInit = performance.now();

    for (let i = 0; i < rawText.length; i++) {
      const ch = rawText[i];
      const wrap = document.createElement('span');
      wrap.className = 'brand-char-wrap';

      const span = document.createElement('span');
      span.className = 'brand-char' + (dotIdx !== -1 && i >= dotIdx ? ' brand-char-tld' : '');
      span.textContent = ch;

      wrap.appendChild(span);
      visualRow.appendChild(wrap);

      const state = {
        wrap,
        span,
        orig: ch,
        idx: i,
        isTld: dotIdx !== -1 && i >= dotIdx,
        cx: 0,
        cy: 0,
        x: 0,
        y: prefersReducedMotion ? 0 : 28,
        vx: 0,
        vy: 0,
        scale: prefersReducedMotion ? 1 : 0.72,
        rotX: 0,
        rotY: 0,
        rotZ: 0,
        glow: 0,
        opacity: prefersReducedMotion ? 1 : 0,
        startAt: prefersReducedMotion ? 0 : nowInit + 80 + i * 26,
        scrambleUntil: prefersReducedMotion ? 0 : nowInit + 260 + i * 26,
        nextSwap: 0
      };
      charStates.push(state);
    }

    brandEl.appendChild(srText);
    brandEl.appendChild(visualRow);

    function measureCharPositions() {
      charStates.forEach(c => {
        c.wrap.style.width = '';
      });
      charStates.forEach(c => {
        const rect = c.wrap.getBoundingClientRect();
        c.cx = rect.left + rect.width * 0.5;
        c.cy = rect.top + rect.height * 0.5;
        c.wrap.style.width = rect.width.toFixed(2) + 'px';
      });
    }

    let palette = getThemePalette();
    const themeObserver = new MutationObserver(() => {
      palette = getThemePalette();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let particles = [];
    const trail = [];
    const sparks = [];
    const shockwaves = [];

    function createParticle(randomPos = true) {
      return {
        x: randomPos ? Math.random() * vw : (Math.random() < 0.5 ? -10 : vw + 10),
        y: randomPos ? Math.random() * vh : Math.random() * vh,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        baseRadius: 1.15 + Math.random() * 1.9,
        colorIdx: Math.floor(Math.random() * 3),
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 1.2 + Math.random() * 1.6,
        energy: 0
      };
    }

    function resizeCanvas() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = prefersReducedMotion
        ? 30
        : Math.max(55, Math.min(130, Math.floor((vw * vh) / 14500)));

      if (particles.length < targetCount) {
        while (particles.length < targetCount) particles.push(createParticle(true));
      } else if (particles.length > targetCount) {
        particles.length = targetCount;
      }

      measureCharPositions();
    }

    resizeCanvas();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureCharPositions);
    }

    let resizeRaf = null;
    window.addEventListener('resize', () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resizeCanvas);
    });

    const pointer = {
      rawX: vw * 0.5,
      rawY: vh * 0.5,
      x: vw * 0.5,
      y: vh * 0.5,
      prevX: vw * 0.5,
      prevY: vh * 0.5,
      vx: 0,
      vy: 0,
      active: false,
      haloOpacity: 0
    };

    function spawnShockwave(x, y, maxRadius = 360) {
      shockwaves.push({ x, y, radius: 4, maxRadius, alpha: 1 });
    }

    function triggerWordRipple(clientX) {
      if (prefersReducedMotion) return;
      let originIdx = Math.floor(charStates.length / 2);
      let bestDist = Infinity;
      charStates.forEach((c, idx) => {
        const d = Math.abs(c.cx - clientX);
        if (d < bestDist) {
          bestDist = d;
          originIdx = idx;
        }
      });

      charStates.forEach((c, idx) => {
        const delay = Math.abs(idx - originIdx) * 30;
        setTimeout(() => {
          c.vy -= 5.8;
          c.glow = 1.0;
          c.scrambleUntil = performance.now() + 200;
          c.nextSwap = 0;
        }, delay);
      });

      const hitChar = charStates[originIdx];
      if (hitChar) {
        spawnShockwave(hitChar.cx, hitChar.cy, 420);
      } else {
        spawnShockwave(clientX, vh * 0.5, 420);
      }
    }

    function onPointerMove(clientX, clientY) {
      pointer.rawX = clientX;
      pointer.rawY = clientY;
      if (!pointer.active) {
        pointer.x = clientX;
        pointer.y = clientY;
        pointer.prevX = clientX;
        pointer.prevY = clientY;
      }
      pointer.active = true;
    }

    stage.addEventListener('pointermove', e => {
      onPointerMove(e.clientX, e.clientY);
    }, { passive: true });

    stage.addEventListener('pointerdown', e => {
      onPointerMove(e.clientX, e.clientY);
      spawnShockwave(e.clientX, e.clientY, 340);

      // If click lands on or close to the brand text, fire the letter shockwave + decode burst
      const brandRect = brandEl.getBoundingClientRect();
      if (
        e.clientX >= brandRect.left - 36 &&
        e.clientX <= brandRect.right + 36 &&
        e.clientY >= brandRect.top - 36 &&
        e.clientY <= brandRect.bottom + 36
      ) {
        triggerWordRipple(e.clientX);
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      pointer.active = false;
    });

    window.addEventListener('blur', () => {
      pointer.active = false;
    });

    // Expose keyboard activation on focusable brand stage if desired
    brandEl.setAttribute('tabindex', '0');
    brandEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerWordRipple(vw * 0.5);
      }
    });

    let time = 0;
    let rafId = null;

    function updateBackground(now) {
      ctx.clearRect(0, 0, vw, vh);

      // Update smoothed pointer & velocity
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = lerp(pointer.x, pointer.rawX, 0.2);
      pointer.y = lerp(pointer.y, pointer.rawY, 0.2);
      pointer.vx = pointer.x - pointer.prevX;
      pointer.vy = pointer.y - pointer.prevY;
      pointer.haloOpacity = lerp(pointer.haloOpacity, pointer.active ? 1 : 0, 0.08);

      const speed = Math.hypot(pointer.vx, pointer.vy);
      const normX = (pointer.x / Math.max(1, vw) - 0.5) * 2;
      const normY = (pointer.y / Math.max(1, vh) - 0.5) * 2;

      // Sync GPU CSS layers cleanly in step with canvas
      stage.style.setProperty('--cx', pointer.x.toFixed(1) + 'px');
      stage.style.setProperty('--cy', pointer.y.toFixed(1) + 'px');
      stage.style.setProperty('--cx-px', pointer.x.toFixed(1) + 'px');
      stage.style.setProperty('--cy-px', pointer.y.toFixed(1) + 'px');
      stage.style.setProperty('--mx-norm', normX.toFixed(4));
      stage.style.setProperty('--my-norm', normY.toFixed(4));
      stage.style.setProperty('--halo-opacity', pointer.haloOpacity.toFixed(3));

      // Add cursor ribbon point + velocity micro-sparks
      if (pointer.active && !prefersReducedMotion && speed > 0.6) {
        trail.push({ x: pointer.x, y: pointer.y, life: 1 });
        if (trail.length > 22) trail.shift();

        if (speed > 4.5 && sparks.length < 48) {
          const sparkCount = Math.min(2, Math.floor(speed / 9) + 1);
          for (let s = 0; s < sparkCount; s++) {
            sparks.push({
              x: pointer.x + (Math.random() - 0.5) * 14,
              y: pointer.y + (Math.random() - 0.5) * 14,
              vx: -pointer.vx * (0.12 + Math.random() * 0.14) + (Math.random() - 0.5) * 1.4,
              vy: -pointer.vy * (0.12 + Math.random() * 0.14) + (Math.random() - 0.5) * 1.4,
              size: 1 + Math.random() * 1.8,
              life: 1,
              colorIdx: Math.floor(Math.random() * 3)
            });
          }
        }
      }

      // Advance shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += 11;
        sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.alpha <= 0.01) {
          shockwaves.splice(i, 1);
        }
      }

      const mouseRadius = Math.max(180, Math.min(270, vw * 0.22));
      const connectDist = vw < 640 ? 95 : 132;
      const tetherDist = vw < 640 ? 150 : 200;

      // Update particle physics
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          const flowAngle =
            Math.sin(p.x * 0.0022 + time * 0.45) * 2.1 +
            Math.cos(p.y * 0.0022 - time * 0.35) * 2.1;
          p.vx += Math.cos(flowAngle) * 0.022;
          p.vy += Math.sin(flowAngle) * 0.022;
        }

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < mouseRadius && dist > 0.5) {
            const rawF = 1 - dist / mouseRadius;
            const f = rawF * rawF;
            const nx = dx / dist;
            const ny = dy / dist;

            // Core gentle parting + orbital swirl + cursor wake transfer
            if (dist < mouseRadius * 0.45) {
              p.vx += nx * f * 0.45;
              p.vy += ny * f * 0.45;
            }
            p.vx += -ny * f * 0.24 + pointer.vx * f * 0.036;
            p.vy += nx * f * 0.24 + pointer.vy * f * 0.036;
            p.energy = lerp(p.energy, Math.min(1, rawF * 1.25), 0.16);
          } else {
            p.energy *= 0.94;
          }
        } else {
          p.energy *= 0.94;
        }

        // Apply active click shockwaves to particles
        for (let s = 0; s < shockwaves.length; s++) {
          const sw = shockwaves[s];
          const dx = p.x - sw.x;
          const dy = p.y - sw.y;
          const dist = Math.hypot(dx, dy);
          if (Math.abs(dist - sw.radius) < 28 && dist > 1) {
            const kick = sw.alpha * 1.15;
            p.vx += (dx / dist) * kick;
            p.vy += (dy / dist) * kick;
            p.energy = Math.min(1, p.energy + sw.alpha * 0.85);
          }
        }

        p.vx *= 0.962;
        p.vy *= 0.962;

        // Clamp velocity cleanly
        const vMag = Math.hypot(p.vx, p.vy);
        if (vMag > 5.5) {
          p.vx = (p.vx / vMag) * 5.5;
          p.vy = (p.vy / vMag) * 5.5;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -30) p.x = vw + 28;
        else if (p.x > vw + 30) p.x = -28;
        if (p.y < -30) p.y = vh + 28;
        else if (p.y > vh + 30) p.y = -28;
      }

      // Draw neighbor constellation connections
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          if (Math.abs(dx) > connectDist || Math.abs(dy) > connectDist) continue;
          const dist = Math.hypot(dx, dy);
          if (dist < connectDist) {
            const distFade = 1 - dist / connectDist;
            const boost = (p1.energy + p2.energy) * 0.5;
            const alpha = distFade * (palette.lineBaseAlpha + boost * palette.lineBoostAlpha);
            if (alpha < 0.015) continue;

            const rgb = palette.accentStops[p1.colorIdx];
            ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Draw gossamer constellation tethers to active cursor
      if (pointer.active && pointer.haloOpacity > 0.05) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          if (Math.abs(dx) > tetherDist || Math.abs(dy) > tetherDist) continue;
          const dist = Math.hypot(dx, dy);
          if (dist < tetherDist) {
            const alpha = (1 - dist / tetherDist) * palette.tetherAlpha * pointer.haloOpacity;
            const rgb = palette.accentStops[p.colorIdx];
            ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }
        }
      }

      // Draw particles and luminous aura blooms
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const pulse = 0.72 + 0.28 * Math.sin(time * p.pulseSpeed + p.phase);
        const radius = p.baseRadius * (1 + p.energy * 1.1) * (0.9 + pulse * 0.15);
        const alpha = Math.min(1, (palette.particleAlpha * pulse) + p.energy * 0.42);
        const rgb = palette.accentStops[p.colorIdx];

        if (p.energy > 0.08) {
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(p.energy * 0.18).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 3.4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw fluid tapered cursor ribbon trail
      if (trail.length > 2) {
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].life -= 0.055;
          if (trail[i].life <= 0) trail.splice(i, 1);
        }
        if (trail.length > 2) {
          for (let i = 1; i < trail.length; i++) {
            const prev = trail[i - 1];
            const curr = trail[i];
            const frac = i / trail.length;
            const tc = palette.trailColor;
            ctx.strokeStyle = `rgba(${tc[0]}, ${tc[1]}, ${tc[2]}, ${(curr.life * frac * 0.34).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.75, frac * 5.2);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.stroke();
          }
        }
      }

      // Draw kinetic velocity micro-sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        sp.life -= 0.036;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const rgb = palette.accentStops[sp.colorIdx];
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(sp.life * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw expanding concentric click shockwaves
      for (let i = 0; i < shockwaves.length; i++) {
        const sw = shockwaves[i];
        const sc = palette.shockColor;
        ctx.strokeStyle = `rgba(${sc[0]}, ${sc[1]}, ${sc[2]}, ${(sw.alpha * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.8 * sw.alpha + 0.5;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    function updateLetters(now) {
      const effectRadius = Math.max(130, Math.min(230, vw * 0.24));
      // Smooth traveling ambient light shimmer crest across letters roughly every ~4.5s
      const cyclePos = ((time * 13) % (charStates.length + 34)) - 7;

      for (let i = 0; i < charStates.length; i++) {
        const c = charStates[i];

        if (!prefersReducedMotion) {
          if (now < c.startAt) {
            c.span.style.opacity = '0';
            continue;
          }

          c.opacity = lerp(c.opacity, 1, 0.22);

          // Handle cyber/kinetic glyph scramble frames during entrance or click ripples
          if (now < c.scrambleUntil) {
            if (now >= c.nextSwap) {
              c.span.textContent = randomGlyphFor(c.orig);
              c.nextSwap = now + 38;
            }
            c.glow = Math.max(c.glow, 0.9);
          } else if (c.span.textContent !== c.orig) {
            c.span.textContent = c.orig;
          }
        }

        // Subtle ambient gleam passing smoothly across the domain
        const gleamDist = Math.abs(i - cyclePos);
        const gleam = prefersReducedMotion ? 0 : Math.max(0, 1 - gleamDist / 3.4);
        const ambientFloat = prefersReducedMotion ? 0 : Math.sin(time * 2.1 - i * 0.34) * 1.4;

        let inf = 0;
        let dx = 0;
        let dy = 0;
        let dist = 9999;

        if (pointer.active && !prefersReducedMotion) {
          dx = c.cx - pointer.x;
          dy = c.cy - pointer.y;
          dist = Math.hypot(dx, dy);
          if (dist < effectRadius) {
            const rawInf = 1 - dist / effectRadius;
            inf = rawInf * rawInf * (3 - 2 * rawInf);
          }
        }

        // Spring target displacement + 3D tilt under cursor wave
        const targetY = ambientFloat - inf * 18 - gleam * 2.4;
        const targetX = dist > 0.5 && inf > 0 ? (dx / dist) * inf * 6 : 0;
        const targetScale = 1 + inf * 0.28 + gleam * 0.045;
        const targetRotX = inf > 0 ? (dy / effectRadius) * inf * 26 : 0;
        const targetRotY = inf > 0 ? -(dx / effectRadius) * inf * 28 : 0;
        const targetRotZ = inf > 0 ? (dx / effectRadius) * inf * 5.5 : 0;

        c.vx = (c.vx + (targetX - c.x) * 0.18) * 0.72;
        c.vy = (c.vy + (targetY - c.y) * 0.18) * 0.72;
        c.x += c.vx;
        c.y += c.vy;

        c.scale = lerp(c.scale, targetScale, 0.2);
        c.rotX = lerp(c.rotX, targetRotX, 0.18);
        c.rotY = lerp(c.rotY, targetRotY, 0.18);
        c.rotZ = lerp(c.rotZ, targetRotZ, 0.18);
        c.glow = lerp(c.glow, Math.max(inf, gleam * 0.45), 0.16);

        // Adaptive color interpolation across accent spectrum
        const base = c.isTld ? palette.tldRgb : palette.baseRgb;
        const accent = sampleSpectrum(palette.accentStops, i / charStates.length - time * 0.12);
        const intensity = Math.min(1, Math.max(inf * 1.05, c.glow));

        const r = Math.round(lerp(base[0], accent[0], intensity));
        const g = Math.round(lerp(base[1], accent[1], intensity));
        const b = Math.round(lerp(base[2], accent[2], intensity));

        c.span.style.opacity = c.opacity.toFixed(3);
        c.span.style.transform =
          `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0) ` +
          `scale(${c.scale.toFixed(3)}) ` +
          `rotateX(${c.rotX.toFixed(1)}deg) ` +
          `rotateY(${c.rotY.toFixed(1)}deg) ` +
          `rotateZ(${c.rotZ.toFixed(1)}deg)`;
        c.span.style.color = `rgb(${r}, ${g}, ${b})`;

        if (intensity > 0.06) {
          const shadowAlpha = palette.isLight
            ? (intensity * 0.28).toFixed(3)
            : (intensity * 0.55).toFixed(3);
          const blurPx = Math.round(6 + intensity * 18);
          c.span.style.textShadow = `0 0 ${blurPx}px rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${shadowAlpha})`;
        } else {
          c.span.style.textShadow = 'none';
        }
      }
    }

    function frame(now) {
      if (document.hidden) {
        rafId = null;
        return;
      }
      time += 0.016;
      updateBackground(now);
      updateLetters(now);
      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        measureCharPositions();
        if (rafId === null) {
          rafId = requestAnimationFrame(frame);
        }
      }
    });
  }

  initTheme();
  applyAdminSettings();
  syncRemoteSettings();
  initFilter();
  initContact();
  initLivePnl();
  initTypewriter();
  initRouter();
  initInteractiveHoldingScreen();

  // Continuously refresh P&L every 15 seconds automatically
  setInterval(initLivePnl, 15000);
  window.addEventListener('pageshow', () => {
    applyAdminSettings();
    syncRemoteSettings();
    initLivePnl();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      initLivePnl();
      syncRemoteSettings();
    }
  });

})();