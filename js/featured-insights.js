/**
 * featured-insights.js
 * Scroll-triggered editorial entrance + subtle cursor-responsive lighting
 * for #featured-insights on index.html.
 */
(function () {
    'use strict';

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function initFeaturedInsights() {
        const section = document.getElementById('featured-insights');
        if (!section) return;

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            section.classList.add('is-insights-visible');
        } else {
            const io = new IntersectionObserver(
                (entries, obs) => {
                    if (entries[0] && entries[0].isIntersecting) {
                        section.classList.add('is-insights-visible');
                        obs.disconnect();
                    }
                },
                { threshold: 0.12 }
            );
            io.observe(section);
        }

        const supportsHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (!supportsHover || prefersReducedMotion()) return;

        section.querySelectorAll('[data-insights-card]').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                card.style.setProperty('--mx', `${x.toFixed(1)}%`);
                card.style.setProperty('--my', `${y.toFixed(1)}%`);
            });
        });
    }

    document.addEventListener('DOMContentLoaded', initFeaturedInsights);
})();
