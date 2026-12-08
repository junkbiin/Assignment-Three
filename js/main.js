/* ==========================================================================
   sarah · portfolio — interactions
   --------------------------------------------------------------------------
   Everything here is vanilla JS, no build step. Sections:
     1. Split headings into animated letters
     2. Scroll-reveal animations
     3. Mobile menu
     4. Splash cleanup
     5. Contact form (2-step + success message)
     6. Playground drag + zoom
     7. Small niceties (year, reduce motion)
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. SPLIT HEADINGS
     Any element with data-split="TEXT" is rebuilt as individual letters so
     they can rise in. The original text stays available to screen readers.
     ---------------------------------------------------------------------- */
  function splitHeading(el) {
    var text = (el.getAttribute("data-split") || el.textContent || "").trim().replace(/\s+/g, " ");
    if (!text) return;

    var rise = el.getAttribute("data-split-rise") || "0.5em";
    var words = text.split(" ");

    var sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = text;

    var visual = document.createElement("span");
    visual.setAttribute("aria-hidden", "true");

    words.forEach(function (word, wordIndex) {
      var wordEl = document.createElement("span");
      wordEl.className = "inline-block whitespace-nowrap";

      Array.prototype.forEach.call(word, function (char) {
        var letter = document.createElement("span");
        letter.className = "split-char";
        letter.setAttribute("data-reveal", "letter");
        letter.style.setProperty("--rise", rise);
        letter.textContent = char;
        wordEl.appendChild(letter);
      });

      visual.appendChild(wordEl);

      // keep a real space between words so wrapping still works
      if (wordIndex < words.length - 1) {
        visual.appendChild(document.createTextNode(" "));
      }
    });

    el.textContent = "";
    el.appendChild(sr);
    el.appendChild(visual);
  }

  document.querySelectorAll("[data-split]").forEach(splitHeading);

  /* ------------------------------------------------------------------------
     2. SCROLL REVEAL
     Elements marked with data-reveal start in the state described by
     css/styles.css and ease to their resting position when scrolled into view.
     ---------------------------------------------------------------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  function revealDelay(el) {
    if (el.classList.contains("split-char")) {
      var heading = el.closest("[data-split]");
      if (heading) {
        var letters = Array.prototype.slice.call(heading.querySelectorAll(".split-char"));
        return Math.min(letters.indexOf(el) * 34, 640);
      }
    }

    // gently stagger any siblings that reveal together (stickers, photos…)
    var parent = el.parentElement;
    if (parent) {
      var siblings = Array.prototype.slice.call(parent.children).filter(function (child) {
        return child.hasAttribute && child.hasAttribute("data-reveal");
      });
      var index = siblings.indexOf(el);
      if (index > 0) return Math.min(index * 70, 420);
    }
    return 0;
  }

  function reveal(el) {
    el.style.transitionDelay = revealDelay(el) + "ms";
    el.classList.add("is-revealed");
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("is-revealed");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     3. MOBILE MENU
     ---------------------------------------------------------------------- */
  var menu = document.getElementById("mobile-menu");
  var menuToggle = document.querySelector("[data-menu-toggle]");

  function setMenu(open) {
    if (!menu || !menuToggle) return;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.documentElement.style.overflow = open ? "hidden" : "";
  }

  if (menu && menuToggle) {
    menuToggle.addEventListener("click", function () {
      setMenu(!menu.classList.contains("is-open"));
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 768) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------------
     4. SPLASH CLEANUP
     The splash is hidden with CSS; this only makes sure it stops blocking
     screen readers and can be removed from the tab order.
     ---------------------------------------------------------------------- */
  var splash = document.querySelector(".ca-splash");
  if (splash) {
    window.setTimeout(function () {
      splash.setAttribute("aria-hidden", "true");
    }, 2300);
  }

  /* ------------------------------------------------------------------------
     5. CONTACT FORM
     2-step form. Since this is a static site it does not post anywhere; it
     validates locally and shows the success card. Swap `handleSubmit` for
     fetch() to your own endpoint when you're ready.
     ---------------------------------------------------------------------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var stepOne = form.querySelector('[data-form-step="1"]');
    var stepTwo = form.querySelector('[data-form-step="2"]');
    var nextBtn = form.querySelector("[data-form-next]");
    var backBtn = form.querySelector("[data-form-back]");
    var messageEl = form.querySelector("#ca-contact-message");
    var success = document.getElementById("contact-success");

    function showStep(step) {
      if (stepOne) stepOne.hidden = step !== 1;
      if (stepTwo) stepTwo.hidden = step !== 2;
      if (step === 2) {
        var firstInput = stepTwo && stepTwo.querySelector("input");
        if (firstInput) firstInput.focus();
      }
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (messageEl && !messageEl.value.trim()) {
          messageEl.focus();
          messageEl.setAttribute("aria-invalid", "true");
          return;
        }
        if (messageEl) messageEl.setAttribute("aria-invalid", "false");
        showStep(2);
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", function () {
        showStep(1);
        if (messageEl) messageEl.focus();
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = form.querySelector("#ca-contact-name");
      var email = form.querySelector("#ca-contact-email");

      if (name && !name.value.trim()) {
        name.reportValidity();
        return;
      }
      if (email && !email.checkValidity()) {
        email.reportValidity();
        return;
      }

      // TODO: replace with a real request if you connect a form service.
      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. PLAYGROUND — draggable photos + zoom
     ---------------------------------------------------------------------- */
  var stage = document.getElementById("playground-stage");
  if (stage) {
    var scale = 1;
    var MIN_SCALE = 0.55;
    var MAX_SCALE = 1.8;

    function setScale(value) {
      scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));
      stage.style.transform = "scale(" + scale + ")";
    }

    document.querySelectorAll("[data-zoom]").forEach(function (button) {
      button.addEventListener("click", function () {
        setScale(scale + (button.getAttribute("data-zoom") === "in" ? 0.15 : -0.15));
      });
    });

    stage.addEventListener("dblclick", function (event) {
      if (!event.target.closest("[data-drag]")) setScale(1);
    });

    stage.querySelectorAll("[data-drag]").forEach(function (piece) {
      var startX = 0;
      var startY = 0;
      var startLeft = 0;
      var startTop = 0;
      var maxLeft = 0;
      var maxTop = 0;
      var active = false;

      function clamp(value, max) {
        return Math.max(0, Math.min(max, value));
      }

      function begin(event) {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        active = true;
        piece.classList.add("is-dragging");
        piece.setPointerCapture(event.pointerId);
        startX = event.clientX;
        startY = event.clientY;
        startLeft = piece.offsetLeft;
        startTop = piece.offsetTop;
        var parent = piece.offsetParent;
        maxLeft = parent ? parent.clientWidth - piece.offsetWidth : 10000;
        maxTop = parent ? parent.clientHeight - piece.offsetHeight : 10000;
      }

      function move(event) {
        if (!active) return;
        piece.style.left = clamp(startLeft + (event.clientX - startX) / scale, maxLeft) + "px";
        piece.style.top = clamp(startTop + (event.clientY - startY) / scale, maxTop) + "px";
      }

      function end(event) {
        if (!active) return;
        active = false;
        piece.classList.remove("is-dragging");
        if (piece.hasPointerCapture && piece.hasPointerCapture(event.pointerId)) {
          piece.releasePointerCapture(event.pointerId);
        }
      }

      piece.addEventListener("pointerdown", begin);
      piece.addEventListener("pointermove", move);
      piece.addEventListener("pointerup", end);
      piece.addEventListener("pointercancel", end);

      // keyboard nudging
      piece.setAttribute("tabindex", "0");
      piece.addEventListener("keydown", function (event) {
        var step = event.shiftKey ? 40 : 12;
        var handled = true;
        var parent = piece.offsetParent;
        var limitX = parent ? parent.clientWidth - piece.offsetWidth : 10000;
        var limitY = parent ? parent.clientHeight - piece.offsetHeight : 10000;

        if (event.key === "ArrowLeft") piece.style.left = clamp(piece.offsetLeft - step, limitX) + "px";
        else if (event.key === "ArrowRight") piece.style.left = clamp(piece.offsetLeft + step, limitX) + "px";
        else if (event.key === "ArrowUp") piece.style.top = clamp(piece.offsetTop - step, limitY) + "px";
        else if (event.key === "ArrowDown") piece.style.top = clamp(piece.offsetTop + step, limitY) + "px";
        else handled = false;

        if (handled) event.preventDefault();
      });
    });

    if (reduceMotion) setScale(1);
  }

  /* ------------------------------------------------------------------------
     6b. INVERTED HOVER SPOTLIGHT
     The "See" bubble and square spotlights use backdrop-filter: invert(1).
     They stay centred on the cursor while the pointer moves over the media.
     ---------------------------------------------------------------------- */
  document.querySelectorAll("[data-cursor-invert]").forEach(function (blob) {
    var host = blob.parentElement;
    if (!host) return;

    function track(event) {
      var frame = blob.offsetParent || host;
      var rect = frame.getBoundingClientRect();
      blob.style.left = event.clientX - rect.left + "px";
      blob.style.top = event.clientY - rect.top + "px";
    }

    host.addEventListener("pointerenter", track);
    host.addEventListener("pointermove", track);
  });

  /* ------------------------------------------------------------------------
     7. SMALL NICETIES
     ---------------------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
