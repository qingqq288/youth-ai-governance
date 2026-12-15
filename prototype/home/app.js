/* ==========================================================================
   生成式人工智能青少年模式的多主体协同治理机制研究 · 项目数字展厅
   首页交互原型（prototype/home/app.js）
   说明：本文件服务于首页高保真原型；可读取演示后台写入 localStorage 的内容。
   正式版本的登录、数据库与文件上传不在本文件范围内。
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = window.YagContent || null;
  var content = store ? store.load() : null;

  function clampHeroInterval(value) {
    var n = Number(value);
    if (!isFinite(n)) return 6500;
    return Math.min(15000, Math.max(3000, Math.round(n)));
  }

  /* ----------------------------------------------------------------------
     1. 建设历程：阶段数据与标签页交互
     ---------------------------------------------------------------------- */
  var TIMELINE_STAGES = [
    {
      phase: '阶段一',
      time: '时间待核实',
      title: '项目基础',
      desc: '梳理项目已有的专利相关成果、学术论文与课题申报材料，建立项目档案与展示资料的基础清单。',
      outcomes: [
        '12 项专利相关成果（状态待核实）',
        '1 篇 SCI 论文',
        '1 篇中文科技期刊数据库收录论文',
        '1 项共青团中央青少年发展课题申报（申报阶段）'
      ]
    },
    {
      phase: '阶段二',
      time: '时间待核实',
      title: '调研开展',
      desc: '围绕青少年使用行为、心理与社会影响、家庭关系、教育治理等议题，团队持续开展调研与研讨，逐步形成一手资料与分析基础。',
      outcomes: [
        '持续开展调研与研讨',
        '关注真实使用场景与影响',
        '为机制研究积累一手资料'
      ]
    },
    {
      phase: '阶段三',
      time: '时间待核实',
      title: '成果凝练',
      desc: '在持续研究的基础上梳理专利相关成果、学术论文与课题申报材料，按成果类别建立可核验的项目档案。',
      outcomes: [
        '梳理专利相关成果与状态',
        '整理学术论文与收录信息',
        '归集课题申报与阶段性材料'
      ]
    },
    {
      phase: '阶段四',
      time: '时间待核实',
      title: '机制深化',
      desc: '围绕政府、平台、学校、家庭、社会等主体，探索权责边界、协作方式与机制保障，推动多主体协同治理机制研究走向深入。',
      outcomes: [
        '多主体协同治理机制分析',
        '权责关系与协作方式探索',
        '形成可展示、可持续更新的研究成果'
      ]
    }
  ];

  if (content && content.timeline && Array.isArray(content.timeline.stages) && content.timeline.stages.length === 4) {
    TIMELINE_STAGES = content.timeline.stages;
  }

  var timelineTabs = Array.prototype.slice.call(document.querySelectorAll('.timeline-tab'));
  var timelinePanel = document.getElementById('timeline-panel');
  var timelineVisual = document.getElementById('timeline-visual');
  var timelineVisualLabel = document.getElementById('timeline-visual-label');
  var timelineVisualIndex = document.getElementById('timeline-visual-index');
  var timelinePhase = document.getElementById('timeline-phase');
  var timelineTime = document.getElementById('timeline-time');
  var timelineTitle = document.getElementById('timeline-title-text');
  var timelineDesc = document.getElementById('timeline-desc');
  var timelineOutcomes = document.getElementById('timeline-outcomes');

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function renderTimelineStage(index) {
    var stage = TIMELINE_STAGES[index];
    if (!stage) return;

    timelineTabs.forEach(function (tab, i) {
      var active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });

    if (timelinePanel) {
      timelinePanel.setAttribute('aria-labelledby', 'timeline-tab-' + index);
    }
    if (timelineVisual) {
      timelineVisual.setAttribute('data-stage', String(index));
    }
    if (timelineVisualLabel) {
      timelineVisualLabel.textContent = 'PHASE ' + pad2(index + 1) + ' / ' + pad2(TIMELINE_STAGES.length);
    }
    if (timelineVisualIndex) {
      timelineVisualIndex.textContent = pad2(index + 1);
    }
    if (timelinePhase) timelinePhase.textContent = stage.phase;
    if (timelineTime) timelineTime.textContent = stage.time;
    if (timelineTitle) timelineTitle.textContent = stage.title;
    if (timelineDesc) timelineDesc.textContent = stage.desc;
    if (timelineOutcomes) {
      timelineOutcomes.innerHTML = '';
      stage.outcomes.forEach(function (outcome) {
        var li = document.createElement('li');
        li.textContent = outcome;
        timelineOutcomes.appendChild(li);
      });
    }
  }

  function selectTimeline(index, focusTab) {
    var safeIndex = ((index % TIMELINE_STAGES.length) + TIMELINE_STAGES.length) % TIMELINE_STAGES.length;
    renderTimelineStage(safeIndex);
    if (focusTab && timelineTabs[safeIndex]) {
      timelineTabs[safeIndex].focus();
    }
  }

  timelineTabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      selectTimeline(index, false);
    });
    tab.addEventListener('keydown', function (event) {
      var key = event.key;
      var nextIndex = null;
      if (key === 'ArrowRight' || key === 'ArrowDown') nextIndex = index + 1;
      else if (key === 'ArrowLeft' || key === 'ArrowUp') nextIndex = index - 1;
      else if (key === 'Home') nextIndex = 0;
      else if (key === 'End') nextIndex = TIMELINE_STAGES.length - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      selectTimeline(nextIndex, true);
    });
  });

  /* ----------------------------------------------------------------------
     2. 首页主视觉轮播（图片占位轮播，后台可替换为项目图片；当前不含视频播放）
     ---------------------------------------------------------------------- */
  var heroSettings = content && content.hero ? content.hero : {};
  var HERO_INTERVAL = clampHeroInterval(heroSettings.intervalMs);
  var heroAutoplaySetting = heroSettings.autoplay !== false;
  var applyHeroSettings = null;
  var hero = document.getElementById('top');
  var heroCarousel = document.querySelector('.hero-carousel');
  var heroSlides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
  var heroDots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
  var heroPrev = document.querySelector('[data-hero-prev]');
  var heroNext = document.querySelector('[data-hero-next]');
  var heroToggle = document.querySelector('[data-hero-toggle]');
  var heroCurrent = document.querySelector('[data-hero-current]');

  if (heroCarousel && heroSlides.length > 0) {
    var heroIndex = 0;
    var heroTimer = null;
    var heroRemaining = HERO_INTERVAL;
    var heroStartedAt = 0;
    var heroUserPaused = reduceMotion || !heroAutoplaySetting;
    var heroHoverPaused = false;
    var heroFocusPaused = false;
    var heroIgnoreFocusPause = false;

    if (hero) hero.style.setProperty('--hero-interval', HERO_INTERVAL + 'ms');

    function renderHero(index) {
      heroIndex = ((index % heroSlides.length) + heroSlides.length) % heroSlides.length;
      heroSlides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === heroIndex);
      });
      heroDots.forEach(function (dot, i) {
        var active = i === heroIndex;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      var activeDot = heroDots[heroIndex];
      if (activeDot) {
        activeDot.classList.remove('is-active');
        void activeDot.offsetWidth;
        activeDot.classList.add('is-active');
      }
      if (heroCurrent) heroCurrent.textContent = pad2(heroIndex + 1);
    }

    function updateHeroToggle() {
      if (heroToggle) {
        heroToggle.setAttribute('aria-label', heroUserPaused ? '播放自动轮播' : '暂停自动轮播');
      }
    }

    function heroTemporarilyPaused() {
      return heroHoverPaused || heroFocusPaused || document.hidden;
    }

    function heroPaused() {
      return heroUserPaused || heroTemporarilyPaused();
    }

    function stopHeroTimer() {
      if (heroTimer !== null) {
        window.clearTimeout(heroTimer);
        heroTimer = null;
      }
      if (heroStartedAt) {
        heroRemaining = Math.max(0, heroRemaining - (Date.now() - heroStartedAt));
        heroStartedAt = 0;
      }
    }

    function startHeroTimer() {
      if (heroTimer !== null || heroPaused()) return;
      heroStartedAt = Date.now();
      heroTimer = window.setTimeout(function () {
        heroTimer = null;
        heroStartedAt = 0;
        heroRemaining = HERO_INTERVAL;
        renderHero(heroIndex + 1);
        syncHeroState();
      }, heroRemaining);
    }

    function syncHeroState() {
      var temporaryPaused = heroTemporarilyPaused();
      heroCarousel.classList.toggle('is-paused', heroUserPaused);
      heroCarousel.classList.toggle('is-suspended', temporaryPaused && !heroUserPaused);
      if (heroPaused()) stopHeroTimer();
      else startHeroTimer();
    }

    function goHero(index) {
      stopHeroTimer();
      heroRemaining = HERO_INTERVAL;
      renderHero(index);
      syncHeroState();
    }

    applyHeroSettings = function (settings) {
      settings = settings || {};
      var nextAutoplay = settings.autoplay !== false;
      var nextInterval = clampHeroInterval(settings.intervalMs);
      var autoplayChanged = nextAutoplay !== heroAutoplaySetting;
      var intervalChanged = nextInterval !== HERO_INTERVAL;

      HERO_INTERVAL = nextInterval;
      if (hero) hero.style.setProperty('--hero-interval', HERO_INTERVAL + 'ms');
      if (autoplayChanged) {
        heroAutoplaySetting = nextAutoplay;
        if (!reduceMotion) heroUserPaused = !nextAutoplay;
      }
      if (reduceMotion) heroUserPaused = true;

      if (autoplayChanged || intervalChanged) {
        stopHeroTimer();
        heroRemaining = HERO_INTERVAL;
        if (intervalChanged) renderHero(heroIndex);
        updateHeroToggle();
        syncHeroState();
      }
    };

    heroDots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        goHero(i);
      });
    });
    if (heroPrev) heroPrev.addEventListener('click', function () { goHero(heroIndex - 1); });
    if (heroNext) heroNext.addEventListener('click', function () { goHero(heroIndex + 1); });
    if (heroToggle) {
      heroToggle.addEventListener('click', function () {
        heroUserPaused = !heroUserPaused;
        if (!heroUserPaused) {
          heroIgnoreFocusPause = true;
          heroFocusPaused = false;
        }
        updateHeroToggle();
        syncHeroState();
      });
    }

    heroCarousel.addEventListener('mouseenter', function () {
      heroHoverPaused = true;
      syncHeroState();
    });
    heroCarousel.addEventListener('mouseleave', function () {
      heroHoverPaused = false;
      syncHeroState();
    });
    heroCarousel.addEventListener('focusin', function (event) {
      if (heroIgnoreFocusPause) return;
      var target = event.target;
      if (target && target.matches && target.matches(':focus-visible')) {
        heroFocusPaused = true;
        syncHeroState();
      }
    });
    heroCarousel.addEventListener('focusout', function (event) {
      if (!heroCarousel.contains(event.relatedTarget)) {
        heroFocusPaused = false;
        heroIgnoreFocusPause = false;
        syncHeroState();
      }
    });
    document.addEventListener('visibilitychange', syncHeroState);

    renderHero(0);
    updateHeroToggle();
    syncHeroState();
  }

  /* ----------------------------------------------------------------------
     3. 头部滚动状态与导航高亮
     ---------------------------------------------------------------------- */
  var header = document.getElementById('site-header');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a[data-nav]'));
  var sectionIds = navLinks.map(function (link) {
    return link.getAttribute('data-nav');
  });

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('data-nav') === id);
    });
  }

  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveNav(entry.target.id);
      });
    }, {
      rootMargin: '-42% 0px -52% 0px',
      threshold: 0
    });
    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  /* ----------------------------------------------------------------------
     4. 移动端全屏导航
     ---------------------------------------------------------------------- */
  var menuToggle = document.querySelector('.menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  var mobileLinks = Array.prototype.slice.call(document.querySelectorAll('[data-menu-link]'));

  function setMenuOpen(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) mobileMenu.removeAttribute('inert');
    else mobileMenu.setAttribute('inert', '');
    document.body.classList.toggle('menu-open', open);
    if (header) header.classList.toggle('is-menu-open', open);
    var label = menuToggle.querySelector('.sr-only');
    if (label) label.textContent = open ? '关闭导航菜单' : '打开导航菜单';
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      setMenuOpen(!mobileMenu.classList.contains('is-open'));
    });
    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024 && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* ----------------------------------------------------------------------
     5. 滚动显现
     ---------------------------------------------------------------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.08
    });
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ----------------------------------------------------------------------
     6. 成果数字滚动（仅视觉动效，数值可被演示后台修改）
     ---------------------------------------------------------------------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('.stat__num[data-count]'));

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    var pad = el.getAttribute('data-pad') === '2';
    if (reduceMotion) {
      el.textContent = pad ? pad2(target) : String(target);
      return;
    }
    var startTime = null;
    var duration = 900;

    function tick(now) {
      if (startTime === null) startTime = now;
      var progress = Math.min((now - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.round(target * eased);
      el.textContent = pad ? pad2(value) : String(value);
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        el.textContent = pad ? pad2(target) : String(target);
      }
    }
    window.requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  }

  /* ----------------------------------------------------------------------
     7. 演示后台内容应用（同一浏览器、同源页面间通过 localStorage 联动）
     说明：这里是纯前端原型，不是服务器数据库，也不是正式后台。
     ---------------------------------------------------------------------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 3200);
  }

  function setRichText(el, value) {
    if (!el || value === undefined || value === null) return;
    var text = String(value);
    while (el.firstChild) el.removeChild(el.firstChild);
    text.split('\n').forEach(function (line, index) {
      if (index > 0) el.appendChild(document.createElement('br'));
      if (line) el.appendChild(document.createTextNode(line));
    });
  }

  function applyContent() {
    if (!content) return;

    Array.prototype.forEach.call(document.querySelectorAll('[data-edit]'), function (el) {
      var value = store.getByPath(content, el.getAttribute('data-edit'));
      if (value !== undefined && value !== null) setRichText(el, value);
    });

    if (content.hero && Array.isArray(content.hero.slides)) {
      heroSlides.forEach(function (slide, i) {
        var item = content.hero.slides[i];
        var img = slide.querySelector('img');
        if (!item || !img) return;
        if (item.src && img.getAttribute('src') !== item.src) img.setAttribute('src', item.src);
        if (item.alt !== undefined && item.alt !== null) img.setAttribute('alt', item.alt);
      });
    }
    if (typeof applyHeroSettings === 'function') applyHeroSettings(content.hero || {});

    if (Array.isArray(content.stats)) {
      Array.prototype.forEach.call(document.querySelectorAll('.stat'), function (el, i) {
        var item = content.stats[i];
        if (!item) return;
        var value = parseInt(item.value, 10);
        if (isNaN(value) || value < 0) value = 0;
        var num = el.querySelector('.stat__num');
        if (num) {
          num.setAttribute('data-count', String(value));
          if (value < 10) num.setAttribute('data-pad', '2');
          else num.removeAttribute('data-pad');
          num.textContent = value < 10 ? pad2(value) : String(value);
        }
        var unit = el.querySelector('.stat__unit');
        if (unit) unit.textContent = item.unit || '';
        var label = el.querySelector('.stat__label');
        if (label) label.textContent = item.label || '';
        var chip = el.querySelector('.status-chip');
        if (chip) chip.textContent = item.status || '';
        var note = el.querySelector('.stat__note');
        if (note) note.textContent = item.note || '';
      });
    }

    if (content.about && Array.isArray(content.about.pillars)) {
      Array.prototype.forEach.call(document.querySelectorAll('.pillar'), function (el, i) {
        var item = content.about.pillars[i];
        if (!item) return;
        var title = el.querySelector('h3');
        if (title) title.textContent = item.title || '';
        var text = el.querySelector('p');
        if (text) text.textContent = item.text || '';
      });
    }

    if (content.questions && Array.isArray(content.questions.items)) {
      Array.prototype.forEach.call(document.querySelectorAll('.question'), function (el, i) {
        var item = content.questions.items[i];
        if (!item) return;
        var title = el.querySelector('.q-body h3');
        if (title) title.textContent = item.title || '';
        var text = el.querySelector('.q-body p');
        if (text) text.textContent = item.text || '';
      });
    }

    if (content.team) {
      if (Array.isArray(content.team.dossiers)) {
        Array.prototype.forEach.call(document.querySelectorAll('.dossier'), function (el, i) {
          var item = content.team.dossiers[i];
          if (!item) return;
          var title = el.querySelector('.dossier__bottom h3');
          if (title) title.textContent = item.title || '';
          var text = el.querySelector('.dossier__bottom p');
          if (text) text.textContent = item.text || '';
        });
      }
      if (Array.isArray(content.team.gallery)) {
        Array.prototype.forEach.call(document.querySelectorAll('.team-shot'), function (el, i) {
          var item = content.team.gallery[i];
          if (!item) return;
          var img = el.querySelector('img');
          if (img) {
            if (item.src && img.getAttribute('src') !== item.src) img.setAttribute('src', item.src);
            if (item.alt !== undefined && item.alt !== null) img.setAttribute('alt', item.alt);
          }
          var cap = el.querySelector('.team-shot__cap');
          if (cap) cap.textContent = item.caption || '';
        });
      }
    }

    if (content.updates && Array.isArray(content.updates.items)) {
      Array.prototype.forEach.call(document.querySelectorAll('.update'), function (el, i) {
        var item = content.updates.items[i];
        if (!item) return;
        var cat = el.querySelector('.update__cat');
        if (cat) cat.textContent = item.cat || '';
        var time = el.querySelector('.update__time');
        if (time) time.textContent = item.time || '';
        var title = el.querySelector('.update__body h3');
        if (title) title.textContent = item.title || '';
        var text = el.querySelector('.update__body p');
        if (text) text.textContent = item.text || '';
      });
    }

    if (content.timeline && Array.isArray(content.timeline.stages) && content.timeline.stages.length === 4) {
      TIMELINE_STAGES = content.timeline.stages;
      timelineTabs.forEach(function (tab, i) {
        var name = tab.querySelector('.timeline-tab__name');
        if (name && TIMELINE_STAGES[i]) name.textContent = TIMELINE_STAGES[i].title || '';
      });
      var activeTab = document.querySelector('.timeline-tab.is-active');
      var activeIndex = activeTab ? parseInt(activeTab.getAttribute('data-index'), 10) : 0;
      renderTimelineStage(isNaN(activeIndex) ? 0 : activeIndex);
    }
  }

  if (store) {
    window.addEventListener('storage', function (event) {
      if (event.key !== null && event.key !== store.STORAGE_KEY) return;
      content = store.load();
      applyContent();
      showToast('首页内容已更新 · 来自演示后台');
    });
  }

  /* 初始渲染 */
  if (content) {
    applyContent();
  } else {
    renderTimelineStage(0);
  }
})();
