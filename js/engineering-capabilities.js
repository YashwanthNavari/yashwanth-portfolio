/**
 * engineering-capabilities.js
 * One-shot IntersectionObserver scroll reveals + subtle stat counters
 * for #engineering-disciplines on index.html.
 */
(function () {
    'use strict';

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function animateStat(el) {
        const target = parseInt(el.dataset.capStat || '0', 10);
        const prefix = el.dataset.capPrefix || '';
        if (prefersReducedMotion()) {
            el.textContent = `${prefix}${target}`;
            return;
        }
        const duration = 900;
        const start = performance.now();
        function frame(now) {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(target * eased);
            el.textContent = prefix && val < 10 ? `${prefix}${val}` : `${val}`;
            if (p < 1) requestAnimationFrame(frame);
            else el.textContent = `${prefix}${target}`;
        }
        requestAnimationFrame(frame);
    }

    function initEngineeringCapabilities() {
        const section = document.getElementById('engineering-disciplines');
        if (!section) return;

        const cards = section.querySelectorAll('.cap-glass-card');
        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            section.classList.add('is-cap-visible');
            cards.forEach((c) => c.classList.add('is-card-visible'));
            return;
        }

        let introDone = false;
        const introObs = new IntersectionObserver(
            (entries, obs) => {
                if (entries[0] && entries[0].isIntersecting && !introDone) {
                    introDone = true;
                    section.classList.add('is-cap-visible');
                    section.querySelectorAll('[data-cap-stat]').forEach(animateStat);
                    obs.disconnect();
                }
            },
            { threshold: 0.1 }
        );
        introObs.observe(section);

        const cardObs = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-card-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 }
        );
        cards.forEach((c, idx) => {
            c.style.transitionDelay = `${Math.min(idx * 65, 260)}ms`;
            cardObs.observe(c);
        });
    }

    document.addEventListener('DOMContentLoaded', initEngineeringCapabilities);
})();
