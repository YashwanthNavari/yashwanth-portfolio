/**
 * engineering-mindset.js
 * THE ENGINEERING MINDSET — Core Philosophy interactive experience:
 * 1. Curved Loop (visibility-aware SVG textPath marquee)
 * 2. Fold Text (staggered 3D crease-unfold heading reveal)
 * 3. Folder Float (Matter.js physics interactive engineering principles)
 */
(function () {
    'use strict';

    const MATTER_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js';

    const PRINCIPLES = [
        { label: 'Production-Ready Architecture', targetId: 'philosophy-architecture', xPct: 0.18, yPct: 0.22 },
        { label: 'Performance Engineering', targetId: 'philosophy-performance', xPct: 0.80, yPct: 0.20 },
        { label: 'Security First', targetId: 'philosophy-security', xPct: 0.14, yPct: 0.48 },
        { label: 'Research & Innovation', targetId: 'philosophy-research', xPct: 0.84, yPct: 0.46 },
        { label: 'User-Centered Design', targetId: 'philosophy-design', xPct: 0.50, yPct: 0.12 },
        { label: 'Maintainable Code', targetId: 'philosophy-architecture', xPct: 0.24, yPct: 0.72 },
        { label: 'Scalable Systems', targetId: 'philosophy-architecture', xPct: 0.76, yPct: 0.72 }
    ];

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function initFoldText(section) {
        const targets = section.querySelectorAll('[data-fold-text]');
        targets.forEach((el) => {
            if (el.dataset.foldReady) return;
            el.dataset.foldReady = '1';

            const accentWords = (el.dataset.foldAccent || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
            const rawText = el.textContent.trim();
            const words = rawText.split(/\s+/);
            el.innerHTML = words
                .map((word, idx) => {
                    const isAccent = accentWords.includes(word.toLowerCase());
                    const cls = isAccent
                        ? 'fold-text-word text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500'
                        : 'fold-text-word';
                    return `<span class="fold-text-word-wrap"><span class="${cls}" style="--fold-delay:${idx * 65}ms">${word}</span></span>`;
                })
                .join(' ');
        });

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            targets.forEach((el) => el.classList.add('is-fold-visible'));
            return;
        }

        const io = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-fold-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15 }
        );
        targets.forEach((el) => io.observe(el));
    }

    function initCurvedLoop(section) {
        const tp1 = document.getElementById('mindset-curved-tp-1');
        const tp2 = document.getElementById('mindset-curved-tp-2');
        if (!tp1 || !tp2) return;

        if (prefersReducedMotion()) {
            tp1.setAttribute('startOffset', '0%');
            tp2.setAttribute('startOffset', '100%');
            return;
        }

        let offset = 0;
        let rafId = null;
        let isVisible = false;
        let lastTs = 0;

        function tick(ts) {
            if (!isVisible) {
                rafId = null;
                return;
            }
            if (!lastTs) lastTs = ts;
            const dt = Math.min(48, ts - lastTs);
            lastTs = ts;
            offset = (offset - dt * 0.009) % 100;
            tp1.setAttribute('startOffset', `${offset.toFixed(3)}%`);
            tp2.setAttribute('startOffset', `${(offset + 100).toFixed(3)}%`);
            rafId = requestAnimationFrame(tick);
        }

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver(
                (entries) => {
                    isVisible = Boolean(entries[0] && entries[0].isIntersecting);
                    if (isVisible && !rafId) {
                        lastTs = 0;
                        rafId = requestAnimationFrame(tick);
                    }
                },
                { rootMargin: '120px 0px' }
            );
            io.observe(section);
        } else {
            isVisible = true;
            rafId = requestAnimationFrame(tick);
        }
    }

    function loadMatterJs() {
        if (window.Matter) return Promise.resolve(window.Matter);
        return new Promise((resolve, reject) => {
            const existing = document.querySelector('script[data-matter-js]');
            if (existing) {
                existing.addEventListener('load', () => resolve(window.Matter));
                existing.addEventListener('error', reject);
                return;
            }
            const s = document.createElement('script');
            s.src = MATTER_CDN;
            s.async = true;
            s.dataset.matterJs = '1';
            s.onload = () => resolve(window.Matter);
            s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    function highlightPrincipleCard(targetId) {
        document.querySelectorAll('.mindset-card-highlighted').forEach((c) => {
            c.classList.remove('mindset-card-highlighted');
        });
        const card = document.getElementById(targetId);
        if (!card) return;
        card.classList.add('mindset-card-highlighted');
        const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
        card.scrollIntoView({ behavior, block: 'center' });
        if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '-1');
        card.focus({ preventScroll: true });
        setTimeout(() => {
            card.classList.remove('mindset-card-highlighted');
        }, 2800);
    }

    function initFolderFloat() {
        const stage = document.getElementById('folder-float-stage');
        const physicsLayer = document.getElementById('folder-float-physics');
        const trigger = document.getElementById('folder-float-trigger');
        if (!stage || !physicsLayer || !trigger) return;

        let isOpen = false;
        let closeTimer = null;
        let engine = null;
        let runner = null;
        let rafSync = null;
        let noteItems = [];

        // Render note DOM buttons
        physicsLayer.innerHTML = '';
        PRINCIPLES.forEach((p, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'folder-float-note';
            btn.textContent = p.label;
            btn.dataset.targetId = p.targetId;
            btn.setAttribute('aria-label', `Explore ${p.label}`);
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                setFolderOpen(false);
                highlightPrincipleCard(p.targetId);
            });
            physicsLayer.appendChild(btn);
            noteItems.push({ el: btn, spec: p, idx, body: null, constraint: null });
        });

        function setupMatter(Matter) {
            if (engine) return;
            const rect = physicsLayer.getBoundingClientRect();
            const w = Math.max(rect.width, 280);
            const h = Math.max(rect.height, 260);
            const originX = w / 2;
            const originY = h - 76;

            engine = Matter.Engine.create({ gravity: { x: 0, y: 0 } });
            runner = Matter.Runner.create();

            noteItems.forEach((item) => {
                const body = Matter.Bodies.rectangle(originX, originY, 130, 32, {
                    frictionAir: 0.12,
                    restitution: 0.45,
                    density: 0.001,
                    collisionFilter: { group: -1 }
                });
                const constraint = Matter.Constraint.create({
                    pointA: { x: originX, y: originY },
                    bodyB: body,
                    stiffness: 0.045,
                    damping: 0.14,
                    length: 0
                });
                Matter.World.add(engine.world, [body, constraint]);
                item.body = body;
                item.constraint = constraint;
            });

            Matter.Runner.run(runner, engine);

            function syncDom() {
                const r = physicsLayer.getBoundingClientRect();
                const curW = Math.max(r.width, 280);
                const curH = Math.max(r.height, 260);
                const cx = curW / 2;
                const cy = curH - 76;

                noteItems.forEach((item) => {
                    if (!item.body) return;
                    const halfW = (item.el.offsetWidth || 120) / 2 + 8;
                    const halfH = (item.el.offsetHeight || 30) / 2 + 6;
                    if (isOpen) {
                        const tx = Math.max(halfW, Math.min(curW - halfW, item.spec.xPct * curW));
                        const ty = Math.max(halfH, Math.min(curH - 96, item.spec.yPct * curH));
                        item.constraint.pointA.x = tx;
                        item.constraint.pointA.y = ty;
                    } else {
                        item.constraint.pointA.x = cx;
                        item.constraint.pointA.y = cy;
                    }
                    const x = item.body.position.x - item.el.offsetWidth / 2;
                    const y = item.body.position.y - item.el.offsetHeight / 2;
                    const deg = Math.max(-8, Math.min(8, item.body.angle * (180 / Math.PI)));
                    item.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${deg.toFixed(1)}deg)`;
                });

                rafSync = requestAnimationFrame(syncDom);
            }
            rafSync = requestAnimationFrame(syncDom);

            window.addEventListener('beforeunload', () => {
                if (rafSync) cancelAnimationFrame(rafSync);
                if (runner) Matter.Runner.stop(runner);
                if (engine) Matter.World.clear(engine.world, false);
            }, { once: true });
        }

        function applyStaticFallbackPositions() {
            const rect = physicsLayer.getBoundingClientRect();
            const curW = Math.max(rect.width, 280);
            const curH = Math.max(rect.height, 260);
            noteItems.forEach((item) => {
                const tx = isOpen ? item.spec.xPct * curW : curW / 2;
                const ty = isOpen ? item.spec.yPct * curH : curH - 76;
                const x = tx - item.el.offsetWidth / 2;
                const y = ty - item.el.offsetHeight / 2;
                item.el.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease';
                item.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
            });
        }

        function setFolderOpen(open) {
            isOpen = open;
            stage.classList.toggle('is-open', isOpen);
            trigger.setAttribute('aria-expanded', String(isOpen));
            if (!engine) {
                applyStaticFallbackPositions();
            } else if (isOpen && window.Matter) {
                noteItems.forEach((item, idx) => {
                    if (item.body) {
                        window.Matter.Body.setAngularVelocity(item.body, (idx % 2 === 0 ? 1 : -1) * 0.015);
                    }
                });
            }
        }

        const supportsHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        if (supportsHover) {
            stage.addEventListener('mouseenter', () => {
                clearTimeout(closeTimer);
                setFolderOpen(true);
            });
            stage.addEventListener('mouseleave', () => {
                closeTimer = setTimeout(() => setFolderOpen(false), 180);
            });
        }

        trigger.addEventListener('click', () => {
            setFolderOpen(!isOpen);
        });

        trigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFolderOpen(!isOpen);
            } else if (e.key === 'Escape' && isOpen) {
                setFolderOpen(false);
            }
        });

        loadMatterJs()
            .then((Matter) => {
                if (Matter) setupMatter(Matter);
            })
            .catch(() => {
                applyStaticFallbackPositions();
            });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const section = document.getElementById('engineering-philosophy');
        if (!section) return;

        initFoldText(section);
        initCurvedLoop(section);

        if ('IntersectionObserver' in window) {
            let folderInitialized = false;
            const io = new IntersectionObserver(
                (entries, obs) => {
                    if (entries[0] && entries[0].isIntersecting && !folderInitialized) {
                        folderInitialized = true;
                        initFolderFloat();
                        obs.disconnect();
                    }
                },
                { rootMargin: '250px 0px' }
            );
            io.observe(section);
        } else {
            initFolderFloat();
        }
    });
})();
