/**
 * engineering-impact.js
 * One-shot IntersectionObserver counter animation + progress ring reveal
 * + cursor-responsive lighting for #engineering-impact on index.html.
 */
(function () {
    'use strict';

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function animateCounter(el) {
        const target = parseInt(el.dataset.impactCounter || '0', 10);
        const prefix = el.dataset.impactPrefix || '';
        const suffix = el.dataset.impactSuffix || '';
        if (prefersReducedMotion()) {
            el.textContent = `${prefix}${target}${suffix}`;
            return;
        }

        const duration = 1100;
        const start = performance.now();

        function frame(now) {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const val = Math.round(target * eased);
            const display = prefix && val < 10 ? `${prefix}${val}` : `${val}`;
            el.textContent = `${display}${suffix}`;
            if (progress < 1) {
                requestAnimationFrame(frame);
            } else {
                el.textContent = `${prefix}${target}${suffix}`;
            }
        }
        requestAnimationFrame(frame);
    }

    function initEngineeringImpact() {
        const section = document.getElementById('engineering-impact');
        if (!section) return;

        let triggered = false;
        const runReveal = () => {
            if (triggered) return;
            triggered = true;
            section.classList.add('is-impact-visible');
            section.querySelectorAll('[data-impact-counter]').forEach(animateCounter);
        };

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            runReveal();
        } else {
            const io = new IntersectionObserver(
                (entries, obs) => {
                    if (entries[0] && entries[0].isIntersecting) {
                        runReveal();
                        obs.disconnect();
                    }
                },
                { threshold: 0.16 }
            );
            io.observe(section);
        }

        const supportsHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (!supportsHover || prefersReducedMotion()) return;

        section.querySelectorAll('[data-impact-module]').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                card.style.setProperty('--ix', `${x.toFixed(1)}%`);
                card.style.setProperty('--iy', `${y.toFixed(1)}%`);
            });
        });
    }

    document.addEventListener('DOMContentLoaded', initEngineeringImpact);
})();
