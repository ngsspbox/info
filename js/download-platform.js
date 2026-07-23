(function ($) {
  'use strict';

  function setPlatform(platform) {
    var isAndroid = platform === 'android';
    $('.download-dropdown .devices .download-btn').removeClass('current');
    $('.download-dropdown .devices .download-btn[data-platform="' + platform + '"]').addClass('current');
    $('[data-platform-panel]').hide();
    $('[data-platform-panel="' + platform + '"]').show();
  }

  $(function () {
    var $btns = $('.download-dropdown .devices .download-btn[data-platform]');
    if (!$btns.length) return;

    $btns.on('click', function (e) {
      e.preventDefault();
      setPlatform($(this).attr('data-platform') || 'android');
    });

    setPlatform('android');
  });
})(jQuery);
