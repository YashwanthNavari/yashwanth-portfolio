/**
 * ip-showcase.js
 * Scroll reveal + subtle 3D certificate tilt + copy registration number
 * + accessible full-screen certificate lightbox for #ip-showcase.
 */
(function () {
    'use strict';

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function initIpShowcase() {
        const section = document.getElementById('ip-showcase');
        if (!section) return;

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            section.classList.add('is-ip-visible');
        } else {
            const io = new IntersectionObserver(
                (entries, obs) => {
                    if (entries[0] && entries[0].isIntersecting) {
                        section.classList.add('is-ip-visible');
                        obs.disconnect();
                    }
                },
                { threshold: 0.12 }
            );
            io.observe(section);
        }

        // Subtle 3D tilt + moving glass reflection
        const certFrame = document.getElementById('ip-cert-frame');
        const supportsHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (certFrame && supportsHover && !prefersReducedMotion()) {
            certFrame.addEventListener('mousemove', (e) => {
                const rect = certFrame.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width;
                const py = (e.clientY - rect.top) / rect.height;
                const tiltY = ((px - 0.5) * 6).toFixed(2);
                const tiltX = ((0.5 - py) * 6).toFixed(2);
                certFrame.style.setProperty('--tilt-x', `${tiltX}deg`);
                certFrame.style.setProperty('--tilt-y', `${tiltY}deg`);
                certFrame.style.setProperty('--refl-x', `${(px * 100).toFixed(1)}%`);
                certFrame.style.setProperty('--refl-y', `${(py * 100).toFixed(1)}%`);
            });

            certFrame.addEventListener('mouseleave', () => {
                certFrame.style.setProperty('--tilt-x', '0deg');
                certFrame.style.setProperty('--tilt-y', '0deg');
            });
        }

        // Copy registration number 470097-001
        const copyBtn = document.getElementById('ip-copy-reg-btn');
        const copyStatus = document.getElementById('ip-copy-status');
        if (copyBtn && copyStatus) {
            copyBtn.addEventListener('click', () => {
                const text = '470097-001';
                const showCopied = () => {
                    copyStatus.textContent = 'Copied';
                    copyStatus.classList.remove('opacity-0');
                    setTimeout(() => {
                        copyStatus.classList.add('opacity-0');
                    }, 1800);
                };
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(showCopied).catch(showCopied);
                } else {
                    showCopied();
                }
            });
        }

        // Fullscreen Certificate Lightbox
        const lightbox = document.getElementById('ip-cert-lightbox');
        const closeBtn = document.getElementById('ip-lightbox-close');
        const triggers = document.querySelectorAll('[data-ip-lightbox-open]');
        if (lightbox && closeBtn && triggers.length) {
            let lastTrigger = null;

            const closeLightbox = () => {
                lightbox.classList.add('hidden');
                lightbox.setAttribute('aria-hidden', 'true');
                document.body.style.overflow = '';
                if (lastTrigger) {
                    lastTrigger.focus();
                    lastTrigger = null;
                }
            };

            const openLightbox = (triggerEl) => {
                lastTrigger = triggerEl;
                lightbox.classList.remove('hidden');
                lightbox.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                closeBtn.focus();
            };

            triggers.forEach((t) => {
                t.addEventListener('click', (e) => {
                    e.preventDefault();
                    openLightbox(t);
                });
            });

            closeBtn.addEventListener('click', closeLightbox);
            lightbox.addEventListener('click', (e) => {
                if (e.target === lightbox) closeLightbox();
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && !lightbox.classList.contains('hidden')) {
                    closeLightbox();
                }
            });
        }
    }

    document.addEventListener('DOMContentLoaded', initIpShowcase);
})();
