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

      const baselinePx = Math.round(texH * 0.65);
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

      // Dual-band SDF: R = wide +-44px (fast sphere trace & soft shadows), G = ultra-fine +-3.5px (12.6x bevel precision)
      const maxSdfDist = texW >= 4096 ? 44.0 : 22.0;
      const maxFineDist = texW >= 4096 ? 3.5 : 2.2;
      const out = new Uint8Array(N * 4);

      for (let i = 0; i < N; i++) {
        const aByte = alpha[i];
        let sd = bin[i] === 1 ? (distIn[i] - 0.5) : -(distOut[i] - 0.5);
        if (aByte > 4 && aByte < 251 && Math.abs(sd) < 1.15) {
          sd = (aByte / 255.0) - 0.5;
        }
        const sdfWide = Math.min(1.0, Math.max(0.0, 0.5 + sd / (maxSdfDist * 2.0)));
        const sdfFine = Math.min(1.0, Math.max(0.0, 0.5 + sd / (maxFineDist * 2.0)));
        const gi = i * 4;
        out[gi] = Math.round(sdfWide * 255);
        out[gi + 1] = Math.round(sdfFine * 255);
        out[gi + 2] = aByte;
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
      const TEX_H = maxTexSize >= 4096 ? 640 : 320;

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
        uniform vec2 u_mouse;         // normalized [0..1] X, Y (Y bottom-up)
        uniform float u_mouseActive;
        uniform float u_flash;        // soft studio fill strobe on click
        uniform float u_apertureFocus; // 0..1 optical iris transition
        uniform vec2 u_wordSize;      // world (width, height) of word texture box
        uniform float u_sdfScale;     // 2 * maxSdfDist * (worldW / texW)
        uniform float u_sdfFineScale; // 2 * maxFineDist * (worldW / texW)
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

        // Dual-band Exact 3D Word SDF with CNC extruded depth + machined chamfer bevel
        float evalWordSDF(vec3 p) {
          vec2 halfBox = u_wordSize * 0.5;
          vec2 clamped = clamp(p.xy, -halfBox, halfBox);
          vec2 wordUv = vec2(clamped.x / u_wordSize.x + 0.5, 0.5 - clamped.y / u_wordSize.y);
          vec2 texRG = texture2D(u_wordSdf, wordUv).rg;
          float sdWide = -(texRG.r - 0.5) * u_sdfScale;
          float sdFine = -(texRG.g - 0.5) * u_sdfFineScale;
          float fineMix = smoothstep(u_sdfFineScale * 0.44, u_sdfFineScale * 0.22, abs(sdWide));
          float sd2d = mix(sdWide, sdFine, fineMix);
          sd2d += length(max(abs(p.xy) - halfBox, 0.0));

          float halfDepth = 0.042;
          float bevelR = 0.0062;
          vec2 w = vec2(sd2d + bevelR, abs(p.z) - halfDepth);
          return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - bevelR;
        }

        vec3 calcWordNormal(vec3 p) {
          vec2 e = vec2(0.0011, -0.0011);
          return normalize(
            e.xyy * evalWordSDF(p + e.xyy) +
            e.yyx * evalWordSDF(p + e.yyx) +
            e.yxy * evalWordSDF(p + e.yxy) +
            e.xxx * evalWordSDF(p + e.xxx)
          );
        }

        // Physical Photo Studio HDRI Dome (Overhead Octa Softbox + Front Photographer Scrim + Negative V-Flats)
        vec3 sampleRealStudioHDRI(vec3 R, float isLight, float strobe) {
          float horiz = smoothstep(-0.06, 0.05, R.y);
          vec3 darkRoom = mix(vec3(0.012, 0.014, 0.018), vec3(0.040, 0.045, 0.058), horiz);
          vec3 lightRoom = mix(vec3(0.40, 0.37, 0.32), vec3(0.74, 0.77, 0.82), horiz);
          vec3 env = mix(darkRoom, lightRoom, isLight);

          // Main large overhead softbox with crisp fabric edge falloff
          float boxX = smoothstep(0.70, 0.26, abs(R.x + 0.18));
          float boxY = smoothstep(0.12, 0.32, R.y) * smoothstep(0.96, 0.54, R.y);
          float softboxMask = boxX * boxY;
          float hotCore = smoothstep(0.46, 0.05, length(R.xy - vec2(-0.18, 0.50)));
          env += mix(vec3(1.42, 1.38, 1.32), vec3(2.35, 2.28, 2.18), hotCore) * softboxMask * (1.0 + strobe * 0.42);

          // Front photographer studio scrim window behind camera (lights upright front faces cleanly!)
          float frontWindow = smoothstep(0.12, 0.62, R.z) * smoothstep(0.84, 0.16, abs(R.x)) * smoothstep(-0.36, 0.02, R.y) * smoothstep(0.75, 0.26, R.y);
          env += mix(vec3(0.56, 0.59, 0.65), vec3(0.90, 0.89, 0.86), isLight) * frontWindow * (1.0 + strobe * 0.35);

          // Crisp architectural light-strip reflection defining 45deg machined chamfers
          float stripLine = smoothstep(0.09, 0.016, abs(R.y - 0.29 - R.x * 0.15)) * smoothstep(0.92, 0.20, abs(R.x));
          env += vec3(1.98, 2.00, 2.04) * stripLine * mix(1.0, 0.84, isLight);

          // Side studio cards: Warm tungsten reflector left + Cool skylight window right
          float leftCard = smoothstep(0.42, 0.08, abs(R.x + 0.86)) * smoothstep(0.62, 0.04, abs(R.y - 0.14));
          float rightCard = smoothstep(0.42, 0.08, abs(R.x - 0.86)) * smoothstep(0.62, 0.04, abs(R.y - 0.16));
          env += vec3(1.12, 0.94, 0.76) * leftCard * 0.50;
          env += vec3(0.78, 0.90, 1.16) * rightCard * 0.62;

          // Physical studio black V-flat negative fill flags for dark-to-bright metallic edge contrast
          float negLeft = smoothstep(0.15, 0.035, abs(R.x + 0.56)) * smoothstep(0.32, 0.04, abs(R.y - 0.04));
          float negRight = smoothstep(0.15, 0.035, abs(R.x - 0.56)) * smoothstep(0.32, 0.04, abs(R.y - 0.04));
          env *= 1.0 - (negLeft + negRight) * mix(0.60, 0.45, isLight);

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

        // Anisotropic GGX for directional horizontal metal brushing vs vertical CNC side-wall toolpaths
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

        // Ray-traced Soft Penumbra Shadow on Stone Plinth (fast AABB culled)
        float calcFloorShadow(vec3 pFloor, vec3 L, vec3 boxMin, vec3 boxMax, float softness, int maxSteps) {
          vec2 shHit = intersectAABB(pFloor, L, boxMin, boxMax);
          if (shHit.x > shHit.y || shHit.y < 0.0) return 1.0;

          float shadow = 1.0;
          float t = max(0.006, shHit.x);
          float tEnd = min(shHit.y + 0.02, 1.35);
          for (int i = 0; i < 18; i++) {
            if (i >= maxSteps) break;
            vec3 sp = pFloor + L * t;
            float d = evalWordSDF(sp);
            if (d < 0.00035) return 0.02;
            shadow = min(shadow, softness * d / t);
            t += clamp(d * 0.94, 0.0055, 0.045);
            if (t > tEnd) break;
          }
          return clamp(shadow, 0.02, 1.0);
        }

        // Real Ray-Traced Inter-Letter Self-Shadowing
        float calcWordSelfShadow(vec3 pos, vec3 N, vec3 L, vec3 boxMin, vec3 boxMax) {
          float NdotL = dot(N, L);
          if (NdotL <= 0.001) return 0.0;
          vec3 ro = pos + N * 0.0045;
          vec2 sHit = intersectAABB(ro, L, boxMin, boxMax);
          if (sHit.x > sHit.y || sHit.y < 0.0) return 1.0;

          float sh = 1.0;
          float t = max(0.007, sHit.x);
          float tEnd = min(sHit.y, 0.45);
          for (int i = 0; i < 10; i++) {
            vec3 sp = ro + L * t;
            float d = evalWordSDF(sp);
            if (d < 0.0004) return 0.14;
            sh = min(sh, 10.0 * d / t);
            t += clamp(d * 0.92, 0.004, 0.028);
            if (t > tEnd) break;
          }
          return clamp(sh, 0.14, 1.0);
        }

        // Physical Honed Stone Plinth Properties (shared across primary hits & metal reflections)
        void evalStonePlinthProps(vec3 pFloor, float dofBlur, out vec3 albedo, out vec3 N_floor, out float medGrain, out float quartzPolish) {
          float strata = fbmStone(vec2(pFloor.x * 1.15, pFloor.z * 2.8 + fbmStone(pFloor.xz * 0.9) * 0.65));
          medGrain = fbmStone(pFloor.xz * 21.0);
          float microPore = valueNoise(pFloor.xz * 155.0);

          float freqAtten = 1.0 - dofBlur * 0.85;
          float eps = 0.0026;
          float hC = medGrain * 0.72 + microPore * 0.36 * freqAtten;
          float hX = fbmStone((pFloor.xz + vec2(eps, 0.0)) * 21.0) * 0.72 + valueNoise((pFloor.xz + vec2(eps, 0.0)) * 155.0) * 0.36 * freqAtten;
          float hZ = fbmStone((pFloor.xz + vec2(0.0, eps)) * 21.0) * 0.72 + valueNoise((pFloor.xz + vec2(0.0, eps)) * 155.0) * 0.36 * freqAtten;

          float bumpAmp = 0.13 * (1.0 - dofBlur * 0.75);
          N_floor = normalize(vec3((hC - hX) / eps * bumpAmp * 0.032, 1.0, (hC - hZ) / eps * bumpAmp * 0.032));

          // Honed rear edge chamfer along z = -0.62 catches crisp architectural rim glint
          float rearEdge = smoothstep(-0.592, -0.62, pFloor.z);
          N_floor = normalize(mix(N_floor, vec3(0.0, 0.62, -0.78), rearEdge * 0.85));

          vec3 dSlate = mix(vec3(0.015, 0.017, 0.022), vec3(0.036, 0.040, 0.049), strata * 0.75 + medGrain * 0.25);
          dSlate *= 0.86 + microPore * 0.24 * freqAtten;

          float travPit = smoothstep(0.18, 0.32, microPore);
          vec3 lLimestone = mix(vec3(0.67, 0.63, 0.57), vec3(0.82, 0.79, 0.73), strata * 0.72 + medGrain * 0.28);
          lLimestone *= mix(0.88, 1.02, travPit) * (0.94 + microPore * 0.08 * freqAtten);

          albedo = mix(dSlate, lLimestone, u_theme);
          quartzPolish = smoothstep(0.62, 0.88, microPore) * (1.0 - dofBlur * 0.55);
        }

        vec3 evalStonePlinthBounce(vec3 pFloor, vec3 L_key, vec3 L_fill, float strobe, vec3 boxMin, vec3 boxMax) {
          vec3 albedo, Nf;
          float mg, qp;
          evalStonePlinthProps(pFloor, 0.35, albedo, Nf, mg, qp);
          float sh = calcFloorShadow(pFloor + vec3(0.0, 0.004, 0.0), L_key, boxMin, boxMax, 8.5, 14);
          float spotPool = exp(-dot(pFloor.xz * vec2(0.52, 0.82), pFloor.xz * vec2(0.52, 0.82)) * 1.1);
          float NdotL = max(dot(Nf, L_key), 0.0);
          float NdotF = max(dot(Nf, L_fill), 0.0);
          vec3 ambTint = mix(vec3(0.24, 0.28, 0.36), vec3(0.42, 0.45, 0.52), u_theme);
          vec3 sunTint = vec3(1.06, 1.02, 0.96);
          return albedo * (ambTint * 0.68 + sunTint * NdotL * (0.48 + 0.68 * spotPool) * sh + vec3(0.52, 0.54, 0.58) * NdotF * 0.42) * (1.0 + strobe * 0.18);
        }

        // Direct Metal Shade Helper for Inter-Letter Bounce & Stone Reflections
        vec3 shadeMetalBounce(vec3 pos, vec3 N, vec3 rd, vec3 L_key, vec3 L_fill, vec3 L_rim, float strobe) {
          vec2 wordUv = vec2(clamp(pos.x / u_wordSize.x + 0.5, 0.0, 1.0), clamp(0.5 - pos.y / u_wordSize.y, 0.0, 1.0));
          float isTld = smoothstep(u_dotU - 0.0025, u_dotU + 0.0025, wordUv.x);
          float bevelEdge = 1.0 - smoothstep(0.15, 0.72, abs(N.z));

          vec3 dF0 = mix(vec3(0.64, 0.66, 0.69), vec3(0.90, 0.67, 0.34), isTld);
          vec3 dDiff = mix(vec3(0.038, 0.041, 0.047), vec3(0.072, 0.048, 0.022), isTld);
          vec3 lF0 = mix(vec3(0.13, 0.14, 0.17), vec3(0.32, 0.20, 0.11), isTld);
          vec3 lDiff = mix(vec3(0.018, 0.020, 0.025), vec3(0.065, 0.036, 0.018), isTld);
          lF0 = mix(lF0, mix(vec3(0.58, 0.60, 0.64), vec3(0.74, 0.50, 0.26), isTld), bevelEdge * 0.52);

          vec3 F0 = mix(dF0, lF0, u_theme);
          vec3 diffBase = mix(dDiff, lDiff, u_theme);
          vec3 V = -rd;
          vec3 R = reflect(rd, N);
          float NdotV = clamp(dot(N, V), 0.0, 1.0);
          vec3 F = F0 + (1.0 - F0) * pow(1.0 - NdotV, 5.0);

          float rough = mix(0.24, 0.09, bevelEdge);
          vec3 studioRefl = sampleRealStudioHDRI(R, u_theme, strobe);
          float diffKey = max(dot(N, L_key), 0.0);
          float diffFill = max(dot(N, L_fill), 0.0);
          float spK = specGGX(N, V, L_key, rough) * 0.22 * diffKey;
          float spF = specGGX(N, V, L_fill, max(0.12, rough)) * 0.14 * diffFill;
          float spR = specGGX(N, V, L_rim, max(0.07, rough * 0.8)) * 0.18 * max(dot(N, L_rim), 0.0);

          return diffBase * (0.28 + diffKey * 0.95 + diffFill * 0.55) + studioRefl * F * 0.85 + F * (spK + spF + spR);
        }

        // Full Ray-Traced Secondary Reflection (Inter-Letter Reflections + Physical Stone Horizon + Studio HDRI)
        vec3 traceMetalReflection(vec3 pos, vec3 N, vec3 R, vec3 L_key, vec3 L_fill, vec3 L_rim, float strobe, vec3 boxMin, vec3 boxMax) {
          vec3 rRo = pos + N * 0.0055;
          vec2 bHit = intersectAABB(rRo, R, boxMin, boxMax);

          if (bHit.x <= bHit.y && bHit.y > 0.007) {
            float rt = max(0.007, bHit.x);
            float rtEnd = min(bHit.y, 0.85);
            for (int i = 0; i < 14; i++) {
              vec3 rp = rRo + R * rt;
              float d = evalWordSDF(rp);
              if (d < 0.0016) {
                vec3 rN = calcWordNormal(rp);
                float distOcc = clamp(0.45 + 0.55 * smoothstep(0.0, 0.14, rt), 0.45, 1.0);
                return shadeMetalBounce(rp, rN, R, L_key, L_fill, L_rim, strobe) * distOcc;
              }
              rt += max(d * 0.92, 0.003);
              if (rt > rtEnd) break;
            }
          }

          vec3 hdriCol = sampleRealStudioHDRI(R, u_theme, strobe);

          // Downward reflection rays trace actual stone plinth table cleanly out to physical tabletop edge!
          if (R.y < -0.0015) {
            float tFl = (u_floorY - pos.y) / R.y;
            if (tFl > 0.0 && tFl < 4.5) {
              vec3 pFl = pos + R * tFl;
              if (pFl.z >= -0.62 && pFl.z <= 0.72) {
                vec3 stoneRefl = evalStonePlinthBounce(pFl, L_key, L_fill, strobe, boxMin, boxMax);
                float frontHorizonBlend = smoothstep(0.72, 0.38, pFl.z) * smoothstep(-0.62, -0.50, pFl.z) * 0.78;
                return mix(hdriCol, stoneRefl, frontHorizonBlend);
              }
            }
          }

          return hdriCol;
        }

        vec3 shadeMetalWord(vec3 pos, vec3 N, vec3 rd, vec3 L_key, vec3 L_fill, vec3 L_rim, vec3 L_cur, float curAtten, float strobe, vec3 boxMin, vec3 boxMax) {
          vec2 wordUv = vec2(clamp(pos.x / u_wordSize.x + 0.5, 0.0, 1.0), clamp(0.5 - pos.y / u_wordSize.y, 0.0, 1.0));
          float isTld = smoothstep(u_dotU - 0.0025, u_dotU + 0.0025, wordUv.x);

          float isFront = smoothstep(0.45, 0.88, abs(N.z));
          float bevelEdge = 1.0 - smoothstep(0.16, 0.72, abs(N.z));

          // Directional Anisotropic Machining Grain: horizontal satin brush on front vs vertical CNC end-mill tooling on walls
          float brushFront = valueNoise(vec2(pos.x * 16.0, pos.y * 560.0)) * 0.65 + valueNoise(vec2(pos.x * 48.0, pos.y * 1080.0)) * 0.35 - 0.5;
          float brushSide = valueNoise(vec2((pos.x + pos.y) * 840.0, pos.z * 26.0)) - 0.5;
          float grain = mix(brushSide, brushFront, isFront);
          vec3 Nb = normalize(N + mix(vec3(brushSide * 0.018, 0.0, 0.0), vec3(0.0, brushFront * 0.020, 0.0), isFront));

          vec3 refUp = abs(Nb.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
          vec3 T_horiz = normalize(cross(refUp, Nb));
          vec3 B_vert = cross(Nb, T_horiz);
          vec3 T_aniso = mix(B_vert, T_horiz, isFront);
          vec3 B_aniso = mix(T_horiz, B_vert, isFront);

          // True 3D Ambient Occlusion inside bowls, stems & counterspaces
          float ao = 1.0;
          ao -= max(0.0, 0.014 - evalWordSDF(pos + N * 0.014)) * 22.0;
          ao -= max(0.0, 0.038 - evalWordSDF(pos + N * 0.038)) * 9.5;
          ao = clamp(ao, 0.32, 1.0);

          float floorContactAO = smoothstep(u_floorY, u_floorY + 0.044, pos.y);
          ao *= mix(0.58, 1.0, floorContactAO);

          float wallFrontness = clamp((pos.z + 0.042) / 0.084, 0.0, 1.0);
          float extrudeOcc = mix(0.45 + 0.55 * wallFrontness, 1.0, isFront);

          vec3 V = -rd;
          vec3 R = reflect(rd, Nb);
          float NdotV = clamp(dot(Nb, V), 0.0, 1.0);

          // Dark Mode: Grade-5 Brushed Raw Titanium + 18K Machined Gold/Brass .com
          vec3 dF0 = mix(vec3(0.66, 0.68, 0.71), vec3(0.92, 0.69, 0.35), isTld);
          vec3 dDiff = mix(vec3(0.068, 0.072, 0.080), vec3(0.105, 0.070, 0.030), isTld);

          // Light Mode: Bead-Blasted Obsidian Anodized Aluminum + Exposed Silver CNC Chamfers + Smoked Bronze .com
          vec3 lF0 = mix(vec3(0.13, 0.14, 0.17), vec3(0.32, 0.20, 0.11), isTld);
          vec3 lDiff = mix(vec3(0.018, 0.020, 0.025), vec3(0.065, 0.036, 0.018), isTld);
          lF0 = mix(lF0, mix(vec3(0.58, 0.60, 0.64), vec3(0.74, 0.50, 0.26), isTld), bevelEdge * 0.54);

          vec3 F0 = mix(dF0, lF0, u_theme);
          vec3 diffBase = mix(dDiff, lDiff, u_theme);

          float rough = mix(0.25 + grain * 0.045, 0.078, bevelEdge);
          vec3 F = F0 + (1.0 - F0) * pow(1.0 - NdotV, 5.0);

          // Full Ray-Traced Reflection (neighboring letters + real stone horizon + studio HDRI)
          vec3 tracedRefl = traceMetalReflection(pos, Nb, R, L_key, L_fill, L_rim, strobe, boxMin, boxMax);
          float reflWeight = mix(0.62, 1.0, bevelEdge);
          vec3 envLight = tracedRefl * reflWeight;

          // Real Inter-letter Self Shadow toward Main Studio Key Light
          float selfShKey = calcWordSelfShadow(pos, Nb, L_key, boxMin, boxMax);
          float diffKey = max(dot(Nb, L_key), 0.0) * selfShKey;
          float diffFill = max(dot(Nb, L_fill), 0.0);

          // Dual-lobe Anisotropic Satin + Crisp Micro-Chamfer Specular BRDF
          float ax = mix(0.36, 0.082, bevelEdge);
          float ay = mix(0.17, 0.082, bevelEdge);
          float specSatinK = specGGXAniso(Nb, T_aniso, B_aniso, V, L_key, ax, ay) * 0.20 * selfShKey;
          float specClearK = specGGX(Nb, V, L_key, max(0.062, rough * 0.65)) * 0.16 * selfShKey;
          float specKey = (specSatinK * 0.70 + specClearK * 0.50) * max(dot(Nb, L_key), 0.0);

          float specFill = specGGXAniso(Nb, T_aniso, B_aniso, V, L_fill, ax * 1.15, ay * 1.15) * 0.16 * diffFill;
          float specRim = specGGX(Nb, V, L_rim, max(0.065, rough * 0.72)) * 0.26 * max(dot(Nb, L_rim), 0.0);
          float specCur = specGGX(Nb, V, L_cur, max(0.075, rough * 0.78)) * 0.26 * max(dot(Nb, L_cur), 0.0) * curAtten;

          // Physical Upward Stone-Bounce GI tinting bottom faces & lower chamfer edges
          vec3 stoneGI = mix(vec3(0.026, 0.029, 0.038), vec3(0.46, 0.43, 0.37), u_theme);
          float bottomGI = clamp(-Nb.y * 0.5 + 0.5, 0.0, 1.0) * exp(-max(0.0, pos.y - u_floorY) * 9.0);
          vec3 coolAmb = mix(vec3(0.22, 0.26, 0.34), vec3(0.46, 0.50, 0.58), u_theme);

          vec3 col = diffBase * (coolAmb * 0.32 + vec3(1.06, 1.01, 0.94) * diffKey * 1.05 + vec3(0.95, 0.97, 1.02) * diffFill * 0.58) * ao * extrudeOcc;
          col += F * stoneGI * bottomGI * 0.28 * ao;
          col += envLight * F * ao * extrudeOcc;
          col += F * (specKey * vec3(1.16, 1.11, 1.05) + specFill * vec3(1.00, 1.02, 1.04) + specRim * vec3(0.88, 0.96, 1.14) + specCur * vec3(1.12, 1.08, 1.03)) * ao;

          return col;
        }

        // Architectural Honed Stone Plinth + Dual Shadows + Glossy Cone Reflection + 85mm DOF Optical Defocus
        vec3 shadeStudioPlinth(vec3 pFloor, vec3 rd, float tFloor, float focusDist, vec3 L_key, vec3 L_fill, vec3 L_rim, vec3 L_cur, float curAtten, float strobe, vec3 boxMin, vec3 boxMax) {
          float coc = smoothstep(0.28, 1.95, abs(tFloor - focusDist));

          vec3 albedo, N_floor;
          float medGrain, quartzPolish;
          evalStonePlinthProps(pFloor, coc, albedo, N_floor, medGrain, quartzPolish);

          // Dual Ray-Traced Shadows: Raking Back-Left Key Softbox (#1) + Interactive Moving Cursor Spotlight (#2)
          float shKey = 1.0;
          float shCur = 1.0;
          float contactAO = 1.0;

          if (pFloor.z < 0.72 && pFloor.z > -0.64 && abs(pFloor.x) < 1.95) {
            shKey = calcFloorShadow(pFloor + vec3(0.0, 0.003, 0.0), L_key, boxMin, boxMax, 8.5, 18);
            if (curAtten > 0.02) {
              shCur = calcFloorShadow(pFloor + vec3(0.0, 0.003, 0.0), L_cur, boxMin, boxMax, 6.8, 12);
            }
            float contactDist = evalWordSDF(pFloor + vec3(0.0, 0.011, 0.0));
            contactAO = mix(0.22, 1.0, smoothstep(0.0, 0.046, contactDist));
          }

          vec3 V = -rd;
          float NdotL = max(dot(N_floor, L_key), 0.0);
          float NdotF = max(dot(N_floor, L_fill), 0.0);
          float spotPool = exp(-dot(pFloor.xz * vec2(0.50, 0.80), pFloor.xz * vec2(0.50, 0.80)) * 1.05);

          float floorRough = mix(0.32, 0.50, u_theme) + (0.5 - medGrain) * 0.10 - quartzPolish * 0.14;
          floorRough = clamp(floorRough + coc * 0.25, 0.14, 0.82);

          float floorSpec = specGGX(N_floor, V, L_key, floorRough) * mix(0.085, 0.048, u_theme);
          float curFloorSpec = specGGX(N_floor, V, L_cur, max(0.14, floorRough * 0.85)) * 0.105 * curAtten;
          float rimEdgeSpec = specGGX(N_floor, V, L_rim, 0.16) * 0.16 * smoothstep(-0.59, -0.618, pFloor.z);

          // Chromatic Photorealism: Cool studio skylight inside shadows vs Warm key illumination outside
          vec3 shadowFillTint = mix(vec3(0.24, 0.28, 0.36), vec3(0.36, 0.40, 0.48), u_theme);
          vec3 keySunTint = vec3(1.06, 1.01, 0.94);

          vec3 directDiff = keySunTint * NdotL * (0.48 + 0.72 * spotPool) * shKey + vec3(0.92, 0.94, 0.98) * NdotF * (0.18 + 0.14 * shCur);
          vec3 litFloor = albedo * (shadowFillTint * 0.82 * contactAO + directDiff * contactAO) * (1.0 + strobe * 0.18);
          litFloor += vec3(1.02, 0.98, 0.92) * (floorSpec * shKey + curFloorSpec * shCur + rimEdgeSpec) * contactAO;

          // Subtle 18K Brass / Smoked Bronze warm caustic glow on stone under .com
          float dotWorldX = (u_dotU - 0.5) * u_wordSize.x;
          float tldBounce = smoothstep(dotWorldX - 0.02, dotWorldX + 0.06, pFloor.x) * exp(-abs(pFloor.z) * 12.0);
          litFloor += mix(vec3(0.020, 0.012, 0.004), vec3(0.032, 0.018, 0.006), u_theme) * tldBounce;

          // 85mm f/1.8 Foreground Out-of-Focus Quartz Mineral Bokeh Discs
          if (coc > 0.15 && pFloor.z > 0.22) {
            vec2 bCell = floor(pFloor.xz * 12.0);
            vec2 bFrac = fract(pFloor.xz * 12.0) - 0.5;
            float seed = hash21(bCell + 19.7);
            if (seed > 0.978) {
              vec2 jitter = (vec2(hash21(bCell + 3.1), hash21(bCell + 7.4)) - 0.5) * 0.45;
              float bDist = length(bFrac - jitter);
              float bRad = 0.08 + coc * 0.34;
              float disc = smoothstep(bRad, bRad * 0.35, bDist);
              vec3 glintCol = mix(vec3(0.18, 0.21, 0.28), vec3(1.05, 0.99, 0.88), u_theme);
              litFloor += glintCol * disc * coc * spotPool * 0.22;
            }
          }

          // Glossy Cone-Traced Stone Plinth Reflection of the 3D Metal Wordmark
          if (pFloor.z > -0.06 && pFloor.z < 1.65 && abs(pFloor.x) < 1.65) {
            vec3 N_refl = normalize(mix(vec3(0.0, 1.0, 0.0), N_floor, 0.20));
            vec3 R_floor = reflect(rd, N_refl);
            vec2 rHit = intersectAABB(pFloor, R_floor, boxMin, boxMax);

            if (rHit.x <= rHit.y && rHit.y > 0.0) {
              float rt = max(0.004, rHit.x);
              float rMinD = 1e5;
              vec3 rBest = pFloor + R_floor * rt;
              bool rFound = false;

              for (int k = 0; k < 16; k++) {
                vec3 rp = pFloor + R_floor * rt;
                float d = evalWordSDF(rp);
                if (d < rMinD) { rMinD = d; rBest = rp; }
                if (d < 0.0014) { rBest = rp; rFound = true; break; }
                rt += max(d * 0.95, 0.0024);
                if (rt > rHit.y) break;
              }

              float reflCoverage = rFound ? 1.0 : smoothstep(0.006 + coc * 0.014, 0.0012, rMinD);
              if (reflCoverage > 0.005) {
                vec3 reflN = calcWordNormal(rBest);
                vec3 reflCol = shadeMetalBounce(rBest, reflN, R_floor, L_key, L_fill, L_rim, strobe);
                float NdotVf = clamp(dot(N_floor, V), 0.0, 1.0);
                float fresnelFloor = 0.04 + 0.44 * pow(1.0 - NdotVf, 3.5);
                float glossFactor = (0.74 + 0.44 * quartzPolish) * (1.0 - coc * 0.55);
                float distFade = smoothstep(1.55, 0.0, pFloor.z);
                float reflMix = clamp(fresnelFloor * distFade * reflCoverage * glossFactor * mix(0.88, 0.44, u_theme), 0.0, 0.64);
                litFloor = mix(litFloor, reflCol, reflMix);
              }
            }
          }

          return litFloor;
        }

        // Architectural Studio Plaster Cyclorama Cove & Wall (Behind Stone Plinth)
        vec3 shadeStudioCyc(vec3 ro, vec3 rd, float strobe) {
          float benchY = u_floorY - 0.14;
          float wallZ = -2.35;

          float tBench = rd.y < -0.0005 ? (benchY - ro.y) / rd.y : 1e5;
          float tWall = rd.z < -0.0005 ? (wallZ - ro.z) / rd.z : 1e5;
          float tBg = min(tBench, tWall);
          if (tBg < 0.0 || tBg > 20.0) tBg = 6.0;

          vec3 pBg = ro + rd * tBg;
          float wallMix = smoothstep(-1.95, -2.35, pBg.z);

          float plaster = fbmStone(mix(pBg.xz, pBg.xy, wallMix) * 1.4);
          float cycCurve = smoothstep(-0.35, 0.35, pBg.y - benchY);
          float spotGlow = exp(-dot((pBg.xy - vec2(-0.18, 0.16)) * vec2(0.75, 1.35), (pBg.xy - vec2(-0.18, 0.16)) * vec2(0.75, 1.35)) * 1.35);

          float plinthSh = 1.0 - (1.0 - smoothstep(-0.62, -1.25, pBg.z)) * (1.0 - wallMix * 0.85) * 0.55;

          vec3 dCyc = mix(vec3(0.010, 0.012, 0.016), vec3(0.025, 0.028, 0.036), cycCurve * 0.7 + plaster * 0.3);
          dCyc += vec3(0.028, 0.031, 0.040) * spotGlow * (1.0 + strobe * 0.28);

          vec3 lCyc = mix(vec3(0.70, 0.67, 0.61), vec3(0.88, 0.86, 0.82), cycCurve * 0.75 + plaster * 0.25);
          lCyc += vec3(0.09, 0.088, 0.080) * spotGlow * (1.0 + strobe * 0.16);

          return mix(dCyc, lCyc, u_theme) * plinthSh;
        }

        vec3 renderCameraRay(vec3 ro, vec3 rd, vec3 L_key, vec3 L_fill, vec3 L_rim, vec3 L_cur, float curAtten, float strobe, vec3 boxMin, vec3 boxMax) {
          float focusDist = length(u_lookAt - ro);

          // Stone plinth top plane spans z >= -0.62 with 85mm shallow-DOF anti-aliased rear edge fade
          float tPlinth = rd.y < -0.0004 ? (u_floorY - ro.y) / rd.y : -1.0;
          vec3 pPlinth = ro + rd * tPlinth;
          bool hasPlinth = tPlinth > 0.0 && pPlinth.z >= -0.638;

          vec3 bgCol = shadeStudioCyc(ro, rd, strobe);
          if (hasPlinth) {
            float cocRear = smoothstep(0.28, 1.95, abs(tPlinth - focusDist));
            float rearAA = smoothstep(-0.635 - cocRear * 0.025, -0.605 + cocRear * 0.01, pPlinth.z);
            if (rearAA > 0.002) {
              vec3 plinthCol = shadeStudioPlinth(pPlinth, rd, tPlinth, focusDist, L_key, L_fill, L_rim, L_cur, curAtten, strobe, boxMin, boxMax);
              bgCol = mix(bgCol, plinthCol, rearAA);
            }
          }

          vec2 wHit = intersectAABB(ro, rd, boxMin, boxMax);
          if (wHit.x <= wHit.y && wHit.y > 0.0 && (!hasPlinth || wHit.x < tPlinth)) {
            float t = max(0.0, wHit.x);
            float tEnd = hasPlinth ? min(wHit.y, tPlinth) : wHit.y;
            float minD = 1e5;
            vec3 bestPos = ro + rd * t;
            bool hitWord = false;

            for (int step = 0; step < 38; step++) {
              vec3 p = ro + rd * t;
              float d = evalWordSDF(p);
              if (d < minD) { minD = d; bestPos = p; }
              if (d < 0.00028) { bestPos = p; hitWord = true; break; }
              t += max(d * 0.90, 0.0005);
              if (t > tEnd) break;
            }

            if (hitWord || minD < 0.0016) {
              vec3 N = calcWordNormal(bestPos);
              vec3 metalCol = shadeMetalWord(bestPos, N, rd, L_key, L_fill, L_rim, L_cur, curAtten, strobe, boxMin, boxMax);
              float cov = hitWord ? 1.0 : smoothstep(0.0016, 0.00014, minD);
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

          // Raking high-back-left studio softbox casts dramatic visible shadows forward-right across stone!
          vec3 L_key = normalize(vec3(-0.56 + curShiftX * 0.22, 0.68, -0.46 + curShiftY * 0.14));
          // Large diffused front overhead fill keeps front metal grain & chamfers luminously detailed
          vec3 L_fill = normalize(vec3(0.28 + curShiftX * 0.16, 0.38, 0.88));
          // Cool architectural rear-right kicker light outlines chamfers & rear plinth bevel
          vec3 L_rim = normalize(vec3(0.72, 0.36, -0.60));
          // Live moving interactive studio spot casts a real second shadow across the stone table
          vec3 curLightPos = vec3(mSt.x * 1.45, u_floorY + 0.65 + curShiftY * 0.32, 0.78 - curShiftY * 0.28);
          vec3 L_cur = normalize(curLightPos);
          float curAtten = u_mouseActive;

          vec3 boxMin = vec3(-u_wordSize.x * 0.52, u_floorY - 0.004, -0.068);
          vec3 boxMax = vec3(u_wordSize.x * 0.52, u_topY + 0.032, 0.068);

          vec3 col = renderCameraRay(ro, rd, L_key, L_fill, L_rim, L_cur, curAtten, u_flash, boxMin, boxMax);

          // Smooth optical exposure iris opening on load
          float exposure = 1.0 - clamp(u_apertureFocus, 0.0, 1.0) * 0.75;
          col *= exposure;

          // ACES Filmic Tone Mapping + Gamma for authentic photographic highlight roll-off
          col = acesFilm(col);
          col = pow(col, vec3(1.0 / 2.2));

          // Natural coated 85mm lens vignetting
          vec2 vigUv = v_uv - 0.5;
          float vignette = clamp(1.0 - dot(vigUv, vigUv) * 0.34, 0.70, 1.0);
          col *= vignette;

          // Subtle 35mm optical sensor micro-grain
          float grain = hash21(gl_FragCoord.xy + fract(u_time * 17.3) * 100.0) - 0.5;
          col += grain * (1.15 / 255.0);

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
        sdfFineScale: 0.004,
        floorY: -0.11,
        topY: 0.14,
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
        state.sdfScale = (2.0 * baked.maxSdfDist) * (WORLD_WORD_W / baked.texW);
        state.sdfFineScale = (2.0 * baked.maxFineDist) * (WORLD_WORD_W / baked.texW);
        state.floorY = (0.5 - baked.maxContentY / baked.texH) * state.wordH - 0.002;
        state.topY = (0.5 - baked.minContentY / baked.texH) * state.wordH;
        state.dotU = baked.dotU;
        state.wordSpanW = WORLD_WORD_W * baked.wordSpanFrac;
        return true;
      }

      // Fast immediate bake at 2048x320 if webfont isn't loaded yet, or full 4K 4096x640 right away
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
          sdfScale: gl.getUniformLocation(prog, 'u_sdfScale'),
          sdfFineScale: gl.getUniformLocation(prog, 'u_sdfFineScale'),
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

      // Physical 3D cinema gimbal camera parallax driven smoothly by mouse
      const normX = (pointer.x / Math.max(1, vw) - 0.5) * 2.0;
      const normY = (pointer.y / Math.max(1, vh) - 0.5) * 2.0;
      const targetCamX = prefersReducedMotion ? 0 : normX * 0.52 * pointer.activeMix + Math.sin(time * 0.35) * 0.024;
      const targetCamY = prefersReducedMotion ? 0 : -normY * 0.24 * pointer.activeMix + Math.cos(time * 0.28) * 0.012;
      pointer.camX = lerp(pointer.camX, targetCamX, 0.09);
      pointer.camY = lerp(pointer.camY, targetCamY, 0.09);

      const aspect = vw / Math.max(1, vh);
      const wordSpan = studio ? studio.state.wordSpanW : 2.12;
      const widthFill = aspect < 1.0 ? 0.88 : 0.72;
      const fitDist = wordSpan / (2.0 * 0.42 * Math.max(0.42, aspect) * widthFill);
      const baseDist = Math.max(1.88, fitDist) - pointer.pressMix * 0.15;

      if (studio) {
        const { gl, prog, wordTex, state, locs } = studio;
        gl.useProgram(prog);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, wordTex);
        gl.uniform1i(locs.wordSdf, 0);

        const camHeight = Math.max(state.floorY + 0.08, state.floorY + 0.36 + pointer.camY);
        const lookHeight = state.floorY + 0.07 + pointer.camY * 0.12;

        gl.uniform2f(locs.resolution, shaderCanvas.width, shaderCanvas.height);
        gl.uniform1f(locs.time, prefersReducedMotion ? 0.0 : time);
        gl.uniform1f(locs.theme, currentTheme);
        gl.uniform3f(locs.camPos, pointer.camX, camHeight, baseDist);
        gl.uniform3f(locs.lookAt, pointer.camX * 0.16, lookHeight, 0.0);
        gl.uniform2f(locs.mouse, pointer.x / Math.max(1, vw), 1.0 - pointer.y / Math.max(1, vh));
        gl.uniform1f(locs.mouseActive, pointer.activeMix);
        gl.uniform1f(locs.flash, studioFlash);
        gl.uniform1f(locs.apertureFocus, apertureBlur);
        gl.uniform2f(locs.wordSize, state.wordW, state.wordH);
        gl.uniform1f(locs.sdfScale, state.sdfScale);
        gl.uniform1f(locs.sdfFineScale, state.sdfFineScale);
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