(function ($) {
  'use strict';

  var LANG_KEY = 'wecdn_lang';

  function getPageFile() {
    var file = (location.pathname.split('/').pop() || 'index.html').split('?')[0];
    return file || 'index.html';
  }

  function isInEn() {
    return /\/en(\/|$)/.test(location.pathname);
  }

  function isInCn() {
    return /\/cn(\/|$)/.test(location.pathname);
  }

  function getLang() {
    var saved = localStorage.getItem(LANG_KEY);
    if (saved === 'zh' || saved === 'en') return saved;
    return isInEn() ? 'en' : 'zh';
  }

  function setLang(lang) {
    if (lang !== 'zh' && lang !== 'en') lang = 'zh';
    localStorage.setItem(LANG_KEY, lang);
    return lang;
  }

  function withLangParam(href, lang) {
    if (!href || href.indexOf('vpn_support.html') === -1) return href;
    var parts = href.split('#');
    var base = parts[0];
    var hash = parts[1] ? '#' + parts[1] : '';
    base = base.replace(/([?&])lang=(zh|en)/, '').replace(/\?&/, '?').replace(/\?$/, '');
    var join = base.indexOf('?') === -1 ? '?' : '&';
    return base + join + 'lang=' + lang + hash;
  }

  function syncSupportLinks(lang) {
    $('a[href*="vpn_support.html"]').each(function () {
      var href = $(this).attr('href');
      $(this).attr('href', withLangParam(href, lang));
    });
  }

  function resolveLangUrl(lang) {
    var file = getPageFile();
    var isDownload = file === 'download.html';
    var isSupport = file === 'vpn_support.html';
    // Locale pages live under html/{cn,en}/; Chinese homepage is site root
    var atRoot = !isInEn() && !isInCn();
    var htmlBase = './html';

    if (isSupport) {
      // Help page lives under cn/ and is bilingual via ?lang=
      if (isInCn()) return './vpn_support.html?lang=' + lang;
      if (atRoot) return htmlBase + '/cn/vpn_support.html?lang=' + lang;
      return '../cn/vpn_support.html?lang=' + lang;
    }

    if (lang === 'en') {
      if (isInEn()) return './' + (isDownload ? 'download.html' : 'index.html');
      if (atRoot) return htmlBase + '/en/' + (isDownload ? 'download.html' : 'index.html');
      return '../en/' + (isDownload ? 'download.html' : 'index.html');
    }

    // Chinese
    if (isDownload) {
      if (isInCn()) return './download.html';
      if (atRoot) return htmlBase + '/cn/download.html';
      return '../cn/download.html';
    }

    // Chinese homepage is root index.html
    if (atRoot) return './index.html';
    return '../../index.html';
  }

  var LANG_LABELS = { zh: '简体中文', en: 'English' };

  function applyLangChoice(lang) {
    var key = setLang(lang);
    $('select[data-wecdn-lang]').val(key);
    syncDropdownLabels(key);
    syncSupportLinks(key);
    location.href = resolveLangUrl(key);
  }

  function syncDropdownLabels(lang) {
    var label = LANG_LABELS[lang] || LANG_LABELS.zh;
    $('[data-wecdn-lang-dropdown]').each(function () {
      var $dd = $(this);
      $dd.find('.wecdn-lang-label').text(label);
      $dd.find('[data-wecdn-lang-value]').removeClass('is-active');
      $dd.find('[data-wecdn-lang-value="' + lang + '"]').addClass('is-active');
    });
  }

  function closeLangDropdowns($except) {
    $('[data-wecdn-lang-dropdown]').each(function () {
      var $dd = $(this);
      if ($except && $dd.is($except)) return;
      $dd.removeClass('is-open');
      $dd.find('.wecdn-lang-trigger').attr('aria-expanded', 'false');
      $dd.find('.wecdn-lang-panel').prop('hidden', true);
    });
  }

  function initLanguageSwitcher() {
    var current = setLang(getLang());

    $('select[data-wecdn-lang]').each(function () {
      var $select = $(this);
      $select.val(current);

      $select.off('change.wecdnLang').on('change.wecdnLang', function () {
        applyLangChoice($select.val());
      });
    });

    syncDropdownLabels(current);

    $(document)
      .off('click.wecdnLangDd')
      .on('click.wecdnLangDd', '[data-wecdn-lang-dropdown] .wecdn-lang-trigger', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var $dd = $(this).closest('[data-wecdn-lang-dropdown]');
        var willOpen = !$dd.hasClass('is-open');
        closeLangDropdowns();
        if (willOpen) {
          $dd.addClass('is-open');
          $(this).attr('aria-expanded', 'true');
          $dd.find('.wecdn-lang-panel').prop('hidden', false);
        }
      })
      .on('click.wecdnLangDd', '[data-wecdn-lang-dropdown] [data-wecdn-lang-value]', function (e) {
        e.preventDefault();
        e.stopPropagation();
        applyLangChoice($(this).attr('data-wecdn-lang-value'));
      })
      .on('click.wecdnLangDd', function () {
        closeLangDropdowns();
      });

    syncSupportLinks(current);
  }

  function initNavbarScroll() {
    var $nav = $('#j-global-top-navbar');
    if (!$nav.length) return;

    var scrollCls = 'navbar-custom-scroll';
    var lightCls = 'navbar-custom-light';
    // download: light colors always; white background only after scroll
    var alwaysLight =
      getPageFile() === 'download.html' ||
      ($('body').attr('data-page-template-path') || '').indexOf('Download') !== -1;

    if (alwaysLight) {
      $nav.addClass(lightCls);
    }

    function update() {
      if ($(window).scrollTop() >= 24) {
        $nav.addClass(scrollCls);
        if (!alwaysLight) $nav.addClass(lightCls);
      } else {
        $nav.removeClass(scrollCls);
        if (alwaysLight) {
          $nav.addClass(lightCls);
        } else {
          $nav.removeClass(lightCls);
        }
      }
    }

    update();
    $(window).on('scroll.wecdnNav resize.wecdnNav', update);
  }

  function initPcNavToggle() {
    var $menu = $('#j-global-top-nav-menu');
    if (!$menu.length) return;

    function closeMenu() {
      $menu.removeClass('open');
      $menu.stop(true, true).animate({ right: -$menu.outerWidth() || -280 }, 200);
    }

    $('#j-global-top-navbar .navbar-toggle').on('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      $menu.addClass('open');
      $menu.stop(true, true).animate({ right: 0 }, 200);
    });

    $menu.find('.close-icon').on('click', function (e) {
      e.stopPropagation();
      closeMenu();
    });

    $('body').on('click', function (e) {
      var $t = $(e.target);
      if (
        $t.closest('#j-global-top-nav-menu').length ||
        $t.closest('.navbar-toggle').length
      ) {
        return;
      }
      if ($menu.hasClass('open')) closeMenu();
    });
  }

  function initDrawerMenu() {
    var $drawer = $('.drawer-menu');
    var $mask = $drawer.find('.mask');
    var $panel = $drawer.find('.menu');
    if (!$drawer.length) return;

    var closingTimer = null;

    function openDrawer() {
      if (closingTimer) {
        clearTimeout(closingTimer);
        closingTimer = null;
      }
      $drawer.css({ display: 'block', zIndex: 1001 });
      void $drawer[0].offsetWidth;
      $mask.removeClass('hide-animation').addClass('show-animation');
      $panel.removeClass('hide-animation').addClass('show-animation');
      $('body').addClass('wecdn-drawer-open');
    }

    function closeDrawer() {
      $mask.removeClass('show-animation').addClass('hide-animation');
      $panel.removeClass('show-animation').addClass('hide-animation');
      $('body').removeClass('wecdn-drawer-open');
      closingTimer = setTimeout(function () {
        $drawer.hide();
        $mask.removeClass('hide-animation');
        $panel.removeClass('hide-animation');
        closingTimer = null;
      }, 400);
    }

    $(document).on('click', '.pc-header .left-menu', function (e) {
      e.preventDefault();
      e.stopPropagation();
      openDrawer();
    });

    $drawer.find('.left-menu-overlay').on('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      closeDrawer();
    });
  }

  function initNotices() {
    $('.close-cookie-privacy-notice').on('click', function () {
      $('#j-global-cookie-privacy-notice').hide();
    });
    $('.close-discount-notice').on('click', function () {
      $('#j-global-float-discount-notice').hide();
    });
  }

  $(function () {
    initLanguageSwitcher();
    initNavbarScroll();
    initPcNavToggle();
    initDrawerMenu();
    initNotices();
  });
})(jQuery);
