/**
 * contact-glass.js
 * Scroll-triggered entrance + subtle restrained magnetic button interaction
 * for #contact (Open to Opportunities) on index.html.
 */
(function () {
    'use strict';

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function initContactGlass() {
        const section = document.getElementById('contact');
        if (!section) return;

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            section.classList.add('is-contact-visible', 'is-in-view');
        } else {
            const io = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            section.classList.add('is-contact-visible', 'is-in-view');
                        } else {
                            section.classList.remove('is-in-view');
                        }
                    });
                },
                { threshold: 0.14 }
            );
            io.observe(section);
        }

        const supportsHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (!supportsHover || prefersReducedMotion()) return;

        const maxShift = 4; // restrained magnetic pull in px
        section.querySelectorAll('[data-magnetic-btn]').forEach((btn) => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const relX = (e.clientX - rect.left) / rect.width - 0.5;
                const relY = (e.clientY - rect.top) / rect.height - 0.5;
                const tx = (relX * maxShift * 2).toFixed(2);
                const ty = (relY * maxShift * 2 - 2).toFixed(2);
                btn.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
            });

            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    document.addEventListener('DOMContentLoaded', initContactGlass);
})();
