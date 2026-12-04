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

  // --- 8. INTERACTIVE HOLDING SCREEN (WEBGL HD LIQUID + SILK FILAMENTS + SPECULAR TYPE) ---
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
          baseSecondaryRgb: [52, 57, 78],
          tldRgb: [156, 102, 68],
          tldSecondaryRgb: [198, 128, 72],
          specularRgb: [99, 102, 241],
          accentStops: [
            [217, 119, 6],   // Rich Amber
            [79, 70, 229],   // Royal Indigo
            [2, 132, 199]    // Cerulean
          ],
          filamentStops: [
            [180, 95, 25],
            [79, 70, 229],
            [2, 132, 199]
          ],
          filamentAlpha: 0.24,
          filamentBoostAlpha: 0.48
        };
      }
      return {
        isLight: false,
        targetThemeMix: 0.0,
        baseRgb: [246, 243, 236],
        baseSecondaryRgb: [204, 198, 186],
        tldRgb: [222, 174, 124],
        tldSecondaryRgb: [176, 128, 82],
        specularRgb: [255, 255, 255],
        accentStops: [
          [245, 196, 124], // Warm Gold
          [139, 148, 255], // Luminous Indigo
          [56, 189, 248]   // Crisp Cyan
        ],
        filamentStops: [
          [212, 163, 115],
          [129, 140, 248],
          [56, 189, 248]
        ],
        filamentAlpha: 0.20,
        filamentBoostAlpha: 0.52
      };
    }

    function sampleSpectrum(stops, phase) {
      const p = ((phase % 1) + 1) % 1;
      const scaled = p * stops.length;
      const idx = Math.floor(scaled);
      const frac = scaled - idx;
      return mixRgb(stops[idx % stops.length], stops[(idx + 1) % stops.length], frac);
    }

    // --- Split Brand Characters with Ambient Optical Glow + Crisp Vector Front ---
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

      const glowSpan = document.createElement('span');
      glowSpan.className = 'brand-char-glow';
      glowSpan.textContent = ch;

      const span = document.createElement('span');
      span.className = 'brand-char';
      span.textContent = ch;

      wrap.appendChild(glowSpan);
      wrap.appendChild(span);
      visualRow.appendChild(wrap);

      charStates.push({
        wrap,
        glowSpan,
        span,
        orig: ch,
        idx: i,
        isTld: dotIdx !== -1 && i >= dotIdx,
        cx: 0,
        cy: 0,
        x: 0,
        y: prefersReducedMotion ? 0 : 26,
        vx: 0,
        vy: 0,
        scale: prefersReducedMotion ? 1 : 0.78,
        rotZ: 0,
        glow: 0,
        opacity: prefersReducedMotion ? 1 : 0,
        startAt: prefersReducedMotion ? 0 : nowInit + 70 + i * 24,
        scrambleUntil: prefersReducedMotion ? 0 : nowInit + 250 + i * 24,
        nextSwap: 0
      });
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

    // --- WebGL Full-Res Domain-Warped Liquid & Caustics Engine ---
    function initWebGLShader(canvas) {
      if (!canvas) return null;
      const gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance'
      }) || canvas.getContext('experimental-webgl');

      if (!gl) return null;

      const vsSource = `
        attribute vec2 a_pos;
        void main() {
          gl_Position = vec4(a_pos, 0.0, 1.0);
        }
      `;

      const fsSource = `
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

          vec2 p = st * 1.45;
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
          float ridge1 = pow(clamp(1.0 - abs(f - 0.52) * 3.0, 0.0, 1.0), 2.7);
          float ridge2 = pow(clamp(1.0 - abs(r.x - 0.5) * 3.2, 0.0, 1.0), 3.0);
          float fineSilk = pow(0.5 + 0.5 * sin(f * 17.5 + r.y * 8.0 - t * 0.5), 6.5);
          float liquidGlow = clamp(mEnergy * 0.75 + waveGlow * 0.85, 0.0, 1.35);

          // Dark obsidian liquid silk palette
          vec3 dBase = vec3(0.022, 0.026, 0.045);
          vec3 dSapphire = vec3(0.065, 0.095, 0.215);
          vec3 dIndigo = vec3(0.32, 0.35, 0.88);
          vec3 dGold = vec3(0.84, 0.64, 0.45);
          vec3 dCyan = vec3(0.18, 0.72, 0.94);

          vec3 darkCol = mix(dBase, dSapphire, fold * 0.85);
          darkCol = mix(darkCol, dIndigo * 0.58, smoothstep(0.35, 0.82, r.x) * 0.65);
          darkCol += dGold * ridge1 * (0.20 + liquidGlow * 0.28);
          darkCol += dCyan * ridge2 * (0.14 + liquidGlow * 0.24);
          darkCol += mix(dGold, dCyan, r.y) * fineSilk * (0.14 + liquidGlow * 0.32);
          darkCol += vec3(0.95, 0.88, 0.78) * coreInf * (ridge1 + fineSilk * 0.7) * 0.24;
          darkCol *= clamp(1.0 - dot(st * 0.52, st * 0.52) * 0.38, 0.62, 1.0);

          // Light alabaster & iridescent mineral silk palette
          vec3 lBase = vec3(0.978, 0.970, 0.953);
          vec3 lWarm = vec3(0.935, 0.908, 0.865);
          vec3 lIndigo = vec3(0.38, 0.36, 0.88);
          vec3 lAmber = vec3(0.84, 0.51, 0.22);
          vec3 lSky = vec3(0.08, 0.58, 0.88);

          vec3 lightCol = mix(lBase, lWarm, fold * 0.68);
          vec3 lTint = mix(lAmber, lIndigo, smoothstep(0.28, 0.74, r.x));
          lTint = mix(lTint, lSky, smoothstep(0.45, 0.85, q.y) * 0.55);
          lightCol = mix(lightCol, lTint, (ridge1 * 0.14 + ridge2 * 0.11 + liquidGlow * 0.10));
          lightCol += vec3(0.14, 0.12, 0.09) * fineSilk * (0.28 + liquidGlow * 0.45);
          lightCol = mix(lightCol, vec3(1.0, 0.99, 0.97), coreInf * 0.26);
          lightCol = clamp(lightCol, 0.0, 1.0);

          vec3 col = mix(darkCol, lightCol, u_theme);

          // Ultra-fine sub-pixel noise dither eliminates 8-bit banding cleanly
          float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
          col += dither * (1.25 / 255.0);

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
      `;

      function compile(type, src) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          console.warn('WebGL shader compile warning:', gl.getShaderInfoLog(shader));
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      }

      const vs = compile(gl.VERTEX_SHADER, vsSource);
      const fs = compile(gl.FRAGMENT_SHADER, fsSource);
      if (!vs || !fs) return null;

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        return null;
      }

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );

      const posLoc = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      return {
        gl,
        prog,
        locs: {
          resolution: gl.getUniformLocation(prog, 'u_resolution'),
          time: gl.getUniformLocation(prog, 'u_time'),
          theme: gl.getUniformLocation(prog, 'u_theme'),
          mouse: gl.getUniformLocation(prog, 'u_mouse'),
          mouseVel: gl.getUniformLocation(prog, 'u_mouseVel'),
          mouseActive: gl.getUniformLocation(prog, 'u_mouseActive'),
          trail: gl.getUniformLocation(prog, 'u_trail'),
          waves: gl.getUniformLocation(prog, 'u_waves')
        },
        trailData: new Float32Array(12 * 4),
        wavesData: new Float32Array(4 * 4)
      };
    }

    const webgl = initWebGLShader(shaderCanvas);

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
        }
      }

      if (ribbonCtx) {
        ribbonCanvas.width = Math.max(1, Math.floor(vw * dpr));
        ribbonCanvas.height = Math.max(1, Math.floor(vh * dpr));
        ribbonCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const targetFilaments = prefersReducedMotion
        ? 18
        : Math.max(48, Math.min(96, Math.floor((vw * vh) / 17000)));

      if (filaments.length < targetFilaments) {
        while (filaments.length < targetFilaments) filaments.push(createFilament(true));
      } else if (filaments.length > targetFilaments) {
        filaments.length = targetFilaments;
      }

      measureCharPositions();
    }

    resizeCanvases();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureCharPositions);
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

    function updateBackground() {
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

      // Record smooth fluid wake stamps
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

      // 1. Render Full-Res WebGL Domain-Warped Liquid Silk Shader
      if (webgl) {
        const { gl, prog, locs, trailData, wavesData } = webgl;
        gl.useProgram(prog);
        gl.uniform2f(locs.resolution, shaderCanvas.width, shaderCanvas.height);
        gl.uniform1f(locs.time, prefersReducedMotion ? 0.0 : time);
        gl.uniform1f(locs.theme, currentThemeMix);
        gl.uniform2f(locs.mouse, pointer.x / Math.max(1, vw), 1.0 - pointer.y / Math.max(1, vh));
        gl.uniform2f(locs.mouseVel, pointer.vx / Math.max(1, vw), -pointer.vy / Math.max(1, vh));
        gl.uniform1f(locs.mouseActive, pointer.haloOpacity);

        trailData.fill(0);
        for (let i = 0; i < Math.min(12, trail.length); i++) {
          const tp = trail[i];
          trailData[i * 4] = tp.x / Math.max(1, vw);
          trailData[i * 4 + 1] = 1.0 - tp.y / Math.max(1, vh);
          trailData[i * 4 + 2] = tp.life;
          trailData[i * 4 + 3] = tp.speed;
        }
        gl.uniform4fv(locs.trail, trailData);

        wavesData.fill(0);
        const minDim = Math.max(1, Math.min(vw, vh));
        for (let i = 0; i < Math.min(4, shockwaves.length); i++) {
          const sw = shockwaves[i];
          wavesData[i * 4] = sw.x / Math.max(1, vw);
          wavesData[i * 4 + 1] = 1.0 - sw.y / Math.max(1, vh);
          wavesData[i * 4 + 2] = sw.radius / minDim;
          wavesData[i * 4 + 3] = sw.alpha;
        }
        gl.uniform4fv(locs.waves, wavesData);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      // 2. Render HD Smooth Curl-Flow Silk Filaments (Zero Polygons / Zero Constellations)
      if (!ribbonCtx) return;
      ribbonCtx.clearRect(0, 0, vw, vh);

      const mouseRadius = Math.max(170, Math.min(260, vw * 0.22));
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

        if (f.pts.length >= 3) {
          const rgb = palette.filamentStops[f.colorIdx];
          const alpha = Math.min(0.85, palette.filamentAlpha + f.energy * palette.filamentBoostAlpha);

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

      // Crisp optical velocity micro-sparks near active cursor sweep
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

    function updateLetters(now) {
      const effectRadius = Math.max(135, Math.min(230, vw * 0.24));
      const cyclePos = ((time * 12) % (charStates.length + 34)) - 7;

      for (let i = 0; i < charStates.length; i++) {
        const c = charStates[i];

        if (!prefersReducedMotion) {
          if (now < c.startAt) {
            c.span.style.opacity = '0';
            c.glowSpan.style.opacity = '0';
            continue;
          }

          c.opacity = lerp(c.opacity, 1, 0.22);

          if (now < c.scrambleUntil) {
            if (now >= c.nextSwap) {
              const glyph = randomGlyphFor(c.orig);
              c.span.textContent = glyph;
              c.glowSpan.textContent = glyph;
              c.nextSwap = now + 38;
            }
            c.glow = Math.max(c.glow, 0.92);
          } else if (c.span.textContent !== c.orig) {
            c.span.textContent = c.orig;
            c.glowSpan.textContent = c.orig;
          }
        }

        const gleamDist = Math.abs(i - cyclePos);
        const gleam = prefersReducedMotion ? 0 : Math.max(0, 1 - gleamDist / 3.2);
        const ambientFloat = prefersReducedMotion ? 0 : Math.sin(time * 2.0 - i * 0.32) * 1.25;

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

        // Crisp 2D spring displacement (avoids 3D CSS bitmap blur on high-DPI text)
        const targetY = ambientFloat - inf * 16 - gleam * 2.2;
        const targetX = dist > 0.5 && inf > 0 ? (dx / dist) * inf * 5.2 : 0;
        const targetScale = 1 + inf * 0.16 + gleam * 0.035;
        const targetRotZ = inf > 0 ? (dx / effectRadius) * inf * 4.2 : 0;

        c.vx = (c.vx + (targetX - c.x) * 0.18) * 0.72;
        c.vy = (c.vy + (targetY - c.y) * 0.18) * 0.72;
        c.x += c.vx;
        c.y += c.vy;

        c.scale = lerp(c.scale, targetScale, 0.2);
        c.rotZ = lerp(c.rotZ, targetRotZ, 0.18);
        c.glow = lerp(c.glow, Math.max(inf, gleam * 0.5), 0.16);

        const basePrimary = c.isTld ? palette.tldRgb : palette.baseRgb;
        const baseSecondary = c.isTld ? palette.tldSecondaryRgb : palette.baseSecondaryRgb;
        const accent = sampleSpectrum(palette.accentStops, i / charStates.length - time * 0.11);
        const intensity = Math.min(1, Math.max(inf * 1.05, c.glow));

        // Dynamic light angle pointing specular highlight toward cursor
        const lightAngle = inf > 0.04
          ? Math.round((Math.atan2(pointer.y - c.cy, pointer.x - c.cx) * 180) / Math.PI + 90)
          : 132;

        const cTop = mixRgb(basePrimary, palette.specularRgb, intensity * 0.45);
        const cMid = mixRgb(basePrimary, accent, Math.min(1, intensity * 1.15));
        const cBot = mixRgb(baseSecondary, accent, intensity * 0.85);

        const transformStr =
          `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0) ` +
          `scale(${c.scale.toFixed(3)}) ` +
          `rotate(${c.rotZ.toFixed(2)}deg)`;

        c.span.style.opacity = c.opacity.toFixed(3);
        c.span.style.transform = transformStr;
        c.span.style.backgroundImage = `linear-gradient(${lightAngle}deg, ${rgbStr(cTop)} 0%, ${rgbStr(cMid)} 52%, ${rgbStr(cBot)} 100%)`;

        c.glowSpan.style.transform = transformStr;
        c.glowSpan.style.color = rgbStr(accent);
        const haloAlpha = palette.isLight
          ? intensity * 0.28
          : intensity * 0.56;
        c.glowSpan.style.opacity = (intensity > 0.04 ? haloAlpha : 0).toFixed(3);
      }
    }

    function frame(now) {
      if (document.hidden) {
        rafId = null;
        return;
      }
      time += 0.016;
      updateBackground();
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