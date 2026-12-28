/* Seiva Atelier — main.js (limpo e seguro, sem plugins legados em falta) */
(function ($) {
  'use strict';

  function dismissPageLoader() {
    var loaders = document.querySelectorAll('.page-loader');
    for (var i = 0; i < loaders.length; i++) {
      loaders[i].style.opacity = '0';
      loaders[i].style.pointerEvents = 'none';
      loaders[i].style.display = 'none';
    }
  }

  /* Ocultar imediatamente qualquer .page-loader residual (sem depender de window.load) */
  dismissPageLoader();
  $(document).ready(dismissPageLoader);
  window.setTimeout(dismissPageLoader, 500);
  if (document.readyState === 'complete') {
    dismissPageLoader();
  } else {
    $(window).on('load', dismissPageLoader);
  }

  $(document).ready(function () {
    /* Seleccionar vídeo mobile leve (mobvid) em ecrãs pequenos */
    if (window.innerWidth <= 767) {
      document.querySelectorAll("video").forEach(function (v) {
        var mob = v.querySelector("source.mobvid");
        if (mob && mob.getAttribute("src")) {
          v.setAttribute("src", mob.getAttribute("src"));
          v.load();
        }
      });
    }

    /* Respeito por prefers-reduced-motion nos vídeos em reprodução automática */
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll("video[autoplay]").forEach(function (v) {
        v.removeAttribute("autoplay");
        v.pause();
      });
    }

    /* WOW.js (apenas se estiver carregado na página) */
    if (typeof window.WOW === 'function') {
      new window.WOW({ mobile: false }).init();
    }

    /* Botão voltar ao topo */
    $(window).on('scroll', function () {
      if ($(this).scrollTop() > 100) {
        $('.scroll-up').fadeIn();
      } else {
        $('.scroll-up').fadeOut();
      }
    });

    $('a[href="#totop"]').on('click', function (e) {
      e.preventDefault();
      $('html, body').animate({ scrollTop: 0 }, 'slow');
      return false;
    });

    /* Menu móvel (#menuModal): sincronizar aria-expanded, fechar ao clicar em link e devolver foco */
    var menuModalEl = document.getElementById('menuModal');
    var navTogglerEl = document.querySelector('.navbar-toggler[data-bs-target="#menuModal"]');
    if (menuModalEl && navTogglerEl) {
      menuModalEl.addEventListener('show.bs.modal', function () {
        navTogglerEl.setAttribute('aria-expanded', 'true');
      });
      menuModalEl.addEventListener('hide.bs.modal', function () {
        navTogglerEl.setAttribute('aria-expanded', 'false');
      });
      menuModalEl.addEventListener('hidden.bs.modal', function () {
        navTogglerEl.setAttribute('aria-expanded', 'false');
        if (window.getComputedStyle(navTogglerEl).display !== 'none') {
          navTogglerEl.focus();
        }
      });
      menuModalEl.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          if (window.bootstrap && window.bootstrap.Modal) {
            var instance = window.bootstrap.Modal.getInstance(menuModalEl);
            if (instance) {
              instance.hide();
            }
          }
        });
      });
    }

    /* Esconder/mostrar navbar suavemente ao fazer scroll sem quebrar foco nem modal */
    var navbarEl = document.getElementById('navbar');
    if (navbarEl) {
      var lastScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      var ticking = false;
      window.addEventListener(
        'scroll',
        function () {
          if (ticking) return;
          ticking = true;
          window.requestAnimationFrame(function () {
            var currentY = window.pageYOffset || document.documentElement.scrollTop || 0;
            var modalOpen = menuModalEl && menuModalEl.classList.contains('show');
            var hasFocus = navbarEl.contains(document.activeElement);
            navbarEl.style.visibility = '';
            if (currentY <= 80 || currentY < lastScrollY || modalOpen || hasFocus) {
              navbarEl.classList.remove('navbar-hidden');
            } else if (currentY > lastScrollY + 6) {
              navbarEl.classList.add('navbar-hidden');
            }
            lastScrollY = currentY <= 0 ? 0 : currentY;
            ticking = false;
          });
        },
        { passive: true }
      );
    }

    var $homeSection = $('.home-section');
    var $navbar = $('.navbar-custom');
    var navHeight = $navbar.length ? $navbar.height() : 0;
    var $worksGrid = $('#works-grid');
    var winWidth = Math.max($(window).width(), window.innerWidth);
    var isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );

    function resizeHome($el) {
      if ($el.length > 0) {
        if ($el.hasClass('home-full-height')) {
          $el.height($(window).height());
        } else if (!$el.hasClass('home-parallax')) {
          $el.height(0.85 * $(window).height());
        }
      }
    }

    function updateNavbar($nav, $home, threshold) {
      if ($home.length > 0 && $nav.length > 0) {
        if ($(window).scrollTop() >= threshold) {
          $nav.removeClass('navbar-transparent');
        } else {
          $nav.addClass('navbar-transparent');
        }
      }
    }

    function setupDropdownHover(width, mobile) {
      var $items = $(
        '.navbar-custom .navbar-nav > li.dropdown, .navbar-custom li.dropdown > ul > li.dropdown'
      );
      if (!$items.length) return;
      if (width > 767 && !mobile) {
        var timer;
        $items.removeClass('open');
        $items.hover(
          function () {
            var $self = $(this);
            timer = setTimeout(function () {
              $self.addClass('open');
              $self.find('.dropdown-toggle').addClass('disabled');
            }, 0);
          },
          function () {
            clearTimeout(timer);
            $(this).removeClass('open');
            $(this).find('.dropdown-toggle').removeClass('disabled');
          }
        );
      } else {
        $items.off('mouseenter mouseleave');
        $items.find('.dropdown-toggle').removeClass('disabled');
      }
    }

    setupDropdownHover(winWidth, isMobile);

    $(window).on('resize', function () {
      var w = Math.max($(window).width(), window.innerWidth);
      resizeHome($homeSection);
      setupDropdownHover(w, isMobile);
    });

    $(window).on('scroll', function () {
      if ($homeSection.length > 0) {
        var h = $homeSection.height();
        var st = $(document).scrollTop();
        if ($homeSection.hasClass('home-parallax') && st <= h && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          $homeSection.css('top', '');
        }
        if ($homeSection.hasClass('home-fade') && st <= h) {
          $('.caption-content').css('opacity', 1 - (st / h) * 1);
        }
      }
      updateNavbar($navbar, $homeSection, navHeight);
    });

    /* Imagens de fundo via data-background */
    $('.home-section, .module, .module-small, .side-image').each(function () {
      var bg = $(this).attr('data-background');
      if (bg) {
        $(this).css('background-image', 'url("' + bg.replace(/"/g, '\\"') + '")');
      }
    });

    /* Sliders e plugins opcionais (carregados apenas em algumas páginas) */
    if ($.fn.flexslider && $('.hero-slider').length > 0) {
      $('.hero-slider').flexslider({
        animation: 'fade',
        animationSpeed: 1000,
        animationLoop: true,
        prevText: '',
        nextText: '',
        useCSS: true,
      });
    }

    if ($.fn.textrotator && $('.rotate').length > 0) {
      $('.rotate').textrotator({
        animation: 'dissolve',
        separator: '|',
        speed: 3000,
      });
    }

    $(document).on('click', '.navbar-collapse.in', function (e) {
      if ($(e.target).is('a') && !$(e.target).hasClass('dropdown-toggle')) {
        $(this).collapse('hide');
      }
    });

    if ($.fn.magnificPopup) {
      if ($('.video-pop-up').length > 0) {
        $('.video-pop-up').magnificPopup({ type: 'iframe' });
      }
      if ($('.gallery-item').length > 0) {
        $('.gallery-item').magnificPopup({
          delegate: 'a',
          type: 'image',
          gallery: { enabled: true, navigateByImgClick: true, preload: [0, 1] },
          image: { titleSrc: 'title', tError: 'Não foi possível carregar a imagem.' },
        });
      }
    }

    if ($.fn.imagesLoaded && $.fn.isotope && $worksGrid.length > 0) {
      var layoutMode = $worksGrid.hasClass('works-grid-masonry') ? 'masonry' : 'fitRows';
      $worksGrid.imagesLoaded(function () {
        $worksGrid.isotope({ layoutMode: layoutMode, itemSelector: '.work-item' });
      });
      $('#filters a').on('click', function () {
        $('#filters .current').removeClass('current');
        $(this).addClass('current');
        var filterValue = $(this).attr('data-filter');
        $worksGrid.isotope({
          filter: filterValue,
          animationOptions: { duration: 750, easing: 'linear', queue: false },
        });
        return false;
      });
    }

    if ($.fn.flexslider) {
      if ($('.testimonials-slider').length > 0) {
        $('.testimonials-slider').flexslider({ animation: 'slide', smoothHeight: true });
      }
      if ($('.post-images-slider').length > 0) {
        $('.post-images-slider').flexslider({ animation: 'slide', smoothHeight: true });
      }
    }

    if ($.fn.appear && $.fn.countTo) {
      $('.progress-bar').each(function () {
        $(this).appear(function () {
          var val = $(this).attr('aria-valuenow');
          $(this).animate({ width: val + '%' });
          $(this).find('span').animate({ opacity: 1 }, 900);
          $(this).find('span').countTo({ from: 0, to: val, speed: 900, refreshInterval: 30 });
        });
      });

      $('.count-item').each(function () {
        $(this).appear(function () {
          var val = $(this).find('.count-to').data('countto');
          $(this).find('.count-to').countTo({ from: 0, to: val, speed: 1200, refreshInterval: 30 });
        });
      });
    }

    if ($.fn.mb_YTPlayer && $('.video-player').length > 0) {
      $('.video-player').mb_YTPlayer();
    }

    function ensureOwlNavControls($el) {
      if (!$el || !$el.length) return;
      var owl = $el.data('owlCarousel');
      if (!owl) return;

      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        $el.trigger('owl.stop');
      }

      var el = $el.get(0);
      if (!el) return;

      var existingPrev = el.querySelector('button.owl-prev');
      var existingNext = el.querySelector('button.owl-next');
      if (existingPrev && existingNext) return;

      var oldControls = el.querySelector('.owl-controls');
      if (oldControls) {
        oldControls.parentNode.removeChild(oldControls);
      }

      var controls = document.createElement('div');
      controls.className = 'owl-controls clickable seiva-owl-controls';
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-label', 'Navegação da galeria');

      var buttons = document.createElement('div');
      buttons.className = 'owl-buttons';

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'owl-prev';
      prevBtn.setAttribute('aria-label', 'Imagem anterior');
      prevBtn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>';

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'owl-next';
      nextBtn.setAttribute('aria-label', 'Imagem seguinte');
      nextBtn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>';

      function stepOwl(delta) {
        var inst = $el.data('owlCarousel');
        if (!inst) return;
        var rawMax = typeof inst.maximumItem === 'number' ? inst.maximumItem : 0;
        var maxStep = Math.ceil(Math.max(0, rawMax));
        if (maxStep <= 0) return;
        if (inst.maximumItem !== maxStep) {
          inst.maximumItem = maxStep;
        }
        var current = typeof inst.currentItem === 'number' ? Math.round(inst.currentItem) : 0;
        var next = current + delta;
        if (next > maxStep) next = 0;
        if (next < 0) next = maxStep;
        inst.goTo(next);
      }

      prevBtn.addEventListener('click', function () {
        stepOwl(-1);
      });
      nextBtn.addEventListener('click', function () {
        stepOwl(1);
      });

      buttons.appendChild(prevBtn);
      buttons.appendChild(nextBtn);
      controls.appendChild(buttons);
      el.appendChild(controls);
    }

    if ($.fn.owlCarousel) {
      $('.owl-carousel, .owl-carouselest, .owl-carouselspecial').each(function () {
        var $c = $(this);
        if (!$c.data('owl-init')) {
          var isCatGallery = $c.closest('.seiva-cat-gallery').length > 0;
          var items = $c.data('items') > 0 ? $c.data('items') : 4;
          var pagination = $c.data('pagination') > 0 && $c.data('pagination') === true;
          var owlOpts = {
            nav: false,
            dots: pagination,
            loop: true,
            dotsSpeed: 400,
            items: items,
            navSpeed: 300,
            autoplay: 2000,
            pagination: pagination,
            navigation: false,
          };
          if (isCatGallery) {
            owlOpts.items = 4;
            owlOpts.itemsDesktop = [1400, 4];
            owlOpts.itemsDesktopSmall = [1199, 3];
            owlOpts.itemsTablet = [900, 2];
            owlOpts.itemsMobile = [560, 1];
            owlOpts.autoPlay = 3500;
            owlOpts.stopOnHover = true;
          }
          $c.owlCarousel(owlOpts);
        }
        ensureOwlNavControls($c);
      });
    }

    if ($.fn.imagesLoaded && $.fn.masonry && $('.post-masonry').length > 0) {
      $('.post-masonry').imagesLoaded(function () {
        $('.post-masonry').masonry();
      });
    }

    $('.section-scroll').on('click', function (e) {
      var href = $(this).attr('href');
      var $target = href ? $(href) : $();
      if ($target.length) {
        $('html, body').stop().animate({ scrollTop: $target.offset().top - 50 }, 1000);
        e.preventDefault();
      }
    });

    /* Hero inicial sereno: espera o fim real do vídeo do logótipo + 3s de respiro, 10s nos restantes slides */
    var heroCarouselEl = document.querySelector('#carouselExampleIndicators.seiva-hero-carousel');
    if (heroCarouselEl && window.bootstrap && window.bootstrap.Carousel) {
      var heroSlides = heroCarouselEl.querySelectorAll('.carousel-item');
      if (heroSlides.length > 1) {
        var reducedMotion =
          window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var heroInstance = window.bootstrap.Carousel.getOrCreateInstance(heroCarouselEl, {
          interval: false,
          ride: false,
          pause: false,
          wrap: true,
        });

        var heroTimer = null;
        var PHOTO_DWELL_MS = 10000;
        var VIDEO_BREATH_MS = 3000;
        var DEFAULT_VIDEO_FALLBACK_MS = 9000;

        function clearHeroTimer() {
          if (heroTimer !== null) {
            window.clearTimeout(heroTimer);
            heroTimer = null;
          }
        }

        function advanceHero() {
          clearHeroTimer();
          if (document.hidden) return;
          heroInstance.next();
        }

        function scheduleCurrentSlide() {
          clearHeroTimer();
          if (document.hidden) return;
          var activeSlide = heroCarouselEl.querySelector('.carousel-item.active');
          if (!activeSlide) return;
          var video = activeSlide.querySelector('video');

          if (video) {
            video.loop = false;
            var onEnded = function () {
              video.removeEventListener('ended', onEnded);
              clearHeroTimer();
              if (document.hidden) return;
              heroTimer = window.setTimeout(advanceHero, VIDEO_BREATH_MS);
            };
            video.removeEventListener('ended', onEnded);

            if (reducedMotion) {
              heroTimer = window.setTimeout(advanceHero, PHOTO_DWELL_MS);
              return;
            }

            if (video.ended) {
              heroTimer = window.setTimeout(advanceHero, VIDEO_BREATH_MS);
              return;
            }

            video.addEventListener('ended', onEnded, { once: true });

            var armFallback = function () {
              clearHeroTimer();
              var durMs =
                isFinite(video.duration) && video.duration > 0
                  ? Math.max(video.duration * 1000 - video.currentTime * 1000, 0) +
                    VIDEO_BREATH_MS +
                    1500
                  : DEFAULT_VIDEO_FALLBACK_MS;
              heroTimer = window.setTimeout(advanceHero, durMs);
            };

            if (video.readyState >= 1) {
              armFallback();
            } else {
              video.addEventListener('loadedmetadata', armFallback, { once: true });
              heroTimer = window.setTimeout(advanceHero, DEFAULT_VIDEO_FALLBACK_MS);
            }

            if (video.paused) {
              var playPromise = video.play();
              if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(function () {});
              }
            }
          } else {
            heroTimer = window.setTimeout(advanceHero, PHOTO_DWELL_MS);
          }
        }

        var heroSectionEl = heroCarouselEl.closest('.seiva-hero-section');

        function syncHeroSlideClass() {
          var activeSlide = heroCarouselEl.querySelector('.carousel-item.active');
          var isLogo = !!(activeSlide && activeSlide.classList.contains('special'));
          heroCarouselEl.classList.toggle('is-logo-slide', isLogo);
          if (heroSectionEl) {
            heroSectionEl.classList.toggle('is-photo-slide', !isLogo);
          }
        }

        heroCarouselEl.addEventListener('slide.bs.carousel', function (ev) {
          clearHeroTimer();
          if (ev && ev.relatedTarget) {
            var nextIsLogo = ev.relatedTarget.classList.contains('special');
            heroCarouselEl.classList.toggle('is-logo-slide', nextIsLogo);
            if (heroSectionEl) {
              heroSectionEl.classList.toggle('is-photo-slide', !nextIsLogo);
            }
          }
        });

        heroCarouselEl.addEventListener('slid.bs.carousel', function () {
          syncHeroSlideClass();
          var activeSlide = heroCarouselEl.querySelector('.carousel-item.active');
          var video = activeSlide ? activeSlide.querySelector('video') : null;
          if (video && !reducedMotion) {
            try {
              video.currentTime = 0;
            } catch (err) {}
          }
          scheduleCurrentSlide();
        });

        document.addEventListener('visibilitychange', function () {
          if (document.hidden) {
            clearHeroTimer();
            var activeVideo = heroCarouselEl.querySelector('.carousel-item.active video');
            if (activeVideo && !activeVideo.paused) {
              activeVideo.pause();
            }
          } else {
            scheduleCurrentSlide();
          }
        });

        syncHeroSlideClass();
        scheduleCurrentSlide();
      }
    }

    /* Separadores editoriais acessíveis (Quem Somos, Serviço Educativo, Yoga, Ecodesign e Bazar) */
    document.querySelectorAll('.seiva-section-tabs-wrap').forEach(function (wrap) {
      var tabs = Array.prototype.slice.call(wrap.querySelectorAll('[role="tab"]'));
      if (!tabs.length) return;

      function refreshPanelCarousels(panel) {
        if (!panel || !window.jQuery) return;
        window.jQuery(panel)
          .find('.owl-carousel, .owl-carouselspecial, .owl-carouselest')
          .each(function () {
            var $el = window.jQuery(this);
            var owl = $el.data('owlCarousel');
            if (!owl) return;
            var firstItem = $el.find('.owl-item').get(0);
            var itemW = firstItem ? firstItem.getBoundingClientRect().width : 0;
            if (itemW < 20 && typeof owl.reinit === 'function') {
              owl.reinit();
            } else if (typeof owl.updateVars === 'function') {
              owl.updateVars();
            }
            $el.trigger('refresh.owl.carousel');
            ensureOwlNavControls($el);
          });
      }

      function activateTab(tab, moveFocus, updateHash) {
        var activePanel = null;
        tabs.forEach(function (btn) {
          var selected = btn === tab;
          btn.classList.toggle('is-active', selected);
          btn.setAttribute('aria-selected', selected ? 'true' : 'false');
          btn.setAttribute('tabindex', selected ? '0' : '-1');
          var panelId = btn.getAttribute('aria-controls');
          var panel = panelId ? document.getElementById(panelId) : null;
          if (panel) {
            panel.hidden = !selected;
            panel.classList.toggle('is-active', selected);
            if (selected) activePanel = panel;
          }
        });
        if (updateHash) {
          var hashKey = tab.getAttribute('data-tab-hash') || tab.getAttribute('aria-controls');
          if (hashKey && window.history && window.history.replaceState) {
            window.history.replaceState(null, '', '#' + hashKey);
          }
        }
        if (moveFocus) tab.focus();
        // Recalcular carrosséis Owl dentro do separador recém-aberto
        window.setTimeout(function () {
          refreshPanelCarousels(activePanel);
          window.dispatchEvent(new Event('resize'));
        }, 60);
      }

      function activateFromHash(scrollToWrap) {
        var rawHash = (window.location.hash || '').replace(/^#/, '').toLowerCase();
        if (!rawHash) return false;
        var match = tabs.find(function (btn) {
          var h = (btn.getAttribute('data-tab-hash') || '').toLowerCase();
          var c = (btn.getAttribute('aria-controls') || '').toLowerCase();
          var aliases = (btn.getAttribute('data-tab-aliases') || '')
            .toLowerCase()
            .split(',')
            .map(function (s) { return s.trim(); });
          return h === rawHash || c === rawHash || aliases.indexOf(rawHash) !== -1;
        });
        if (match) {
          activateTab(match, false, false);
          if (scrollToWrap) {
            window.setTimeout(function () {
              wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 80);
          }
          return true;
        }
        return false;
      }

      tabs.forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
          activateTab(btn, false, true);
        });
        btn.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            var nextIdx =
              e.key === 'ArrowRight'
                ? (idx + 1) % tabs.length
                : (idx - 1 + tabs.length) % tabs.length;
            activateTab(tabs[nextIdx], true, true);
          }
        });
      });

      if (!activateFromHash(false)) {
        var initialActive = wrap.querySelector('[role="tab"].is-active') || tabs[0];
        if (initialActive) {
          var initPanelId = initialActive.getAttribute('aria-controls');
          var initPanel = initPanelId ? document.getElementById(initPanelId) : null;
          window.setTimeout(function () {
            refreshPanelCarousels(initPanel);
          }, 120);
        }
      }

      window.addEventListener('hashchange', function () {
        activateFromHash(true);
      });
    });

    /* Equipa (Quem Somos): revelação limpa e sem duplicações da biografia */
    var teamCards = Array.prototype.slice.call(document.querySelectorAll('.seiva-team-card'));
    if (teamCards.length) {
      teamCards.forEach(function (card) {
        card.addEventListener('click', function () {
          var targetId = card.getAttribute('data-bio-target');
          var targetBio = targetId ? document.getElementById(targetId) : null;
          var wasOpen = card.getAttribute('aria-expanded') === 'true';

          teamCards.forEach(function (c) {
            c.setAttribute('aria-expanded', 'false');
            c.classList.remove('is-open');
            var bId = c.getAttribute('data-bio-target');
            var b = bId ? document.getElementById(bId) : null;
            if (b) {
              b.hidden = true;
              b.classList.remove('is-visible');
            }
          });

          if (!wasOpen && targetBio) {
            card.setAttribute('aria-expanded', 'true');
            card.classList.add('is-open');
            targetBio.hidden = false;
            window.requestAnimationFrame(function () {
              targetBio.classList.add('is-visible');
            });
            if (window.innerWidth <= 900) {
              targetBio.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          }
        });
      });
    }

    /* Serviço Educativo: cartões de temas com ícones SVG e painel de programa */
    var topicCards = Array.prototype.slice.call(document.querySelectorAll('.seiva-topic-card'));
    if (topicCards.length) {
      function closeGroup(group) {
        document
          .querySelectorAll('.seiva-topic-card[data-group="' + group + '"]')
          .forEach(function (c) {
            c.setAttribute('aria-expanded', 'false');
            c.classList.remove('is-active');
          });
        document
          .querySelectorAll('.seiva-topic-detail[data-group="' + group + '"]')
          .forEach(function (d) {
            d.hidden = true;
            d.classList.remove('is-visible');
          });
      }

      topicCards.forEach(function (card) {
        card.addEventListener('click', function () {
          var group = card.getAttribute('data-group');
          var detailId = card.getAttribute('data-detail-target');
          var detail = detailId ? document.getElementById(detailId) : null;
          var wasOpen = card.getAttribute('aria-expanded') === 'true';

          closeGroup(group);

          if (!wasOpen && detail) {
            card.setAttribute('aria-expanded', 'true');
            card.classList.add('is-active');
            detail.hidden = false;
            window.requestAnimationFrame(function () {
              detail.classList.add('is-visible');
            });
            detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        });
      });

      document.querySelectorAll('.seiva-topic-close').forEach(function (closeBtn) {
        closeBtn.addEventListener('click', function () {
          var detailId = closeBtn.getAttribute('data-close-detail');
          var detail = detailId ? document.getElementById(detailId) : null;
          if (!detail) return;
          var group = detail.getAttribute('data-group');
          closeGroup(group);
          var trigger = document.querySelector('[data-detail-target="' + detailId + '"]');
          if (trigger) trigger.focus();
        });
      });
    }
  });
})(jQuery);