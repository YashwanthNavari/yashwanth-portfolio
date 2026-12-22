/**
 * Minimal Animated Dot Matrix Background
 * Uniform circular dot grid with slow diagonal wave + subtle radial pulse.
 * Fixed grid positions, smooth GPU-friendly 2D canvas rendering,
 * respects prefers-reduced-motion and tab visibility.
 */
(function () {
    const canvas = document.getElementById('dot-matrix-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots = [];
    let rafId = null;
    let isPaused = document.hidden;
    let startTime = performance.now();
    let resizeTimer = null;

    // Color helpers (RGB tuples for smooth interpolation)
    const LIGHT_BASE_A = [217, 222, 231]; // #D9DEE7
    const LIGHT_BASE_B = [200, 210, 223]; // #C8D2DF
    const LIGHT_WAVE_BLUE = [96, 165, 250]; // Soft blue (#60A5FA)
    const LIGHT_PEAK_CYAN = [20, 184, 166]; // Subtle cyan/teal (#14B8A6)

    const DARK_BASE_A = [51, 65, 85];     // #334155
    const DARK_BASE_B = [71, 85, 105];    // #475569
    const DARK_WAVE_BLUE = [56, 189, 248]; // #38BDF8
    const DARK_PEAK_CYAN = [45, 212, 191]; // #2DD4BF

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function lerpColor(c1, c2, t) {
        return [
            Math.round(lerp(c1[0], c2[0], t)),
            Math.round(lerp(c1[1], c2[1], t)),
            Math.round(lerp(c1[2], c2[2], t))
        ];
    }

    function buildGrid() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const isMobile = width < 640;
        const spacing = isMobile ? 52 : 45; // 42-48px on desktop/tablet
        const baseRadius = isMobile ? 2.8 : 3.3; // ~3-4px

        const cols = Math.ceil(width / spacing) + 1;
        const rows = Math.ceil(height / spacing) + 1;
        const offsetX = (width - (cols - 1) * spacing) * 0.5;
        const offsetY = (height - (rows - 1) * spacing) * 0.5;

        dots = [];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const x = offsetX + c * spacing;
                const y = offsetY + r * spacing;
                // Subtle alternating secondary grey tone
                const alt = ((r + c) % 2 === 0) ? 0 : 1;
                dots.push({ x, y, r, c, alt, baseRadius });
            }
        }
    }

    function renderFrame(now) {
        ctx.clearRect(0, 0, width, height);

        const isDark = document.documentElement.classList.contains('dark');
        const baseA = isDark ? DARK_BASE_A : LIGHT_BASE_A;
        const baseB = isDark ? DARK_BASE_B : LIGHT_BASE_B;
        const waveBlue = isDark ? DARK_WAVE_BLUE : LIGHT_WAVE_BLUE;
        const peakCyan = isDark ? DARK_PEAK_CYAN : LIGHT_PEAK_CYAN;

        const elapsed = prefersReducedMotion ? 0 : (now - startTime) * 0.001;
        const isMobile = width < 640;

        // Moving radial wave center (gentle figure-eight / orbit around center)
        const centerX = width * 0.5 + Math.cos(elapsed * 0.28) * (width * 0.18);
        const centerY = height * 0.45 + Math.sin(elapsed * 0.22) * (height * 0.16);
        const maxDist = Math.hypot(width, height) * 0.45 || 1;

        for (let i = 0; i < dots.length; i++) {
            const dot = dots[i];
            let intensity = 0;

            if (!prefersReducedMotion) {
                // 1. Slow diagonal wave
                const diagCoord = (dot.x * 0.72 + dot.y * 0.68) * 0.0065;
                const diagWave = 0.5 + 0.5 * Math.sin(diagCoord - elapsed * 1.15);
                const smoothDiag = Math.pow(diagWave, 3.2);

                // 2. Subtle radial pulse from moving wave center
                const dx = dot.x - centerX;
                const dy = dot.y - centerY;
                const dist = Math.hypot(dx, dy);
                const radialFalloff = Math.max(0, 1 - dist / maxDist);
                const radialRipple = 0.5 + 0.5 * Math.sin(dist * 0.014 - elapsed * 1.5);
                const smoothRadial = isMobile
                    ? radialFalloff * 0.35
                    : radialFalloff * Math.pow(radialRipple, 2.2) * 0.65;

                // Combined smooth intensity [0..1]
                intensity = Math.min(1, smoothDiag * 0.65 + smoothRadial * 0.6);
            }

            const baseColor = dot.alt === 0 ? baseA : baseB;
            let rgb;
            if (intensity < 0.6) {
                rgb = lerpColor(baseColor, waveBlue, intensity / 0.6);
            } else {
                rgb = lerpColor(waveBlue, peakCyan, (intensity - 0.6) / 0.4);
            }

            const baseOpacity = isDark ? 0.38 : 0.50; // 0.45-0.65 in light mode
            const opacity = baseOpacity + intensity * (isDark ? 0.42 : 0.38);
            const radius = dot.baseRadius + intensity * (isMobile ? 1.2 : 1.7);

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${opacity.toFixed(3)})`;
            ctx.fill();
        }
    }

    function loop(now) {
        if (isPaused || prefersReducedMotion) {
            rafId = null;
            return;
        }
        renderFrame(now);
        rafId = requestAnimationFrame(loop);
    }

    function start() {
        if (prefersReducedMotion) {
            renderFrame(performance.now());
            return;
        }
        if (!rafId && !isPaused) {
            rafId = requestAnimationFrame(loop);
        }
    }

    function stop() {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            buildGrid();
            if (prefersReducedMotion) {
                renderFrame(performance.now());
            }
        }, 120);
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
        isPaused = document.hidden;
        if (isPaused) {
            stop();
        } else {
            start();
        }
    });

    if (typeof reducedMotionQuery.addEventListener === 'function') {
        reducedMotionQuery.addEventListener('change', (e) => {
            prefersReducedMotion = e.matches;
            if (prefersReducedMotion) {
                stop();
                renderFrame(performance.now());
            } else {
                start();
            }
        });
    }

    buildGrid();
    start();
})();
