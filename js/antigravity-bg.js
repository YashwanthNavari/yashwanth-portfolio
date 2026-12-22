/**
 * antigravity-bg.js
 * Vanilla WebGL2 + GLSL implementation of the React Bits Antigravity particle background.
 * Supports ResizeObserver, IntersectionObserver, prefers-reduced-motion,
 * cursor magnet/ring attraction, autoAnimate idle motion, and clickRipple waves.
 */
(function () {
    'use strict';

    function hexToRgb(hex) {
        const clean = hex.replace('#', '');
        const num = parseInt(clean, 16);
        return [
            ((num >> 16) & 255) / 255,
            ((num >> 8) & 255) / 255,
            (num & 255) / 255
        ];
    }

    function initAntigravity(options) {
        const cfg = Object.assign({
            container: null,
            interactionTarget: null,
            colors: ['#2C64ED', '#F84240', '#FFD200'],
            colorMode: 'flow',
            count: 1000,
            magnetRadius: 18,
            ringRadius: 16,
            particleSize: 1,
            autoAnimate: true,
            clickRipple: true
        }, options || {});

        const container = typeof cfg.container === 'string'
            ? document.querySelector(cfg.container)
            : cfg.container;
        if (!container) return null;

        const target = (typeof cfg.interactionTarget === 'string'
            ? document.querySelector(cfg.interactionTarget)
            : cfg.interactionTarget) || container.parentElement || container;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isMobile = window.innerWidth < 768;
        const particleCount = isMobile ? Math.min(cfg.count, 420) : cfg.count;

        const canvas = document.createElement('canvas');
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        canvas.style.pointerEvents = 'none';
        container.innerHTML = '';
        container.appendChild(canvas);

        const gl = canvas.getContext('webgl2', {
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance'
        });

        if (!gl) {
            return initCanvas2DFallback(canvas, container, target, cfg, particleCount, reducedMotion);
        }

        const c0 = hexToRgb(cfg.colors[0] || '#2C64ED');
        const c1 = hexToRgb(cfg.colors[1] || '#F84240');
        const c2 = hexToRgb(cfg.colors[2] || '#FFD200');

        const vsSource = `#version 300 es
        precision highp float;

        in vec2 a_pos;
        in vec4 a_seed; // x: phase, y: speed, z: sizeVar, w: colorOffset

        uniform float u_time;
        uniform vec2 u_resolution;
        uniform vec2 u_mouse;
        uniform float u_magnetRadius;
        uniform float u_ringRadius;
        uniform float u_particleSize;
        uniform float u_dpr;
        uniform vec2 u_rippleOrigin;
        uniform float u_rippleAge;

        out float v_colorPhase;
        out float v_alpha;

        void main() {
            float aspect = u_resolution.x / max(u_resolution.y, 1.0);
            float t = u_time * (0.45 + a_seed.y * 0.55);

            // Ambient floating drift
            vec2 pos = a_pos;
            pos.x += sin(t + a_seed.x * 6.2831) * 0.035;
            pos.y += cos(t * 0.85 + a_seed.x * 12.566) * 0.035;

            // Aspect-corrected space for radial magnet & ring
            vec2 worldPos = vec2(pos.x * aspect, pos.y);
            vec2 worldMouse = vec2(u_mouse.x * aspect, u_mouse.y);

            vec2 diff = worldPos - worldMouse;
            float dist = length(diff);
            float magR = u_magnetRadius * 0.045;
            float ringR = u_ringRadius * 0.032;

            float highlight = 0.0;
            if (dist < magR && dist > 0.0001) {
                float pull = 1.0 - smoothstep(0.0, magR, dist);
                vec2 dir = diff / dist;
                float targetDist = mix(dist, ringR, pull * 0.62);
                // Subtle orbital swirl around ring
                float angle = pull * 0.38 * (a_seed.y > 0.5 ? 1.0 : -1.0);
                float cs = cos(angle);
                float sn = sin(angle);
                vec2 rotDir = vec2(dir.x * cs - dir.y * sn, dir.x * sn + dir.y * cs);
                worldPos = worldMouse + rotDir * targetDist;
                highlight = pull;
            }

            // Click ripple wave
            if (u_rippleAge >= 0.0 && u_rippleAge < 1.6) {
                vec2 worldRipple = vec2(u_rippleOrigin.x * aspect, u_rippleOrigin.y);
                vec2 rDiff = worldPos - worldRipple;
                float rDist = length(rDiff);
                float waveRadius = u_rippleAge * 1.45;
                float band = exp(-pow((rDist - waveRadius) * 6.5, 2.0));
                if (rDist > 0.0001) {
                    worldPos += (rDiff / rDist) * band * 0.09 * (1.0 - u_rippleAge / 1.6);
                    highlight = max(highlight, band * 0.85);
                }
            }

            vec2 clipPos = vec2(worldPos.x / max(aspect, 0.001), worldPos.y);
            gl_Position = vec4(clipPos, 0.0, 1.0);

            float basePx = (2.1 + a_seed.z * 2.2) * u_particleSize * u_dpr;
            gl_PointSize = basePx * (1.0 + highlight * 0.55);

            v_colorPhase = fract(a_seed.w + u_time * 0.06 + highlight * 0.15);
            v_alpha = 0.42 + a_seed.z * 0.38 + highlight * 0.2;
        }`;

        const fsSource = `#version 300 es
        precision highp float;

        in float v_colorPhase;
        in float v_alpha;

        uniform vec3 u_c0;
        uniform vec3 u_c1;
        uniform vec3 u_c2;

        out vec4 outColor;

        void main() {
            vec2 cxy = 2.0 * gl_PointCoord - 1.0;
            float r = dot(cxy, cxy);
            if (r > 1.0) discard;

            float soft = smoothstep(1.0, 0.18, r);

            vec3 col;
            float p = v_colorPhase * 3.0;
            if (p < 1.0) {
                col = mix(u_c0, u_c1, p);
            } else if (p < 2.0) {
                col = mix(u_c1, u_c2, p - 1.0);
            } else {
                col = mix(u_c2, u_c0, p - 2.0);
            }

            outColor = vec4(col, soft * v_alpha);
        }`;

        function compile(type, src) {
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
                console.warn('Antigravity shader error:', gl.getShaderInfoLog(s));
                gl.deleteShader(s);
                return null;
            }
            return s;
        }

        const vs = compile(gl.VERTEX_SHADER, vsSource);
        const fs = compile(gl.FRAGMENT_SHADER, fsSource);
        if (!vs || !fs) return null;

        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.warn('Antigravity link error:', gl.getProgramInfoLog(program));
            return null;
        }

        // Particle attributes
        const positions = new Float32Array(particleCount * 2);
        const seeds = new Float32Array(particleCount * 4);
        for (let i = 0; i < particleCount; i++) {
            positions[i * 2] = Math.random() * 2.1 - 1.05;
            positions[i * 2 + 1] = Math.random() * 2.1 - 1.05;
            seeds[i * 4] = Math.random();
            seeds[i * 4 + 1] = Math.random();
            seeds[i * 4 + 2] = Math.random();
            seeds[i * 4 + 3] = Math.random();
        }

        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);

        const posBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
        const aPosLoc = gl.getAttribLocation(program, 'a_pos');
        gl.enableVertexAttribArray(aPosLoc);
        gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

        const seedBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
        gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
        const aSeedLoc = gl.getAttribLocation(program, 'a_seed');
        gl.enableVertexAttribArray(aSeedLoc);
        gl.vertexAttribPointer(aSeedLoc, 4, gl.FLOAT, false, 0, 0);

        gl.useProgram(program);
        const uTime = gl.getUniformLocation(program, 'u_time');
        const uRes = gl.getUniformLocation(program, 'u_resolution');
        const uMouse = gl.getUniformLocation(program, 'u_mouse');
        const uMagR = gl.getUniformLocation(program, 'u_magnetRadius');
        const uRingR = gl.getUniformLocation(program, 'u_ringRadius');
        const uSize = gl.getUniformLocation(program, 'u_particleSize');
        const uDpr = gl.getUniformLocation(program, 'u_dpr');
        const uRippleOrigin = gl.getUniformLocation(program, 'u_rippleOrigin');
        const uRippleAge = gl.getUniformLocation(program, 'u_rippleAge');

        gl.uniform3fv(gl.getUniformLocation(program, 'u_c0'), c0);
        gl.uniform3fv(gl.getUniformLocation(program, 'u_c1'), c1);
        gl.uniform3fv(gl.getUniformLocation(program, 'u_c2'), c2);
        gl.uniform1f(uMagR, cfg.magnetRadius);
        gl.uniform1f(uRingR, cfg.ringRadius);
        gl.uniform1f(uSize, cfg.particleSize);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
            const w = Math.max(1, Math.floor(container.clientWidth * dpr));
            const h = Math.max(1, Math.floor(container.clientHeight * dpr));
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
                gl.viewport(0, 0, w, h);
            }
        }
        resize();

        const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
        if (ro) ro.observe(container);
        else window.addEventListener('resize', resize);

        let pointerX = 0;
        let pointerY = 0;
        let smoothX = 0;
        let smoothY = 0;
        let pointerActive = false;
        let lastPointerTime = 0;
        let rippleX = 0;
        let rippleY = 0;
        let rippleStart = -10;

        target.addEventListener('pointermove', (e) => {
            const rect = container.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
            pointerActive = true;
            lastPointerTime = performance.now();
        }, { passive: true });

        target.addEventListener('pointerleave', () => {
            pointerActive = false;
        }, { passive: true });

        if (cfg.clickRipple) {
            target.addEventListener('pointerdown', (e) => {
                const rect = container.getBoundingClientRect();
                if (!rect.width || !rect.height) return;
                rippleX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                rippleY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
                rippleStart = performance.now() * 0.001;
            }, { passive: true });
        }

        let inView = true;
        let rafId = null;
        const startTime = performance.now() * 0.001;

        function render(nowMs) {
            const now = nowMs * 0.001;
            const elapsed = now - startTime;

            if (!pointerActive || (nowMs - lastPointerTime > 3000)) {
                if (cfg.autoAnimate) {
                    pointerX = Math.sin(elapsed * 0.55) * 0.42;
                    pointerY = Math.sin(elapsed * 0.9) * 0.28;
                }
            }

            smoothX += (pointerX - smoothX) * 0.08;
            smoothY += (pointerY - smoothY) * 0.08;

            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);

            gl.uniform1f(uTime, elapsed);
            gl.uniform2f(uRes, canvas.width, canvas.height);
            gl.uniform2f(uMouse, smoothX, smoothY);
            gl.uniform1f(uDpr, dpr);
            gl.uniform2f(uRippleOrigin, rippleX, rippleY);
            gl.uniform1f(uRippleAge, rippleStart > 0 ? (now - rippleStart) : -1.0);

            gl.bindVertexArray(vao);
            gl.drawArrays(gl.POINTS, 0, particleCount);

            if (!reducedMotion && inView && !document.hidden) {
                rafId = requestAnimationFrame(render);
            } else {
                rafId = null;
            }
        }

        function startLoop() {
            if (reducedMotion) {
                render(performance.now());
                return;
            }
            if (rafId === null && inView && !document.hidden) {
                rafId = requestAnimationFrame(render);
            }
        }

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                inView = entries[0] ? entries[0].isIntersecting : true;
                if (inView) startLoop();
                else if (rafId !== null) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            }, { threshold: 0.05 });
            io.observe(container);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden && rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            } else if (!document.hidden && inView) {
                startLoop();
            }
        });

        startLoop();
        return { gl, canvas };
    }

    function initCanvas2DFallback(canvas, container, target, cfg, count, reducedMotion) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        const pts = Array.from({ length: Math.min(count, 350) }, () => ({
            x: Math.random(),
            y: Math.random(),
            vx: (Math.random() - 0.5) * 0.0006,
            vy: (Math.random() - 0.5) * 0.0006,
            color: cfg.colors[Math.floor(Math.random() * cfg.colors.length)],
            r: 1.4 + Math.random() * 1.4
        }));
        function resize() {
            canvas.width = container.clientWidth || 1;
            canvas.height = container.clientHeight || 1;
        }
        resize();
        window.addEventListener('resize', resize);
        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            pts.forEach((p) => {
                p.x = (p.x + p.vx + 1) % 1;
                p.y = (p.y + p.vy + 1) % 1;
                ctx.globalAlpha = 0.7;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x * canvas.width, p.y * canvas.height, p.r, 0, Math.PI * 2);
                ctx.fill();
            });
            if (!reducedMotion) requestAnimationFrame(draw);
        }
        draw();
        return { canvas };
    }

    window.initAntigravity = initAntigravity;
})();
