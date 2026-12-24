/**
 * motion-system.js
 * Coordinated portfolio-wide text animations:
 * 1. Text Type (Hero typewriter)
 * 2. True Focus (Sequential word blur-to-sharp reveal)
 * 3. Text Pressure (Desktop pointer-proximity character response)
 * 4. Curved SVG Text Loop (Continuous smooth marquee along SVG path)
 */
(function () {
    'use strict';

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function isFinePointerDesktop() {
        return window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    }

    /* 1. Text Type — Typewriter Effect */
    function initTextType() {
        const els = document.querySelectorAll('[data-text-type]');
        els.forEach((el) => {
            const phrases = (el.dataset.textType || '')
                .split('|')
                .map((s) => s.trim())
                .filter(Boolean);
            if (!phrases.length) return;

            if (prefersReducedMotion()) {
                el.textContent = phrases[0];
                return;
            }

            let phraseIdx = 0;
            let charIdx = phrases[0].length;
            let deleting = false;
            el.textContent = phrases[0];

            function tick() {
                const current = phrases[phraseIdx];
                if (!deleting) {
                    if (charIdx < current.length) {
                        charIdx++;
                        el.textContent = current.slice(0, charIdx);
                        setTimeout(tick, 58);
                    } else {
                        deleting = true;
                        setTimeout(tick, 1800);
                    }
                } else {
                    if (charIdx > 0) {
                        charIdx--;
                        el.textContent = current.slice(0, charIdx);
                        setTimeout(tick, 32);
                    } else {
                        deleting = false;
                        phraseIdx = (phraseIdx + 1) % phrases.length;
                        setTimeout(tick, 320);
                    }
                }
            }

            setTimeout(() => {
                deleting = true;
                tick();
            }, 1800);
        });
    }

    /* 2. True Focus — Sequential Word Focus */
    function initTrueFocus() {
        const els = document.querySelectorAll('[data-true-focus]');
        els.forEach((el) => {
            const text = (el.textContent || '').trim();
            if (!text) return;
            const words = text.split(/\s+/);
            el.innerHTML = words
                .map((w) => `<span class="true-focus-word">${w}</span>`)
                .join(' ');

            const wordSpans = el.querySelectorAll('.true-focus-word');
            if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
                wordSpans.forEach((s) => s.classList.add('is-focused'));
                return;
            }

            const obs = new IntersectionObserver(
                (entries, observer) => {
                    if (entries[0] && entries[0].isIntersecting) {
                        wordSpans.forEach((span, idx) => {
                            setTimeout(() => span.classList.add('is-focused'), idx * 180);
                        });
                        observer.disconnect();
                    }
                },
                { threshold: 0.25 }
            );
            obs.observe(el);
        });
    }

    /* 3. Text Pressure — Desktop Pointer-Responsive Typography */
    function initTextPressure() {
        if (prefersReducedMotion() || !isFinePointerDesktop()) return;

        const targets = document.querySelectorAll('[data-text-pressure]');
        targets.forEach((container) => {
            const nodes = Array.from(container.childNodes);
            const charSpans = [];

            function wrapNode(node) {
                if (node.nodeType === Node.TEXT_NODE) {
                    const text = node.textContent;
                    if (!text || !text.trim()) return;
                    const frag = document.createDocumentFragment();
                    for (const ch of text) {
                        if (ch === ' ' || ch === '\n' || ch === '\t') {
                            frag.appendChild(document.createTextNode(ch));
                        } else {
                            const span = document.createElement('span');
                            span.className = 'tp-char';
                            span.textContent = ch;
                            charSpans.push(span);
                            frag.appendChild(span);
                        }
                    }
                    node.parentNode.replaceChild(frag, node);
                } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
                    // Preserve gradient text spans cleanly
                    if (node.classList.contains('bg-clip-text')) return;
                    Array.from(node.childNodes).forEach(wrapNode);
                }
            }

            nodes.forEach(wrapNode);
            if (!charSpans.length) return;

            let rafId = null;
            let lastX = 0;
            let lastY = 0;

            function update() {
                rafId = null;
                const radius = 130;
                charSpans.forEach((span) => {
                    const rect = span.getBoundingClientRect();
                    const cx = rect.left + rect.width / 2;
                    const cy = rect.top + rect.height / 2;
                    const dist = Math.hypot(lastX - cx, lastY - cy);
                    if (dist < radius) {
                        const strength = 1 - dist / radius;
                        const scale = 1 + strength * 0.1;
                        const lift = -strength * 2.5;
                        span.style.transform = `translateY(${lift.toFixed(2)}px) scale(${scale.toFixed(3)})`;
                    } else {
                        span.style.transform = '';
                    }
                });
            }

            container.addEventListener('pointermove', (e) => {
                lastX = e.clientX;
                lastY = e.clientY;
                if (!rafId) rafId = requestAnimationFrame(update);
            });

            container.addEventListener('pointerleave', () => {
                if (rafId) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
                charSpans.forEach((span) => {
                    span.style.transform = '';
                });
            });
        });
    }

    /* 4. Curved SVG Text Loop */
    function initSvgTextLoop() {
        const paths = document.querySelectorAll('[data-svg-text-loop]');
        if (!paths.length || prefersReducedMotion()) return;

        paths.forEach((textPath) => {
            let offset = 0;
            let running = false;
            let rafId = null;
            const speed = parseFloat(textPath.dataset.speed || '0.035');

            function step() {
                if (!running) return;
                offset = (offset - speed);
                if (offset <= -50) offset += 50;
                textPath.setAttribute('startOffset', `${offset}%`);
                rafId = requestAnimationFrame(step);
            }

            if ('IntersectionObserver' in window) {
                const band = textPath.closest('.svg-text-loop-band') || textPath;
                const obs = new IntersectionObserver(
                    (entries) => {
                        const visible = entries[0] && entries[0].isIntersecting;
                        if (visible && !running) {
                            running = true;
                            rafId = requestAnimationFrame(step);
                        } else if (!visible && running) {
                            running = false;
                            if (rafId) cancelAnimationFrame(rafId);
                        }
                    },
                    { threshold: 0.01 }
                );
                obs.observe(band);
            } else {
                running = true;
                rafId = requestAnimationFrame(step);
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initTextType();
        initTrueFocus();
        initTextPressure();
        initSvgTextLoop();
    });
})();
