// script.js — mobile menu, active section in nav, footer year. No dependencies.
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function closeMenu() {
    if (!nav || !nav.classList.contains('open')) return;
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Menu';
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close' : 'Menu';
    });
    // Close the mobile menu once a section link is chosen
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  // Highlight the nav link for the section currently in view
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav ul a[href^="#"]'));
  // Track every section the nav points to, including #contact (reached via the
  // "Book a free call" button), so no text link stays underlined while there.
  var sections = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'))
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(function (s, i, all) { return s && all.indexOf(s) === i; })
    .sort(function (a, b) { return a.offsetTop - b.offsetTop; });

  function setActive(id) {
    links.forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  function onScroll() {
    var marker = window.scrollY + window.innerHeight * 0.35;
    var current = sections[0];
    sections.forEach(function (s) { if (s.offsetTop <= marker) current = s; });
    // At the very bottom, the last section is current even if it's short
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) current = sections[sections.length - 1];
    if (current) setActive(current.id);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // FAQ: answers show on the right (desktop) or slide in as a card (mobile)
  var faqQs = Array.prototype.slice.call(document.querySelectorAll('.faq-q'));
  var faqPanel = document.getElementById('faq-panel');
  if (faqQs.length && faqPanel) {
    var answers = faqQs.map(function (q) { return document.getElementById(q.getAttribute('aria-controls')); });
    var closeBtn = faqPanel.querySelector('.faq-close');
    var backdrop = document.querySelector('.faq-backdrop');
    var mobile = window.matchMedia('(max-width: 900px)');
    var current = 0;
    var openQ = null;
    var hideTimer;

    function showAnswer(i) {
      current = i;
      answers.forEach(function (a, k) { a.classList.toggle('is-active', k === i); });
    }
    function setExpanded(i) {
      faqQs.forEach(function (q, k) { q.setAttribute('aria-expanded', k === i ? 'true' : 'false'); });
    }
    function openCard(q) {
      clearTimeout(hideTimer);
      openQ = q;
      q.classList.add('is-open');
      setExpanded(faqQs.indexOf(q));
      faqPanel.setAttribute('role', 'dialog');
      faqPanel.setAttribute('aria-modal', 'true');
      faqPanel.setAttribute('aria-labelledby', q.id);
      backdrop.hidden = false;
      document.body.classList.add('faq-locked');
      requestAnimationFrame(function () {
        backdrop.classList.add('is-open');
        faqPanel.classList.add('is-open');
        closeBtn.focus();
      });
    }
    function closeCard(returnFocus) {
      if (!faqPanel.classList.contains('is-open')) return;
      faqPanel.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      faqPanel.removeAttribute('role');
      faqPanel.removeAttribute('aria-modal');
      faqPanel.removeAttribute('aria-labelledby');
      document.body.classList.remove('faq-locked');
      hideTimer = setTimeout(function () { backdrop.hidden = true; }, 300);
      setExpanded(-1);
      if (openQ) {
        openQ.classList.remove('is-open');
        if (returnFocus) openQ.focus();
        openQ = null;
      }
    }

    faqQs.forEach(function (q, i) {
      q.addEventListener('click', function () {
        showAnswer(i);
        if (mobile.matches) openCard(q);
        else setExpanded(i);
      });
    });
    closeBtn.addEventListener('click', function () { closeCard(true); });
    backdrop.addEventListener('click', function () { closeCard(true); });
    document.addEventListener('keydown', function (e) {
      if (!faqPanel.classList.contains('is-open')) return;
      if (e.key === 'Escape') { closeCard(true); }
      else if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); } // keep focus inside the card
    });

    function applyMode() {
      if (mobile.matches) { setExpanded(-1); }
      else { closeCard(false); setExpanded(current); }
    }
    if (mobile.addEventListener) mobile.addEventListener('change', applyMode);
    else mobile.addListener(applyMode);

    showAnswer(0);
    applyMode();
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
