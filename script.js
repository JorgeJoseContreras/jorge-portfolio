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

      const baselinePx = Math.round(texH * 0.63);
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
      let foundLeft = texW;
      let foundRight = 0;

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
            if (x < foundLeft) foundLeft = x;
            if (x > foundRight) foundRight = x;
          }
        }
      }
      if (foundBottom > foundTop) {
        maxContentY = foundBottom;
        minContentY = foundTop;
      }
      const wordSpanFrac = foundRight > foundLeft ? (foundRight - foundLeft) / texW : 0.88;

      const maxDim = Math.max(texW, texH);
      const distOut = new Float32Array(N);
      const distIn = new Float32Array(N);
      const f = new Float32Array(maxDim);
      const d = new Float32Array(maxDim);
      const z = new Float32Array(maxDim + 1);
      const v = new Int32Array(maxDim);

      computeWordEDT(bin, distOut, f, d, v, z, texW, texH, 1);
      computeWordEDT(bin, distIn, f, d, v, z, texW, texH, 0);

      // Dual-band SDF: R = wide +-54px (shadows/sphere-trace), G = ultra-fine +-4.2px (high-precision C2 spline normals)
      const scaleMul = texW >= 6144 ? 1.45 : (texW >= 4096 ? 1.0 : 0.52);
      const maxSdfDist = 44.0 * scaleMul;
      const maxFineDist = 3.6 * scaleMul;
      const out = new Uint8Array(N * 4);

      for (let i = 0; i < N; i++) {
        const aByte = alpha[i];
        let sd = bin[i] === 1 ? (distIn[i] - 0.5) : -(distOut[i] - 0.5);
        if (aByte > 4 && aByte < 251 && Math.abs(sd) < 1.15) {
          sd = (aByte / 255.0) - 0.5;
        }
        distOut[i] = sd;
      }

      // Separable binomial pre-filter removes binary integer-grid staircase notches along diagonal bevels
      for (let y = 0; y < texH; y++) {
        const row = y * texW;
        distIn[row] = distOut[row];
        distIn[row + texW - 1] = distOut[row + texW - 1];
        for (let x = 1; x < texW - 1; x++) {
          const idx = row + x;
          distIn[idx] = distOut[idx - 1] * 0.22 + distOut[idx] * 0.56 + distOut[idx + 1] * 0.22;
        }
      }
      for (let x = 0; x < texW; x++) {
        distOut[x] = distIn[x];
        distOut[(texH - 1) * texW + x] = distIn[(texH - 1) * texW + x];
      }
      for (let y = 1; y < texH - 1; y++) {
        const row = y * texW;
        for (let x = 0; x < texW; x++) {
          const idx = row + x;
          distOut[idx] = distIn[idx - texW] * 0.22 + distIn[idx] * 0.56 + distIn[idx + texW] * 0.22;
        }
      }

      for (let i = 0; i < N; i++) {
        const sd = distOut[i];
        const sdfWide = Math.min(1.0, Math.max(0.0, 0.5 + sd / (maxSdfDist * 2.0)));
        const sdfFine = Math.min(1.0, Math.max(0.0, 0.5 + sd / (maxFineDist * 2.0)));
        const gi = i * 4;
        out[gi] = Math.round(sdfWide * 255);
        out[gi + 1] = Math.round(sdfFine * 255);
        out[gi + 2] = alpha[i];
        out[gi + 3] = 255;
      }

      return {
        bytes: out,
        texW,
        texH,
        maxSdfDist,
        maxFineDist,
        dotU,
        minContentY,
        maxContentY,
        wordSpanFrac
      };
    }

    // --- Unified 6K Ray-Traced Studio Sculpture Shader Engine ---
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
      const TEX_W = maxTexSize >= 8192 ? 6144 : (maxTexSize >= 4096 ? 4096 : 2048);
      const TEX_H = maxTexSize >= 8192 ? 768 : (maxTexSize >= 4096 ? 640 : 320);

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
        uniform vec2 u_mouse;          // normalized [0..1] X, Y (Y bottom-up)
        uniform float u_mouseActive;
        uniform float u_flash;         // soft studio fill strobe on click
        uniform float u_apertureFocus; // 0..1 optical iris transition
        uniform vec2 u_wordSize;       // world (width, height) of word texture box
        uniform vec2 u_texSize;
        uniform vec2 u_invTexSize;
        uniform float u_sdfScale;      // 2 * maxSdfDist * (worldW / texW)
        uniform float u_sdfFineScale;  // 2 * maxFineDist * (worldW / texW)
        uniform float u_centerY;       // visual center Y of word glyphs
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

        // Rotated smooth architectural grain (zero orthogonal grid lines!)
        float fbmWall(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          mat2 rot = mat2(0.866, 0.5, -0.5, 0.866);
          for (int i = 0; i < 4; i++) {
            v += a * valueNoise(p);
            p = rot * p * 2.07 + vec2(19.3, 41.7);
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

        // Fast 4-tap Hardware-Accelerated Bicubic B-Spline Texture Filter (eliminates ALL texel ridges!)
        vec2 sampleWordCubicRG(vec2 uv) {
          vec2 tc = uv * u_texSize - 0.5;
          vec2 f = fract(tc);
          vec2 i = tc - f;
          vec2 f2 = f * f;
          vec2 f3 = f2 * f;

          vec2 w0 = (1.0 / 6.0) * (1.0 - 3.0 * f + 3.0 * f2 - f3);
          vec2 w1 = (2.0 / 3.0) - f2 + 0.5 * f3;
          vec2 w2 = (1.0 / 6.0) + 0.5 * f + 0.5 * f2 - 0.5 * f3;
          vec2 w3 = (1.0 / 6.0) * f3;

          vec2 g0 = w0 + w1;
          vec2 g1 = w2 + w3;
          vec2 tc0 = (i + 0.5 + (w1 / max(g0, vec2(1e-4)) - 1.0)) * u_invTexSize;
          vec2 tc1 = (i + 0.5 + (1.0 + w3 / max(g1, vec2(1e-4)))) * u_invTexSize;

          vec2 s00 = texture2D(u_wordSdf, tc0).rg;
          vec2 s10 = texture2D(u_wordSdf, vec2(tc1.x, tc0.y)).rg;
          vec2 s01 = texture2D(u_wordSdf, vec2(tc0.x, tc1.y)).rg;
          vec2 s11 = texture2D(u_wordSdf, tc1).rg;

          vec2 sx0 = mix(s10, s00, g0.x);
          vec2 sx1 = mix(s11, s01, g0.x);
          return mix(sx1, sx0, g0.y);
        }

        float evalWordSDFFast(vec3 p) {
          vec2 halfBox = u_wordSize * 0.5;
          vec2 clamped = clamp(p.xy, -halfBox, halfBox);
          vec2 wordUv = vec2(clamped.x / u_wordSize.x + 0.5, 0.5 - clamped.y / u_wordSize.y);
          vec2 texRG = texture2D(u_wordSdf, wordUv).rg;
          float sdWide = -(texRG.r - 0.5) * u_sdfScale;
          float sdFine = -(texRG.g - 0.5) * u_sdfFineScale;
          float fineMix = smoothstep(u_sdfFineScale * 0.44, u_sdfFineScale * 0.22, abs(sdWide));
          float sd2d = mix(sdWide, sdFine, fineMix);
          sd2d += length(max(abs(p.xy) - halfBox, 0.0));

          float halfDepth = 0.044;
          float bevelR = 0.0064;
          vec2 w = vec2(sd2d + bevelR, abs(p.z) - halfDepth);
          return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - bevelR;
        }

        // C2-Continuous Bicubic B-Spline Exact 3D Word SDF (ultra-HD liquid-smooth CNC geometry)
        float evalWordSDFCubic(vec3 p) {
          vec2 halfBox = u_wordSize * 0.5;
          vec2 clamped = clamp(p.xy, -halfBox, halfBox);
          vec2 wordUv = vec2(clamped.x / u_wordSize.x + 0.5, 0.5 - clamped.y / u_wordSize.y);
          vec2 texRG = sampleWordCubicRG(wordUv);
          float sdWide = -(texRG.r - 0.5) * u_sdfScale;
          float sdFine = -(texRG.g - 0.5) * u_sdfFineScale;
          float fineMix = smoothstep(u_sdfFineScale * 0.44, u_sdfFineScale * 0.22, abs(sdWide));
          float sd2d = mix(sdWide, sdFine, fineMix);
          sd2d += length(max(abs(p.xy) - halfBox, 0.0));

          float halfDepth = 0.044;
          float bevelR = 0.0064;
          vec2 w = vec2(sd2d + bevelR, abs(p.z) - halfDepth);
          return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - bevelR;
        }

        vec3 calcWordNormal(vec3 p) {
          vec2 e = vec2(0.00075, -0.00075);
          return normalize(
            e.xyy * evalWordSDFCubic(p + e.xyy) +
            e.yyx * evalWordSDFCubic(p + e.yyx) +
            e.yxy * evalWordSDFCubic(p + e.yxy) +
            e.xxx * evalWordSDFCubic(p + e.xxx)
          );
        }

        // Clean Studio Photography HDRI Dome (Crisp Softboxes, Edge Blades, Negative Fill V-Flats, Zero Shimmer Noise)
        vec3 sampleStudioHDRI(vec3 R, float isLight, float strobe) {
          float horiz = smoothstep(-0.18, 0.14, R.y);
          vec3 darkRoom = mix(vec3(0.015, 0.017, 0.022), vec3(0.055, 0.062, 0.078), horiz);
          vec3 lightRoom = mix(vec3(0.32, 0.30, 0.27), vec3(0.76, 0.78, 0.82), horiz);
          vec3 env = mix(darkRoom, lightRoom, isLight);

          // Main overhead octagonal studio softbox with crisp dark perimeter frame
          float boxX = smoothstep(0.66, 0.26, abs(R.x + 0.18));
          float boxY = smoothstep(0.14, 0.34, R.y) * smoothstep(0.95, 0.55, R.y);
          float softboxMask = boxX * boxY;
          float hotCore = smoothstep(0.45, 0.05, length(R.xy - vec2(-0.18, 0.48)));
          env += mix(vec3(1.38, 1.35, 1.30), vec3(2.25, 2.20, 2.12), hotCore) * softboxMask * (1.0 + strobe * 0.40);

          // Large photographer front scrim behind camera (reflects cleanly across front brushed letter faces!)
          float frontWindow = smoothstep(0.10, 0.55, R.z) * smoothstep(0.85, 0.18, abs(R.x)) * smoothstep(-0.38, 0.06, R.y) * smoothstep(0.75, 0.22, R.y);
          float scrimSplit = smoothstep(-0.08, 0.16, R.y); // clean soft horizon gradient inside the scrim!
          vec3 scrimCol = mix(mix(vec3(0.26, 0.28, 0.33), vec3(0.72, 0.74, 0.78), scrimSplit), mix(vec3(0.45, 0.43, 0.40), vec3(0.92, 0.91, 0.88), scrimSplit), isLight);
          env = mix(env, scrimCol * (1.0 + strobe * 0.32), frontWindow * 0.85);

          // Precision razor-clean overhead kicker light strip defining 45deg CNC chamfers
          float stripLine = smoothstep(0.075, 0.012, abs(R.y - 0.30 - R.x * 0.16)) * smoothstep(0.92, 0.20, abs(R.x));
          env += vec3(1.90, 1.93, 1.98) * stripLine * mix(1.0, 0.85, isLight);

          // Subtle side architectural reflector wings (Warm key side left + Cool sky side right)
          float leftCard = smoothstep(0.38, 0.08, abs(R.x + 0.86)) * smoothstep(0.62, 0.04, abs(R.y - 0.10));
          float rightCard = smoothstep(0.38, 0.08, abs(R.x - 0.86)) * smoothstep(0.62, 0.04, abs(R.y - 0.12));
          env += vec3(1.08, 0.92, 0.76) * leftCard * 0.48;
          env += vec3(0.76, 0.88, 1.12) * rightCard * 0.56;

          // Physical black V-flat flags create authentic liquid dark-to-bright luxury metal contrast!
          float negLeft = smoothstep(0.14, 0.03, abs(R.x + 0.54)) * smoothstep(0.35, 0.05, abs(R.y + 0.02));
          float negRight = smoothstep(0.14, 0.03, abs(R.x - 0.54)) * smoothstep(0.35, 0.05, abs(R.y + 0.02));
          env *= 1.0 - (negLeft + negRight) * mix(0.64, 0.52, isLight);

          return env;
        }

        float specGGX(vec3 N, vec3 V, vec3 L, float rough) {
          vec3 H = normalize(L + V);
          float a = rough * rough;
          float a2 = a * a;
          float NdotH = max(dot(N, H), 0.0);
          float denom = (NdotH * NdotH) * (a2 - 1.0) + 1.0;
          return a2 / max(0.0004, 3.14159 * denom * denom);
        }

        // Band-limited Anisotropic GGX (silky machined directional highlights with ZERO aliasing shimmer)
        float specGGXAniso(vec3 N, vec3 T, vec3 B, vec3 V, vec3 L, float ax, float ay) {
          vec3 H = normalize(L + V);
          float NdotH = max(dot(N, H), 0.0);
          float TdotH = dot(T, H);
          float BdotH = dot(B, H);
          float a2 = ax * ay;
          vec3 dVec = vec3(ay * TdotH, ax * BdotH, a2 * NdotH);
          float d2 = dot(dVec, dVec);
          float w = a2 / max(0.00025, d2);
          return (a2 * w * w) * 0.31831;
        }

        // Fast AABB-culled Ray-Traced Soft Penumbra Shadow across Backing Wall
        float calcWallShadow(vec3 pWall, vec3 L, vec3 boxMin, vec3 boxMax, float softness, int maxSteps) {
          vec2 shHit = intersectAABB(pWall, L, boxMin, boxMax);
          if (shHit.x > shHit.y || shHit.y < 0.0) return 1.0;

          float shadow = 1.0;
          float t = max(0.003, shHit.x);
          float tEnd = min(shHit.y + 0.015, 0.65);
          for (int i = 0; i < 20; i++) {
            if (i >= maxSteps) break;
            vec3 sp = pWall + L * t;
            float d = evalWordSDFFast(sp);
            if (d < 0.0003) return 0.03;
            shadow = min(shadow, softness * d / t);
            t += clamp(d * 0.92, 0.0035, 0.032);
            if (t > tEnd) break;
          }
          return clamp(shadow, 0.03, 1.0);
        }

        // Real Ray-Traced Inter-Letter Self-Shadowing
        float calcWordSelfShadow(vec3 pos, vec3 N, vec3 L, vec3 boxMin, vec3 boxMax) {
          if (dot(N, L) <= 0.001) return 0.0;
          vec3 ro = pos + N * 0.004;
          vec2 sHit = intersectAABB(ro, L, boxMin, boxMax);
          if (sHit.x > sHit.y || sHit.y < 0.0) return 1.0;

          float sh = 1.0;
          float t = max(0.005, sHit.x);
          float tEnd = min(sHit.y, 0.42);
          for (int i = 0; i < 12; i++) {
            vec3 sp = ro + L * t;
            float d = evalWordSDFFast(sp);
            if (d < 0.00035) return 0.14;
            sh = min(sh, 10.0 * d / t);
            t += clamp(d * 0.92, 0.003, 0.024);
            if (t > tEnd) break;
          }
          return clamp(sh, 0.14, 1.0);
        }

        // Fine Architectural Honed Stone / Obsidian Studio Backing Plate (subtle tactile finish, zero TV static)
        vec3 evalWallBaseTone(vec3 pWall) {
          float macroCloud = fbmWall(pWall.xy * 1.35);
          float fineMineral = fbmWall(pWall.xy * 14.0);
          vec3 dPlate = mix(vec3(0.014, 0.016, 0.021), vec3(0.028, 0.031, 0.039), macroCloud * 0.72 + fineMineral * 0.28);
          vec3 lPlate = mix(vec3(0.73, 0.71, 0.66), vec3(0.84, 0.82, 0.78), macroCloud * 0.70 + fineMineral * 0.30);
          return mix(dPlate, lPlate, u_theme);
        }

        vec3 shadeMetalBounce(vec3 pos, vec3 N, vec3 rd, vec3 L_key, vec3 L_fill, vec3 L_rim, float strobe) {
          vec2 wordUv = vec2(clamp(pos.x / u_wordSize.x + 0.5, 0.0, 1.0), clamp(0.5 - pos.y / u_wordSize.y, 0.0, 1.0));
          float isTld = smoothstep(u_dotU - 0.0025, u_dotU + 0.0025, wordUv.x);
          float bevelEdge = 1.0 - smoothstep(0.16, 0.72, abs(N.z));

          // Dark Mode: Grade-5 Titanium + 18K Gold | Light Mode: Dark Gunmetal Steel + Mirror Silver Chamfers + 18K Gold
          vec3 dF0 = mix(vec3(0.66, 0.68, 0.72), vec3(0.92, 0.70, 0.34), isTld);
          vec3 dDiff = mix(vec3(0.068, 0.072, 0.080), vec3(0.105, 0.072, 0.030), isTld);

          vec3 lF0 = mix(vec3(0.18, 0.20, 0.23), vec3(0.88, 0.65, 0.29), isTld);
          vec3 lDiff = mix(vec3(0.020, 0.022, 0.027), vec3(0.095, 0.062, 0.022), isTld);
          lF0 = mix(lF0, mix(vec3(0.76, 0.79, 0.83), vec3(0.95, 0.74, 0.38), isTld), bevelEdge * 0.68);

          vec3 F0 = mix(dF0, lF0, u_theme);
          vec3 diffBase = mix(dDiff, lDiff, u_theme);

          vec3 V = -rd;
          vec3 R = reflect(rd, N);
          float NdotV = clamp(dot(N, V), 0.0, 1.0);
          vec3 F = F0 + (1.0 - F0) * pow(1.0 - NdotV, 5.0);

          float rough = mix(0.20, 0.068, bevelEdge);
          vec3 env = sampleStudioHDRI(R, u_theme, strobe);
          float diffK = max(dot(N, L_key), 0.0);
          float diffF = max(dot(N, L_fill), 0.0);
          float spK = specGGX(N, V, L_key, rough) * 0.24 * diffK;
          float spF = specGGX(N, V, L_fill, max(0.10, rough)) * 0.15 * diffF;
          float spR = specGGX(N, V, L_rim, max(0.06, rough * 0.8)) * 0.22 * max(dot(N, L_rim), 0.0);

          return diffBase * (0.28 + diffK * 0.95 + diffF * 0.52) + env * F * 0.86 + F * (spK + spF + spR);
        }

        // Full Secondary Reflection Trace (Inter-Letter Chrome/Gold Self-Reflections + Backing Plate Bounce + HDRI)
        vec3 traceMetalReflection(vec3 pos, vec3 N, vec3 R, vec3 L_key, vec3 L_fill, vec3 L_rim, float strobe, vec3 boxMin, vec3 boxMax) {
          vec3 rRo = pos + N * 0.0055;
          vec2 bHit = intersectAABB(rRo, R, boxMin, boxMax);

          if (bHit.x <= bHit.y && bHit.y > 0.006) {
            float rt = max(0.006, bHit.x);
            float rtEnd = min(bHit.y, 0.65);
            for (int i = 0; i < 16; i++) {
              vec3 rp = rRo + R * rt;
              float d = evalWordSDFFast(rp);
              if (d < 0.0014) {
                vec3 rN = calcWordNormal(rp);
                float cavityAtten = clamp(0.45 + 0.55 * smoothstep(0.0, 0.12, rt), 0.45, 1.0);
                return shadeMetalBounce(rp, rN, R, L_key, L_fill, L_rim, strobe) * cavityAtten;
              }
              rt += max(d * 0.92, 0.0025);
              if (rt > rtEnd) break;
            }
          }

          vec3 hdriCol = sampleStudioHDRI(R, u_theme, strobe);

          // If reflection ray strikes the architectural backing wall right behind letters (z = -0.038)
          if (R.z < -0.003) {
            float tW = (-0.038 - pos.z) / R.z;
            if (tW > 0.0 && tW < 1.8) {
              vec3 pW = pos + R * tW;
              vec3 wallBase = evalWallBaseTone(pW);
              float shW = calcWallShadow(pW + vec3(0.0, 0.0, 0.003), L_key, boxMin, boxMax, 8.0, 14);
              vec3 litWall = wallBase * (mix(0.32, 0.45, u_theme) + max(0.0, L_key.z) * 0.95 * shW);
              float edgeSoft = smoothstep(1.6, 0.15, tW);
              return mix(hdriCol, litWall, edgeSoft * 0.72);
            }
          }

          return hdriCol;
        }

        vec3 shadeMetalWord(vec3 pos, vec3 N, vec3 rd, vec3 L_key, vec3 L_fill, vec3 L_rim, vec3 L_cur, float curAtten, float strobe, vec3 boxMin, vec3 boxMax) {
          vec2 wordUv = vec2(clamp(pos.x / u_wordSize.x + 0.5, 0.0, 1.0), clamp(0.5 - pos.y / u_wordSize.y, 0.0, 1.0));
          float isTld = smoothstep(u_dotU - 0.0022, u_dotU + 0.0022, wordUv.x);

          float isFront = smoothstep(0.48, 0.90, abs(N.z));
          float bevelEdge = 1.0 - smoothstep(0.16, 0.74, abs(N.z));

          // Ultra-clean band-limited machined brushing (zero HF TV-static aliasing!)
          float brushFlow = valueNoise(vec2(pos.x * 6.0, (pos.y - u_centerY) * 145.0)) - 0.5;
          float sideFlow = valueNoise(vec2((pos.x + pos.y) * 90.0, pos.z * 14.0)) - 0.5;
          float brush = mix(sideFlow, brushFlow, isFront);
          vec3 Nb = normalize(N + mix(vec3(sideFlow * 0.005, 0.0, 0.0), vec3(0.0, brushFlow * 0.006, 0.0), isFront));

          vec3 refUp = abs(Nb.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
          vec3 T_horiz = normalize(cross(refUp, Nb));
          vec3 B_vert = cross(Nb, T_horiz);
          vec3 T_aniso = mix(B_vert, T_horiz, isFront);
          vec3 B_aniso = mix(T_horiz, B_vert, isFront);

          // 3D Cavities & Counterspace Ambient Occlusion
          float ao = 1.0;
          ao -= max(0.0, 0.012 - evalWordSDFFast(pos + N * 0.012)) * 22.0;
          ao -= max(0.0, 0.034 - evalWordSDFFast(pos + N * 0.034)) * 9.0;
          ao = clamp(ao, 0.34, 1.0);

          // Flush wall mounting contact occlusion where metal meets backing plate at z = -0.038
          float wallProx = clamp((pos.z - (-0.038)) / 0.088, 0.0, 1.0);
          float mountAO = mix(0.42 + 0.58 * smoothstep(0.0, 0.45, wallProx), 1.0, isFront);
          ao *= mountAO;

          vec3 V = -rd;
          vec3 R = reflect(rd, Nb);
          float NdotV = clamp(dot(Nb, V), 0.0, 1.0);

          // Dark Mode: Grade-5 Satin Titanium + Machined 18K Gold .com
          vec3 dF0 = mix(vec3(0.66, 0.68, 0.72), vec3(0.92, 0.70, 0.34), isTld);
          vec3 dDiff = mix(vec3(0.068, 0.072, 0.080), vec3(0.105, 0.072, 0.030), isTld);

          // Light Mode: Gunmetal PVD Steel + Gleaming Silver Chrome Chamfers + 18K Brushed Gold .com
          vec3 lF0 = mix(vec3(0.18, 0.20, 0.23), vec3(0.88, 0.65, 0.29), isTld);
          vec3 lDiff = mix(vec3(0.020, 0.022, 0.027), vec3(0.095, 0.062, 0.022), isTld);
          lF0 = mix(lF0, mix(vec3(0.76, 0.79, 0.83), vec3(0.95, 0.74, 0.38), isTld), bevelEdge * 0.68);

          vec3 F0 = mix(dF0, lF0, u_theme);
          vec3 diffBase = mix(dDiff, lDiff, u_theme);

          float rough = mix(0.21 + brush * 0.025, 0.065, bevelEdge);
          vec3 F = F0 + (1.0 - F0) * pow(1.0 - NdotV, 5.0);

          vec3 tracedRefl = traceMetalReflection(pos, Nb, R, L_key, L_fill, L_rim, strobe, boxMin, boxMax);
          float reflWeight = mix(0.68, 1.0, bevelEdge);
          vec3 envLight = tracedRefl * reflWeight;

          // Inter-letter Ray-Traced Self-Shadowing
          float selfShKey = calcWordSelfShadow(pos, Nb, L_key, boxMin, boxMax);
          float diffKey = max(dot(Nb, L_key), 0.0) * selfShKey;
          float diffFill = max(dot(Nb, L_fill), 0.0);

          // Dual-lobe Anisotropic + Mirror-Chamfer Specular BRDF
          float ax = mix(0.32, 0.075, bevelEdge);
          float ay = mix(0.14, 0.075, bevelEdge);
          float specSatinK = specGGXAniso(Nb, T_aniso, B_aniso, V, L_key, ax, ay) * 0.20 * selfShKey;
          float specClearK = specGGX(Nb, V, L_key, max(0.055, rough * 0.62)) * 0.16 * selfShKey;
          float specKey = (specSatinK * 0.70 + specClearK * 0.50) * max(dot(Nb, L_key), 0.0);

          float specFill = specGGXAniso(Nb, T_aniso, B_aniso, V, L_fill, ax * 1.12, ay * 1.12) * 0.16 * diffFill;
          float specRim = specGGX(Nb, V, L_rim, max(0.058, rough * 0.70)) * 0.26 * max(dot(Nb, L_rim), 0.0);
          float specCur = specGGX(Nb, V, L_cur, max(0.065, rough * 0.75)) * 0.28 * max(dot(Nb, L_cur), 0.0) * curAtten;

          vec3 ambTint = mix(vec3(0.24, 0.27, 0.34), vec3(0.46, 0.50, 0.58), u_theme);
          vec3 col = diffBase * (ambTint * 0.34 + vec3(1.06, 1.01, 0.95) * diffKey * 1.04 + vec3(0.95, 0.97, 1.02) * diffFill * 0.58) * ao;
          col += envLight * F * ao;
          col += F * (specKey * vec3(1.16, 1.12, 1.06) + specFill * vec3(1.00, 1.02, 1.04) + specRim * vec3(0.88, 0.96, 1.14) + specCur * vec3(1.12, 1.08, 1.03)) * ao;

          return col;
        }

        // Architectural Studio Backing Wall (Flush Mount Slate / Warm Stone with Dual Ray-Traced Shadows & Metal Bounce)
        vec3 shadeBackingWall(vec3 pWall, vec3 rd, vec3 L_key, vec3 L_fill, vec3 L_rim, vec3 L_cur, float curAtten, float strobe, vec3 boxMin, vec3 boxMax) {
          float macroCloud = fbmWall(pWall.xy * 1.35);
          float medGrain = fbmWall(pWall.xy * 14.0);
          float finePore = valueNoise(pWall.xy * 68.0);

          float eps = 0.0032;
          float hC = medGrain * 0.72 + finePore * 0.28;
          float hX = fbmWall((pWall.xy + vec2(eps, 0.0)) * 14.0) * 0.72 + valueNoise((pWall.xy + vec2(eps, 0.0)) * 68.0) * 0.28;
          float hY = fbmWall((pWall.xy + vec2(0.0, eps)) * 14.0) * 0.72 + valueNoise((pWall.xy + vec2(0.0, eps)) * 68.0) * 0.28;

          float bumpAmp = 0.065;
          vec3 N_wall = normalize(vec3((hC - hX) / eps * bumpAmp * 0.015, (hC - hY) / eps * bumpAmp * 0.015, 1.0));

          vec3 dPlate = mix(vec3(0.014, 0.016, 0.021), vec3(0.029, 0.032, 0.041), macroCloud * 0.70 + medGrain * 0.30);
          dPlate *= 0.90 + finePore * 0.16;

          vec3 lPlate = mix(vec3(0.73, 0.71, 0.66), vec3(0.85, 0.83, 0.79), macroCloud * 0.68 + medGrain * 0.32);
          lPlate *= 0.96 + finePore * 0.07;

          vec3 albedo = mix(dPlate, lPlate, u_theme);

          // Tight contact standoff reveal around exact extruded metal perimeter + Dual Ray-Traced Wall Shadows
          float shKey = 1.0;
          float shCur = 1.0;
          float contactAO = 1.0;

          if (abs(pWall.x) < u_wordSize.x * 0.60 && abs(pWall.y - u_centerY) < u_wordSize.y * 0.80) {
            float perimeterDist = evalWordSDFFast(vec3(pWall.xy, -0.036));
            contactAO = mix(0.26, 1.0, smoothstep(0.0, 0.016, perimeterDist));

            shKey = calcWallShadow(pWall + vec3(0.0, 0.0, 0.003), L_key, boxMin, boxMax, 8.2, 20);
            if (curAtten > 0.02) {
              vec3 locCurDir = normalize(vec3(L_cur.xy * 1.4 - pWall.xy * 0.35, L_cur.z));
              shCur = calcWallShadow(pWall + vec3(0.0, 0.0, 0.003), locCurDir, boxMin, boxMax, 6.2, 14);
            }
          }

          vec3 V = -rd;
          float NdotL = max(dot(N_wall, L_key), 0.0);
          float NdotF = max(dot(N_wall, L_fill), 0.0);

          // Smooth studio lighting cone behind center hero wordmark
          vec2 relP = vec2((pWall.x) * 0.56, (pWall.y - u_centerY) * 1.15);
          float spotPool = exp(-dot(relP, relP) * 0.95);

          float wallRough = mix(0.42, 0.56, u_theme);
          float wallSpec = specGGX(N_wall, V, L_key, wallRough) * mix(0.06, 0.032, u_theme);
          float curWallSpec = specGGX(N_wall, V, L_cur, wallRough * 0.9) * mix(0.09, 0.045, u_theme) * curAtten;

          vec3 shadowFillTint = mix(vec3(0.24, 0.28, 0.36), vec3(0.38, 0.42, 0.50), u_theme);
          vec3 keyTint = vec3(1.05, 1.01, 0.95);
          vec3 directLight = keyTint * NdotL * (0.44 + 0.72 * spotPool) * shKey + vec3(0.92, 0.95, 1.00) * NdotF * (0.20 + 0.16 * shCur);

          vec3 litWall = albedo * (shadowFillTint * 0.78 * contactAO + directLight * contactAO) * (1.0 + strobe * 0.18);
          litWall += vec3(1.00, 0.97, 0.92) * (wallSpec * shKey + curWallSpec * shCur) * contactAO;

          // Subtle 18K gold soft caustic bounce glow on backing surface around .com
          float dotWorldX = (u_dotU - 0.5) * u_wordSize.x;
          float goldBounce = smoothstep(dotWorldX - 0.03, dotWorldX + 0.06, pWall.x) * exp(-abs(pWall.y - u_centerY) * 9.0);
          litWall += mix(vec3(0.015, 0.009, 0.003), vec3(0.025, 0.015, 0.005), u_theme) * goldBounce;

          // Subtle glossy metallic reflection along immediate wall border around extruded side walls!
          if (abs(pWall.x) < u_wordSize.x * 0.52 && abs(pWall.y - u_centerY) < u_wordSize.y * 0.55) {
            vec3 R_wall = reflect(rd, N_wall);
            vec2 rHit = intersectAABB(pWall + vec3(0.0, 0.0, 0.004), R_wall, boxMin, boxMax);
            if (rHit.x <= rHit.y && rHit.y > 0.0) {
              float rt = max(0.004, rHit.x);
              float rtEnd = min(rHit.y, 0.24);
              for (int k = 0; k < 12; k++) {
                vec3 rp = pWall + R_wall * rt;
                float d = evalWordSDFFast(rp);
                if (d < 0.0018) {
                  vec3 rN = calcWordNormal(rp);
                  vec3 rCol = shadeMetalBounce(rp, rN, R_wall, L_key, L_fill, L_rim, strobe);
                  float fres = 0.03 + 0.22 * pow(1.0 - max(dot(N_wall, V), 0.0), 4.0);
                  float nearMask = exp(-rt * 11.0);
                  litWall = mix(litWall, rCol, clamp(fres * nearMask * mix(0.62, 0.26, u_theme), 0.0, 0.28));
                  break;
                }
                rt += max(d * 0.92, 0.0025);
                if (rt > rtEnd) break;
              }
            }
          }

          return litWall;
        }

        vec3 renderCameraRay(vec3 ro, vec3 rd, vec3 L_key, vec3 L_fill, vec3 L_rim, vec3 L_cur, float curAtten, float strobe, vec3 boxMin, vec3 boxMax) {
          float wallZ = -0.038;
          float tWall = rd.z < -0.0005 ? (wallZ - ro.z) / rd.z : 30.0;
          vec3 pWall = ro + rd * tWall;
          vec3 bgCol = shadeBackingWall(pWall, rd, L_key, L_fill, L_rim, L_cur, curAtten, strobe, boxMin, boxMax);

          vec2 wHit = intersectAABB(ro, rd, boxMin, boxMax);
          if (wHit.x <= wHit.y && wHit.y > 0.0 && wHit.x < tWall) {
            float t = max(0.0, wHit.x);
            float tEnd = min(wHit.y, tWall);
            float minD = 1e5;
            vec3 bestPos = ro + rd * t;
            bool hitWord = false;

            for (int step = 0; step < 60; step++) {
              vec3 p = ro + rd * t;
              float d = evalWordSDFFast(p);
              if (d < 0.0045) d = evalWordSDFCubic(p);
              if (d < minD) { minD = d; bestPos = p; }
              if (d < 0.00014) { bestPos = p; hitWord = true; break; }
              t += max(d * 0.86, 0.00008);
              if (t > tEnd) break;
            }

            if (hitWord || minD < 0.0012) {
              // Exact damped Newton projection onto zero isosurface for ultra-clean HD edges
              vec3 N0 = calcWordNormal(bestPos);
              bestPos -= N0 * clamp(evalWordSDFCubic(bestPos), -0.002, 0.002);
              vec3 N = calcWordNormal(bestPos);
              vec3 metalCol = shadeMetalWord(bestPos, N, rd, L_key, L_fill, L_rim, L_cur, curAtten, strobe, boxMin, boxMax);
              float cov = hitWord ? 1.0 : smoothstep(0.0012, 0.00008, minD);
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

          float fovScale = 0.40; // 90mm crisp studio macro portrait lens
          vec3 rd = normalize(fwd + right * (screenP.x * fovScale) + up * (screenP.y * fovScale));

          vec2 mSt = (u_mouse - 0.5) * vec2(aspect, 1.0);
          float curShiftX = (u_mouse.x - 0.5) * u_mouseActive;
          float curShiftY = (u_mouse.y - 0.5) * u_mouseActive;

          // Raking high-upper-left studio softbox casts dramatic diagonal soft shadows onto backing surface
          vec3 L_key = normalize(vec3(-0.52 + curShiftX * 0.24, 0.54 + curShiftY * 0.20, 0.66));
          // Broad front fill keeps faces & extruded metal chamfers cleanly readable
          vec3 L_fill = normalize(vec3(0.30 + curShiftX * 0.15, 0.32, 0.90));
          // Crisp architectural kicker light outlines 45deg side chamfers
          vec3 L_rim = normalize(vec3(0.75, -0.35, 0.56));
          // Interactive spotlight moving smoothly with cursor (casts radial moving second shadow)
          vec3 curLightPos = vec3(mSt.x * 1.45, mSt.y * 0.95, 0.95);
          vec3 L_cur = normalize(curLightPos);
          float curAtten = u_mouseActive;

          vec3 boxMin = vec3(-u_wordSize.x * 0.51, -u_wordSize.y * 0.51, -0.044);
          vec3 boxMax = vec3(u_wordSize.x * 0.51, u_wordSize.y * 0.51, 0.056);

          vec3 col = renderCameraRay(ro, rd, L_key, L_fill, L_rim, L_cur, curAtten, u_flash, boxMin, boxMax);

          float exposure = 1.0 - clamp(u_apertureFocus, 0.0, 1.0) * 0.72;
          col *= exposure;

          col = acesFilm(col);
          col = pow(col, vec3(1.0 / 2.2));

          // Gentle studio vignette framing the composition cleanly
          vec2 vigUv = v_uv - 0.5;
          float vignette = clamp(1.0 - dot(vigUv, vigUv) * 0.30, 0.74, 1.0);
          col *= vignette;

          // Barely-perceptible optical film micro-dither (eliminates 8-bit sky gradient banding cleanly)
          float dither = (hash21(gl_FragCoord.xy) - 0.5) * (0.75 / 255.0);
          col += dither;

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
        texW: TEX_W,
        texH: TEX_H,
        sdfScale: 0.04,
        sdfFineScale: 0.004,
        centerY: 0.0,
        dotU: 0.8,
        wordSpanW: 2.12
      };

      function uploadSdf(w, h) {
        const baked = bakeWordSdfTexture(w, h);
        if (!baked) return false;
        gl.bindTexture(gl.TEXTURE_2D, wordTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, baked.texW, baked.texH, 0, gl.RGBA, gl.UNSIGNED_BYTE, baked.bytes);

        state.wordW = WORLD_WORD_W;
        state.wordH = WORLD_WORD_W * (baked.texH / baked.texW);
        state.texW = baked.texW;
        state.texH = baked.texH;
        state.sdfScale = (2.0 * baked.maxSdfDist) * (WORLD_WORD_W / baked.texW);
        state.sdfFineScale = (2.0 * baked.maxFineDist) * (WORLD_WORD_W / baked.texW);
        state.centerY = (0.5 - ((baked.minContentY + baked.maxContentY) * 0.5) / baked.texH) * state.wordH;
        state.dotU = baked.dotU;
        state.wordSpanW = WORLD_WORD_W * baked.wordSpanFrac;
        state.isFullRes = baked.texW >= TEX_W;
        return true;
      }

      // Immediate 50ms 2K bake first paint, then asynchronous 6K 6144x768 upgrade once webfont settles
      const fontReady = Boolean(document.fonts && document.fonts.check && document.fonts.check('800 180px "Plus Jakarta Sans"'));
      if (!uploadSdf(fontReady ? TEX_W : 2048, fontReady ? TEX_H : 320)) return null;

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
          texSize: gl.getUniformLocation(prog, 'u_texSize'),
          invTexSize: gl.getUniformLocation(prog, 'u_invTexSize'),
          sdfScale: gl.getUniformLocation(prog, 'u_sdfScale'),
          sdfFineScale: gl.getUniformLocation(prog, 'u_sdfFineScale'),
          centerY: gl.getUniformLocation(prog, 'u_centerY'),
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
      // Supersample internal WebGL resolution cleanly (minimum 1.5x up to 2.0x / 3840px wide) for true 4K edge crispness
      const maxScale = 3840 / Math.max(1, vw);
      const ssaaScale = Math.min(maxScale, Math.min(2.0, Math.max(1.5, window.devicePixelRatio || 1)));

      if (shaderCanvas) {
        shaderCanvas.width = Math.max(1, Math.floor(vw * ssaaScale));
        shaderCanvas.height = Math.max(1, Math.floor(vh * ssaaScale));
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
        if (studio && !studio.state.isFullRes) {
          setTimeout(() => studio.uploadFullRes(), 16);
        }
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
      pressed: false,
      pressMix: 0,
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
      pointer.pressed = true;
      if (!prefersReducedMotion) {
        studioFlash = 1.0;
        apertureBlur = Math.max(apertureBlur, 0.22);
      }
    }, { passive: true });

    window.addEventListener('pointerup', () => {
      pointer.pressed = false;
    });

    window.addEventListener('pointercancel', () => {
      pointer.pressed = false;
    });

    document.addEventListener('mouseleave', () => {
      pointer.active = false;
      pointer.pressed = false;
    });

    window.addEventListener('blur', () => {
      pointer.active = false;
      pointer.pressed = false;
    });

    let time = 0;
    let rafId = null;

    function renderFrame() {
      pointer.x = lerp(pointer.x, pointer.rawX, 0.14);
      pointer.y = lerp(pointer.y, pointer.rawY, 0.14);
      pointer.activeMix = lerp(pointer.activeMix, pointer.active ? 1.0 : 0.0, 0.06);
      pointer.pressMix = lerp(pointer.pressMix, pointer.pressed ? 1.0 : 0.0, 0.09);
      currentTheme = lerp(currentTheme, targetTheme, 0.12);
      studioFlash *= 0.90;
      apertureBlur = lerp(apertureBlur, 0.0, 0.065);

      // Physical spherical orbital studio gimbal centered on typography (zero horizon POV distortion)
      const normX = (pointer.x / Math.max(1, vw) - 0.5) * 2.0;
      const normY = (pointer.y / Math.max(1, vh) - 0.5) * 2.0;
      const targetYaw = prefersReducedMotion ? 0.03 : 0.045 + normX * 0.34 * pointer.activeMix + Math.sin(time * 0.35) * 0.015;
      const targetPitch = prefersReducedMotion ? 0.02 : 0.032 - normY * 0.24 * pointer.activeMix + Math.cos(time * 0.28) * 0.010;
      pointer.camX = lerp(pointer.camX, targetYaw, 0.09);
      pointer.camY = lerp(pointer.camY, targetPitch, 0.09);

      const aspect = vw / Math.max(1, vh);
      const wordSpan = studio ? studio.state.wordSpanW : 2.12;
      const widthFill = aspect < 1.0 ? 0.82 : 0.68;
      // Full visible world width at z=0 is aspect * fovScale (0.40) * camDist
      const fitDist = (wordSpan * 1.05) / (aspect * 0.40 * widthFill);
      const camDist = Math.max(3.6, fitDist) - pointer.pressMix * 0.24;

      if (studio) {
        const { gl, prog, wordTex, state, locs } = studio;
        gl.useProgram(prog);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, wordTex);
        gl.uniform1i(locs.wordSdf, 0);

        const yaw = pointer.camX;
        const pitch = pointer.camY;
        const cosP = Math.cos(pitch);
        const camX = Math.sin(yaw) * cosP * camDist;
        const camY = state.centerY + Math.sin(pitch) * camDist;
        const camZ = Math.cos(yaw) * cosP * camDist;

        gl.uniform2f(locs.resolution, shaderCanvas.width, shaderCanvas.height);
        gl.uniform1f(locs.time, prefersReducedMotion ? 0.0 : time);
        gl.uniform1f(locs.theme, currentTheme);
        gl.uniform3f(locs.camPos, camX, camY, camZ);
        gl.uniform3f(locs.lookAt, 0.0, state.centerY, 0.0);
        gl.uniform2f(locs.mouse, pointer.x / Math.max(1, vw), 1.0 - pointer.y / Math.max(1, vh));
        gl.uniform1f(locs.mouseActive, pointer.activeMix);
        gl.uniform1f(locs.flash, studioFlash);
        gl.uniform1f(locs.apertureFocus, apertureBlur);
        gl.uniform2f(locs.wordSize, state.wordW, state.wordH);
        gl.uniform2f(locs.texSize, state.texW, state.texH);
        gl.uniform2f(locs.invTexSize, 1.0 / state.texW, 1.0 / state.texH);
        gl.uniform1f(locs.sdfScale, state.sdfScale);
        gl.uniform1f(locs.sdfFineScale, state.sdfFineScale);
        gl.uniform1f(locs.centerY, state.centerY);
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