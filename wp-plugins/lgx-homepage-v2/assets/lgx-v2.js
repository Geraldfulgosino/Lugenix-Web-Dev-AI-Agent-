/* Lugenix homepage v2 – header panel, mobile menu, in-page focus, reveal motion.
   Progressive enhancement: without this file the header and all content still work. */
(function () {
	'use strict';
	var header = document.getElementById('lgx2-header');
	var doc = document.documentElement;
	var desktop = window.matchMedia('(min-width: 1024px)');
	var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
	var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

	// ------------------------------------------------------------ header
	if (header) {
		header.classList.add('lgx2-js');
		var toggle = header.querySelector('.lgx2-toggle');
		var nav = header.querySelector('.lgx2-nav');
		var trigger = header.querySelector('.lgx2-trigger');
		var panel = trigger && document.getElementById(trigger.getAttribute('aria-controls'));
		var item = trigger && trigger.closest('.lgx2-item');
		var closeTimer = null;

		var syncState = function () {
			var open = (panel && panel.classList.contains('is-open')) || (nav && nav.classList.contains('is-open'));
			header.classList.toggle('is-open', !!open);
		};
		var setPanel = function (open, returnFocus) {
			if (!panel) return;
			clearTimeout(closeTimer);
			trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
			panel.classList.toggle('is-open', open);
			syncState();
			if (!open && returnFocus) trigger.focus();
		};
		var setNav = function (open, returnFocus) {
			if (!nav) return;
			if (open) doc.style.setProperty('--lgx2-nav-top', Math.max(0, header.getBoundingClientRect().bottom) + 'px');
			toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
			nav.classList.toggle('is-open', open);
			doc.classList.toggle('lgx2-lock', open);
			if (!open) setPanel(false);
			syncState();
			if (!open && returnFocus) toggle.focus();
		};

		var hoverOpenedAt = 0;
		if (trigger) {
			trigger.addEventListener('click', function () {
				// A click that lands right after hover opened the panel must not close it again.
				if (Date.now() - hoverOpenedAt < 400) return;
				setPanel(trigger.getAttribute('aria-expanded') !== 'true');
			});
			// Hover (desktop, fine pointer): the panel is a child of the same list item,
			// so moving from the trigger into the panel keeps it open; a short delay
			// absorbs diagonal mouse paths.
			item.addEventListener('pointerenter', function (e) {
				if (e.pointerType === 'mouse' && desktop.matches && canHover.matches && trigger.getAttribute('aria-expanded') !== 'true') { hoverOpenedAt = Date.now(); setPanel(true); }
				else clearTimeout(closeTimer);
			});
			item.addEventListener('pointerleave', function (e) {
				if (e.pointerType !== 'mouse' || !desktop.matches) return;
				closeTimer = setTimeout(function () { if (!item.contains(document.activeElement)) setPanel(false); }, 220);
			});
			// Tabbing out of the panel closes it (desktop).
			item.addEventListener('focusout', function (e) {
				if (desktop.matches && e.relatedTarget && !item.contains(e.relatedTarget)) setPanel(false);
			});
		}
		if (toggle) toggle.addEventListener('click', function () { setNav(toggle.getAttribute('aria-expanded') !== 'true'); });

		document.addEventListener('keydown', function (e) {
			if (e.key !== 'Escape') return;
			// Mobile: Escape closes the whole menu and returns focus to the Menu button.
			if (nav && nav.classList.contains('is-open')) { setNav(false, true); e.preventDefault(); return; }
			if (panel && panel.classList.contains('is-open')) { setPanel(false, true); e.preventDefault(); }
		});
		document.addEventListener('click', function (e) {
			if (header.contains(e.target)) return;
			if (panel && panel.classList.contains('is-open')) setPanel(false);
			if (nav && nav.classList.contains('is-open')) setNav(false);
		});
		// In-page links in the menu (Our Work, the review CTA) close the menu.
		header.addEventListener('click', function (e) {
			var a = e.target.closest('a[href^="#"]');
			if (a) { setPanel(false); if (nav && nav.classList.contains('is-open')) setNav(false); }
		});
		desktop.addEventListener('change', function () { setPanel(false); setNav(false); });
	}

	// ------------------------------------------------------------ in-page targets receive focus
	var focusTarget = function (hash) {
		if (!hash || hash.length < 2) return;
		var t = document.getElementById(decodeURIComponent(hash.slice(1)));
		if (!t) return;
		if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
		t.focus({ preventScroll: true });
	};
	document.addEventListener('click', function (e) {
		var a = e.target.closest('a[href^="#"]');
		if (!a || a.getAttribute('href').length < 2) return;
		var hash = a.getAttribute('href');
		if (!document.getElementById(hash.slice(1))) return;
		setTimeout(function () { focusTarget(hash); }, reduced.matches ? 0 : 450);
	});

	// ------------------------------------------------------------ reveal motion
	var items = [].slice.call(document.querySelectorAll('.lgx-reveal'));
	if (!items.length || reduced.matches || !('IntersectionObserver' in window)) return;
	var vh = function () { return window.innerHeight || doc.clientHeight; };
	// Anything already on screen (or above it) is shown immediately, without animating.
	var pending = items.filter(function (el) {
		if (el.getBoundingClientRect().top < vh() * 0.92) { el.classList.add('is-in'); return false; }
		return true;
	});
	if (!pending.length) return;
	var reveal = function (el) { el.classList.add('is-in'); io.unobserve(el); };
	// Fast scrolling or anchor jumps can skip elements entirely (they never
	// intersect): anything whose top is above the bottom of the viewport is shown.
	var sweep = function () {
		pending = pending.filter(function (el) {
			if (el.classList.contains('is-in')) return false;
			if (el.getBoundingClientRect().top < vh()) { reveal(el); return false; }
			return true;
		});
		if (!pending.length) window.removeEventListener('scroll', onScroll);
	};
	var ticking = false;
	var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; sweep(); }); } };
	var io = new IntersectionObserver(function (entries) {
		entries.forEach(function (en) { if (en.isIntersecting) reveal(en.target); });
		sweep();
	}, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
	pending.forEach(function (el) { io.observe(el); });
	window.addEventListener('scroll', onScroll, { passive: true });
	doc.classList.add('lgx2-motion');
	// Safety net: if the observer never fires (e.g. print, odd embed), show everything.
	window.addEventListener('beforeprint', function () { items.forEach(function (el) { el.classList.add('is-in'); }); });
})();
