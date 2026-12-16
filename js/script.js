(function ($) {
  'use strict';

  $('[data-background]').each(function () {
    var bg = $(this).data('background');
    if (bg) {
      $(this).css('background-image', 'url(' + bg + ')');
    }
  });

  $(document).ready(function () {
    if ($.fn.venobox && $('.venobox').length) {
      $('.venobox').venobox();
    }
  });

  $(document).ready(function () {
    var containerEl = document.querySelector('.filtr-container');
    if (containerEl && $.fn.filterizr) {
      $('.filtr-container').filterizr({});
    }
    $('.filter-controls li').on('click', function () {
      $('.filter-controls li').removeClass('active');
      $(this).addClass('active');
    });
  });
})(jQuery);
