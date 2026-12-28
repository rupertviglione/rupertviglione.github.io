/* ==========================================================================
   Seiva Atelier — Native Vanilla JS Interaction Engine
   Zero jQuery · Zero Bootstrap · Zero Owl Carousel · Zero Magnific Popup
   ========================================================================== */

(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Sticky Header Hide/Show & Scroll State
     ======================================================================== */
  var header = document.querySelector("[data-header]");
  var lastScrollY = window.scrollY || 0;

  function updateHeaderScroll() {
    if (!header) return;
    var y = window.scrollY || 0;
    header.classList.toggle("is-scrolled", y > 40);
    if (y > 140 && y > lastScrollY + 6) {
      header.classList.add("is-hidden");
    } else if (y < lastScrollY - 4 || y <= 80) {
      header.classList.remove("is-hidden");
    }
    lastScrollY = y;
  }

  window.addEventListener("scroll", updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  /* 2. Accessible Mobile Side-Sheet Drawer (smooth transition, Esc & backdrop close)
     ======================================================================== */
  var drawer = document.querySelector("[data-mobile-drawer]");
  var openDrawerBtn = document.querySelector("[data-drawer-open]");
  var closeDrawerBtns = document.querySelectorAll("[data-drawer-close]");
  var drawerOpenState = false;

  function setDrawerOpen(isOpen) {
    if (!drawer || !openDrawerBtn) return;
    drawerOpenState = Boolean(isOpen);
    drawer.classList.toggle("is-open", drawerOpenState);
    drawer.setAttribute("aria-hidden", String(!drawerOpenState));
    if ("inert" in drawer) {
      drawer.inert = !drawerOpenState;
    }
    openDrawerBtn.setAttribute("aria-expanded", String(drawerOpenState));
    document.body.classList.toggle("drawer-open", drawerOpenState);

    if (drawerOpenState) {
      var closeTarget = drawer.querySelector("[data-drawer-close]");
      if (closeTarget) {
        window.requestAnimationFrame(function () {
          closeTarget.focus();
        });
      }
    } else {
      openDrawerBtn.focus();
    }
  }

  if (openDrawerBtn && drawer) {
    if ("inert" in drawer) {
      drawer.inert = true;
    }
    openDrawerBtn.addEventListener("click", function () {
      setDrawerOpen(!drawerOpenState);
    });
    closeDrawerBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    });
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawerOpenState) {
        setDrawerOpen(false);
      }
    });
  }

  /* 3. Homepage Hero Carousel & Responsive Logo Video
     ======================================================================== */
  var hero = document.querySelector("[data-hero-carousel]");
  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
    var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-dot]"));
    var prevBtn = hero.querySelector("[data-hero-prev]");
    var nextBtn = hero.querySelector("[data-hero-next]");
    var video = hero.querySelector("[data-hero-video]");
    var currentIndex = 0;
    var slideTimer = null;

    if (video) {
      var isMobile = window.matchMedia("(max-width: 767px)").matches;
      var targetSrc = isMobile ? video.getAttribute("data-src-mobile") : video.getAttribute("data-src-desktop");
      if (targetSrc) {
        video.src = targetSrc;
        video.load();
      }
      if (!reducedMotion) {
        var playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(function () {});
        }
      }
    }

    function clearTimer() {
      if (slideTimer) {
        window.clearTimeout(slideTimer);
        slideTimer = null;
      }
    }

    function scheduleNext() {
      clearTimer();
      if (reducedMotion || slides.length < 2) return;
      if (currentIndex === 0 && video && !video.ended && video.readyState >= 2) {
        return;
      }
      var delay = currentIndex === 0 ? 5500 : 8000;
      slideTimer = window.setTimeout(function () {
        goToSlide((currentIndex + 1) % slides.length);
      }, delay);
    }

    function goToSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      var activeSlide = slides[currentIndex];
      var theme = activeSlide.getAttribute("data-theme") || "light";

      slides.forEach(function (slide, idx) {
        var active = idx === currentIndex;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });

      dots.forEach(function (dot, idx) {
        dot.setAttribute("aria-selected", String(idx === currentIndex));
      });

      hero.setAttribute("data-slide-theme", theme);
      if (header) {
        header.setAttribute("data-header-theme", theme);
      }

      if (currentIndex === 0 && video && !reducedMotion) {
        try {
          video.currentTime = 0;
          var p = video.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
        } catch (err) {}
      }

      scheduleNext();
    }

    if (video) {
      video.addEventListener("ended", function () {
        if (currentIndex === 0 && !reducedMotion) {
          clearTimer();
          slideTimer = window.setTimeout(function () {
            goToSlide(1);
          }, 3000);
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goToSlide(currentIndex - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goToSlide(currentIndex + 1);
      });
    }
    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function () {
        goToSlide(idx);
      });
    });

    goToSlide(0);
  }

  /* 4. Accessible ARIA Tabs with URL Hash Deep-Linking
     ======================================================================== */
  var tabContainers = document.querySelectorAll("[data-tabs]");
  tabContainers.forEach(function (container) {
    var tabs = Array.prototype.slice.call(container.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(container.querySelectorAll('[role="tabpanel"]'));

    function activateTab(tab, focusTab) {
      var targetId = tab.getAttribute("aria-controls");
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.id !== targetId;
      });
      if (focusTab) tab.focus();
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        activateTab(tab, false);
        var slug = tab.getAttribute("data-tab-slug");
        if (slug && window.history && window.history.replaceState) {
          window.history.replaceState(null, "", "#" + slug);
        }
      });

      tab.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          var dir = e.key === "ArrowRight" ? 1 : -1;
          var next = tabs[(idx + dir + tabs.length) % tabs.length];
          activateTab(next, true);
        }
      });
    });

    function syncFromHash() {
      var hash = window.location.hash.replace(/^#/, "").toLowerCase();
      if (!hash) return;
      var matched = tabs.find(function (t) {
        return (
          (t.getAttribute("data-tab-slug") || "").toLowerCase() === hash ||
          (t.getAttribute("aria-controls") || "").toLowerCase() === "panel-" + hash
        );
      });
      if (matched) activateTab(matched, false);
    }

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
  });

  /* 5. Expandable Detail Panels (Team Bios & Serviço Educativo Topics)
     ======================================================================== */
  var detailTriggers = document.querySelectorAll("[data-detail-target]");
  detailTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      var targetId = trigger.getAttribute("data-detail-target");
      var group = trigger.getAttribute("data-detail-group") || "default";
      var panel = document.getElementById(targetId);
      if (!panel) return;

      var wasOpen = trigger.getAttribute("aria-expanded") === "true";

      document.querySelectorAll('[data-detail-group="' + group + '"][data-detail-target]').forEach(function (btn) {
        btn.setAttribute("aria-expanded", "false");
      });
      document.querySelectorAll('[data-detail-panel="' + group + '"]').forEach(function (p) {
        p.hidden = true;
      });

      if (!wasOpen) {
        trigger.setAttribute("aria-expanded", "true");
        panel.hidden = false;
        panel.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
      }
    });
  });

  document.querySelectorAll("[data-detail-close]").forEach(function (closeBtn) {
    closeBtn.addEventListener("click", function () {
      var panelId = closeBtn.getAttribute("data-detail-close");
      var panel = document.getElementById(panelId);
      if (panel) panel.hidden = true;
      var trigger = document.querySelector('[data-detail-target="' + panelId + '"]');
      if (trigger) {
        trigger.setAttribute("aria-expanded", "false");
        trigger.focus();
      }
    });
  });

  /* 6. Native CSS Scroll-Snap Gallery Carousels
     ======================================================================== */
  var carousels = document.querySelectorAll("[data-carousel]");
  carousels.forEach(function (carousel) {
    var track = carousel.querySelector("[data-carousel-track]");
    var prevBtn = carousel.querySelector("[data-carousel-prev]");
    var nextBtn = carousel.querySelector("[data-carousel-next]");
    var counter = carousel.querySelector("[data-carousel-counter]");
    if (!track) return;

    var items = Array.prototype.slice.call(track.querySelectorAll(".seiva-carousel-slide"));
    var total = items.length;

    function getStepWidth() {
      if (!items.length) return track.clientWidth;
      var firstRect = items[0].getBoundingClientRect();
      var gap = parseFloat(window.getComputedStyle(track).columnGap || "16") || 16;
      var visible = Math.max(1, Math.floor((track.clientWidth + gap) / (firstRect.width + gap)));
      return visible * (firstRect.width + gap);
    }

    function updateCounter() {
      if (!counter || !total) return;
      var maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
      var ratio = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));
      var current = Math.min(total, Math.max(1, Math.round(ratio * (total - 1)) + 1));
      counter.textContent = current + " / " + total;
    }

    function scrollByStep(direction) {
      var maxScroll = track.scrollWidth - track.clientWidth;
      var step = getStepWidth();
      if (direction > 0) {
        if (track.scrollLeft >= maxScroll - 8) {
          track.scrollTo({ left: 0, behavior: reducedMotion ? "auto" : "smooth" });
        } else {
          track.scrollBy({ left: step, behavior: reducedMotion ? "auto" : "smooth" });
        }
      } else {
        if (track.scrollLeft <= 8) {
          track.scrollTo({ left: maxScroll, behavior: reducedMotion ? "auto" : "smooth" });
        } else {
          track.scrollBy({ left: -step, behavior: reducedMotion ? "auto" : "smooth" });
        }
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        scrollByStep(-1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        scrollByStep(1);
      });
    }
    track.addEventListener("scroll", updateCounter, { passive: true });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollByStep(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollByStep(-1);
      }
    });

    updateCounter();
  });

  /* 7. Native Accessible Lightbox (<dialog>) — Lazily mounted on first open
     ======================================================================== */
  var lightboxLinks = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  if (lightboxLinks.length) {
    var dialog = null;
    var lbImg = null;
    var lbCount = null;
    var lbCaption = null;
    var lbPrev = null;
    var lbNext = null;
    var activeGroup = [];
    var activeIdx = 0;

    function ensureLightbox() {
      if (dialog) return;
      dialog = document.createElement("dialog");
      dialog.className = "seiva-lightbox";
      dialog.setAttribute("aria-label", "Visualizador fotográfico");
      dialog.innerHTML =
        '<div class="seiva-lightbox-bar">' +
          '<div class="seiva-lightbox-meta">' +
            '<span class="seiva-lightbox-count" data-lb-count></span>' +
            '<span class="seiva-lightbox-caption" data-lb-caption></span>' +
          "</div>" +
          '<div class="seiva-lightbox-actions">' +
            '<button type="button" class="seiva-lightbox-btn" data-lb-prev aria-label="Fotografia anterior">' +
              '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>' +
            "</button>" +
            '<button type="button" class="seiva-lightbox-btn" data-lb-next aria-label="Fotografia seguinte">' +
              '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>' +
            "</button>" +
            '<button type="button" class="seiva-lightbox-btn" data-lb-close aria-label="Fechar visualizador">' +
              '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
            "</button>" +
          "</div>" +
        "</div>" +
        '<div class="seiva-lightbox-stage">' +
          '<img class="seiva-lightbox-img" data-lb-img alt="">' +
        "</div>";

      document.body.appendChild(dialog);
      lbImg = dialog.querySelector("[data-lb-img]");
      lbCount = dialog.querySelector("[data-lb-count]");
      lbCaption = dialog.querySelector("[data-lb-caption]");
      lbPrev = dialog.querySelector("[data-lb-prev]");
      lbNext = dialog.querySelector("[data-lb-next]");
      var lbClose = dialog.querySelector("[data-lb-close]");

      lbPrev.addEventListener("click", function () {
        renderLightbox(activeIdx - 1);
      });
      lbNext.addEventListener("click", function () {
        renderLightbox(activeIdx + 1);
      });
      lbClose.addEventListener("click", function () {
        dialog.close();
      });
      dialog.addEventListener("click", function (e) {
        if (e.target === dialog) dialog.close();
      });
      dialog.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" && activeGroup.length > 1) {
          e.preventDefault();
          renderLightbox(activeIdx + 1);
        } else if (e.key === "ArrowLeft" && activeGroup.length > 1) {
          e.preventDefault();
          renderLightbox(activeIdx - 1);
        }
      });
    }

    function renderLightbox(idx) {
      activeIdx = (idx + activeGroup.length) % activeGroup.length;
      var link = activeGroup[activeIdx];
      var thumb = link.querySelector("img");
      var caption = link.getAttribute("data-caption") || (thumb ? thumb.getAttribute("alt") : "") || "";
      lbImg.src = link.getAttribute("href");
      lbImg.alt = caption;
      lbCaption.textContent = caption;
      lbCount.textContent = activeIdx + 1 + " / " + activeGroup.length;
      var multi = activeGroup.length > 1;
      lbPrev.hidden = !multi;
      lbNext.hidden = !multi;
    }

    lightboxLinks.forEach(function (link) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        ensureLightbox();
        var groupName = link.getAttribute("data-lightbox");
        activeGroup = lightboxLinks.filter(function (el) {
          return el.getAttribute("data-lightbox") === groupName;
        });
        var startIdx = activeGroup.indexOf(link);
        renderLightbox(startIdx >= 0 ? startIdx : 0);
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
      });
    });
  }

  /* 8. History Back Action (404 page)
     ======================================================================== */
  document.querySelectorAll("[data-history-back]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = "/index.html";
      }
    });
  });
})();