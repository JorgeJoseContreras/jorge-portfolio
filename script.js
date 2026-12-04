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

  // --- 8. INTERACTIVE HOLDING SCREEN (PHOTOREALISTIC 4K 3D STUDIO CAMERA & CNC METAL SIGNAGE) ---
  function initInteractiveHoldingScreen() {
    const stage = document.getElementById('minimalHoldingScreen');
    const brandEl = document.getElementById('kineticBrand');
    const shaderCanvas = document.getElementById('shaderBgCanvas');
    const dustCanvas = document.getElementById('interactiveBgCanvas');
    if (!stage || !brandEl || !dustCanvas) return;

    const dustCtx = dustCanvas.getContext('2d');
    const prefersReducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    const rawText = brandEl.textContent.trim() || 'JorgeJoseContreras.com';
    const dotIdx = rawText.indexOf('.');

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function getThemeMode() {
      return document.documentElement.getAttribute('data-theme') === 'light' ? 1.0 : 0.0;
    }

    // Preserve crisp DOM fallback text & accessible label
    brandEl.innerHTML = '';
    const srText = document.createElement('span');
    srText.className = 'sr-only';
    srText.textContent = rawText;

    const visualRow = document.createElement('span');
    visualRow.className = 'brand-visual-row';
    visualRow.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < rawText.length; i++) {
      const sp = document.createElement('span');
      sp.className = 'brand-char' + (dotIdx !== -1 && i >= dotIdx ? ' brand-char-tld' : '');
      sp.textContent = rawText[i];
      visualRow.appendChild(sp);
    }
    brandEl.appendChild(srText);
    brandEl.appendChild(visualRow);

    // --- High-Resolution Exact Euclidean SDF Word Baker (4096x512 or 2048x512) ---
    function edt1d(f, d, v, z, n) {
      const BIG = 1e20;
      let k = 0;
      v[0] = 0;
      z[0] = -BIG;
      z[1] = BIG;
      for (let q = 1; q < n; q++) {
        let s;
        while (true) {
          const r = v[k];
          s = ((f[q] + q * q) - (f[r] + r * r)) / (2 * (q - r));
          if (s <= z[k] && k > 0) {
            k--;
          } else {
            break;
          }
        }
        k++;
        v[k] = q;
        z[k] = s;
        z[k + 1] = BIG;
      }
      k = 0;
      for (let q = 0; q < n; q++) {
        while (z[k + 1] < q) k++;
        const dx = q - v[k];
        d[q] = dx * dx + f[v[k]];
      }
    }

    function computeWordEDT(binGrid, outDist, f, d, v, z, w, h, insideVal) {
      const INF = 1e9;
      for (let x = 0; x < w; x++) {
        for (let y = 0; y < h; y++) {
          f[y] = binGrid[y * w + x] === insideVal ? 0 : INF;
        }
        edt1d(f, d, v, z, h);
        for (let y = 0; y < h; y++) {
          outDist[y * w + x] = d[y];
        }
      }
      for (let y = 0; y < h; y++) {
        const row = y * w;
        for (let x = 0; x < w; x++) {
          f[x] = outDist[row + x];
        }
        edt1d(f, d, v, z, w);
        for (let x = 0; x < w; x++) {
          outDist[row + x] = Math.sqrt(d[x]);
        }
      }
    }

    function bakeWordSdfTexture(texW, texH) {
      const c2d = document.createElement('canvas');
      c2d.width = texW;
      c2d.height = texH;
      const actx = c2d.getContext('2d');
      if (!actx) return null;

      const testSize = 200;
      actx.font = `800 ${testSize}px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif`;
      const measuredW = actx.measureText(rawText).width || (rawText.length * 100);
      const fontSize = Math.min(Math.floor(texH * 0.72), Math.floor(testSize * ((texW * 0.88) / measuredW)));

      actx.clearRect(0, 0, texW, texH);
      actx.fillStyle = '#ffffff';
      actx.textAlign = 'center';
      actx.textBaseline = 'alphabetic';
      actx.font = `800 ${fontSize}px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif`;

      const totalW = actx.measureText(rawText).width;
      const prefixStr = dotIdx !== -1 ? rawText.substring(0, dotIdx) : rawText;
      const prefixW = actx.measureText(prefixStr).width;
      const dotU = dotIdx !== -1 ? ((texW * 0.5 - totalW * 0.5 + prefixW - 2) / texW) : 1.1;

      const baselinePx = Math.round(texH * 0.64);
      actx.fillText(rawText, texW * 0.5, baselinePx);

      const img = actx.getImageData(0, 0, texW, texH);
      const src = img.data;
      const N = texW * texH;
      const alpha = new Uint8Array(N);
      const bin = new Uint8Array(N);

      let maxContentY = Math.round(texH * 0.72);
      let minContentY = Math.round(texH * 0.25);
      let foundBottom = 0;
      let foundTop = texH;

      for (let y = 0; y < texH; y++) {
        const row = y * texW;
        for (let x = 0; x < texW; x++) {
          const i = row + x;
          const a = src[i * 4 + 3];
          alpha[i] = a;
          if (a >= 128) {
            bin[i] = 1;
            if (y > foundBottom) foundBottom = y;
            if (y < foundTop) foundTop = y;
          }
        }
      }
      if (foundBottom > foundTop) {
        maxContentY = foundBottom;
        minContentY = foundTop;
      }

      const maxDim = Math.max(texW, texH);
      const distOut = new Float32Array(N);
      const distIn = new Float32Array(N);
      const f = new Float32Array(maxDim);
      const d = new Float32Array(maxDim);
      const z = new Float32Array(maxDim + 1);
      const v = new Int32Array(maxDim);

      computeWordEDT(bin, distOut, f, d, v, z, texW, texH, 1);
      computeWordEDT(bin, distIn, f, d, v, z, texW, texH, 0);

      const maxSdfDist = texW >= 4096 ? 44.0 : 24.0;
      const out = new Uint8Array(N * 4);

      for (let i = 0; i < N; i++) {
        const aByte = alpha[i];
        let sd = bin[i] === 1 ? (distIn[i] - 0.5) : -(distOut[i] - 0.5);
        if (aByte > 4 && aByte < 251 && Math.abs(sd) < 1.15) {
          sd = (aByte / 255.0) - 0.5;
        }
        const sdfNorm = Math.min(1.0, Math.max(0.0, 0.5 + sd / (maxSdfDist * 2.0)));
        const crown = Math.min(1.0, Math.max(0.0, sd / (maxSdfDist * 0.48)));
        const gi = i * 4;
        out[gi] = Math.round(sdfNorm * 255);
        out[gi + 1] = aByte;
        out[gi + 2] = Math.round(crown * 255);
        out[gi + 3] = 255;
      }

      return {
        bytes: out,
        texW,
        texH,
        maxSdfDist,
        dotU,
        minContentY,
        maxContentY
      };
    }

    // --- Unified Photorealistic 3D Ray-Traced Studio Shader Engine ---
    function initStudioWebGL(canvas) {
      if (!canvas) return null;
      const gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance'
      }) || canvas.getContext('experimental-webgl');

      if (!gl) return null;

      const maxTexSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
      const TEX_W = maxTexSize >= 4096 ? 4096 : 2048;
      const TEX_H = 512;

      const vsSrc = `
        attribute vec2 a_pos;
        varying vec2 v_uv;
        void main() {
          v_uv = a_pos * 0.5 + 0.5;
          gl_Position = vec4(a_pos, 0.0, 1.0);
        }
      `;

      const fsSrc = `
        precision highp float;

        uniform sampler2D u_wordSdf;
        uniform vec2 u_resolution;
        uniform float u_time;
        uniform float u_theme;
        uniform vec3 u_camPos;
        uniform vec3 u_lookAt;
        uniform vec2 u_mouse;       // normalized [0..1] X, Y (Y bottom-up)
        uniform float u_mouseActive;
        uniform float u_flash;      // soft studio fill strobe on click
        uniform float u_apertureFocus; // 0..1 intro camera lens pull
        uniform vec2 u_wordSize;    // world (width, height) of word texture box
        uniform float u_sdfScale;   // 2 * maxSdfDist * (worldW / texW)
        uniform float u_floorY;
        uniform float u_topY;
        uniform float u_dotU;

        varying vec2 v_uv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float valueNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float fbmStone(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 4; i++) {
            v += a * valueNoise(p);
            p = m * p * 2.04 + vec2(13.7, 29.3);
            a *= 0.5;
          }
          return v;
        }

        // Exact 3D AABB ray-box intersection
        vec2 intersectAABB(vec3 ro, vec3 rd, vec3 bMin, vec3 bMax) {
          vec3 safeRd = vec3(
            abs(rd.x) < 1e-6 ? (rd.x < 0.0 ? -1e-6 : 1e-6) : rd.x,
            abs(rd.y) < 1e-6 ? (rd.y < 0.0 ? -1e-6 : 1e-6) : rd.y,
            abs(rd.z) < 1e-6 ? (rd.z < 0.0 ? -1e-6 : 1e-6) : rd.z
          );
          vec3 invRd = 1.0 / safeRd;
          vec3 t0 = (bMin - ro) * invRd;
          vec3 t1 = (bMax - ro) * invRd;
          vec3 tmin = min(t0, t1);
          vec3 tmax = max(t0, t1);
          return vec2(max(max(tmin.x, tmin.y), tmin.z), min(min(tmax.x, tmax.y), tmax.z));
        }

        // Exact 3D Word SDF with CNC extruded depth + machined chamfer bevel
        float evalWordSDF(vec3 p) {
          vec2 halfBox = u_wordSize * 0.5;
          vec2 clamped = clamp(p.xy, -halfBox, halfBox);
          vec2 wordUv = vec2(clamped.x / u_wordSize.x + 0.5, 0.5 - clamped.y / u_wordSize.y);
          float sdfNorm = texture2D(u_wordSdf, wordUv).r;
          float sd2d = -(sdfNorm - 0.5) * u_sdfScale;
          sd2d += length(max(abs(p.xy) - halfBox, 0.0));

          float halfDepth = 0.044;
          float bevelR = 0.0085;
          vec2 w = vec2(sd2d + bevelR, abs(p.z) - halfDepth);
          return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - bevelR;
        }

        vec3 calcWordNormal(vec3 p) {
          vec2 e = vec2(0.0014, -0.0014);
          return normalize(
            e.xyy * evalWordSDF(p + e.xyy) +
            e.yyx * evalWordSDF(p + e.yyx) +
            e.yxy * evalWordSDF(p + e.yxy) +
            e.xxx * evalWordSDF(p + e.xxx)
          );
        }

        // Real Studio Photography HDR Environment (Neutral/Warm Overhead Softboxes + Architectural Horizon)
        vec3 sampleRealStudioEnv(vec3 R, float isLight, float strobe) {
          float horiz = smoothstep(-0.04, 0.03, R.y);
          vec3 studioFloor = mix(vec3(0.015, 0.017, 0.022), vec3(0.46, 0.43, 0.38), isLight);
          vec3 studioCeiling = mix(vec3(0.05, 0.06, 0.08), vec3(0.76, 0.78, 0.82), isLight);
          vec3 env = mix(studioFloor, studioCeiling, horiz);

          // Main large studio window / overhead softbox card (soft crisp falloff)
          float topBoxX = smoothstep(0.68, 0.20, abs(R.x + 0.14));
          float topBoxY = smoothstep(0.10, 0.34, R.y) * smoothstep(0.96, 0.58, R.y);
          env += vec3(1.55, 1.50, 1.44) * (topBoxX * topBoxY) * (1.0 + strobe * 0.45);

          // Crisp architectural light-strip reflection wrapping curved edges
          float crispBar = smoothstep(0.12, 0.025, abs(R.y - 0.28 - R.x * 0.14)) * smoothstep(0.92, 0.25, abs(R.x));
          env += vec3(1.85, 1.84, 1.82) * crispBar * mix(1.0, 0.75, isLight);

          // Subtle side studio reflectors (natural tungsten left + natural sky daylight right)
          float leftCard = smoothstep(0.42, 0.10, abs(R.x + 0.85)) * smoothstep(0.65, 0.05, abs(R.y - 0.12));
          float rightCard = smoothstep(0.42, 0.10, abs(R.x - 0.85)) * smoothstep(0.65, 0.05, abs(R.y - 0.08));
          env += vec3(1.05, 0.90, 0.74) * leftCard * 0.55;
          env += vec3(0.78, 0.88, 1.05) * rightCard * 0.52;

          return env;
        }

        // Physical GGX Specular Microfacet BRDF
        float specGGX(vec3 N, vec3 V, vec3 L, float rough) {
          vec3 H = normalize(L + V);
          float a = rough * rough;
          float a2 = a * a;
          float NdotH = max(dot(N, H), 0.0);
          float denom = (NdotH * NdotH) * (a2 - 1.0) + 1.0;
          return a2 / max(0.0005, 3.14159 * denom * denom);
        }

        vec3 shadeMetalWord(vec3 pos, vec3 N, vec3 rd, vec3 L_key, vec3 L_cur, float curAtten, float strobe) {
          vec2 wordUv = vec2(clamp(pos.x / u_wordSize.x + 0.5, 0.0, 1.0), clamp(0.5 - pos.y / u_wordSize.y, 0.0, 1.0));
          float isTld = smoothstep(u_dotU - 0.0025, u_dotU + 0.0025, wordUv.x);

          // Subtle continuous machined hairline brushing along metal faces (zero pixelated artifacts)
          float brush = valueNoise(vec2(pos.x * 14.0, pos.y * 460.0)) * 0.65 + valueNoise(vec2(pos.x * 42.0, pos.y * 920.0)) * 0.35 - 0.5;
          vec3 Nb = normalize(N + vec3(0.0, brush * 0.022, 0.0));

          float isFront = smoothstep(0.42, 0.86, abs(N.z));
          float bevelEdge = 1.0 - smoothstep(0.15, 0.72, abs(N.z)); // 1 along chamfers & side corners

          // True 3-tap 3D Ambient Occlusion inside letter bowls & crevices
          float ao = 1.0;
          ao -= max(0.0, 0.015 - evalWordSDF(pos + N * 0.015)) * 20.0;
          ao -= max(0.0, 0.036 - evalWordSDF(pos + N * 0.036)) * 9.0;
          ao = clamp(ao, 0.36, 1.0);

          // Darkening contact occlusion right where letters touch the stone table
          float floorContactAO = smoothstep(u_floorY, u_floorY + 0.042, pos.y);
          ao *= mix(0.62, 1.0, floorContactAO);

          // Side wall depth gradient so 3D extrusion thickness reads cleanly
          float wallFrontness = clamp((pos.z + 0.044) / 0.088, 0.0, 1.0);
          float extrudeOcc = mix(0.46 + 0.54 * wallFrontness, 1.0, isFront);

          vec3 V = -rd;
          vec3 R = reflect(rd, Nb);
          float NdotV = clamp(dot(Nb, V), 0.0, 1.0);

          // Dark Mode: Brushed Raw Titanium + Machined Solid 18K Brass .com
          vec3 dF0 = mix(vec3(0.56, 0.58, 0.61), vec3(0.86, 0.64, 0.34), isTld);
          vec3 dDiff = mix(vec3(0.045, 0.047, 0.052), vec3(0.075, 0.052, 0.026), isTld);

          // Light Mode: Bead-Blasted Black Anodized Aluminum / Dark Obsidian + Smoked Bronze .com
          vec3 lF0 = mix(vec3(0.14, 0.15, 0.18), vec3(0.26, 0.16, 0.09), isTld);
          vec3 lDiff = mix(vec3(0.022, 0.024, 0.030), vec3(0.075, 0.042, 0.022), isTld);
          // Machined bare silver chamfer edges on dark anodized light-mode letters!
          lF0 = mix(lF0, mix(vec3(0.52, 0.54, 0.58), vec3(0.65, 0.45, 0.25), isTld), bevelEdge * 0.42);

          vec3 F0 = mix(dF0, lF0, u_theme);
          vec3 diffBase = mix(dDiff, lDiff, u_theme);

          // Roughness: polished gleaming chamfer edge (0.10) vs brushed satin face (0.28)
          float rough = mix(0.28 + brush * 0.05, 0.11, bevelEdge);
          vec3 F = F0 + (1.0 - F0) * pow(1.0 - NdotV, 5.0);

          vec3 studioRefl = sampleRealStudioEnv(R, u_theme, strobe);
          // Satin faces integrate broader soft reflection than mirror bevels
          vec3 envLight = studioRefl * mix(0.52, 1.0, 1.0 - rough * 0.85);

          float diffKey = max(dot(Nb, L_key), 0.0);
          float specKey = specGGX(Nb, V, L_key, rough) * 0.22 * max(dot(Nb, L_key), 0.0);
          float specCur = specGGX(Nb, V, L_cur, max(0.08, rough * 0.85)) * 0.26 * max(dot(Nb, L_cur), 0.0) * curAtten;

          vec3 col = diffBase * (0.35 + diffKey * 1.15) * ao * extrudeOcc;
          col += envLight * F * ao * extrudeOcc;
          col += F * (specKey * vec3(1.15, 1.12, 1.08) + specCur * vec3(1.10, 1.08, 1.04)) * ao;

          return col;
        }

        // Ray-traced Soft Penumbra Shadow on Stone Table
        float calcFloorShadow(vec3 pFloor, vec3 L) {
          float shadow = 1.0;
          float t = 0.008;
          for (int i = 0; i < 16; i++) {
            vec3 sp = pFloor + L * t;
            if (sp.y > u_topY + 0.05 || sp.z > 0.09 || sp.z < -1.35) break;
            float d = evalWordSDF(sp);
            if (d < 0.0004) return 0.03;
            shadow = min(shadow, 8.5 * d / t);
            t += clamp(d, 0.007, 0.042);
            if (t > 0.85) break;
          }
          return clamp(shadow, 0.03, 1.0);
        }

        // Real Studio Table (Honed Slate in Dark Mode / Warm Limestone in Light Mode) + Reflections + Shadows
        vec3 shadeStudioFloor(vec3 pFloor, vec3 rd, vec3 L_key, vec3 L_cur, float curAtten, float strobe, vec3 boxMin, vec3 boxMax) {
          float distZ = abs(pFloor.z);
          float dofSoft = smoothstep(0.18, 1.85, distZ);

          // Multi-scale real stone mineral grain softened naturally by camera depth-of-field
          float macroMineral = fbmStone(pFloor.xz * 2.1);
          float medGrain = fbmStone(pFloor.xz * 22.0);
          float microPore = valueNoise(pFloor.xz * 145.0);

          float eps = 0.0028;
          float hC = medGrain + microPore * 0.34 * (1.0 - dofSoft);
          float hX = fbmStone((pFloor.xz + vec2(eps, 0.0)) * 22.0) + valueNoise((pFloor.xz + vec2(eps, 0.0)) * 145.0) * 0.34 * (1.0 - dofSoft);
          float hZ = fbmStone((pFloor.xz + vec2(0.0, eps)) * 22.0) + valueNoise((pFloor.xz + vec2(0.0, eps)) * 145.0) * 0.34 * (1.0 - dofSoft);

          float bumpAmp = 0.14 * (1.0 - dofSoft * 0.72);
          vec3 N_floor = normalize(vec3((hC - hX) / eps * bumpAmp * 0.035, 1.0, (hC - hZ) / eps * bumpAmp * 0.035));

          vec3 dSlate = mix(vec3(0.016, 0.018, 0.022), vec3(0.032, 0.035, 0.042), macroMineral * 0.75 + medGrain * 0.25);
          dSlate *= 0.88 + microPore * 0.22 * (1.0 - dofSoft);

          vec3 lLimestone = mix(vec3(0.70, 0.67, 0.61), vec3(0.82, 0.79, 0.73), macroMineral * 0.7 + medGrain * 0.3);
          lLimestone *= 0.93 + microPore * 0.11 * (1.0 - dofSoft);

          vec3 albedo = mix(dSlate, lLimestone, u_theme);

          // Soft Ray-Traced Shadow behind/underneath the 3D letters
          float sh = 1.0;
          if (pFloor.z < 0.22 && pFloor.z > -1.35 && abs(pFloor.x) < 1.65) {
            sh = calcFloorShadow(pFloor + vec3(0.0, 0.003, 0.0), L_key);
            float contactDist = evalWordSDF(pFloor + vec3(0.0, 0.012, 0.0));
            float contactAO = smoothstep(0.0, 0.048, contactDist);
            sh *= mix(0.28, 1.0, contactAO);
          }

          vec3 V = -rd;
          float NdotL = max(dot(N_floor, L_key), 0.0);
          float spotPool = exp(-dot(pFloor.xz * vec2(0.55, 0.85), pFloor.xz * vec2(0.55, 0.85)) * 1.15);

          float floorRough = mix(0.38, 0.56, u_theme) + (0.5 - medGrain) * 0.12;
          float floorSpec = specGGX(N_floor, V, L_key, floorRough) * 0.065;
          float curFloorSpec = specGGX(N_floor, V, L_cur, floorRough * 0.9) * 0.08 * curAtten;

          vec3 litFloor = albedo * (0.28 + NdotL * (0.45 + 0.65 * spotPool) * sh) * (1.0 + strobe * 0.18);
          litFloor += vec3(1.0, 0.97, 0.93) * (floorSpec * sh + curFloorSpec * sh);

          // Real Satin Floor Reflection of the Physical 3D Letters directly on the stone in front!
          if (pFloor.z > -0.10 && pFloor.z < 1.35 && abs(pFloor.x) < 1.55) {
            vec3 R_floor = reflect(rd, N_floor);
            vec2 rHit = intersectAABB(pFloor, R_floor, boxMin, boxMax);
            if (rHit.x <= rHit.y && rHit.y > 0.0) {
              float rt = max(0.005, rHit.x);
              float rMinD = 1e5;
              vec3 rBest = pFloor + R_floor * rt;
              bool rFound = false;
              for (int k = 0; k < 14; k++) {
                vec3 rp = pFloor + R_floor * rt;
                float d = evalWordSDF(rp);
                if (d < rMinD) { rMinD = d; rBest = rp; }
                if (d < 0.0015) { rBest = rp; rFound = true; break; }
                rt += max(d * 0.95, 0.0025);
                if (rt > rHit.y) break;
              }
              if (rFound || rMinD < 0.005) {
                vec3 reflN = calcWordNormal(rBest);
                vec3 reflCol = shadeMetalWord(rBest, reflN, R_floor, L_key, L_cur, curAtten, strobe);
                float NdotVf = clamp(dot(N_floor, V), 0.0, 1.0);
                float fresnelFloor = 0.03 + 0.36 * pow(1.0 - NdotVf, 3.8);
                float distFade = smoothstep(1.25, 0.0, pFloor.z) * (0.65 + 0.45 * medGrain);
                float reflAA = rFound ? 1.0 : smoothstep(0.005, 0.0015, rMinD);
                litFloor = mix(litFloor, reflCol, clamp(fresnelFloor * distFade * reflAA * mix(0.85, 0.38, u_theme), 0.0, 0.55));
              }
            }
          }

          return litFloor;
        }

        vec3 shadeStudioCyc(vec3 rd, float strobe) {
          float vGrad = smoothstep(-0.25, 0.55, rd.y);
          float spotGlow = exp(-dot(rd.xy * vec2(0.85, 1.4), rd.xy * vec2(0.85, 1.4)) * 1.8);

          vec3 dCyc = mix(vec3(0.012, 0.014, 0.018), vec3(0.026, 0.029, 0.036), vGrad);
          dCyc += vec3(0.024, 0.027, 0.034) * spotGlow * (1.0 + strobe * 0.25);

          vec3 lCyc = mix(vec3(0.76, 0.73, 0.67), vec3(0.90, 0.88, 0.84), vGrad);
          lCyc += vec3(0.08, 0.08, 0.07) * spotGlow * (1.0 + strobe * 0.15);

          return mix(dCyc, lCyc, u_theme);
        }

        vec3 renderCameraRay(vec3 ro, vec3 rd, vec3 L_key, vec3 L_cur, float curAtten, float strobe, vec3 boxMin, vec3 boxMax) {
          float tFloor = rd.y < -0.0005 ? (u_floorY - ro.y) / rd.y : -1.0;
          bool hasFloor = tFloor > 0.0 && tFloor < 18.0;

          vec3 cycCol = shadeStudioCyc(rd, strobe);
          vec3 bgCol = cycCol;

          if (hasFloor) {
            vec3 pFloor = ro + rd * tFloor;
            // Seamless studio cyclorama curve fade into background behind the table
            float cycBlend = smoothstep(-0.75, -3.2, pFloor.z);
            if (cycBlend < 0.995) {
              vec3 floorCol = shadeStudioFloor(pFloor, rd, L_key, L_cur, curAtten, strobe, boxMin, boxMax);
              bgCol = mix(floorCol, cycCol, cycBlend);
            }
          }

          vec2 wHit = intersectAABB(ro, rd, boxMin, boxMax);
          if (wHit.x <= wHit.y && wHit.y > 0.0 && (!hasFloor || wHit.x < tFloor)) {
            float t = max(0.0, wHit.x);
            float tEnd = hasFloor ? min(wHit.y, tFloor) : wHit.y;
            float minD = 1e5;
            vec3 bestPos = ro + rd * t;
            bool hitWord = false;

            for (int step = 0; step < 34; step++) {
              vec3 p = ro + rd * t;
              float d = evalWordSDF(p);
              if (d < minD) { minD = d; bestPos = p; }
              if (d < 0.00035) { bestPos = p; hitWord = true; break; }
              t += max(d * 0.90, 0.0006);
              if (t > tEnd) break;
            }

            if (hitWord || minD < 0.0018) {
              vec3 N = calcWordNormal(bestPos);
              vec3 metalCol = shadeMetalWord(bestPos, N, rd, L_key, L_cur, curAtten, strobe);
              float cov = hitWord ? 1.0 : smoothstep(0.0018, 0.00015, minD);
              return mix(bgCol, metalCol, cov);
            }
          }

          return bgCol;
        }

        vec3 acesFilm(vec3 x) {
          return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
        }

        void main() {
          float aspect = u_resolution.x / max(1.0, u_resolution.y);
          vec2 screenP = (v_uv - 0.5) * vec2(aspect, 1.0);

          vec3 ro = u_camPos;
          vec3 fwd = normalize(u_lookAt - ro);
          vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
          vec3 up = cross(right, fwd);

          float fovScale = 0.42; // 85mm telephoto studio portrait lens
          vec3 rd = normalize(fwd + right * (screenP.x * fovScale) + up * (screenP.y * fovScale));

          vec2 mSt = (u_mouse - 0.5) * vec2(aspect, 1.0);
          float curShiftX = (u_mouse.x - 0.5) * u_mouseActive;
          float curShiftY = (u_mouse.y - 0.5) * u_mouseActive;

          // Studio overhead key softbox light subtly shifts when interacting
          vec3 L_key = normalize(vec3(-0.32 + curShiftX * 0.24, 0.86, 0.66 + curShiftY * 0.14));
          vec3 curLightPos = vec3(mSt.x * 1.8, 0.25 + mSt.y * 1.1, 1.25);
          vec3 L_cur = normalize(curLightPos);
          float curAtten = u_mouseActive;

          vec3 boxMin = vec3(-u_wordSize.x * 0.52, u_floorY - 0.004, -0.068);
          vec3 boxMax = vec3(u_wordSize.x * 0.52, u_topY + 0.032, 0.068);

          vec3 col = renderCameraRay(ro, rd, L_key, L_cur, curAtten, u_flash, boxMin, boxMax);

          // Smooth optical exposure iris opening on load
          float exposure = 1.0 - clamp(u_apertureFocus, 0.0, 1.0) * 0.75;
          col *= exposure;

          // ACES Filmic Tone Mapping + Gamma for authentic photographic highlight roll-off
          col = acesFilm(col);
          col = pow(col, vec3(1.0 / 2.2));

          // Natural optical lens vignetting
          vec2 vigUv = v_uv - 0.5;
          float vignette = clamp(1.0 - dot(vigUv, vigUv) * 0.36, 0.68, 1.0);
          col *= vignette;

          // Subtle 35mm optical sensor micro-grain (zero plastic digital flatness)
          float grain = hash21(gl_FragCoord.xy + fract(u_time * 17.3) * 100.0) - 0.5;
          col += grain * (1.2 / 255.0);

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
      `;

      function compile(type, src) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          console.warn('Studio WebGL compile warning:', gl.getShaderInfoLog(s));
          gl.deleteShader(s);
          return null;
        }
        return s;
      }

      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.warn('Studio WebGL link warning:', gl.getProgramInfoLog(prog));
        gl.deleteProgram(prog);
        return null;
      }

      const quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );

      const posAttr = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(posAttr);
      gl.vertexAttribPointer(posAttr, 2, gl.FLOAT, false, 0, 0);

      const wordTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, wordTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const WORLD_WORD_W = 2.40;
      const state = {
        wordW: WORLD_WORD_W,
        wordH: WORLD_WORD_W * (TEX_H / TEX_W),
        sdfScale: 0.04,
        floorY: -0.11,
        topY: 0.14,
        dotU: 0.8
      };

      function uploadSdf(w, h) {
        const baked = bakeWordSdfTexture(w, h);
        if (!baked) return false;
        gl.bindTexture(gl.TEXTURE_2D, wordTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, baked.texW, baked.texH, 0, gl.RGBA, gl.UNSIGNED_BYTE, baked.bytes);

        state.wordW = WORLD_WORD_W;
        state.wordH = WORLD_WORD_W * (baked.texH / baked.texW);
        state.sdfScale = (2.0 * baked.maxSdfDist) * (WORLD_WORD_W / baked.texW);
        state.floorY = (0.5 - baked.maxContentY / baked.texH) * state.wordH - 0.002;
        state.topY = (0.5 - baked.minContentY / baked.texH) * state.wordH;
        state.dotU = baked.dotU;
        return true;
      }

      // Fast immediate bake at 2048x512 if webfont isn't loaded yet, or full 4K 4096x512 right away
      const fontReady = Boolean(document.fonts && document.fonts.check && document.fonts.check('800 180px "Plus Jakarta Sans"'));
      if (!uploadSdf(fontReady ? TEX_W : 2048, TEX_H)) return null;

      return {
        gl,
        prog,
        wordTex,
        TEX_W,
        TEX_H,
        state,
        uploadFullRes() {
          return uploadSdf(TEX_W, TEX_H);
        },
        locs: {
          wordSdf: gl.getUniformLocation(prog, 'u_wordSdf'),
          resolution: gl.getUniformLocation(prog, 'u_resolution'),
          time: gl.getUniformLocation(prog, 'u_time'),
          theme: gl.getUniformLocation(prog, 'u_theme'),
          camPos: gl.getUniformLocation(prog, 'u_camPos'),
          lookAt: gl.getUniformLocation(prog, 'u_lookAt'),
          mouse: gl.getUniformLocation(prog, 'u_mouse'),
          mouseActive: gl.getUniformLocation(prog, 'u_mouseActive'),
          flash: gl.getUniformLocation(prog, 'u_flash'),
          apertureFocus: gl.getUniformLocation(prog, 'u_apertureFocus'),
          wordSize: gl.getUniformLocation(prog, 'u_wordSize'),
          sdfScale: gl.getUniformLocation(prog, 'u_sdfScale'),
          floorY: gl.getUniformLocation(prog, 'u_floorY'),
          topY: gl.getUniformLocation(prog, 'u_topY'),
          dotU: gl.getUniformLocation(prog, 'u_dotU')
        }
      };
    }

    const studio = initStudioWebGL(shaderCanvas);
    if (studio) {
      stage.classList.add('webgl-type-active');
    }

    let currentTheme = getThemeMode();
    let targetTheme = currentTheme;
    const themeObserver = new MutationObserver(() => {
      targetTheme = getThemeMode();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    let vw = window.innerWidth;
    let vh = window.innerHeight;

    // Ultra-subtle natural studio air dust motes (out-of-focus depth bokeh specks, zero CGI lines)
    const dustMotes = [];
    function initDust() {
      dustMotes.length = 0;
      const count = prefersReducedMotion ? 0 : Math.min(26, Math.max(12, Math.floor((vw * vh) / 65000)));
      for (let i = 0; i < count; i++) {
        dustMotes.push({
          x: Math.random() * vw,
          y: Math.random() * vh,
          depth: 0.2 + Math.random() * 0.8,
          r: 1.5 + Math.random() * 5.0,
          vx: (Math.random() - 0.5) * 0.14,
          vy: -0.05 - Math.random() * 0.12,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.018 + Math.random() * 0.032
        });
      }
    }

    function resizeView() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (shaderCanvas) {
        shaderCanvas.width = Math.max(1, Math.floor(vw * dpr));
        shaderCanvas.height = Math.max(1, Math.floor(vh * dpr));
        if (studio) {
          studio.gl.viewport(0, 0, shaderCanvas.width, shaderCanvas.height);
        }
      }

      if (dustCtx) {
        dustCanvas.width = Math.max(1, Math.floor(vw * dpr));
        dustCanvas.height = Math.max(1, Math.floor(vh * dpr));
        dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      initDust();
    }

    resizeView();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (studio) studio.uploadFullRes();
      });
    }

    let resizeRaf = null;
    window.addEventListener('resize', () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resizeView);
    });

    const pointer = {
      rawX: vw * 0.5,
      rawY: vh * 0.5,
      x: vw * 0.5,
      y: vh * 0.5,
      active: false,
      activeMix: 0,
      camX: 0,
      camY: 0
    };

    let studioFlash = 0;
    let apertureBlur = prefersReducedMotion ? 0 : 1.0;

    function onMove(cx, cy) {
      pointer.rawX = cx;
      pointer.rawY = cy;
      if (!pointer.active) {
        pointer.x = cx;
        pointer.y = cy;
      }
      pointer.active = true;
    }

    stage.addEventListener('pointermove', e => {
      onMove(e.clientX, e.clientY);
    }, { passive: true });

    stage.addEventListener('pointerdown', e => {
      onMove(e.clientX, e.clientY);
      if (!prefersReducedMotion) {
        studioFlash = 1.0;
        apertureBlur = Math.max(apertureBlur, 0.25);
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      pointer.active = false;
    });

    window.addEventListener('blur', () => {
      pointer.active = false;
    });

    let time = 0;
    let rafId = null;

    function renderFrame() {
      pointer.x = lerp(pointer.x, pointer.rawX, 0.14);
      pointer.y = lerp(pointer.y, pointer.rawY, 0.14);
      pointer.activeMix = lerp(pointer.activeMix, pointer.active ? 1.0 : 0.0, 0.06);
      currentTheme = lerp(currentTheme, targetTheme, 0.12);
      studioFlash *= 0.90;
      apertureBlur = lerp(apertureBlur, 0.0, 0.065);

      // Physical 3D cinema gimbal camera parallax driven smoothly by mouse
      const normX = (pointer.x / Math.max(1, vw) - 0.5) * 2.0;
      const normY = (pointer.y / Math.max(1, vh) - 0.5) * 2.0;
      const targetCamX = prefersReducedMotion ? 0 : normX * 0.42 * pointer.activeMix + Math.sin(time * 0.35) * 0.025;
      const targetCamY = prefersReducedMotion ? 0 : -normY * 0.20 * pointer.activeMix + Math.cos(time * 0.28) * 0.012;
      pointer.camX = lerp(pointer.camX, targetCamX, 0.09);
      pointer.camY = lerp(pointer.camY, targetCamY, 0.09);

      const aspect = vw / Math.max(1, vh);
      const baseDist = 2.85 / Math.max(0.40, Math.min(1.0, aspect * 1.16));

      if (studio) {
        const { gl, prog, wordTex, state, locs } = studio;
        gl.useProgram(prog);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, wordTex);
        gl.uniform1i(locs.wordSdf, 0);

        gl.uniform2f(locs.resolution, shaderCanvas.width, shaderCanvas.height);
        gl.uniform1f(locs.time, prefersReducedMotion ? 0.0 : time);
        gl.uniform1f(locs.theme, currentTheme);
        gl.uniform3f(locs.camPos, pointer.camX, 0.15 + pointer.camY, baseDist);
        gl.uniform3f(locs.lookAt, pointer.camX * 0.14, -0.025 + pointer.camY * 0.12, 0.0);
        gl.uniform2f(locs.mouse, pointer.x / Math.max(1, vw), 1.0 - pointer.y / Math.max(1, vh));
        gl.uniform1f(locs.mouseActive, pointer.activeMix);
        gl.uniform1f(locs.flash, studioFlash);
        gl.uniform1f(locs.apertureFocus, apertureBlur);
        gl.uniform2f(locs.wordSize, state.wordW, state.wordH);
        gl.uniform1f(locs.sdfScale, state.sdfScale);
        gl.uniform1f(locs.floorY, state.floorY);
        gl.uniform1f(locs.topY, state.topY);
        gl.uniform1f(locs.dotU, state.dotU);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      // Render ultra-delicate studio air dust bokeh specks in 3D parallax
      if (dustCtx) {
        dustCtx.clearRect(0, 0, vw, vh);
        const isLight = currentTheme > 0.5;
        for (let i = 0; i < dustMotes.length; i++) {
          const m = dustMotes[i];
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < -15) { m.y = vh + 15; m.x = Math.random() * vw; }
          if (m.x < -15) m.x = vw + 15;
          else if (m.x > vw + 15) m.x = -15;

          const px = m.x - pointer.camX * 36 * m.depth;
          const py = m.y + pointer.camY * 26 * m.depth;
          const breath = 0.65 + 0.35 * Math.sin(time * 0.9 + m.phase);
          const a = m.alpha * breath * (isLight ? 0.85 : 1.0);

          const grad = dustCtx.createRadialGradient(px, py, 0, px, py, m.r * 2.2);
          if (isLight) {
            grad.addColorStop(0, `rgba(255, 250, 240, ${a.toFixed(3)})`);
            grad.addColorStop(1, 'rgba(255, 250, 240, 0)');
          } else {
            grad.addColorStop(0, `rgba(240, 232, 220, ${a.toFixed(3)})`);
            grad.addColorStop(1, 'rgba(240, 232, 220, 0)');
          }
          dustCtx.fillStyle = grad;
          dustCtx.beginPath();
          dustCtx.arc(px, py, m.r * 2.2, 0, Math.PI * 2);
          dustCtx.fill();
        }
      }
    }

    function frame() {
      if (document.hidden) {
        rafId = null;
        return;
      }
      time += 0.016;
      renderFrame();
      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (rafId === null) {
        rafId = requestAnimationFrame(frame);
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