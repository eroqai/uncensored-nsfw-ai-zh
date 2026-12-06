(function () {
  var SUPPORTED = ['zh', 'en', 'es', 'ja', 'ko', 'fr', 'vi', 'ar'];
  var LANG_KEY = 'nsfwai_lang_v1';
  var HTML_LANG = { zh: 'zh-CN', en: 'en', es: 'es', ja: 'ja', ko: 'ko', fr: 'fr', vi: 'vi', ar: 'ar' };
  var CACHE = {};
  var state = window.__I18N_STATE || (window.__I18N_STATE = {
    lang: 'zh',
    shownFmt: '显示 {n} 项',
    copy: '复制',
    copied: '已复制',
    errEmpty: '请选择你的出生日期。',
    errUnder18: '抱歉，你必须年满 18 周岁才能访问。'
  });

  function pickInitialLang() {
    try {
      var sp = new URLSearchParams(location.search);
      var q = (sp.get('lang') || '').toLowerCase();
      if (SUPPORTED.indexOf(q) > -1) return q;
    } catch (e) {}
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved && SUPPORTED.indexOf(saved) > -1) return saved;
    } catch (e) {}
    return 'zh';
  }

  function syncSelects(lang) {
    document.querySelectorAll('.lang-sel').forEach(function (sel) {
      if (sel.value !== lang) sel.value = lang;
    });
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function setSelectOptions(sel, placeholder, items) {
    if (!sel) return;
    var prev = sel.value;
    sel.innerHTML = '';
    sel.add(new Option(placeholder, ''));
    items.forEach(function (it) {
      sel.add(new Option(it[0], it[1]));
    });
    if (prev) sel.value = prev;
  }

  function applyGate(g) {
    var gt = document.getElementById('gt');
    if (gt) {
      gt.textContent = g.heading;
      gt.classList.add('rv-on');
    }
    var desc = document.querySelector('.gbox > p');
    if (desc) desc.textContent = g.desc;
    var dobLabel = document.querySelector('.dob label');
    if (dobLabel) {
      dobLabel.textContent = g.dobLabel;
      dobLabel.setAttribute('for', g.dobOrder === 'ymd' ? 'dy' : 'dd');
    }
    var enter = document.getElementById('enter');
    if (enter) enter.textContent = g.enterBtn;
    var leave = document.getElementById('leave');
    if (leave) leave.textContent = g.leaveBtn;
    var small = document.querySelector('.gsmall');
    if (small) small.textContent = g.small;

    var dy = document.getElementById('dy');
    var dm = document.getElementById('dm');
    var dd = document.getElementById('dd');
    var row = document.querySelector('.dob .row');
    if (dy && dm && dd && row) {
      dy.setAttribute('aria-label', g.yearAria);
      dm.setAttribute('aria-label', g.monthAria);
      dd.setAttribute('aria-label', g.dayAria);
      var Y = new Date().getFullYear();
      var years = [];
      for (var j = Y; j >= Y - 100; j--) years.push([j + (g.yearSuffix || ''), String(j)]);
      var months = g.months.map(function (name, idx) { return [name, String(idx + 1)]; });
      var days = [];
      for (var i = 1; i <= 31; i++) days.push([i + (g.daySuffix || ''), String(i)]);
      setSelectOptions(dy, g.yearPlaceholder, years);
      setSelectOptions(dm, g.monthPlaceholder, months);
      setSelectOptions(dd, g.dayPlaceholder, days);
      var order = g.dobOrder === 'ymd' ? [dy, dm, dd] : [dd, dm, dy];
      order.forEach(function (el) { row.appendChild(el); });
    }
    var err = document.getElementById('gerr');
    if (err && err.textContent) err.textContent = '';
  }

  function applyHeroWord(h1, hero) {
    h1.innerHTML = '<span class="hero-word">' + esc(hero.h1Highlight) + '</span>' + esc(hero.h1Mid) + '<span class="g">' + esc(hero.h1Muted) + '</span>';
    h1.classList.add('rv-on');
    var hw = h1.querySelector('.hero-word');
    if (hw) {
      var b = document.createElement('span');
      b.className = 'selbox';
      b.setAttribute('aria-hidden', 'true');
      b.innerHTML = '<i></i><i></i><i></i><i></i>';
      hw.appendChild(b);
      hw.classList.add('sel');
    }
  }

  function applyLocale(d) {
    state.lang = d.lang;
    state.shownFmt = d.list.shownFmt;
    state.copy = d.best.copy;
    state.copied = d.best.copied;
    state.errEmpty = d.gate.errEmpty;
    state.errUnder18 = d.gate.errUnder18;

    document.documentElement.lang = HTML_LANG[d.lang] || d.lang;
    document.documentElement.dir = d.dir || 'ltr';
    document.title = d.meta.title;
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', d.meta.description);

    applyGate(d.gate);

    // Header nav
    var nav = document.querySelector('header.top nav');
    if (nav) {
      nav.setAttribute('aria-label', d.nav.ariaLabel);
      var navLinks = nav.querySelectorAll('a');
      d.nav.items.forEach(function (txt, idx) {
        if (navLinks[idx]) navLinks[idx].textContent = txt;
      });
    }
    var tbtn = document.querySelector('header.top .tbtn');
    if (tbtn) tbtn.textContent = d.nav.cta;

    // Hero
    var eyebrow = document.querySelector('.hero .eyebrow');
    if (eyebrow) eyebrow.textContent = d.hero.eyebrow;
    var h1 = document.querySelector('.hero h1');
    if (h1) applyHeroWord(h1, d.hero);
    var lede = document.querySelector('.hero .lede');
    if (lede) lede.textContent = d.hero.lede;
    var btnAll = document.querySelector('.hero .p-b');
    if (btnAll) btnAll.textContent = d.hero.btnAll;
    var btnFree = document.querySelector('.hero .p-o');
    if (btnFree) btnFree.textContent = d.hero.btnFree;
    var noteTxt = document.querySelector('.hero .note .note-txt');
    if (noteTxt) {
      noteTxt.textContent = d.hero.note;
    } else {
      var note = document.querySelector('.hero .note');
      if (note) note.innerHTML = '<span class="chipdot"></span>' + esc(d.hero.note);
    }

    // Built
    var builtP = document.querySelector('.built p');
    if (builtP) builtP.textContent = d.built.label;

    // Band
    var big = document.querySelector('.band .big');
    if (big) {
      big.innerHTML = '<b>' + esc(d.band.b1) + '</b> <span>' + esc(d.band.span) + '</span> <b>' + esc(d.band.b2) + '</b>';
      big.classList.add('rv-on');
    }
    var ghost = document.querySelector('.band .ghost');
    if (ghost) ghost.textContent = d.band.cta;
    var stSpans = document.querySelectorAll('.band .st span');
    d.band.stats.forEach(function (txt, idx) {
      if (stSpans[idx]) stSpans[idx].textContent = txt;
    });

    // Best models header
    var bh2 = document.querySelector('.bh h2');
    if (bh2) {
      bh2.innerHTML = esc(d.best.h2Main) + ' <span class="g">' + esc(d.best.h2Muted) + '</span>';
      bh2.classList.add('rv-on');
    }
    var bhp = document.querySelector('.bh p');
    if (bhp) bhp.textContent = d.best.desc;

    // Best models articles
    document.querySelectorAll('article.feat').forEach(function (art) {
      var m = d.best.models[art.id];
      if (!m) return;
      var fk = art.querySelector('.fkind');
      if (fk) fk.textContent = m.kind;
      var what = art.querySelector('.what');
      if (what) what.textContent = m.what;
      var factRows = art.querySelectorAll('.facts > div');
      if (factRows[0]) {
        factRows[0].querySelector('b').textContent = d.best.factHardware;
        factRows[0].querySelector('span').textContent = m.hardware;
      }
      if (factRows[1]) {
        factRows[1].querySelector('b').textContent = d.best.factUseWith;
        factRows[1].querySelector('span').textContent = m.useWith;
      }
      if (factRows[2]) {
        factRows[2].querySelector('b').textContent = d.best.factDownload;
      }
      var sum = art.querySelector('summary span');
      if (sum) sum.textContent = d.best.fullGuide;
      var h4s = art.querySelectorAll('.guide h4');
      var h4Texts = [d.best.hInstall, d.best.hSettings, d.best.hSample, d.best.hNeg, d.best.hTips];
      h4Texts.forEach(function (txt, idx) { if (h4s[idx]) h4s[idx].textContent = txt; });
      var ol = art.querySelector('.guide ol');
      if (ol) ol.innerHTML = m.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('');
      var sets = art.querySelector('.guide .sets');
      if (sets) {
        sets.innerHTML = m.settings.map(function (kv) {
          return '<div class="kv"><dt>' + esc(kv[0]) + '</dt><dd>' + esc(kv[1]) + '</dd></div>';
        }).join('');
      }
      var ul = art.querySelector('.guide ul');
      if (ul) ul.innerHTML = m.tips.map(function (s) { return '<li>' + s + '</li>'; }).join('');
      art.querySelectorAll('.cp').forEach(function (b) { b.textContent = d.best.copy; });
      art.querySelectorAll('.gal img').forEach(function (img) { img.alt = m.alt; });
      art.querySelectorAll('.gal video').forEach(function (v) { v.setAttribute('aria-label', m.alt); });
    });

    // Quick starts
    var wqhs = document.querySelectorAll('.wqh');
    if (wqhs[0]) {
      wqhs[0].innerHTML = esc(d.webq.onlineMain) + ' <span class="g">' + esc(d.webq.onlineMuted) + '</span>';
      wqhs[0].classList.add('rv-on');
    }
    if (wqhs[1]) {
      wqhs[1].innerHTML = esc(d.webq.localMain) + ' <span class="g">' + esc(d.webq.localMuted) + '</span>';
      wqhs[1].classList.add('rv-on');
    }
    var wqs = document.querySelectorAll('.wq');
    d.webq.items.forEach(function (item, idx) {
      if (!wqs[idx]) return;
      var ol = wqs[idx].querySelector('ol');
      if (ol) ol.innerHTML = item.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('');
    });

    // List header & filters
    var lh2 = document.querySelector('.lh h2');
    if (lh2) { lh2.textContent = d.list.title; lh2.classList.add('rv-on'); }
    var lhp = document.querySelector('.lh p');
    if (lhp) lhp.textContent = d.list.desc;
    var qIn = document.getElementById('q');
    if (qIn) {
      qIn.placeholder = d.list.searchPlaceholder;
      qIn.setAttribute('aria-label', d.list.searchAria);
    }
    var flt = document.querySelector('.filters');
    if (flt) flt.setAttribute('aria-label', d.list.filterAria);
    document.querySelectorAll('.filters .f').forEach(function (b) {
      var k = b.dataset.f;
      if (d.list.filters[k]) b.textContent = d.list.filters[k];
    });
    var emp = document.getElementById('empty');
    if (emp) emp.textContent = d.list.empty;

    // Tool cards
    var cards = document.querySelectorAll('article.card');
    d.list.cards.forEach(function (cd, idx) {
      var card = cards[idx];
      if (!card) return;
      card.dataset.q = cd.q;
      var best = card.querySelector('.best');
      if (best) best.textContent = cd.best;
      var badge = card.querySelector('.badge');
      if (badge && badge.dataset.badge && d.list.badges[badge.dataset.badge]) {
        badge.textContent = d.list.badges[badge.dataset.badge];
      }
      card.querySelectorAll('.meta .tg').forEach(function (tg) {
        if (tg.dataset.tg && d.list.tags[tg.dataset.tg]) {
          tg.textContent = d.list.tags[tg.dataset.tg];
        }
      });
    });

    // Law & footer
    var law = document.querySelector('.law');
    if (law) law.innerHTML = '<b>' + esc(d.law.lead) + '</b> ' + d.law.body;
    var fTitle = document.querySelector('footer > div');
    if (fTitle) fTitle.textContent = d.footer.more;
    var ghSrc = document.querySelector('footer .fl a.gh-src span');
    if (ghSrc && d.footer.githubSource) ghSrc.textContent = d.footer.githubSource;
    var fLinks = document.querySelectorAll('footer .fl a:not(.gh-src)');
    d.footer.links.forEach(function (txt, idx) {
      if (fLinks[idx]) fLinks[idx].textContent = txt;
    });
    var fines = document.querySelectorAll('footer .fine');
    if (fines[0]) fines[0].innerHTML = d.footer.credit;
    if (fines[1]) fines[1].textContent = d.footer.disclaimer;
    if (fines[2]) fines[2].textContent = d.footer.heroCredit;

    if (typeof window.__APPLY_FILTER === 'function') {
      window.__APPLY_FILTER();
    } else {
      var cnt = document.getElementById('cnt');
      if (cnt) cnt.textContent = d.list.shownFmt.replace('{n}', String(cards.length));
    }
    syncSelects(d.lang);
  }

  function loadAndApply(lang, persist) {
    if (SUPPORTED.indexOf(lang) === -1) lang = 'zh';
    if (persist) {
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    }
    if (CACHE[lang]) {
      applyLocale(CACHE[lang]);
      return Promise.resolve(CACHE[lang]);
    }
    return fetch('locales/' + lang + '.json')
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        CACHE[lang] = data;
        applyLocale(data);
        return data;
      })
      .catch(function (err) {
        console.error('Failed to load locale:', lang, err);
      });
  }

  window.setSiteLang = function (lang) {
    return loadAndApply(lang, true);
  };

  function initSwitcher() {
    document.querySelectorAll('.lang-sel').forEach(function (sel) {
      sel.addEventListener('change', function () {
        loadAndApply(sel.value, true);
      });
    });
    var initLang = pickInitialLang();
    syncSelects(initLang);
    if (initLang !== 'zh') {
      loadAndApply(initLang, false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSwitcher);
  } else {
    initSwitcher();
  }
})();
