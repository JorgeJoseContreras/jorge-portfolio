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

  // --- 8. INTERACTIVE HOLDING SCREEN (WEBGL 2-PASS PHYSICAL 3D TYPE + LIQUID CAUSTICS + SILK FILAMENTS) ---
  function initInteractiveHoldingScreen() {
    const stage = document.getElementById('minimalHoldingScreen');
    const brandEl = document.getElementById('kineticBrand');
    const shaderCanvas = document.getElementById('shaderBgCanvas');
    const ribbonCanvas = document.getElementById('interactiveBgCanvas');
    if (!stage || !brandEl || !ribbonCanvas) return;

    const ribbonCtx = ribbonCanvas.getContext('2d');
    const prefersReducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    const rawText = brandEl.textContent.trim() || 'JorgeJoseContreras.com';
    const dotIdx = rawText.indexOf('.');
    const UPPER_GLYPHS = 'ABDEHKMNRSX23578';
    const LOWER_GLYPHS = 'acdemnorstx';

    function randomGlyphFor(ch) {
      if (ch === '.') return '.';
      const pool = ch === ch.toUpperCase() ? UPPER_GLYPHS : LOWER_GLYPHS;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function mixRgb(c1, c2, t) {
      return [
        Math.round(lerp(c1[0], c2[0], t)),
        Math.round(lerp(c1[1], c2[1], t)),
        Math.round(lerp(c1[2], c2[2], t))
      ];
    }

    function rgbStr(rgb, a) {
      if (a === undefined) return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a.toFixed(3)})`;
    }

    function getThemePalette() {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (isLight) {
        return {
          isLight: true,
          targetThemeMix: 1.0,
          baseRgb: [16, 18, 28],
          baseSecondaryRgb: [46, 50, 70],
          tldRgb: [140, 82, 42],
          tldSecondaryRgb: [184, 114, 62],
          specularRgb: [99, 102, 241],
          accentStops: [
            [217, 119, 6],
            [79, 70, 229],
            [2, 132, 199]
          ],
          filamentStops: [
            [175, 92, 28],
            [79, 70, 229],
            [2, 132, 199]
          ],
          filamentAlpha: 0.22,
          filamentBoostAlpha: 0.44
        };
      }
      return {
        isLight: false,
        targetThemeMix: 0.0,
        baseRgb: [242, 239, 233],
        baseSecondaryRgb: [198, 192, 182],
        tldRgb: [226, 178, 126],
        tldSecondaryRgb: [180, 130, 84],
        specularRgb: [255, 255, 255],
        accentStops: [
          [245, 196, 124],
          [139, 148, 255],
          [56, 189, 248]
        ],
        filamentStops: [
          [212, 163, 115],
          [129, 140, 248],
          [56, 189, 248]
        ],
        filamentAlpha: 0.19,
        filamentBoostAlpha: 0.48
      };
    }

    function sampleSpectrum(stops, phase) {
      const p = ((phase % 1) + 1) % 1;
      const scaled = p * stops.length;
      const idx = Math.floor(scaled);
      const frac = scaled - idx;
      return mixRgb(stops[idx % stops.length], stops[(idx + 1) % stops.length], frac);
    }

    // --- Split DOM Characters & Baseline Probe for Exact Metric Synchronization ---
    brandEl.innerHTML = '';
    const srText = document.createElement('span');
    srText.className = 'sr-only';
    srText.textContent = rawText;

    const visualRow = document.createElement('span');
    visualRow.className = 'brand-visual-row';
    visualRow.setAttribute('aria-hidden', 'true');

    const baselineProbe = document.createElement('span');
    baselineProbe.className = 'brand-baseline-probe';
    visualRow.appendChild(baselineProbe);

    const charStates = [];
    const nowInit = performance.now();

    for (let i = 0; i < rawText.length; i++) {
      const ch = rawText[i];
      const wrap = document.createElement('span');
      wrap.className = 'brand-char-wrap';

      const span = document.createElement('span');
      span.className = 'brand-char';
      span.textContent = ch;

      wrap.appendChild(span);
      visualRow.appendChild(wrap);

      charStates.push({
        wrap,
        span,
        orig: ch,
        activeGlyph: ch,
        idx: i,
        isTld: dotIdx !== -1 && i >= dotIdx,
        cx: 0,
        cy: 0,
        x: 0,
        y: prefersReducedMotion ? 0 : 24,
        vx: 0,
        vy: 0,
        scale: prefersReducedMotion ? 1 : 0.78,
        rotZ: 0,
        glow: 0,
        opacity: prefersReducedMotion ? 1 : 0,
        startAt: prefersReducedMotion ? 0 : nowInit + 60 + i * 22,
        scrambleUntil: prefersReducedMotion ? 0 : nowInit + 230 + i * 22,
        nextSwap: 0
      });
    }

    brandEl.appendChild(srText);
    brandEl.appendChild(visualRow);

    let domFontSize = 64;
    let baselineY = window.innerHeight * 0.5;
    let brandBounds = { left: 0, right: 0, top: 0, bottom: 0 };

    function measureCharPositions() {
      domFontSize = parseFloat(window.getComputedStyle(brandEl).fontSize) || 64;
      charStates.forEach(c => {
        c.wrap.style.width = '';
      });

      const probeRect = baselineProbe.getBoundingClientRect();
      baselineY = probeRect.bottom || probeRect.top;

      charStates.forEach(c => {
        const rect = c.wrap.getBoundingClientRect();
        c.cx = rect.left + rect.width * 0.5;
        c.cy = rect.top + rect.height * 0.5;
        c.wrap.style.width = rect.width.toFixed(2) + 'px';
      });

      const bRect = brandEl.getBoundingClientRect();
      brandBounds = {
        left: bRect.left,
        right: bRect.right,
        top: bRect.top,
        bottom: bRect.bottom
      };
    }

    // --- High-DPI Multi-Channel Glyph Atlas (R: Sharp Edge, G: Smooth 3D Dome, B: Chamfer, A: Soft Shadow) ---
    const ATLAS_W = 2048;
    const ATLAS_H = 1024;
    const ATLAS_COLS = 8;
    const ATLAS_ROWS = 4;
    const CELL_SIZE = 256;
    const ATLAS_FONT_SIZE = 154;
    const CELL_BASELINE_OFFSET = 174; // px down from top of 256px cell

    const uniqueCharset = [];
    const charPool = rawText + UPPER_GLYPHS + LOWER_GLYPHS;
    for (let i = 0; i < charPool.length; i++) {
      if (!uniqueCharset.includes(charPool[i]) && uniqueCharset.length < ATLAS_COLS * ATLAS_ROWS) {
        uniqueCharset.push(charPool[i]);
      }
    }

    const glyphMap = new Map();
    uniqueCharset.forEach((ch, idx) => {
      glyphMap.set(ch, {
        col: idx % ATLAS_COLS,
        row: Math.floor(idx / ATLAS_COLS)
      });
    });

    function boxBlurTile(src, dst, w, h, r) {
      const tmp = new Float32Array(w * h);
      const inv = 1 / (r * 2 + 1);
      for (let y = 0; y < h; y++) {
        const row = y * w;
        let sum = 0;
        for (let x = -r; x <= r; x++) {
          if (x >= 0 && x < w) sum += src[row + x];
        }
        for (let x = 0; x < w; x++) {
          tmp[row + x] = sum * inv;
          const addX = x + r + 1;
          const subX = x - r;
          if (addX < w) sum += src[row + addX];
          if (subX >= 0) sum -= src[row + subX];
        }
      }
      for (let x = 0; x < w; x++) {
        let sum = 0;
        for (let y = -r; y <= r; y++) {
          if (y >= 0 && y < h) sum += tmp[y * w + x];
        }
        for (let y = 0; y < h; y++) {
          const val = sum * inv;
          dst[y * w + x] = val < 0 ? 0 : val > 255 ? 255 : Math.round(val);
          const addY = y + r + 1;
          const subY = y - r;
          if (addY < h) sum += tmp[addY * w + x];
          if (subY >= 0) sum -= tmp[subY * w + x];
        }
      }
    }

    function multiPassBlurTile(sharpTile, w, h, radius, passes) {
      let a = new Uint8Array(sharpTile);
      let b = new Uint8Array(w * h);
      for (let p = 0; p < passes; p++) {
        boxBlurTile(a, b, w, h, radius);
        const swap = a;
        a = b;
        b = swap;
      }
      return a;
    }

    function buildGlyphAtlasBytes() {
      const c2d = document.createElement('canvas');
      c2d.width = ATLAS_W;
      c2d.height = ATLAS_H;
      const actx = c2d.getContext('2d');
      if (!actx) return null;

      actx.clearRect(0, 0, ATLAS_W, ATLAS_H);
      actx.fillStyle = '#ffffff';
      actx.textAlign = 'center';
      actx.textBaseline = 'alphabetic';
      actx.font = `800 ${ATLAS_FONT_SIZE}px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif`;

      uniqueCharset.forEach(ch => {
        const slot = glyphMap.get(ch);
        if (!slot) return;
        const cx = slot.col * CELL_SIZE + CELL_SIZE * 0.5;
        const by = slot.row * CELL_SIZE + CELL_BASELINE_OFFSET;
        actx.fillText(ch, cx, by);
      });

      const img = actx.getImageData(0, 0, ATLAS_W, ATLAS_H);
      const src = img.data;
      const out = new Uint8Array(ATLAS_W * ATLAS_H * 4);
      const tileN = CELL_SIZE * CELL_SIZE;
      const sharpTile = new Uint8Array(tileN);

      uniqueCharset.forEach(ch => {
        const slot = glyphMap.get(ch);
        if (!slot) return;
        const ox = slot.col * CELL_SIZE;
        const oy = slot.row * CELL_SIZE;

        for (let ty = 0; ty < CELL_SIZE; ty++) {
          const globalRow = (oy + ty) * ATLAS_W + ox;
          const tileRow = ty * CELL_SIZE;
          for (let tx = 0; tx < CELL_SIZE; tx++) {
            sharpTile[tileRow + tx] = src[(globalRow + tx) * 4 + 3];
          }
        }

        const domeTile = multiPassBlurTile(sharpTile, CELL_SIZE, CELL_SIZE, 6, 3);
        const chamferTile = multiPassBlurTile(sharpTile, CELL_SIZE, CELL_SIZE, 2, 2);
        const shadowTile = multiPassBlurTile(sharpTile, CELL_SIZE, CELL_SIZE, 12, 3);

        for (let ty = 0; ty < CELL_SIZE; ty++) {
          const globalRow = (oy + ty) * ATLAS_W + ox;
          const tileRow = ty * CELL_SIZE;
          for (let tx = 0; tx < CELL_SIZE; tx++) {
            const ti = tileRow + tx;
            const gi = (globalRow + tx) * 4;
            out[gi] = sharpTile[ti];
            out[gi + 1] = domeTile[ti];
            out[gi + 2] = chamferTile[ti];
            out[gi + 3] = shadowTile[ti];
          }
        }
      });

      return out;
    }

    // --- WebGL 2-Pass Pipeline (Liquid Fluid Scene + Real-Time 3D Sculpted Letters) ---
    function initWebGLPipeline(canvas) {
      if (!canvas) return null;
      const gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance'
      }) || canvas.getContext('experimental-webgl');

      if (!gl) return null;

      function compileShader(type, src) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          console.warn('WebGL shader warning:', gl.getShaderInfoLog(s));
          gl.deleteShader(s);
          return null;
        }
        return s;
      }

      function createProg(vsSrc, fsSrc) {
        const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
        const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
        if (!vs || !fs) return null;
        const p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          console.warn('WebGL link warning:', gl.getProgramInfoLog(p));
          gl.deleteProgram(p);
          return null;
        }
        return p;
      }

      const quadVs = `
        attribute vec2 a_pos;
        varying vec2 v_uv;
        void main() {
          v_uv = a_pos * 0.5 + 0.5;
          gl_Position = vec4(a_pos, 0.0, 1.0);
        }
      `;

      const bgFs = `
        precision highp float;

        uniform vec2 u_resolution;
        uniform float u_time;
        uniform float u_theme;
        uniform vec2 u_mouse;
        uniform vec2 u_mouseVel;
        uniform float u_mouseActive;
        uniform vec4 u_trail[12];
        uniform vec4 u_waves[4];

        vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec2 mod289v2(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

        float snoise(vec2 v) {
          const vec4 C = vec4(
            0.211324865405187,
            0.366025403784439,
           -0.577350269189626,
            0.024390243902439
          );
          vec2 i  = floor(v + dot(v, C.yy));
          vec2 x0 = v - i + dot(i, C.xx);
          vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
          vec4 x12 = x0.xyxy + C.xxzz;
          x12.xy -= i1;
          i = mod289v2(i);
          vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
          vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
          m = m * m;
          m = m * m;
          vec3 x = 2.0 * fract(p * C.www) - 1.0;
          vec3 h = abs(x) - 0.5;
          vec3 ox = floor(x + 0.5);
          vec3 a0 = x - ox;
          m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
          vec3 g;
          g.x = a0.x * x0.x + h.x * x0.y;
          g.yz = a0.yz * x12.xz + h.yz * x12.yw;
          return 130.0 * dot(m, g);
        }

        float fbm(vec2 p) {
          float value = 0.0;
          float amp = 0.52;
          mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
          for (int i = 0; i < 4; i++) {
            value += amp * snoise(p);
            p = rot * p * 2.03 + vec2(17.1, 31.7);
            amp *= 0.5;
          }
          return 0.5 + 0.52 * value;
        }

        void main() {
          vec2 uv = gl_FragCoord.xy / max(u_resolution.xy, vec2(1.0));
          float aspect = u_resolution.x / max(1.0, u_resolution.y);
          vec2 st = (uv - 0.5) * vec2(aspect, 1.0);
          vec2 mSt = (u_mouse - 0.5) * vec2(aspect, 1.0);

          vec2 dm = st - mSt;
          float dMouse = length(dm);
          float coreInf = exp(-dMouse * 4.0) * u_mouseActive;
          float broadInf = exp(-dMouse * 1.9) * u_mouseActive;

          vec2 swirlDir = dMouse > 0.0005 ? vec2(-dm.y, dm.x) / dMouse : vec2(0.0);
          vec2 radialDir = dMouse > 0.0005 ? dm / dMouse : vec2(0.0);

          vec2 wakeWarp = (radialDir * 0.25 + swirlDir * 0.40) * coreInf - u_mouseVel * 5.0 * broadInf;
          float mEnergy = coreInf * 0.85 + broadInf * 0.35;

          for (int i = 0; i < 12; i++) {
            float life = u_trail[i].z;
            if (life > 0.01) {
              vec2 tSt = (u_trail[i].xy - 0.5) * vec2(aspect, 1.0);
              vec2 dt = st - tSt;
              float dT = length(dt);
              float tInf = exp(-dT * 6.8) * life;
              vec2 tSwirl = dT > 0.001 ? vec2(-dt.y, dt.x) / dT : vec2(0.0);
              wakeWarp += tSwirl * tInf * (0.14 + u_trail[i].w * 0.16);
              mEnergy += tInf * 0.22;
            }
          }

          float waveGlow = 0.0;
          for (int i = 0; i < 4; i++) {
            float wa = u_waves[i].w;
            if (wa > 0.01) {
              vec2 wSt = (u_waves[i].xy - 0.5) * vec2(aspect, 1.0);
              vec2 dw = st - wSt;
              float dW = length(dw);
              float ringDist = dW - u_waves[i].z;
              float ringProfile = exp(-ringDist * ringDist * 95.0) * wa;
              vec2 wDir = dW > 0.001 ? dw / dW : vec2(0.0);
              wakeWarp += wDir * ringProfile * 0.22 * sin(ringDist * 26.0);
              waveGlow += ringProfile;
            }
          }

          vec2 p = st * 1.55;
          float t = u_time;

          vec2 q = vec2(
            fbm(p + vec2(0.0, 0.0) + vec2(0.05, -0.035) * t + wakeWarp * 0.36),
            fbm(p + vec2(5.2, 1.3) + vec2(-0.04, 0.055) * t - wakeWarp * 0.28)
          );

          vec2 r = vec2(
            fbm(p + 2.8 * q + vec2(1.7, 9.2) + 0.095 * t + wakeWarp * 0.85),
            fbm(p + 2.8 * q + vec2(8.3, 2.8) - 0.08 * t + wakeWarp * 0.85)
          );

          float f = fbm(p + 2.35 * r + vec2(0.035 * t, -0.025 * t));

          float fold = smoothstep(0.14, 0.88, f);
          float ridge1 = pow(clamp(1.0 - abs(f - 0.52) * 3.0, 0.0, 1.0), 2.8);
          float ridge2 = pow(clamp(1.0 - abs(r.x - 0.5) * 3.2, 0.0, 1.0), 3.1);
          float fineSilk = pow(0.5 + 0.5 * sin(f * 17.5 + r.y * 8.0 - t * 0.5), 6.5);
          float liquidGlow = clamp(mEnergy * 0.72 + waveGlow * 0.85, 0.0, 1.35);

          // Restrained rich obsidian background so floating platinum 3D typography reads effortlessly
          vec3 dBase = vec3(0.018, 0.022, 0.038);
          vec3 dSapphire = vec3(0.055, 0.082, 0.185);
          vec3 dIndigo = vec3(0.28, 0.31, 0.82);
          vec3 dGold = vec3(0.84, 0.64, 0.44);
          vec3 dCyan = vec3(0.16, 0.68, 0.90);

          vec3 darkCol = mix(dBase, dSapphire, fold * 0.82);
          darkCol = mix(darkCol, dIndigo * 0.48, smoothstep(0.35, 0.82, r.x) * 0.55);
          darkCol += dGold * ridge1 * (0.16 + liquidGlow * 0.25);
          darkCol += dCyan * ridge2 * (0.11 + liquidGlow * 0.22);
          darkCol += mix(dGold, dCyan, r.y) * fineSilk * (0.12 + liquidGlow * 0.28);
          darkCol += vec3(0.95, 0.88, 0.78) * coreInf * (ridge1 + fineSilk * 0.7) * 0.20;
          darkCol *= clamp(1.0 - dot(st * 0.52, st * 0.52) * 0.42, 0.58, 1.0);

          // Clean warm alabaster-pearl background so deep obsidian-chrome 3D typography pops boldly
          vec3 lBase = vec3(0.976, 0.968, 0.950);
          vec3 lWarm = vec3(0.918, 0.888, 0.842);
          vec3 lIndigo = vec3(0.38, 0.36, 0.86);
          vec3 lAmber = vec3(0.82, 0.50, 0.22);
          vec3 lSky = vec3(0.10, 0.56, 0.86);

          vec3 lightCol = mix(lBase, lWarm, fold * 0.65);
          vec3 lTint = mix(lAmber, lIndigo, smoothstep(0.28, 0.74, r.x));
          lTint = mix(lTint, lSky, smoothstep(0.45, 0.85, q.y) * 0.5);
          lightCol = mix(lightCol, lTint, (ridge1 * 0.13 + ridge2 * 0.10 + liquidGlow * 0.10));
          lightCol += vec3(0.12, 0.10, 0.08) * fineSilk * (0.24 + liquidGlow * 0.42);
          lightCol = mix(lightCol, vec3(1.0, 0.99, 0.97), coreInf * 0.24);
          lightCol = clamp(lightCol, 0.0, 1.0);

          vec3 col = mix(darkCol, lightCol, u_theme);

          float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
          col += dither * (1.25 / 255.0);

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
      `;

      const blitFs = `
        precision mediump float;
        uniform sampler2D u_sceneTex;
        varying vec2 v_uv;
        void main() {
          gl_FragColor = texture2D(u_sceneTex, v_uv);
        }
      `;

      const glyphVs = `
        attribute vec2 a_ndcPos;
        attribute vec2 a_uv;
        attribute vec4 a_meta; // x: charPhase, y: isTld, z: liftNorm, w: opacity

        varying vec2 v_uv;
        varying vec2 v_screenUv;
        varying vec4 v_meta;

        void main() {
          v_uv = a_uv;
          v_screenUv = a_ndcPos * 0.5 + 0.5;
          v_meta = a_meta;
          gl_Position = vec4(a_ndcPos, 0.0, 1.0);
        }
      `;

      const glyphFs = `
        precision highp float;

        uniform sampler2D u_atlas;
        uniform sampler2D u_sceneTex;
        uniform vec2 u_resolution;
        uniform vec2 u_mouse;
        uniform float u_mouseActive;
        uniform float u_theme;
        uniform float u_time;
        uniform float u_mode; // 0.0 = Soft Physical Drop Shadow, 1.0 = Sculpted 3D Beveled Metal/Glass
        uniform float u_hasScene;

        varying vec2 v_uv;
        varying vec2 v_screenUv;
        varying vec4 v_meta;

        void main() {
          vec4 glyph = texture2D(u_atlas, v_uv);
          float opacity = v_meta.w;
          if (opacity < 0.01) discard;

          // --- PASS 2A: Grounded Soft Contact & Cast Drop Shadow ---
          if (u_mode < 0.5) {
            float sh = glyph.a;
            if (sh < 0.008) discard;
            float lift = v_meta.z;
            vec3 darkShCol = vec3(0.008, 0.010, 0.022);
            vec3 lightShCol = vec3(0.08, 0.09, 0.15);
            vec3 shCol = mix(darkShCol, lightShCol, u_theme);
            float shAlpha = sh * opacity * mix(0.62 - lift * 0.16, 0.34 - lift * 0.09, u_theme);
            gl_FragColor = vec4(shCol, clamp(shAlpha, 0.0, 0.85));
            return;
          }

          // --- PASS 2B: Physically-Shaded Sculpted 3D Relief Letters ---
          float mask = smoothstep(0.02, 0.96, glyph.r);
          if (mask < 0.005) discard;

          // Multi-scale finite differences on elevation map (G) -> exact 3D curved bevel normals
          vec2 e1 = vec2(2.4 / 2048.0, 2.4 / 1024.0);
          vec2 e2 = vec2(6.8 / 2048.0, 6.8 / 1024.0);

          float gL1 = texture2D(u_atlas, v_uv - vec2(e1.x, 0.0)).g;
          float gR1 = texture2D(u_atlas, v_uv + vec2(e1.x, 0.0)).g;
          float gU1 = texture2D(u_atlas, v_uv - vec2(0.0, e1.y)).g;
          float gD1 = texture2D(u_atlas, v_uv + vec2(0.0, e1.y)).g;

          float gL2 = texture2D(u_atlas, v_uv - vec2(e2.x, 0.0)).g;
          float gR2 = texture2D(u_atlas, v_uv + vec2(e2.x, 0.0)).g;
          float gU2 = texture2D(u_atlas, v_uv - vec2(0.0, e2.y)).g;
          float gD2 = texture2D(u_atlas, v_uv + vec2(0.0, e2.y)).g;

          float nx = (gL1 - gR1) * 3.5 + (gL2 - gR2) * 2.2;
          float ny = (gD1 - gU1) * 3.5 + (gD2 - gU2) * 2.2;
          vec3 N = normalize(vec3(nx, ny, 0.42));

          float edgeBevel = clamp(1.0 - smoothstep(0.32, 0.92, glyph.b), 0.0, 1.0);

          float aspect = u_resolution.x / max(1.0, u_resolution.y);
          vec2 pSt = (v_screenUv - 0.5) * vec2(aspect, 1.0);
          vec2 mSt = (u_mouse - 0.5) * vec2(aspect, 1.0);

          vec3 V = vec3(0.0, 0.0, 1.0);
          vec3 L_key = normalize(vec3(-0.38, 0.72, 0.78));
          vec3 L_fill = normalize(vec3(0.55, -0.42, 0.44));

          vec2 dCur = mSt - pSt;
          float curDist = length(dCur);
          vec3 L_cur = normalize(vec3(dCur.x * 2.5, dCur.y * 2.5, 0.44));
          float curAtten = exp(-curDist * 2.2) * u_mouseActive;

          vec3 H_key = normalize(L_key + V);
          vec3 H_cur = normalize(L_cur + V);

          float diffKey = max(dot(N, L_key), 0.0);
          float diffFill = max(dot(N, L_fill), 0.0);
          float specKey = pow(max(dot(N, H_key), 0.0), 46.0);
          float specSharp = pow(max(dot(N, H_cur), 0.0), 64.0) * curAtten;
          float specBroad = pow(max(dot(N, H_cur), 0.0), 14.0) * curAtten;
          float fresnel = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 2.4);

          vec3 bgRefract = vec3(0.0);
          vec3 bgReflect = vec3(0.0);
          if (u_hasScene > 0.5) {
            vec2 refractUv = clamp(v_screenUv - N.xy * 0.036, 0.002, 0.998);
            vec2 reflectUv = clamp(v_screenUv + reflect(-V, N).xy * 0.16, 0.002, 0.998);
            bgRefract = texture2D(u_sceneTex, refractUv).rgb;
            bgReflect = texture2D(u_sceneTex, reflectUv).rgb;
          }

          float charPhase = v_meta.x;
          float isTld = v_meta.y;
          float lift = v_meta.z;

          vec3 rimSpectrum = mix(
            vec3(0.96, 0.76, 0.48),
            vec3(0.32, 0.74, 0.98),
            0.5 + 0.5 * sin(charPhase * 6.283 + u_time * 0.85)
          );

          // Dark Mode Material: Sculpted Liquid Platinum-Silver + Champagne Gold .com
          vec3 dSilver = mix(vec3(0.80, 0.82, 0.88), vec3(0.97, 0.96, 0.93), diffKey * 0.82 + diffFill * 0.22);
          vec3 dGold = mix(vec3(0.74, 0.53, 0.33), vec3(0.97, 0.80, 0.56), diffKey * 0.85 + diffFill * 0.22);
          vec3 darkLetter = mix(dSilver, dGold, isTld);
          float dOcc = mix(0.68, 1.06, smoothstep(-0.65, 0.55, N.y * 0.7 + glyph.g * 0.48));
          darkLetter *= dOcc;
          if (u_hasScene > 0.5) {
            darkLetter = mix(darkLetter, darkLetter * 0.62 + bgReflect * 0.90 + bgRefract * 0.22, 0.22 + fresnel * 0.30);
          }
          darkLetter += vec3(1.0, 0.98, 0.95) * (specKey * 0.55 + edgeBevel * diffKey * 0.24);
          darkLetter += mix(vec3(1.0), rimSpectrum, 0.35) * (specSharp * 1.15 + specBroad * 0.26);
          darkLetter += rimSpectrum * fresnel * (0.32 + curAtten * 0.58 + lift * 0.45);

          // Light Mode Material: Sculpted Obsidian Black-Titanium Chrome + Dark Burnished Bronze .com
          vec3 lObsidian = mix(vec3(0.032, 0.036, 0.058), vec3(0.115, 0.130, 0.185), diffKey * 0.82 + diffFill * 0.34);
          vec3 lBronze = mix(vec3(0.18, 0.095, 0.055), vec3(0.42, 0.23, 0.12), diffKey * 0.85 + diffFill * 0.30);
          vec3 lightLetter = mix(lObsidian, lBronze, isTld);
          float lOcc = mix(0.74, 1.05, smoothstep(-0.65, 0.55, N.y * 0.7 + glyph.g * 0.48));
          lightLetter *= lOcc;
          if (u_hasScene > 0.5) {
            lightLetter = mix(lightLetter, lightLetter + bgReflect * 0.28, 0.16 + fresnel * 0.45);
          }
          lightLetter += vec3(0.96, 0.97, 1.0) * (specKey * 0.78 + specSharp * 1.15 + edgeBevel * diffKey * 0.32);
          lightLetter += mix(vec3(0.32, 0.34, 0.94), vec3(0.92, 0.55, 0.20), isTld) * fresnel * (0.36 + curAtten * 0.65 + lift * 0.45);

          vec3 col = mix(darkLetter, lightLetter, u_theme);
          gl_FragColor = vec4(clamp(col, 0.0, 1.0), mask * opacity);
        }
      `;

      const bgProg = createProg(quadVs, bgFs);
      const blitProg = createProg(quadVs, blitFs);
      const glyphProg = createProg(glyphVs, glyphFs);
      if (!bgProg || !blitProg || !glyphProg) return null;

      // Quad vertex buffer
      const quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );

      // Dynamic batch quad buffer for 22 glyphs (6 verts * 8 floats = 48 floats per glyph)
      const glyphBuf = gl.createBuffer();

      // Upload Multi-Channel Glyph Atlas
      const atlasTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      function uploadAtlas() {
        const bytes = buildGlyphAtlasBytes();
        if (!bytes) return false;
        gl.bindTexture(gl.TEXTURE_2D, atlasTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ATLAS_W, ATLAS_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
        gl.generateMipmap(gl.TEXTURE_2D);
        return true;
      }

      if (!uploadAtlas()) return null;

      // Scene Framebuffer for Pass 1 fluid background -> Pass 2 live glass refraction & reflection
      const sceneFbo = gl.createFramebuffer();
      const sceneTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, sceneTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const pipeline = {
        gl,
        bgProg,
        blitProg,
        glyphProg,
        quadBuf,
        glyphBuf,
        atlasTex,
        sceneFbo,
        sceneTex,
        hasFbo: false,
        uploadAtlas,
        resizeFbo(w, h) {
          gl.bindTexture(gl.TEXTURE_2D, sceneTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFbo);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTex, 0);
          pipeline.hasFbo = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        },
        bgLocs: {
          resolution: gl.getUniformLocation(bgProg, 'u_resolution'),
          time: gl.getUniformLocation(bgProg, 'u_time'),
          theme: gl.getUniformLocation(bgProg, 'u_theme'),
          mouse: gl.getUniformLocation(bgProg, 'u_mouse'),
          mouseVel: gl.getUniformLocation(bgProg, 'u_mouseVel'),
          mouseActive: gl.getUniformLocation(bgProg, 'u_mouseActive'),
          trail: gl.getUniformLocation(bgProg, 'u_trail'),
          waves: gl.getUniformLocation(bgProg, 'u_waves'),
          posAttr: gl.getAttribLocation(bgProg, 'a_pos')
        },
        blitLocs: {
          sceneTex: gl.getUniformLocation(blitProg, 'u_sceneTex'),
          posAttr: gl.getAttribLocation(blitProg, 'a_pos')
        },
        glyphLocs: {
          atlas: gl.getUniformLocation(glyphProg, 'u_atlas'),
          sceneTex: gl.getUniformLocation(glyphProg, 'u_sceneTex'),
          resolution: gl.getUniformLocation(glyphProg, 'u_resolution'),
          mouse: gl.getUniformLocation(glyphProg, 'u_mouse'),
          mouseActive: gl.getUniformLocation(glyphProg, 'u_mouseActive'),
          theme: gl.getUniformLocation(glyphProg, 'u_theme'),
          time: gl.getUniformLocation(glyphProg, 'u_time'),
          mode: gl.getUniformLocation(glyphProg, 'u_mode'),
          hasScene: gl.getUniformLocation(glyphProg, 'u_hasScene'),
          ndcPosAttr: gl.getAttribLocation(glyphProg, 'a_ndcPos'),
          uvAttr: gl.getAttribLocation(glyphProg, 'a_uv'),
          metaAttr: gl.getAttribLocation(glyphProg, 'a_meta')
        },
        trailData: new Float32Array(12 * 4),
        wavesData: new Float32Array(4 * 4),
        shadowVerts: new Float32Array(rawText.length * 6 * 8),
        letterVerts: new Float32Array(rawText.length * 6 * 8)
      };

      return pipeline;
    }

    const webgl = initWebGLPipeline(shaderCanvas);
    if (webgl) {
      stage.classList.add('webgl-type-active');
    }

    let palette = getThemePalette();
    let currentThemeMix = palette.targetThemeMix;
    const themeObserver = new MutationObserver(() => {
      palette = getThemePalette();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let filaments = [];
    const trail = [];
    const sparks = [];
    const shockwaves = [];

    function createFilament(randomPos = true) {
      const x = randomPos ? Math.random() * vw : (Math.random() < 0.5 ? -8 : vw + 8);
      const y = Math.random() * vh;
      return {
        x,
        y,
        vx: 0,
        vy: 0,
        speedBias: 0.72 + Math.random() * 0.75,
        maxLen: 24 + Math.floor(Math.random() * 14),
        pts: [{ x, y }],
        width: 0.45 + Math.random() * 0.75,
        colorIdx: Math.floor(Math.random() * 3),
        phase: Math.random() * Math.PI * 2,
        energy: 0
      };
    }

    function resizeCanvases() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (shaderCanvas) {
        shaderCanvas.width = Math.max(1, Math.floor(vw * dpr));
        shaderCanvas.height = Math.max(1, Math.floor(vh * dpr));
        if (webgl) {
          webgl.gl.viewport(0, 0, shaderCanvas.width, shaderCanvas.height);
          webgl.resizeFbo(shaderCanvas.width, shaderCanvas.height);
        }
      }

      if (ribbonCtx) {
        ribbonCanvas.width = Math.max(1, Math.floor(vw * dpr));
        ribbonCanvas.height = Math.max(1, Math.floor(vh * dpr));
        ribbonCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const targetFilaments = prefersReducedMotion
        ? 18
        : Math.max(48, Math.min(92, Math.floor((vw * vh) / 18000)));

      if (filaments.length < targetFilaments) {
        while (filaments.length < targetFilaments) filaments.push(createFilament(true));
      } else if (filaments.length > targetFilaments) {
        filaments.length = targetFilaments;
      }

      measureCharPositions();
    }

    resizeCanvases();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (webgl) webgl.uploadAtlas();
        measureCharPositions();
      });
    }

    let resizeRaf = null;
    window.addEventListener('resize', () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resizeCanvases);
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

    function spawnShockwave(x, y, maxRadius = 420) {
      shockwaves.push({ x, y, radius: 6, maxRadius, alpha: 1 });
      if (shockwaves.length > 4) shockwaves.shift();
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
        const delay = Math.abs(idx - originIdx) * 28;
        setTimeout(() => {
          c.vy -= 5.4;
          c.glow = 1.0;
          c.scrambleUntil = performance.now() + 190;
          c.nextSwap = 0;
        }, delay);
      });

      const hitChar = charStates[originIdx];
      spawnShockwave(hitChar ? hitChar.cx : clientX, hitChar ? hitChar.cy : vh * 0.5, 480);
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
      spawnShockwave(e.clientX, e.clientY, 440);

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

    brandEl.setAttribute('tabindex', '0');
    brandEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerWordRipple(vw * 0.5);
      }
    });

    let time = 0;
    let rafId = null;

    function writeQuadToBuffer(buf, quadIdx, centerX, centerY, quadSize, rotDeg, u0, v0, u1, v1, charPhase, isTld, liftNorm, opacity) {
      const half = quadSize * 0.5;
      const rad = (rotDeg * Math.PI) / 180;
      const cosR = Math.cos(rad);
      const sinR = Math.sin(rad);

      function toNdcX(px) { return (px / vw) * 2.0 - 1.0; }
      function toNdcY(py) { return 1.0 - (py / vh) * 2.0; }

      function cornerNdc(lx, ly) {
        const rx = lx * cosR - ly * sinR;
        const ry = lx * sinR + ly * cosR;
        return [toNdcX(centerX + rx), toNdcY(centerY + ry)];
      }

      const pTL = cornerNdc(-half, -half);
      const pTR = cornerNdc(half, -half);
      const pBL = cornerNdc(-half, half);
      const pBR = cornerNdc(half, half);

      const verts = [
        pBL[0], pBL[1], u0, v1,
        pBR[0], pBR[1], u1, v1,
        pTL[0], pTL[1], u0, v0,
        pTL[0], pTL[1], u0, v0,
        pBR[0], pBR[1], u1, v1,
        pTR[0], pTR[1], u1, v0
      ];

      let base = quadIdx * 6 * 8;
      for (let v = 0; v < 6; v++) {
        const s = v * 4;
        buf[base++] = verts[s];
        buf[base++] = verts[s + 1];
        buf[base++] = verts[s + 2];
        buf[base++] = verts[s + 3];
        buf[base++] = charPhase;
        buf[base++] = isTld;
        buf[base++] = liftNorm;
        buf[base++] = opacity;
      }
    }

    function updateSceneAndPhysics(now) {
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = lerp(pointer.x, pointer.rawX, 0.22);
      pointer.y = lerp(pointer.y, pointer.rawY, 0.22);
      pointer.vx = pointer.x - pointer.prevX;
      pointer.vy = pointer.y - pointer.prevY;
      pointer.haloOpacity = lerp(pointer.haloOpacity, pointer.active ? 1 : 0, 0.08);
      currentThemeMix = lerp(currentThemeMix, palette.targetThemeMix, 0.1);

      const speed = Math.hypot(pointer.vx, pointer.vy);
      stage.style.setProperty('--cx-px', pointer.x.toFixed(1) + 'px');
      stage.style.setProperty('--cy-px', pointer.y.toFixed(1) + 'px');
      stage.style.setProperty('--halo-opacity', pointer.haloOpacity.toFixed(3));

      if (pointer.active && !prefersReducedMotion && speed > 0.5) {
        trail.push({ x: pointer.x, y: pointer.y, life: 1.0, speed: Math.min(1, speed / 30) });
        if (trail.length > 12) trail.shift();

        if (speed > 4.2 && sparks.length < 44) {
          sparks.push({
            x: pointer.x + (Math.random() - 0.5) * 14,
            y: pointer.y + (Math.random() - 0.5) * 14,
            vx: -pointer.vx * 0.14 + (Math.random() - 0.5) * 1.1,
            vy: -pointer.vy * 0.14 + (Math.random() - 0.5) * 1.1,
            size: 0.75 + Math.random() * 1.1,
            life: 1.0,
            colorIdx: Math.floor(Math.random() * 3)
          });
        }
      }

      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= 0.032;
        if (trail[i].life <= 0) trail.splice(i, 1);
      }

      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += 11.5;
        sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.alpha <= 0.01) shockwaves.splice(i, 1);
      }

      // --- Update Per-Letter Spring Physics ---
      const effectRadius = Math.max(135, Math.min(230, vw * 0.24));
      const cyclePos = ((time * 11) % (charStates.length + 34)) - 7;

      for (let i = 0; i < charStates.length; i++) {
        const c = charStates[i];

        if (!prefersReducedMotion) {
          if (now < c.startAt) {
            c.opacity = 0;
            continue;
          }
          c.opacity = lerp(c.opacity, 1, 0.22);

          if (now < c.scrambleUntil) {
            if (now >= c.nextSwap) {
              c.activeGlyph = randomGlyphFor(c.orig);
              c.nextSwap = now + 38;
            }
            c.glow = Math.max(c.glow, 0.92);
          } else {
            c.activeGlyph = c.orig;
          }
        } else {
          c.activeGlyph = c.orig;
          c.opacity = 1;
        }

        const gleamDist = Math.abs(i - cyclePos);
        const gleam = prefersReducedMotion ? 0 : Math.max(0, 1 - gleamDist / 3.2);
        const ambientFloat = prefersReducedMotion ? 0 : Math.sin(time * 2.0 - i * 0.32) * 1.15;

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

        const targetY = ambientFloat - inf * 16 - gleam * 2.0;
        const targetX = dist > 0.5 && inf > 0 ? (dx / dist) * inf * 4.8 : 0;
        const targetScale = 1 + inf * 0.15 + gleam * 0.03;
        const targetRotZ = inf > 0 ? (dx / effectRadius) * inf * 3.8 : 0;

        c.vx = (c.vx + (targetX - c.x) * 0.18) * 0.72;
        c.vy = (c.vy + (targetY - c.y) * 0.18) * 0.72;
        c.x += c.vx;
        c.y += c.vy;

        c.scale = lerp(c.scale, targetScale, 0.2);
        c.rotZ = lerp(c.rotZ, targetRotZ, 0.18);
        c.glow = lerp(c.glow, Math.max(inf, gleam * 0.5), 0.16);
      }

      // --- WebGL 2-Pass Rendering: Pass 1 (Liquid Background) -> Pass 2 (Drop Shadows + Physical 3D Letters) ---
      if (webgl) {
        const { gl, bgProg, blitProg, glyphProg, quadBuf, glyphBuf, atlasTex, sceneFbo, sceneTex, hasFbo, bgLocs, blitLocs, glyphLocs, trailData, wavesData, shadowVerts, letterVerts } = webgl;

        gl.disable(gl.BLEND);
        // Unbind sceneTex before attaching sceneFbo to avoid WebGL texture feedback loops
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, null);

        gl.bindFramebuffer(gl.FRAMEBUFFER, hasFbo ? sceneFbo : null);
        gl.useProgram(bgProg);
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        gl.enableVertexAttribArray(bgLocs.posAttr);
        gl.vertexAttribPointer(bgLocs.posAttr, 2, gl.FLOAT, false, 0, 0);

        gl.uniform2f(bgLocs.resolution, shaderCanvas.width, shaderCanvas.height);
        gl.uniform1f(bgLocs.time, prefersReducedMotion ? 0.0 : time);
        gl.uniform1f(bgLocs.theme, currentThemeMix);
        gl.uniform2f(bgLocs.mouse, pointer.x / Math.max(1, vw), 1.0 - pointer.y / Math.max(1, vh));
        gl.uniform2f(bgLocs.mouseVel, pointer.vx / Math.max(1, vw), -pointer.vy / Math.max(1, vh));
        gl.uniform1f(bgLocs.mouseActive, pointer.haloOpacity);

        trailData.fill(0);
        for (let i = 0; i < Math.min(12, trail.length); i++) {
          const tp = trail[i];
          trailData[i * 4] = tp.x / Math.max(1, vw);
          trailData[i * 4 + 1] = 1.0 - tp.y / Math.max(1, vh);
          trailData[i * 4 + 2] = tp.life;
          trailData[i * 4 + 3] = tp.speed;
        }
        gl.uniform4fv(bgLocs.trail, trailData);

        wavesData.fill(0);
        const minDim = Math.max(1, Math.min(vw, vh));
        for (let i = 0; i < Math.min(4, shockwaves.length); i++) {
          const sw = shockwaves[i];
          wavesData[i * 4] = sw.x / Math.max(1, vw);
          wavesData[i * 4 + 1] = 1.0 - sw.y / Math.max(1, vh);
          wavesData[i * 4 + 2] = sw.radius / minDim;
          wavesData[i * 4 + 3] = sw.alpha;
        }
        gl.uniform4fv(bgLocs.waves, wavesData);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        if (hasFbo) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.useProgram(blitProg);
          gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
          gl.enableVertexAttribArray(blitLocs.posAttr);
          gl.vertexAttribPointer(blitLocs.posAttr, 2, gl.FLOAT, false, 0, 0);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, sceneTex);
          gl.uniform1i(blitLocs.sceneTex, 0);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }

        // Prepare batch vertices for Soft Shadows & Physical 3D Letters
        const scaleFactor = domFontSize / ATLAS_FONT_SIZE;
        const baseQuadSize = CELL_SIZE * scaleFactor;
        const baselineShiftPx = (CELL_BASELINE_OFFSET - CELL_SIZE * 0.5) * scaleFactor;
        const du = CELL_SIZE / ATLAS_W;
        const dv = CELL_SIZE / ATLAS_H;
        const padU = 2.0 / ATLAS_W;
        const padV = 2.0 / ATLAS_H;

        for (let i = 0; i < charStates.length; i++) {
          const c = charStates[i];
          const slot = glyphMap.get(c.activeGlyph) || glyphMap.get(c.orig);
          const u0 = slot.col * du + padU;
          const v0 = slot.row * dv + padV;
          const u1 = (slot.col + 1) * du - padU;
          const v1 = (slot.row + 1) * dv - padV;

          const qCenterX = c.cx + c.x;
          const qCenterY = baselineY - baselineShiftPx + c.y;
          const qSize = baseQuadSize * c.scale;
          const liftNorm = Math.min(1.0, Math.max(0.0, (-c.y) / 20.0 + c.glow * 0.35));

          // Cast shadow shifts away from cursor spotlight + drops slightly farther down when levitating
          const lightShiftX = pointer.active ? (c.cx - pointer.x) * 0.032 * pointer.haloOpacity : 3.5;
          const lightShiftY = pointer.active ? (c.cy - pointer.y) * 0.032 * pointer.haloOpacity : 5.5;
          const shCenterX = qCenterX + 4.5 + lightShiftX + liftNorm * 3.0;
          const shCenterY = qCenterY + 6.5 + lightShiftY + liftNorm * 12.0;
          const shSize = qSize * (1.01 + liftNorm * 0.05);

          writeQuadToBuffer(
            shadowVerts, i, shCenterX, shCenterY, shSize, c.rotZ,
            u0, v0, u1, v1, i / charStates.length, c.isTld ? 1.0 : 0.0, liftNorm, c.opacity
          );
          writeQuadToBuffer(
            letterVerts, i, qCenterX, qCenterY, qSize, c.rotZ,
            u0, v0, u1, v1, i / charStates.length, c.isTld ? 1.0 : 0.0, Math.max(liftNorm, c.glow), c.opacity
          );
        }

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(glyphProg);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, atlasTex);
        gl.uniform1i(glyphLocs.atlas, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, sceneTex);
        gl.uniform1i(glyphLocs.sceneTex, 1);

        gl.uniform2f(glyphLocs.resolution, shaderCanvas.width, shaderCanvas.height);
        gl.uniform2f(glyphLocs.mouse, pointer.x / Math.max(1, vw), 1.0 - pointer.y / Math.max(1, vh));
        gl.uniform1f(glyphLocs.mouseActive, pointer.haloOpacity);
        gl.uniform1f(glyphLocs.theme, currentThemeMix);
        gl.uniform1f(glyphLocs.time, prefersReducedMotion ? 0.0 : time);
        gl.uniform1f(glyphLocs.hasScene, hasFbo ? 1.0 : 0.0);

        gl.bindBuffer(gl.ARRAY_BUFFER, glyphBuf);
        const stride = 8 * 4;
        gl.enableVertexAttribArray(glyphLocs.ndcPosAttr);
        gl.vertexAttribPointer(glyphLocs.ndcPosAttr, 2, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(glyphLocs.uvAttr);
        gl.vertexAttribPointer(glyphLocs.uvAttr, 2, gl.FLOAT, false, stride, 2 * 4);
        gl.enableVertexAttribArray(glyphLocs.metaAttr);
        gl.vertexAttribPointer(glyphLocs.metaAttr, 4, gl.FLOAT, false, stride, 4 * 4);

        // Pass 2A: Grounded Cast Shadows
        gl.uniform1f(glyphLocs.mode, 0.0);
        gl.bufferData(gl.ARRAY_BUFFER, shadowVerts, gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.TRIANGLES, 0, charStates.length * 6);

        // Pass 2B: Physical 3D Beveled Sculpted Letters
        gl.uniform1f(glyphLocs.mode, 1.0);
        gl.bufferData(gl.ARRAY_BUFFER, letterVerts, gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.TRIANGLES, 0, charStates.length * 6);

        gl.disableVertexAttribArray(glyphLocs.uvAttr);
        gl.disableVertexAttribArray(glyphLocs.metaAttr);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.disable(gl.BLEND);
      } else {
        // Clean CSS gradient fallback if WebGL isn't available
        for (let i = 0; i < charStates.length; i++) {
          const c = charStates[i];
          c.span.textContent = c.activeGlyph;
          c.span.style.opacity = c.opacity.toFixed(3);
          c.span.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0) scale(${c.scale.toFixed(3)}) rotate(${c.rotZ.toFixed(2)}deg)`;
          const base = c.isTld ? palette.tldRgb : palette.baseRgb;
          const accent = sampleSpectrum(palette.accentStops, i / charStates.length - time * 0.11);
          const col = mixRgb(base, accent, Math.min(1, c.glow));
          c.span.style.backgroundImage = `linear-gradient(135deg, ${rgbStr(col)}, ${rgbStr(base)})`;
        }
      }

      // --- Silk Curl Filaments Flowing Around the 3D Word (Zero Polygons) ---
      if (!ribbonCtx) return;
      ribbonCtx.clearRect(0, 0, vw, vh);

      const mouseRadius = Math.max(170, Math.min(260, vw * 0.22));
      const boxPadX = 28;
      const boxPadY = 24;
      const boxCx = (brandBounds.left + brandBounds.right) * 0.5;
      const boxCy = (brandBounds.top + brandBounds.bottom) * 0.5;
      const boxHalfW = Math.max(60, (brandBounds.right - brandBounds.left) * 0.5 + boxPadX);
      const boxHalfH = Math.max(24, (brandBounds.bottom - brandBounds.top) * 0.5 + boxPadY);

      for (let i = 0; i < filaments.length; i++) {
        const f = filaments[i];

        if (!prefersReducedMotion) {
          const angle =
            Math.sin(f.x * 0.0021 + time * 0.42 + f.phase * 0.15) * 2.15 +
            Math.cos(f.y * 0.0021 - time * 0.34) * 2.15;
          f.vx += Math.cos(angle) * 0.085 * f.speedBias;
          f.vy += Math.sin(angle) * 0.085 * f.speedBias;
        }

        if (pointer.active) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouseRadius && dist > 1) {
            const rawF = 1 - dist / mouseRadius;
            const factor = rawF * rawF;
            const nx = dx / dist;
            const ny = dy / dist;
            if (dist < mouseRadius * 0.48) {
              f.vx += nx * factor * 0.42;
              f.vy += ny * factor * 0.42;
            }
            f.vx += -ny * factor * 0.26 + pointer.vx * factor * 0.042;
            f.vy += nx * factor * 0.26 + pointer.vy * factor * 0.042;
            f.energy = lerp(f.energy, Math.min(1, rawF * 1.25), 0.18);
          } else {
            f.energy *= 0.94;
          }
        } else {
          f.energy *= 0.94;
        }

        // Deflect streamlines smoothly around the physical hero typography zone
        const ndx = (f.x - boxCx) / boxHalfW;
        const ndy = (f.y - boxCy) / boxHalfH;
        const boxDist = Math.hypot(ndx, ndy);
        if (boxDist < 1.25 && boxDist > 0.01) {
          const deflect = (1.25 - boxDist) * 0.28;
          f.vx += (ndx / boxDist) * deflect;
          f.vy += (ndy / boxDist) * deflect;
        }

        for (let s = 0; s < shockwaves.length; s++) {
          const sw = shockwaves[s];
          const dx = f.x - sw.x;
          const dy = f.y - sw.y;
          const dist = Math.hypot(dx, dy);
          if (Math.abs(dist - sw.radius) < 28 && dist > 1) {
            const kick = sw.alpha * 1.1;
            f.vx += (dx / dist) * kick;
            f.vy += (dy / dist) * kick;
            f.energy = Math.min(1, f.energy + sw.alpha * 0.85);
          }
        }

        f.vx *= 0.955;
        f.vy *= 0.955;
        const mag = Math.hypot(f.vx, f.vy);
        if (mag > 4.6) {
          f.vx = (f.vx / mag) * 4.6;
          f.vy = (f.vy / mag) * 4.6;
        }

        f.x += f.vx;
        f.y += f.vy;

        let wrapped = false;
        if (f.x < -16) { f.x = vw + 14; wrapped = true; }
        else if (f.x > vw + 16) { f.x = -14; wrapped = true; }
        if (f.y < -16) { f.y = vh + 14; wrapped = true; }
        else if (f.y > vh + 16) { f.y = -14; wrapped = true; }

        if (wrapped) {
          f.pts = [{ x: f.x, y: f.y }];
        } else {
          f.pts.push({ x: f.x, y: f.y });
          if (f.pts.length > f.maxLen) f.pts.shift();
        }

        // Fade streamlines gracefully if any pass across the text box so typography stays crystal clear
        const fadeNearWord = boxDist < 1.0 ? Math.max(0.08, boxDist * boxDist * 0.5) : 1.0;

        if (f.pts.length >= 3) {
          const rgb = palette.filamentStops[f.colorIdx];
          const alpha = Math.min(0.85, palette.filamentAlpha + f.energy * palette.filamentBoostAlpha) * fadeNearWord;

          ribbonCtx.lineCap = 'round';
          ribbonCtx.lineJoin = 'round';

          for (let k = 1; k < f.pts.length - 1; k++) {
            const p0 = f.pts[k - 1];
            const p1 = f.pts[k];
            const p2 = f.pts[k + 1];
            const mx1 = (p0.x + p1.x) * 0.5;
            const my1 = (p0.y + p1.y) * 0.5;
            const mx2 = (p1.x + p2.x) * 0.5;
            const my2 = (p1.y + p2.y) * 0.5;
            const segT = k / (f.pts.length - 1);

            ribbonCtx.strokeStyle = rgbStr(rgb, alpha * segT * segT);
            ribbonCtx.lineWidth = Math.max(0.35, f.width * (0.35 + segT * 0.9 + f.energy * 0.6));
            ribbonCtx.beginPath();
            ribbonCtx.moveTo(mx1, my1);
            ribbonCtx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
            ribbonCtx.stroke();
          }
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        sp.life -= 0.038;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const rgb = palette.filamentStops[sp.colorIdx];
        ribbonCtx.fillStyle = rgbStr(rgb, sp.life * 0.65);
        ribbonCtx.beginPath();
        ribbonCtx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
        ribbonCtx.fill();
      }
    }

    function frame(now) {
      if (document.hidden) {
        rafId = null;
        return;
      }
      time += 0.016;
      updateSceneAndPhysics(now);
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