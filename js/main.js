/* Fischer Lengardt – Demo „Eskola-Aufbau“ */
(function () {
  'use strict';
  var root = document.documentElement;
  var header = document.querySelector('.header');
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  var isLegal = document.body.classList.contains('page-legal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Kopfzeile wird hell, sobald das Startfoto verlassen ist */
  function onScroll() {
    var y = window.scrollY;
    if (!isLegal) header.classList.toggle('is-solid', y > window.innerHeight * 0.6);
    parallax();
  }

  /* Menü */
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    if (open) { menu.removeAttribute('inert'); document.body.style.overflow = 'hidden'; }
    else { menu.setAttribute('inert', ''); document.body.style.overflow = ''; }
  }
  burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
  });

  /* Bildband mit Parallaxe */
  var band = document.querySelector('.band');
  var bandImg = band && band.querySelector('.band__img');
  function parallax() {
    if (!bandImg || reduce) return;
    var r = band.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight; // -1 … 1
    bandImg.style.transform = 'translate3d(0,' + (p * 14).toFixed(2) + '%,0)';
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* Einblenden */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Vorher/Nachher-Regler */
  document.querySelectorAll('.compare').forEach(function (box) {
    var range = box.querySelector('.compare__range');
    function set() { box.style.setProperty('--pos', range.value + '%'); }
    range.addEventListener('input', set);
    set();
  });

  /* Anfrageformular: bereitet eine E-Mail vor, speichert nichts */
  var form = document.getElementById('anfrage');
  if (form) {
    var hint = document.getElementById('form-hint');
    var hintText = hint.textContent;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['name', 'nachricht'].forEach(function (n) {
        var f = form.elements[n];
        var bad = !f.value.trim();
        f.closest('.field').classList.toggle('is-invalid', bad);
        f.setAttribute('aria-invalid', String(bad));
        if (bad && ok) { f.focus(); ok = false; }
      });
      if (!ok) {
        hint.textContent = 'Bitte Name und Nachricht ausfüllen.';
        hint.classList.add('is-error');
        return;
      }
      hint.textContent = hintText;
      hint.classList.remove('is-error');
      var d = form.elements;
      var body = 'Hallo Herr Fischer, hallo Herr Lengardt,\n\n' + d.nachricht.value.trim() +
        '\n\nThema: ' + d.thema.value +
        '\nName: ' + d.name.value.trim() +
        (d.tel.value.trim() ? '\nTelefon: ' + d.tel.value.trim() : '') +
        '\n\nViele Grüße';
      window.location.href = 'mailto:antonfischer82@gmail.com?subject=' +
        encodeURIComponent('Anfrage: ' + d.thema.value) + '&body=' + encodeURIComponent(body);
    });
  }

  /* Jahr in der Fußzeile */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
