/**
 * contact-hub.js
 * IntersectionObserver reveals, interactive FAQ accordion,
 * and enhanced email validation for contact.html.
 */
(function () {
    'use strict';

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function initScrollReveals() {
        const items = document.querySelectorAll('.chub-scroll-reveal');
        if (!items.length) return;
        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            items.forEach((el) => el.classList.add('is-visible'));
            return;
        }
        const io = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 }
        );
        items.forEach((el, idx) => {
            el.style.transitionDelay = `${Math.min(idx * 55, 220)}ms`;
            io.observe(el);
        });
    }

    function initFaqAccordion() {
        const items = document.querySelectorAll('.chub-faq-item');
        items.forEach((item) => {
            const btn = item.querySelector('.chub-faq-trigger');
            if (!btn) return;
            btn.addEventListener('click', () => {
                const isOpen = item.classList.toggle('is-open');
                btn.setAttribute('aria-expanded', String(isOpen));
            });
        });
    }

    function initEmailValidation() {
        const emailInput = document.getElementById('email');
        const emailHint = document.getElementById('email-validation-hint');
        if (!emailInput || !emailHint) return;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        emailInput.addEventListener('blur', () => {
            const val = emailInput.value.trim();
            if (!val) {
                emailHint.classList.add('hidden');
                return;
            }
            if (!emailRegex.test(val)) {
                emailHint.textContent = 'Please enter a valid email address (e.g. name@company.com).';
                emailHint.classList.remove('hidden');
            } else {
                emailHint.classList.add('hidden');
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initScrollReveals();
        initFaqAccordion();
        initEmailValidation();
    });
})();
