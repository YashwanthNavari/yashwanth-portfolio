/**
 * about-signature.js
 * Interactive Engineering DNA radial node inspector, bar reveals,
 * metric count-ups, workflow progression, and desktop-only card tilt.
 */
(function () {
    'use strict';

    const prefersReducedMotion = () =>
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isDesktopFinePointer = () =>
        window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    function initEngineeringDNA() {
        const dnaSection = document.getElementById('about-dna');
        if (!dnaSection) return;

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            dnaSection.classList.add('is-dna-visible');
        } else {
            const obs = new IntersectionObserver(
                (entries, o) => {
                    if (entries[0] && entries[0].isIntersecting) {
                        dnaSection.classList.add('is-dna-visible');
                        o.disconnect();
                    }
                },
                { threshold: 0.15 }
            );
            obs.observe(dnaSection);
        }

        const inspectorTitle = document.getElementById('dna-inspector-title');
        const inspectorDesc = document.getElementById('dna-inspector-desc');
        const nodes = dnaSection.querySelectorAll('.dna-node-btn');

        nodes.forEach((btn) => {
            const activate = () => {
                nodes.forEach((n) => n.classList.remove('is-active'));
                btn.classList.add('is-active');
                if (inspectorTitle) inspectorTitle.textContent = btn.dataset.dnaTitle || '';
                if (inspectorDesc) inspectorDesc.textContent = btn.dataset.dnaDesc || '';
            };
            btn.addEventListener('click', activate);
            btn.addEventListener('mouseenter', activate);
        });
    }

    function initMetricsCountUp() {
        const metricsSection = document.getElementById('about-metrics');
        if (!metricsSection) return;
        const counters = metricsSection.querySelectorAll('[data-about-count]');

        const runCounters = () => {
            counters.forEach((el) => {
                const target = parseInt(el.dataset.aboutCount || '0', 10);
                const suffix = el.dataset.aboutSuffix || '';
                if (prefersReducedMotion()) {
                    el.textContent = `${target}${suffix}`;
                    return;
                }
                const start = performance.now();
                const duration = 850;
                const frame = (now) => {
                    const p = Math.min(1, (now - start) / duration);
                    const eased = 1 - Math.pow(1 - p, 3);
                    el.textContent = `${Math.round(target * eased)}${suffix}`;
                    if (p < 1) requestAnimationFrame(frame);
                };
                requestAnimationFrame(frame);
            });
        };

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            runCounters();
            return;
        }

        const obs = new IntersectionObserver(
            (entries, o) => {
                if (entries[0] && entries[0].isIntersecting) {
                    runCounters();
                    o.disconnect();
                }
            },
            { threshold: 0.2 }
        );
        obs.observe(metricsSection);
    }

    function initWorkflowLine() {
        const wf = document.getElementById('about-workflow');
        if (!wf) return;

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            wf.classList.add('is-workflow-visible');
            return;
        }

        const obs = new IntersectionObserver(
            (entries, o) => {
                if (entries[0] && entries[0].isIntersecting) {
                    wf.classList.add('is-workflow-visible');
                    o.disconnect();
                }
            },
            { threshold: 0.15 }
        );
        obs.observe(wf);
    }

    function initDesktopInterestTilt() {
        if (prefersReducedMotion() || !isDesktopFinePointer()) return;
        const cards = document.querySelectorAll('.about-tilt-card');
        cards.forEach((card) => {
            card.addEventListener('pointermove', (e) => {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5;
                const y = (e.clientY - r.top) / r.height - 0.5;
                card.style.transform = `perspective(700px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-3px)`;
            });
            card.addEventListener('pointerleave', () => {
                card.style.transform = '';
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initEngineeringDNA();
        initMetricsCountUp();
        initWorkflowLine();
        initDesktopInterestTilt();
    });
})();
