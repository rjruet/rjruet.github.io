/* =========================================================
   rjruet.github.io - interactions
   Theme toggle (with persistence), mobile drawer, scroll spy,
   public repository explorer, command palette.
   ========================================================= */
(function () {
  'use strict';

  var REPOS = Array.isArray(window.REPOS) ? window.REPOS : [];

  /* ---------- Icons ---------- */
  var S = function (paths, vb) {
    return '<svg class="ico" viewBox="' + (vb || '0 0 24 24') + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
  };
  var ICO_LOCK = S('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>');
  var ICO_SECTION = S('<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/>');
  var ICO_REPO = S('<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>');
  var ICO_STAR = S('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>');

  /* ---------- Theme ---------- */
  var html = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  var themeLabel = document.getElementById('themeLabel');

  function applyTheme(t, persist) {
    html.setAttribute('data-theme', t);
    if (themeLabel) themeLabel.textContent = t === 'dark' ? 'Light' : 'Dark';
    if (persist) {
      try { localStorage.setItem('theme', t); } catch (e) {}
    }
  }

  if (themeToggle) {
    applyTheme(html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
    themeToggle.addEventListener('click', function () {
      applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* ---------- Mobile drawer ---------- */
  var sidebar = document.getElementById('sidebar');
  var overlay = document.getElementById('overlay');
  var menuBtn = document.getElementById('menuBtn');
  var closeBtn = document.getElementById('closeBtn');
  var mobileQuery = window.matchMedia('(max-width:720px)');

  function openDrawer() {
    if (!sidebar) return;
    sidebar.classList.add('open');
    if (overlay) overlay.classList.add('show');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
  }
  function closeDrawer() {
    if (!sidebar) return;
    sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }
  if (menuBtn) menuBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);
  document.querySelectorAll('.nav-link').forEach(function (a) {
    a.addEventListener('click', function () {
      if (mobileQuery.matches) closeDrawer();
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sidebar && sidebar.classList.contains('open')) closeDrawer();
  });

  /* ---------- Scroll spy ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id;
        navLinks.forEach(function (a) {
          var on = a.dataset.nav === id;
          a.classList.toggle('active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Repository explorer ---------- */
  var state = { q: '', filter: 'all', mode: 'smart', sort: 'updated' };
  var output = document.getElementById('repoOutput');
  var countEl = document.getElementById('repoCount');
  var searchEl = document.getElementById('repoSearch');
  var sortEl = document.getElementById('repoSort');

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function fmtDate(iso) {
    if (!iso) return '';
    var p = String(iso).slice(0, 10).split('-');
    if (p.length !== 3) return String(iso);
    var d = Number(p[2]);
    var m = Number(p[1]);
    if (!d || !m) return String(iso);
    return d + ' ' + MONTHS[(m - 1 + 12) % 12] + ' ' + p[0];
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function badgeVis(r) {
    return r.vis === 'public'
      ? '<span class="badge badge-pub">Public</span>'
      : '<span class="badge badge-priv">' + ICO_LOCK + 'Private</span>';
  }
  function badgeTier(r) {
    if (r.tier === 'flagship') return '<span class="badge badge-flagship">' + ICO_STAR + 'Flagship</span>';
    if (r.tier === 'featured') return '<span class="badge badge-feat">' + ICO_STAR + 'Featured</span>';
    return '';
  }
  function langDot(r) {
    return '<span class="lang-dot" style="background:' + esc(r.color) + '" title="' + esc(r.lang) + '"></span>';
  }

  function rowHTML(r) {
    var link = r.code
      ? '<a class="mini-link" href="' + esc(r.code) + '" target="_blank" rel="noopener">Code ↗</a>'
      : '';
    return '<article class="repo-row glass card-sheen" data-repo="' + esc(r.name) + '">' +
      '<div class="repo-row-main">' + langDot(r) +
        '<div><div class="repo-row-top"><span class="repo-name">' + esc(r.name) + '</span>' + badgeVis(r) + badgeTier(r) + '</div>' +
        '<p class="repo-row-sum">' + esc(r.summary) + '</p></div>' +
      '</div>' +
      '<div class="repo-row-meta">' +
        '<span>' + esc(r.lang) + '</span>' +
        '<span>★ ' + (Number(r.stars) || 0) + '</span>' +
        '<span>Updated ' + fmtDate(r.updated) + '</span>' +
        link +
      '</div>' +
    '</article>';
  }

  function cardHTML(r) {
    var feats = Array.isArray(r.features) && r.features.length
      ? '<ul class="feat-list">' + r.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>'
      : '';
    var tech = Array.isArray(r.tech) && r.tech.length
      ? '<div class="tech-row">' + r.tech.map(function (t) { return '<span class="tech">' + esc(t) + '</span>'; }).join('') + '</div>'
      : '';
    var src = r.code ? '<a href="' + esc(r.code) + '" target="_blank" rel="noopener">Source ↗</a>' : '';
    var rel = r.releaseUrl ? '<a href="' + esc(r.releaseUrl) + '" target="_blank" rel="noopener">Releases ↗</a>' : '';
    return '<article class="repo-card glass card-sheen" data-repo="' + esc(r.name) + '">' +
      '<div class="repo-card-top">' +
        '<div class="repo-id">' + langDot(r) + '<span class="repo-name">' + esc(r.name) + '</span>' + badgeVis(r) + badgeTier(r) + '</div>' +
        '<span class="star-pill">★ ' + (Number(r.stars) || 0) + '</span>' +
      '</div>' +
      '<h3 class="repo-title">' + esc(r.title) + '</h3>' +
      '<p class="repo-desc">' + esc(r.desc || r.summary) + '</p>' +
      feats + tech +
      '<div class="repo-card-foot"><span>Updated ' + fmtDate(r.updated) + '</span><span class="repo-links">' + src + rel + '</span></div>' +
    '</article>';
  }

  function getFiltered() {
    var q = state.q.trim().toLowerCase();
    var list = REPOS.filter(function (r) {
      if (state.filter === 'featured' && !(r.tier === 'flagship' || r.tier === 'featured')) return false;
      if (state.filter === 'apps' && r.group !== 'app') return false;
      if (state.filter === 'releases' && r.group !== 'release') return false;
      if (q) {
        var hay = [r.name, r.title, r.summary, r.desc || '', r.lang]
          .concat(r.tech || [])
          .concat(r.features || [])
          .join(' ')
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var cmp = {
      updated: function (a, b) { return String(b.updated).localeCompare(String(a.updated)); },
      name: function (a, b) { return String(a.title).localeCompare(String(b.title)); },
      stars: function (a, b) { return (Number(b.stars) || 0) - (Number(a.stars) || 0); }
    }[state.sort] || function () { return 0; };
    list.sort(cmp);
    return list;
  }

  function renderRepos() {
    if (!output) return;
    var list = getFiltered();
    if (countEl) countEl.textContent = 'Showing ' + list.length + ' of ' + REPOS.length + ' repositories';
    if (!list.length) {
      output.innerHTML = '<div class="empty">No repositories match “' + esc(state.q) + '”. Try another search or filter.</div>';
      return;
    }
    var isFeat = function (r) { return r.tier === 'flagship' || r.tier === 'featured'; };
    if (state.mode === 'compact') {
      output.innerHTML = '<div class="repo-list">' + list.map(rowHTML).join('') + '</div>';
      return;
    }
    if (state.mode === 'detailed') {
      output.innerHTML = '<div class="repo-grid">' + list.map(cardHTML).join('') + '</div>';
      return;
    }
    var featured = list.filter(isFeat);
    var standard = list.filter(function (r) { return !isFeat(r); });
    var out = '';
    if (featured.length) out += '<div class="repo-grid">' + featured.map(cardHTML).join('') + '</div>';
    if (standard.length) {
      out += '<div class="subhead">' + (featured.length ? 'More repositories' : 'Repositories') + ' · ' + standard.length + '</div>';
      out += '<div class="repo-list">' + standard.map(rowHTML).join('') + '</div>';
    }
    output.innerHTML = out;
  }

  if (output) {
    if (searchEl) searchEl.addEventListener('input', function (e) { state.q = e.target.value; renderRepos(); });
    document.querySelectorAll('.fchip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.fchip').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        state.filter = btn.dataset.filter || 'all';
        renderRepos();
      });
    });
    document.querySelectorAll('.seg button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.seg button').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        state.mode = btn.dataset.mode;
        renderRepos();
      });
    });
    if (sortEl) sortEl.addEventListener('change', function (e) { state.sort = e.target.value; renderRepos(); });
    renderRepos();
  }

  /* ---------- Command palette ---------- */
  var paletteWrap = document.getElementById('paletteWrap');
  var paletteInput = document.getElementById('paletteInput');
  var paletteList = document.getElementById('paletteList');
  var openPaletteBtn = document.getElementById('openPalette');

  if (paletteWrap && paletteInput && paletteList) {
    var SECTION_ITEMS = [
      { label: 'Home', hint: 'Introduction', target: 'home', kind: 'section' },
      { label: 'About', hint: 'Bio & quick facts', target: 'about', kind: 'section' },
      { label: 'Skills & tools', hint: 'Stack bento', target: 'skills', kind: 'section' },
      { label: 'BirdsEye', hint: 'Flagship application', target: 'flagship', kind: 'section' },
      { label: 'Repositories', hint: 'Public repositories', target: 'repositories', kind: 'section' },
      { label: 'Links & contact', hint: 'Social & releases', target: 'links', kind: 'section' }
    ];
    var PALETTE_ITEMS = SECTION_ITEMS.concat(REPOS.map(function (r) {
      return {
        label: r.title,
        hint: (r.tier === 'featured' ? 'Featured' : 'Public') + ' · ' + r.lang,
        target: r.name,
        kind: 'repo'
      };
    }));
    var palSel = 0;
    var palShown = [];

    function renderPalette() {
      var q = paletteInput.value.trim().toLowerCase();
      palShown = PALETTE_ITEMS.filter(function (it) {
        return !q || (it.label + ' ' + it.hint).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 10);
      if (palSel >= palShown.length) palSel = Math.max(0, palShown.length - 1);
      paletteList.innerHTML = palShown.length
        ? palShown.map(function (it, i) {
            return '<div class="palette-item ' + (i === palSel ? 'sel' : '') + '" data-i="' + i + '">' +
              (it.kind === 'section' ? ICO_SECTION : ICO_REPO) +
              '<span>' + esc(it.label) + '</span><small>' + esc(it.hint) + '</small></div>';
          }).join('')
        : '<div class="palette-item" style="cursor:default"><span>No matches</span></div>';
    }

    function openPalette() {
      paletteWrap.hidden = false;
      paletteInput.value = '';
      palSel = 0;
      renderPalette();
      setTimeout(function () { paletteInput.focus(); }, 30);
    }
    function closePalette() {
      paletteWrap.hidden = true;
    }
    function choosePalette(it) {
      closePalette();
      if (it.kind === 'section') {
        var sec = document.getElementById(it.target);
        if (sec) sec.scrollIntoView({ behavior: 'smooth' });
      } else {
        state.q = it.target;
        state.filter = 'all';
        document.querySelectorAll('.fchip').forEach(function (b) {
          b.classList.toggle('active', b.dataset.filter === 'all');
        });
        if (searchEl) searchEl.value = it.target;
        renderRepos();
        var el = document.getElementById('repositories');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }

    if (openPaletteBtn) openPaletteBtn.addEventListener('click', openPalette);
    paletteWrap.addEventListener('click', function (e) {
      if (e.target === paletteWrap) closePalette();
    });
    paletteInput.addEventListener('input', function () { palSel = 0; renderPalette(); });
    paletteList.addEventListener('click', function (e) {
      var el = e.target.closest('.palette-item[data-i]');
      if (el && palShown[Number(el.dataset.i)]) choosePalette(palShown[Number(el.dataset.i)]);
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (paletteWrap.hidden) openPalette(); else closePalette();
        return;
      }
      if (paletteWrap.hidden) return;
      if (e.key === 'Escape') {
        closePalette();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        palSel = Math.min(palShown.length - 1, palSel + 1);
        renderPalette();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        palSel = Math.max(0, palSel - 1);
        renderPalette();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (palShown[palSel]) choosePalette(palShown[palSel]);
      }
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
