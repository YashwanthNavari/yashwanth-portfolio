/**
 * signature-hero.js
 * Rotating engineering descriptor + viewport-aware animation pause
 * + restrained magnetic pull on primary hero CTA.
 */
(function () {
    'use strict';

    const DESCRIPTORS = [
        'Full-Stack Engineering',
        'Backend Systems',
        'Cloud & Scalable Applications',
        'Software Architecture',
        'Application Development'
    ];

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function initSignatureHero() {
        const heroSection = document.getElementById('hero-section');
        const phraseEl = document.getElementById('hero-role-phrase');
        if (!heroSection) return;

        let isHeroVisible = true;
        let idx = 0;
        let timer = null;

        function rotateDescriptor() {
            if (!phraseEl || !isHeroVisible || prefersReducedMotion()) return;
            phraseEl.classList.add('is-exiting');
            setTimeout(() => {
                idx = (idx + 1) % DESCRIPTORS.length;
                phraseEl.textContent = DESCRIPTORS[idx];
                phraseEl.classList.remove('is-exiting');
            }, 340);
        }

        if (phraseEl && !prefersReducedMotion()) {
            timer = setInterval(rotateDescriptor, 3000);
        }

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver(
                (entries) => {
                    isHeroVisible = Boolean(entries[0] && entries[0].isIntersecting);
                    heroSection.classList.toggle('hero-orbit-paused', !isHeroVisible);
                },
                { threshold: 0.05 }
            );
            io.observe(heroSection);
        }

        window.addEventListener('beforeunload', () => {
            if (timer) clearInterval(timer);
        }, { once: true });

        // Restrained magnetic hover on primary CTA
        const supportsHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (supportsHover && !prefersReducedMotion()) {
            heroSection.querySelectorAll('[data-hero-magnetic]').forEach((btn) => {
                btn.addEventListener('mousemove', (e) => {
                    const rect = btn.getBoundingClientRect();
                    const dx = (((e.clientX - rect.left) / rect.width) - 0.5) * 6;
                    const dy = (((e.clientY - rect.top) / rect.height) - 0.5) * 5;
                    btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
                });
                btn.addEventListener('mouseleave', () => {
                    btn.style.transform = '';
                });
            });
        }
    }

    document.addEventListener('DOMContentLoaded', initSignatureHero);
})();
