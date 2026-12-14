/* Veterinary Drugs report: page interactions */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Drug-type wheel ---------- */
  var segments = Array.prototype.slice.call(document.querySelectorAll('.seg'));
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs button'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel'));
  var wheel = document.getElementById('spin');
  var count = segments.length;
  var current = 0;
  var rotation = 0;

  function selectGroup(index, moveFocus) {
    index = (index + count) % count;

    // Turn the wheel the shortest way so the chosen group points at the marker.
    var target = -(index * 72);
    var delta = ((target - rotation) % 360 + 540) % 360 - 180;
    rotation += delta;
    wheel.style.transform = 'rotate(' + rotation + 'deg)';

    segments.forEach(function (seg, i) {
      seg.classList.toggle('on', i === index);
      // Keep the icons upright while the wheel turns.
      seg.querySelector('.ico').style.transform = 'rotate(' + (-rotation) + 'deg)';
    });
    tabs.forEach(function (tab, i) {
      tab.setAttribute('aria-selected', i === index);
      tab.tabIndex = i === index ? 0 : -1;
    });
    panels.forEach(function (panel, i) {
      panel.classList.toggle('on', i === index);
    });

    current = index;
    if (moveFocus) tabs[index].focus();
  }

  segments.forEach(function (seg, i) {
    seg.addEventListener('click', function () { selectGroup(i); });
  });

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectGroup(i); });
    tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        selectGroup(current + 1, true);
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        selectGroup(current - 1, true);
      }
    });
  });

  document.getElementById('prev').addEventListener('click', function () { selectGroup(current - 1); });
  document.getElementById('next').addEventListener('click', function () { selectGroup(current + 1); });
  selectGroup(0);

  /* ---------- "Show an example" toggle ---------- */
  document.querySelectorAll('.more').forEach(function (button) {
    button.addEventListener('click', function () {
      var open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', open);
      button.querySelector('span').textContent = open ? 'Hide the example' : 'Show an example';
      document.getElementById(button.getAttribute('aria-controls')).classList.toggle('open', open);
    });
  });

  /* ---------- Flip cards ---------- */
  document.querySelectorAll('.flip').forEach(function (card) {
    card.addEventListener('click', function () {
      card.setAttribute('aria-pressed', card.getAttribute('aria-pressed') !== 'true');
    });
  });

  /* ---------- Reading progress, active section link, photo drift ---------- */
  var bar = document.getElementById('bar');
  var links = Array.prototype.slice.call(document.querySelectorAll('nav a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var bandImage = document.getElementById('bandimg');

  function onScroll() {
    var scrollable = root.scrollHeight - window.innerHeight;
    bar.style.width = (scrollable > 0 ? Math.min(100, window.scrollY / scrollable * 100) : 0) + '%';

    var active = 0;
    sections.forEach(function (section, i) {
      if (section && section.getBoundingClientRect().top < 120) active = i;
    });
    links.forEach(function (a, i) {
      a.classList.toggle('on', i === active && window.scrollY > 200);
    });

    if (!reduceMotion) {
      var box = bandImage.parentElement.getBoundingClientRect();
      if (box.bottom > 0 && box.top < window.innerHeight) {
        bandImage.style.transform = 'translateY(' + ((box.top / window.innerHeight - 0.5) * -40) + 'px)';
      }
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  var items = document.querySelectorAll('.rv, #flow, #steps');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });
    items.forEach(function (el) { observer.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Printing shows everything, including parts not scrolled to yet.
  window.addEventListener('beforeprint', function () {
    items.forEach(function (el) { el.classList.add('in'); });
  });
})();
