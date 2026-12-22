/**
 * Engineering Capabilities V2 — Typography & Dashboard Animations
 * 1. Masked Heading Reveal (IntersectionObserver, once)
 * 2. Rotating Identity Text Loop (pauses when tab is hidden)
 * 3. Shuffle Text Animation for technical labels (viewport entry + hover)
 * 4. Mechanical Split-Flap Display for engineering statistics
 */
(function () {
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = reducedMotionQuery.matches;

    if (typeof reducedMotionQuery.addEventListener === 'function') {
        reducedMotionQuery.addEventListener('change', (e) => {
            prefersReduced = e.matches;
        });
    }

    /* ── 1. MASKED HEADING REVEAL ── */
    function initMaskedHeadings() {
        const headings = document.querySelectorAll('.masked-heading');
        if (!headings.length) return;

        if (prefersReduced || !('IntersectionObserver' in window)) {
            headings.forEach(h => h.classList.add('is-revealed'));
            return;
        }

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        headings.forEach(h => observer.observe(h));
    }

    /* ── 2. ROTATING IDENTITY TEXT LOOP ── */
    function initTextLoop() {
        const el = document.getElementById('identity-text-loop');
        if (!el) return;

        const customPhrases = el.getAttribute('data-loop-phrases');
        const phrases = customPhrases
            ? customPhrases.split('|').map(s => s.trim()).filter(Boolean)
            : [
                'Software Engineer',
                'Full-Stack Developer',
                'AI & Machine Learning Enthusiast',
                'Data Science Developer',
                'Backend Systems Engineer'
            ];

        let idx = 0;
        let timer = null;

        function step() {
            if (prefersReduced || document.hidden) return;
            el.classList.add('is-exiting');

            setTimeout(() => {
                idx = (idx + 1) % phrases.length;
                el.textContent = phrases[idx];
                el.classList.remove('is-exiting');
                el.classList.add('is-entering');

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        el.classList.remove('is-entering');
                    });
                });
            }, 420);
        }

        function startLoop() {
            if (prefersReduced || timer) return;
            timer = setInterval(step, 2800);
        }

        function stopLoop() {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopLoop();
            else startLoop();
        });

        startLoop();
    }

    /* ── 3. SHUFFLE TEXT ANIMATION ── */
    function initShuffleText() {
        const elements = document.querySelectorAll('[data-shuffle-text]');
        if (!elements.length) return;

        const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

        function runShuffle(el) {
            if (prefersReduced || el.dataset.shuffling === 'true') return;
            const target = el.dataset.originalText || el.textContent.trim();
            el.dataset.originalText = target;
            el.dataset.shuffling = 'true';

            const duration = 700;
            const start = performance.now();

            function frame(now) {
                const progress = Math.min(1, (now - start) / duration);
                const resolvedCount = Math.floor(progress * target.length);
                let out = '';

                for (let i = 0; i < target.length; i++) {
                    const ch = target[i];
                    if (ch === ' ' || ch === '&' || ch === '/' || ch === '·') {
                        out += ch;
                    } else if (i < resolvedCount) {
                        out += ch;
                    } else {
                        out += glyphs[Math.floor(Math.random() * glyphs.length)];
                    }
                }

                el.textContent = out;

                if (progress < 1) {
                    requestAnimationFrame(frame);
                } else {
                    el.textContent = target;
                    el.dataset.shuffling = 'false';
                }
            }

            requestAnimationFrame(frame);
        }

        if ('IntersectionObserver' in window && !prefersReduced) {
            const obs = new IntersectionObserver((entries, o) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        runShuffle(entry.target);
                        o.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.25 });

            elements.forEach(el => {
                el.dataset.originalText = el.textContent.trim();
                obs.observe(el);
                el.addEventListener('mouseenter', () => runShuffle(el));
            });
        }
    }

    /* ── 4. MECHANICAL SPLIT-FLAP DISPLAY ── */
    function initSplitFlap() {
        const boards = document.querySelectorAll('[data-split-flap]');
        if (!boards.length) return;

        function animateBoard(board) {
            if (board.dataset.animated === 'true') return;
            board.dataset.animated = 'true';

            const target = (board.getAttribute('data-split-flap') || '00').padStart(2, '0');
            const cells = board.querySelectorAll('.split-flap-cell');

            if (prefersReduced) {
                cells.forEach((cell, i) => {
                    cell.textContent = target[i] || '0';
                });
                return;
            }

            cells.forEach((cell, idx) => {
                const finalDigit = target[idx] || '0';
                const steps = 6 + idx * 3;
                let count = 0;

                const tick = setInterval(() => {
                    count++;
                    cell.classList.remove('is-flipping');
                    void cell.offsetWidth;
                    cell.classList.add('is-flipping');

                    if (count >= steps) {
                        clearInterval(tick);
                        cell.textContent = finalDigit;
                    } else {
                        cell.textContent = String((count + idx * 2) % 10);
                    }
                }, 95);
            });
        }

        if ('IntersectionObserver' in window && !prefersReduced) {
            const obs = new IntersectionObserver((entries, o) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        animateBoard(entry.target);
                        o.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.25 });

            boards.forEach(b => obs.observe(b));
        } else {
            boards.forEach(animateBoard);
        }
    }

    /* ── 5. CURVED SVG TEXTPATH LOOP ── */
    function initCurvedTextLoop() {
        const container = document.getElementById('curved-ribbon-wrap');
        const tp1 = document.getElementById('curved-textpath-1');
        const tp2 = document.getElementById('curved-textpath-2');
        if (!container || !tp1 || !tp2) return;

        if (prefersReduced) {
            tp1.setAttribute('startOffset', '5%');
            tp2.setAttribute('startOffset', '105%');
            return;
        }

        let offset = 0; // percentage [0 .. 100)
        let isHovered = false;
        let rafId = null;
        let lastTime = performance.now();

        container.addEventListener('mouseenter', () => { isHovered = true; });
        container.addEventListener('mouseleave', () => { isHovered = false; });

        function tick(now) {
            const dt = Math.min(0.05, (now - lastTime) * 0.001);
            lastTime = now;

            if (!document.hidden && !prefersReduced) {
                const speed = isHovered ? 1.4 : 4.5; // ~22s per cycle; slows smoothly on hover
                offset = (offset + speed * dt) % 100;
                tp1.setAttribute('startOffset', `${-offset}%`);
                tp2.setAttribute('startOffset', `${100 - offset}%`);
            }

            rafId = requestAnimationFrame(tick);
        }

        document.addEventListener('visibilitychange', () => {
            lastTime = performance.now();
        });

        rafId = requestAnimationFrame(tick);
    }

    document.addEventListener('DOMContentLoaded', () => {
        initMaskedHeadings();
        initTextLoop();
        initShuffleText();
        initSplitFlap();
        initCurvedTextLoop();
    });
})();
