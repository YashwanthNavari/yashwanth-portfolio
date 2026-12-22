/**
 * lanyard-react-mount.js
 * Code-split dynamic import loader for the React Bits Lanyard.
 * Defers downloading React, ReactDOM, and Three.js until #about-lanyard
 * approaches the viewport (IntersectionObserver) or the user interacts with it.
 */
(function () {
    'use strict';

    async function loadAndMount(target) {
        if (!target || target.dataset.reactMounted === 'true') return;
        target.dataset.reactMounted = 'true';

        try {
            const [{ default: React }, { createRoot }, { default: Lanyard }] = await Promise.all([
                import('react'),
                import('react-dom/client'),
                import('./Lanyard.js')
            ]);

            const root = createRoot(target);
            root.render(
                React.createElement(Lanyard, {
                    frontImage: 'images/lanyard/card-front.webp',
                    backImage: 'images/lanyard/card-back.webp',
                    strapImage: 'images/lanyard/band.png',
                    orientation: 'portrait',
                    finish: 'glossy',
                    metal: 'silver',
                    interactive: true,
                    intro: true,
                    gravity: 1,
                    damping: 0.58,
                    elasticity: 0.48,
                    breeze: 0.22,
                    size: 0.68,
                    anchor: 'center'
                })
            );
        } catch (err) {
            console.warn('Dynamic Lanyard mount failed, using static fallback:', err);
            target.innerHTML =
                '<div class="about-lanyard flex items-center justify-center p-6">' +
                '<img src="images/lanyard/card-front.webp" alt="Navari Yashwanth Reddy ID Card" loading="lazy" decoding="async" class="max-h-full rounded-2xl shadow-xl object-contain" />' +
                '</div>';
        }
    }

    function init() {
        const target = document.getElementById('about-lanyard');
        if (!target) return;

        // Lightweight dark charcoal placeholder matching .about-lanyard
        if (!target.hasChildNodes()) {
            target.innerHTML =
                '<div class="about-lanyard flex items-center justify-center">' +
                '<span class="text-xs font-mono text-slate-400">Loading 3D ID Card...</span>' +
                '</div>';
        }

        const trigger = () => loadAndMount(target);
        target.addEventListener('pointerenter', trigger, { once: true, passive: true });
        target.addEventListener('pointerdown', trigger, { once: true, passive: true });

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver(
                (entries) => {
                    if (entries[0] && entries[0].isIntersecting) {
                        io.disconnect();
                        trigger();
                    }
                },
                { rootMargin: '250px 0px' }
            );
            io.observe(target);
        } else {
            trigger();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
