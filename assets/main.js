/**
 * Hakuki Camper — front-end behaviour.
 * Vanilla JS, no dependencies.
 */
(function () {
	'use strict';

	/* ---------- Sticky header ---------- */
	var header = document.getElementById('hk-header');
	if (header) {
		var onScroll = function () {
			if (window.scrollY > 40) {
				header.classList.add('is-stuck');
			} else {
				header.classList.remove('is-stuck');
			}
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		onScroll();
	}

	/* ---------- Mobile navigation ---------- */
	var burger = document.getElementById('hk-burger');
	var nav = document.getElementById('hk-nav');
	if (burger && nav) {
		burger.addEventListener('click', function () {
			var open = nav.classList.toggle('is-open');
			burger.classList.toggle('is-open', open);
			burger.setAttribute('aria-expanded', open ? 'true' : 'false');
			document.body.style.overflow = open ? 'hidden' : '';
		});
		// Close when a link is tapped.
		nav.addEventListener('click', function (e) {
			if (e.target.tagName === 'A' && nav.classList.contains('is-open')) {
				nav.classList.remove('is-open');
				burger.classList.remove('is-open');
				burger.setAttribute('aria-expanded', 'false');
				document.body.style.overflow = '';
			}
		});
	}

	/* ---------- Hero carousel ---------- */
	var slidesWrap = document.getElementById('hk-hero-slides');
	if (slidesWrap) {
		var slides = Array.prototype.slice.call(slidesWrap.querySelectorAll('.hk-hero__slide'));
		var dotsWrap = document.getElementById('hk-hero-dots');
		var current = 0;
		var timer;

		var dots = slides.map(function (_, i) {
			var b = document.createElement('button');
			b.type = 'button';
			b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
			if (i === 0) b.classList.add('is-active');
			b.addEventListener('click', function () { go(i); restart(); });
			if (dotsWrap) dotsWrap.appendChild(b);
			return b;
		});

		function go(index) {
			slides[current].classList.remove('is-active');
			if (dots[current]) dots[current].classList.remove('is-active');
			current = (index + slides.length) % slides.length;
			slides[current].classList.add('is-active');
			if (dots[current]) dots[current].classList.add('is-active');
		}

		function next() { go(current + 1); }

		function restart() {
			clearInterval(timer);
			if (slides.length > 1) timer = setInterval(next, 6000);
		}

		if (slides.length > 1) restart();
	}
})();
