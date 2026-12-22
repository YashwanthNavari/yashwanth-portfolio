/**
 * lazy-loader.js
 * Lightweight, SEO-safe IntersectionObserver engine for:
 * 1. Below-the-fold section progressive activation ([data-lazy-section])
 * 2. Deferred background images ([data-bg])
 * 3. Deferred videos & iframes (video[data-src], iframe[data-src])
 * 4. Ensuring non-critical images use loading="lazy" and decoding="async"
 */
(function () {
    'use strict';

    function applyLazyImages(root) {
        const scope = root || document;
        const imgs = scope.querySelectorAll('img');
        imgs.forEach((img) => {
            if (img.hasAttribute('data-lcp') || img.getAttribute('loading') === 'eager') {
                return;
            }
            if (!img.hasAttribute('loading')) {
                img.setAttribute('loading', 'lazy');
            }
            if (!img.hasAttribute('decoding')) {
                img.setAttribute('decoding', 'async');
            }
        });
    }

    function initLazySections() {
        const sections = document.querySelectorAll('main section, [data-lazy-section]');
        if (!sections.length) return;

        if (!('IntersectionObserver' in window)) {
            sections.forEach((sec) => sec.classList.add('is-lazy-loaded'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-lazy-loaded');
                        entry.target.dispatchEvent(new CustomEvent('lazy:visible', { bubbles: false }));
                        observer.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: '220px 0px', threshold: 0.01 }
        );

        sections.forEach((sec, idx) => {
            if (idx === 0) {
                sec.classList.add('is-lazy-loaded');
            } else {
                observer.observe(sec);
            }
        });
    }

    function initLazyBackgrounds() {
        const bgEls = document.querySelectorAll('[data-bg]');
        if (!bgEls.length) return;

        const applyBg = (el) => {
            const url = el.getAttribute('data-bg');
            if (url) {
                el.style.backgroundImage = `url("${url}")`;
                el.removeAttribute('data-bg');
            }
        };

        if (!('IntersectionObserver' in window)) {
            bgEls.forEach(applyBg);
            return;
        }

        const bgObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        applyBg(entry.target);
                        bgObserver.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: '260px 0px' }
        );

        bgEls.forEach((el) => bgObserver.observe(el));
    }

    function initLazyMedia() {
        const mediaEls = document.querySelectorAll('video[data-src], iframe[data-src]');
        if (!mediaEls.length) return;

        const loadMedia = (el) => {
            const src = el.getAttribute('data-src');
            if (src) {
                el.setAttribute('src', src);
                el.removeAttribute('data-src');
                if (el.tagName === 'VIDEO' && typeof el.load === 'function') {
                    el.load();
                }
            }
        };

        if (!('IntersectionObserver' in window)) {
            mediaEls.forEach(loadMedia);
            return;
        }

        const mediaObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        loadMedia(entry.target);
                        mediaObserver.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: '250px 0px' }
        );

        mediaEls.forEach((el) => mediaObserver.observe(el));
    }

    function init() {
        applyLazyImages(document);
        initLazySections();
        initLazyBackgrounds();
        initLazyMedia();
    }

    window.applyLazyImages = applyLazyImages;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
