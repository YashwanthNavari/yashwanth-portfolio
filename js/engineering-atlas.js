/**
 * engineering-atlas.js
 * THE ENGINEERING SKILL TREE
 * Dark cinematic SVG-based radial branching progression tree + RPG Progression + Project Trace
 * Backed by verified portfolio & repository data in window.ATLAS_DATA.
 */
(function () {
    'use strict';

    const SVG_NS = 'http://www.w3.org/2000/svg';

    function el(tag, attrs, children) {
        const node = document.createElementNS(SVG_NS, tag);
        if (attrs) {
            Object.entries(attrs).forEach(([k, v]) => {
                if (v !== undefined && v !== null) node.setAttribute(k, String(v));
            });
        }
        if (children) {
            children.forEach((c) => c && node.appendChild(c));
        }
        return node;
    }

    function hexPoints(cx, cy, r) {
        const pts = [];
        for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i - Math.PI / 6;
            pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
        }
        return pts.join(' ');
    }

    function diamondPoints(cx, cy, r) {
        return `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`;
    }

    function curvedPath(x1, y1, x2, y2) {
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const cx = mx - dy * 0.14;
        const cy = my + dx * 0.14;
        return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }

    function initSkillTree() {
        const root = document.getElementById('engineering-skill-tree');
        const data = window.ATLAS_DATA;
        if (!root || !data || root.dataset.treeMounted === 'true') return;
        root.dataset.treeMounted = 'true';

        // Build radial branching tree coordinates in 1400 x 960 SVG coordinate space (center 700, 480)
        const CX = 700;
        const CY = 480;
        const nodes = new Map();
        const edges = [];

        nodes.set(data.identity.id, {
            id: data.identity.id,
            kind: 'identity',
            label: 'YASHWANTH REDDY',
            subtitle: 'SOFTWARE ENGINEER',
            desc: data.identity.desc,
            color: '#C89B54',
            x: CX,
            y: CY,
            r: 44
        });

        const domCount = data.domains.length;
        const domainTechMap = new Map();
        data.technologies.forEach((t) => {
            if (!domainTechMap.has(t.domain)) domainTechMap.set(t.domain, []);
            domainTechMap.get(t.domain).push(t);
        });

        // 8 Engineering Branches extending outward in hierarchical tiers
        data.domains.forEach((d, idx) => {
            const baseAngle = (idx / domCount) * Math.PI * 2 - Math.PI / 2;
            const domR = 195;
            const dx = CX + Math.cos(baseAngle) * domR;
            const dy = CY + Math.sin(baseAngle) * domR;

            nodes.set(d.id, {
                id: d.id,
                kind: 'domain',
                domIdx: idx,
                label: d.short,
                fullLabel: d.label,
                desc: d.description,
                color: d.color,
                angle: baseAngle,
                x: dx,
                y: dy,
                r: 26
            });
            edges.push({ from: data.identity.id, to: d.id, color: d.color });

            // Tier 1 & Tier 2 Technology Nodes branching from each Domain
            const techs = domainTechMap.get(d.id) || [];
            techs.forEach((t, ti) => {
                const tier = ti < 3 ? 1 : 2;
                const tierR = tier === 1 ? 320 : 415;
                const groupCount = tier === 1 ? Math.min(3, techs.length) : Math.max(1, techs.length - 3);
                const idxInTier = tier === 1 ? ti : ti - 3;
                const spread = (idxInTier - (groupCount - 1) / 2) * (tier === 1 ? 0.22 : 0.19);
                const a = baseAngle + spread;
                const tx = CX + Math.cos(a) * tierR;
                const ty = CY + Math.sin(a) * tierR;

                nodes.set(t.id, {
                    id: t.id,
                    kind: 'tech',
                    label: t.label,
                    domain: d.id,
                    status: t.status,
                    desc: t.desc,
                    color: d.color,
                    x: tx,
                    y: ty,
                    r: t.status === 'MASTERED' ? 14 : 11
                });

                if (tier === 1) {
                    edges.push({ from: d.id, to: t.id, color: d.color });
                } else {
                    const parentTech = techs[idxInTier % Math.min(3, techs.length)];
                    edges.push({ from: parentTech ? parentTech.id : d.id, to: t.id, color: d.color });
                }
            });
        });

        // Featured Project Nodes on outer branch tips
        const showcaseProjects = data.projects.slice(0, 8);
        showcaseProjects.forEach((p, idx) => {
            const dom = nodes.get(p.domain);
            const baseA = dom ? dom.angle : (idx / showcaseProjects.length) * Math.PI * 2;
            const a = baseA + 0.08;
            const px = CX + Math.cos(a) * 472;
            const py = CY + Math.sin(a) * 452;

            nodes.set(p.id, {
                id: p.id,
                kind: 'project',
                label: p.title,
                repo: p.repo,
                domain: p.domain,
                desc: p.desc,
                tech: p.tech,
                color: '#C89B54',
                x: px,
                y: py,
                r: 15
            });

            // Connect project to its domain and primary technologies
            edges.push({ from: p.domain, to: p.id, color: '#C89B54', isProjectEdge: true });
            p.tech.slice(0, 3).forEach((tid) => {
                if (nodes.has(tid)) {
                    edges.push({ from: tid, to: p.id, color: '#C89B54', isProjectEdge: true });
                }
            });
        });

        // Build adjacency
        const adj = new Map();
        const addAdj = (a, b) => {
            if (!adj.has(a)) adj.set(a, new Set());
            if (!adj.has(b)) adj.set(b, new Set());
            adj.get(a).add(b);
            adj.get(b).add(a);
        };
        edges.forEach((e) => addAdj(e.from, e.to));

        // State
        let currentMode = 'tree'; // tree | progression | trace
        let selectedId = 'tech-python';
        let activePathwayId = null;
        let activeProjectId = 'proj-surface-ai';
        let activeDomainId = data.domains[0].id;
        let mobileDomainFilter = 'all';

        // ViewBox pan/zoom
        let vbX = 0;
        let vbY = 0;
        let vbW = 1400;
        let vbH = 960;

        // DOM references
        const modeBtns = root.querySelectorAll('[data-tree-mode]');
        const pathwayWrap = root.querySelector('#tree-pathways');
        const searchInput = root.querySelector('#tree-search-input');
        const searchResults = root.querySelector('#tree-search-results');

        const viewTree = root.querySelector('#tree-view-radial');
        const viewProg = root.querySelector('#tree-view-progression');
        const viewTrace = root.querySelector('#tree-view-trace');
        const svgEl = root.querySelector('#skill-tree-svg');
        const inspectorEl = root.querySelector('#tree-inspector');
        const footerStats = root.querySelector('#tree-footer-stats');
        const mobileExplorer = root.querySelector('#tree-mobile-explorer');

        function getProjectsForTech(techId) {
            return data.projects.filter((p) => p.tech.includes(techId));
        }

        function getTechsForDomain(domId) {
            return data.technologies.filter((t) => t.domain === domId);
        }

        function getProjectsForDomain(domId) {
            const techIds = new Set(getTechsForDomain(domId).map((t) => t.id));
            return data.projects.filter((p) => p.domain === domId || p.tech.some((tid) => techIds.has(tid)));
        }

        function getHighlightedSet() {
            if (activePathwayId) {
                const pw = data.pathways.find((p) => p.id === activePathwayId);
                if (pw) {
                    const s = new Set(pw.nodes);
                    s.add(data.identity.id);
                    return s;
                }
            }
            if (currentMode === 'trace' && activeProjectId) {
                const proj = data.projects.find((p) => p.id === activeProjectId);
                if (proj) {
                    const s = new Set([data.identity.id, proj.id, proj.domain, ...proj.tech]);
                    proj.tech.forEach((tid) => {
                        const t = nodes.get(tid);
                        if (t && t.domain) s.add(t.domain);
                    });
                    return s;
                }
            }
            if (selectedId) {
                const s = new Set([selectedId]);
                const n = nodes.get(selectedId);
                if (n && n.kind === 'domain') {
                    s.add(data.identity.id);
                    getTechsForDomain(n.id).forEach((t) => s.add(t.id));
                    getProjectsForDomain(n.id).forEach((p) => s.add(p.id));
                } else if (n && n.kind === 'tech') {
                    s.add(n.domain);
                    getProjectsForTech(n.id).forEach((p) => {
                        s.add(p.id);
                        p.tech.forEach((tid) => s.add(tid));
                    });
                } else if (n && n.kind === 'project') {
                    s.add(n.domain);
                    (n.tech || []).forEach((tid) => s.add(tid));
                } else {
                    const nb = adj.get(selectedId);
                    if (nb) nb.forEach((x) => s.add(x));
                }
                return s;
            }
            return null;
        }

        // Render SVG Radial Skill Tree
        let edgeEls = [];
        let nodeEls = new Map();

        function buildSvgTree() {
            if (!svgEl) return;
            svgEl.innerHTML = '';
            edgeEls = [];
            nodeEls.clear();

            const defs = el('defs', {}, [
                el('clipPath', { id: 'treeAvatarClip' }, [
                    el('circle', { cx: CX, cy: CY, r: 34 })
                ]),
                el('radialGradient', { id: 'treeCenterGlow' }, [
                    el('stop', { offset: '0%', 'stop-color': 'rgba(200,155,84,0.35)' }),
                    el('stop', { offset: '100%', 'stop-color': 'rgba(200,155,84,0)' })
                ])
            ]);
            svgEl.appendChild(defs);

            // Subtle concentric architecture rings
            [195, 320, 420].forEach((r) => {
                svgEl.appendChild(el('circle', {
                    cx: CX,
                    cy: CY,
                    r,
                    fill: 'none',
                    stroke: 'rgba(200, 155, 84, 0.08)',
                    'stroke-dasharray': '4 8'
                }));
            });

            svgEl.appendChild(el('circle', { cx: CX, cy: CY, r: 95, fill: 'url(#treeCenterGlow)' }));

            // Edges layer
            const edgeLayer = el('g', { id: 'tree-edges-layer' });
            edges.forEach((e, idx) => {
                const n1 = nodes.get(e.from);
                const n2 = nodes.get(e.to);
                if (!n1 || !n2) return;
                const dStr = curvedPath(n1.x, n1.y, n2.x, n2.y);
                const pathEl = el('path', {
                    id: `tree-edge-${idx}`,
                    d: dStr,
                    class: 'tree-edge',
                    'data-from': e.from,
                    'data-to': e.to,
                    'data-color': e.color || '#C89B54'
                });
                edgeLayer.appendChild(pathEl);
                edgeEls.push({ id: `tree-edge-${idx}`, d: dStr, el: pathEl, from: e.from, to: e.to, color: e.color || '#C89B54' });
            });
            svgEl.appendChild(edgeLayer);

            // Travelling energy pulses layer (reusable, populated only for active lit paths)
            svgEl.appendChild(el('g', { id: 'tree-energy-layer', 'pointer-events': 'none' }));

            // Nodes layer
            const nodeLayer = el('g', { id: 'tree-nodes-layer' });
            nodes.forEach((n) => {
                const g = el('g', {
                    class: 'tree-node',
                    tabindex: '0',
                    role: 'button',
                    'aria-label': `${n.label} (${n.kind})`,
                    'data-node-id': n.id
                });

                if (n.kind === 'identity') {
                    g.appendChild(el('circle', {
                        cx: n.x, cy: n.y, r: n.r + 16,
                        fill: 'rgba(200, 155, 84, 0.12)',
                        class: 'tree-center-halo'
                    }));
                    g.appendChild(el('circle', {
                        cx: n.x, cy: n.y, r: n.r + 9,
                        fill: 'none', stroke: '#C89B54', 'stroke-width': 1.5, 'stroke-dasharray': '6 5',
                        class: 'tree-center-orbit-ring'
                    }));
                    // Orbiting particles around central identity
                    const orbitGroup = el('g', { class: 'tree-center-orbit-dots' });
                    [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((oa) => {
                        orbitGroup.appendChild(el('circle', {
                            cx: (n.x + (n.r + 9) * Math.cos(oa)).toFixed(1),
                            cy: (n.y + (n.r + 9) * Math.sin(oa)).toFixed(1),
                            r: 2.6,
                            fill: '#FDE68A'
                        }));
                    });
                    g.appendChild(orbitGroup);
                    g.appendChild(el('circle', {
                        cx: n.x, cy: n.y, r: n.r,
                        fill: '#14161D', stroke: '#C89B54', 'stroke-width': 2.5,
                        class: 'tree-node-shape'
                    }));
                    g.appendChild(el('image', {
                        href: 'images/avatar_circle.webp',
                        x: n.x - 34, y: n.y - 34, width: 68, height: 68,
                        'clip-path': 'url(#treeAvatarClip)',
                        preserveAspectRatio: 'xMidYMid slice'
                    }));
                    const titleTxt = el('text', {
                        x: n.x, y: n.y + n.r + 22,
                        'text-anchor': 'middle', fill: '#F5F1E9',
                        'font-family': 'Outfit, sans-serif', 'font-size': '13', 'font-weight': '800', 'letter-spacing': '1.2'
                    });
                    titleTxt.textContent = n.label;
                    const subTxt = el('text', {
                        x: n.x, y: n.y + n.r + 37,
                        'text-anchor': 'middle', fill: '#C89B54',
                        'font-family': 'Inter, sans-serif', 'font-size': '10', 'font-weight': '700', 'letter-spacing': '2'
                    });
                    subTxt.textContent = n.subtitle;
                    g.appendChild(titleTxt);
                    g.appendChild(subTxt);
                } else if (n.kind === 'domain') {
                    g.style.setProperty('--dom-idx', String(n.domIdx || 0));
                    g.appendChild(el('circle', {
                        cx: n.x, cy: n.y, r: n.r + 8,
                        fill: n.color, opacity: '0.2',
                        class: 'tree-node-halo'
                    }));
                    g.appendChild(el('polygon', {
                        points: hexPoints(n.x, n.y, n.r),
                        fill: 'rgba(20, 22, 29, 0.88)',
                        stroke: n.color,
                        'stroke-width': 2.4,
                        class: 'tree-node-shape tree-domain-breathe'
                    }));
                    const codeTxt = el('text', {
                        x: n.x, y: n.y + 4,
                        'text-anchor': 'middle', fill: '#F5F1E9',
                        'font-family': 'Outfit, sans-serif', 'font-size': '10', 'font-weight': '800'
                    });
                    codeTxt.textContent = n.label.slice(0, 3).toUpperCase();
                    const lbl = el('text', {
                        x: n.x, y: n.y + n.r + 16,
                        'text-anchor': 'middle', fill: '#F5F1E9',
                        'font-family': 'Outfit, sans-serif', 'font-size': '11.5', 'font-weight': '800'
                    });
                    lbl.textContent = n.label;
                    g.appendChild(codeTxt);
                    g.appendChild(lbl);
                } else if (n.kind === 'project') {
                    g.appendChild(el('circle', {
                        cx: n.x, cy: n.y, r: n.r + 6,
                        fill: '#C89B54', opacity: '0.22',
                        class: 'tree-node-halo'
                    }));
                    g.appendChild(el('polygon', {
                        points: diamondPoints(n.x, n.y, n.r),
                        fill: 'rgba(35, 29, 22, 0.92)',
                        stroke: '#C89B54',
                        'stroke-width': 2,
                        class: 'tree-node-shape'
                    }));
                    const lbl = el('text', {
                        x: n.x, y: n.y + n.r + 14,
                        'text-anchor': 'middle', fill: '#FDE68A',
                        'font-family': 'Outfit, sans-serif', 'font-size': '10.5', 'font-weight': '700'
                    });
                    lbl.textContent = n.label;
                    g.appendChild(lbl);
                } else {
                    const strokeCol = n.status === 'MASTERED' ? '#34D399' : n.status === 'EXPLORING' ? '#7DD3FC' : n.color;
                    g.appendChild(el('circle', {
                        cx: n.x, cy: n.y, r: n.r + 6,
                        fill: strokeCol, opacity: '0.22',
                        class: 'tree-node-halo'
                    }));
                    g.appendChild(el('circle', {
                        cx: n.x, cy: n.y, r: n.r,
                        fill: 'rgba(21, 24, 33, 0.9)',
                        stroke: strokeCol,
                        'stroke-width': 2,
                        'stroke-dasharray': n.status === 'EXPLORING' ? '3 2' : null,
                        class: 'tree-node-shape'
                    }));
                    const lbl = el('text', {
                        x: n.x, y: n.y + n.r + 13,
                        'text-anchor': 'middle', fill: '#D6D3D1',
                        'font-family': 'Inter, sans-serif', 'font-size': '10', 'font-weight': '600'
                    });
                    lbl.textContent = n.label;
                    g.appendChild(lbl);
                }

                g.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    activePathwayId = null;
                    if (pathwayWrap) pathwayWrap.querySelectorAll('[data-pathway]').forEach((b) => b.classList.remove('is-active'));
                    selectNode(n.id);
                });
                g.addEventListener('keydown', (ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        selectNode(n.id);
                    }
                });

                nodeLayer.appendChild(g);
                nodeEls.set(n.id, g);
            });
            svgEl.appendChild(nodeLayer);
            applyViewBox();
        }

        function applyViewBox() {
            if (svgEl) svgEl.setAttribute('viewBox', `${vbX.toFixed(1)} ${vbY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`);
        }

        function refreshHighlights() {
            const hi = getHighlightedSet();
            const litEdges = [];
            edgeEls.forEach((edge) => {
                const lit = !hi || (hi.has(edge.from) && hi.has(edge.to));
                edge.el.classList.toggle('is-lit', Boolean(hi && lit));
                edge.el.classList.toggle('is-dimmed', Boolean(hi && !lit));
                edge.el.style.stroke = (hi && lit) ? edge.color : '';
                if (hi && lit) litEdges.push(edge);
            });
            nodeEls.forEach((g, id) => {
                const lit = !hi || hi.has(id);
                g.classList.toggle('is-selected', id === selectedId);
                g.classList.toggle('is-dimmed', Boolean(hi && !lit));
            });

            // Render reusable SVG <animateMotion> energy pulses along lit paths
            const energyLayer = svgEl ? svgEl.querySelector('#tree-energy-layer') : null;
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (energyLayer) {
                energyLayer.innerHTML = '';
                if (!reducedMotion && litEdges.length) {
                    litEdges.slice(0, 14).forEach((edge, idx) => {
                        const dur = (2.1 + (idx % 4) * 0.45).toFixed(2) + 's';
                        const begin = ((idx % 5) * 0.28).toFixed(2) + 's';
                        const pulse = el('circle', {
                            r: idx % 2 === 0 ? '3.4' : '2.6',
                            fill: '#FDE68A',
                            opacity: '0.92'
                        });
                        const motion = el('animateMotion', {
                            dur,
                            begin,
                            repeatCount: 'indefinite',
                            path: edge.d
                        });
                        pulse.appendChild(motion);
                        energyLayer.appendChild(pulse);
                    });
                }
            }
        }

        // SVG Pan & Zoom
        if (svgEl) {
            let isPanning = false;
            let panStartX = 0;
            let panStartY = 0;
            svgEl.addEventListener('pointerdown', (e) => {
                if (e.target.closest('.tree-node')) return;
                isPanning = true;
                panStartX = e.clientX;
                panStartY = e.clientY;
                svgEl.classList.add('is-panning');
            });
            window.addEventListener('pointermove', (e) => {
                if (!isPanning) return;
                const rect = svgEl.getBoundingClientRect();
                const scaleX = vbW / Math.max(1, rect.width);
                const scaleY = vbH / Math.max(1, rect.height);
                vbX -= (e.clientX - panStartX) * scaleX;
                vbY -= (e.clientY - panStartY) * scaleY;
                panStartX = e.clientX;
                panStartY = e.clientY;
                applyViewBox();
            }, { passive: true });
            window.addEventListener('pointerup', () => {
                isPanning = false;
                svgEl.classList.remove('is-panning');
            });
            svgEl.addEventListener('wheel', (e) => {
                e.preventDefault();
                const factor = e.deltaY < 0 ? 0.9 : 1.1;
                const nw = Math.max(600, Math.min(2100, vbW * factor));
                const nh = Math.max(410, Math.min(1440, vbH * factor));
                vbX += (vbW - nw) / 2;
                vbY += (vbH - nh) / 2;
                vbW = nw;
                vbH = nh;
                applyViewBox();
            }, { passive: false });

            const zin = root.querySelector('#tree-zoom-in');
            const zout = root.querySelector('#tree-zoom-out');
            const zrst = root.querySelector('#tree-zoom-reset');
            if (zin) zin.addEventListener('click', () => {
                const nw = Math.max(600, vbW * 0.85);
                const nh = Math.max(410, vbH * 0.85);
                vbX += (vbW - nw) / 2; vbY += (vbH - nh) / 2; vbW = nw; vbH = nh; applyViewBox();
            });
            if (zout) zout.addEventListener('click', () => {
                const nw = Math.min(2100, vbW * 1.18);
                const nh = Math.min(1440, vbH * 1.18);
                vbX += (vbW - nw) / 2; vbY += (vbH - nh) / 2; vbW = nw; vbH = nh; applyViewBox();
            });
            if (zrst) zrst.addEventListener('click', () => {
                vbX = 0; vbY = 0; vbW = 1400; vbH = 960; applyViewBox();
            });
        }

        // Render Contextual Node Inspector
        function renderInspector(nodeId) {
            if (!inspectorEl) return;
            const node = nodes.get(nodeId) || data.projects.find((p) => p.id === nodeId);
            if (!node) return;

            if (node.kind === 'identity') {
                inspectorEl.innerHTML = `
                    <div class="space-y-4">
                        <span class="tree-status-badge tree-status-MASTERED">Central Identity</span>
                        <div>
                            <h3 class="text-2xl font-black text-[#F5F1E9] font-display">${node.label}</h3>
                            <p class="text-xs font-bold uppercase tracking-widest text-[#C89B54] mt-0.5">${node.subtitle}</p>
                            <p class="text-xs sm:text-sm text-stone-300 mt-2.5 leading-relaxed">${node.desc}</p>
                        </div>
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-stone-400 block mb-2">8 Engineering Branches</span>
                            <div class="flex flex-wrap gap-1.5">
                                ${data.domains.map((d) => `
                                    <button type="button" data-jump-node="${d.id}" class="px-2.5 py-1 rounded-lg bg-white/5 border border-amber-500/25 text-xs font-bold text-stone-200 hover:border-[#C89B54] cursor-pointer">${d.short}</button>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                `;
            } else if (node.kind === 'domain') {
                const techs = getTechsForDomain(node.id);
                const projs = getProjectsForDomain(node.id).slice(0, 5);
                inspectorEl.innerHTML = `
                    <div class="space-y-4">
                        <span class="tree-status-badge tree-status-CONNECTED">Engineering Branch</span>
                        <div>
                            <h3 class="text-xl font-black text-[#F5F1E9] font-display">${node.fullLabel || node.label}</h3>
                            <p class="text-xs sm:text-sm text-stone-300 mt-1.5 leading-relaxed">${node.desc}</p>
                        </div>
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-stone-400 block mb-2">Technologies (${techs.length})</span>
                            <div class="flex flex-wrap gap-1.5">
                                ${techs.map((t) => `
                                    <button type="button" data-jump-node="${t.id}" class="px-2.5 py-1 rounded-lg bg-white/5 border border-stone-700 text-xs font-bold text-stone-200 hover:border-[#C89B54] cursor-pointer">${t.label}</button>
                                `).join('')}
                            </div>
                        </div>
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-stone-400 block mb-2">Applied Projects</span>
                            <div class="space-y-2">
                                ${projs.map((p) => `
                                    <a href="https://github.com/YashwanthNavari/${p.repo}" target="_blank" rel="noopener noreferrer" class="block p-3 rounded-xl bg-white/5 border border-stone-800 hover:border-[#C89B54] transition-colors">
                                        <div class="flex items-center justify-between gap-2">
                                            <span class="text-xs font-extrabold text-[#F5F1E9]">${p.title}</span>
                                            <span class="text-[10px] font-mono text-[#C89B54]">GitHub ↗</span>
                                        </div>
                                        <p class="text-[11px] text-stone-400 line-clamp-1 mt-0.5">${p.desc}</p>
                                    </a>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                `;
            } else if (node.kind === 'project' || node.repo) {
                const proj = data.projects.find((p) => p.id === node.id) || node;
                const techObjs = (proj.tech || []).map((tid) => nodes.get(tid)).filter(Boolean);
                inspectorEl.innerHTML = `
                    <div class="space-y-4">
                        <div class="flex items-center justify-between gap-2">
                            <span class="tree-status-badge tree-status-APPLIED">Project Implementation</span>
                            <span class="text-[10px] font-mono text-stone-400 truncate">YashwanthNavari/${proj.repo}</span>
                        </div>
                        <div>
                            <h3 class="text-xl font-black text-[#F5F1E9] font-display">${proj.title || proj.label}</h3>
                            <p class="text-xs sm:text-sm text-stone-300 mt-1.5 leading-relaxed">${proj.desc}</p>
                        </div>
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-stone-400 block mb-2">Verified Stack (${techObjs.length})</span>
                            <div class="flex flex-wrap gap-1.5">
                                ${techObjs.map((t) => `
                                    <button type="button" data-jump-node="${t.id}" class="px-2.5 py-1 rounded-lg bg-white/5 border border-stone-700 text-xs font-bold text-stone-200 hover:border-[#C89B54] cursor-pointer">${t.label}</button>
                                `).join('')}
                            </div>
                        </div>
                        <div class="pt-2 flex flex-wrap gap-2">
                            <a href="https://github.com/YashwanthNavari/${proj.repo}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C89B54] hover:bg-[#b58943] text-[#0D0E12] text-xs font-black transition-colors">
                                View GitHub Repo ↗
                            </a>
                            <a href="projects.html" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-stone-700 text-xs font-bold text-stone-200">
                                All Projects
                            </a>
                        </div>
                    </div>
                `;
            } else {
                const dom = nodes.get(node.domain);
                const projs = getProjectsForTech(node.id);
                const related = new Set();
                projs.forEach((p) => p.tech.forEach((tid) => {
                    if (tid !== node.id) related.add(tid);
                }));
                const relatedList = Array.from(related).slice(0, 8).map((id) => nodes.get(id)).filter(Boolean);

                inspectorEl.innerHTML = `
                    <div class="space-y-4">
                        <div class="flex items-center justify-between gap-2">
                            <span class="tree-status-badge tree-status-${node.status || 'APPLIED'}">${node.status || 'APPLIED'}</span>
                            ${dom ? `<button type="button" data-jump-node="${dom.id}" class="text-[11px] font-bold text-[#C89B54] hover:underline cursor-pointer">${dom.label}</button>` : ''}
                        </div>
                        <div>
                            <h3 class="text-2xl font-black text-[#F5F1E9] font-display">${node.label}</h3>
                            <p class="text-xs sm:text-sm text-stone-300 mt-1.5 leading-relaxed">${node.desc}</p>
                        </div>
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-stone-400 block mb-2">Applied Engineering (${projs.length})</span>
                            ${projs.length ? `
                            <div class="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                                ${projs.map((p) => `
                                    <a href="https://github.com/YashwanthNavari/${p.repo}" target="_blank" rel="noopener noreferrer" class="block p-2.5 rounded-xl bg-white/5 border border-stone-800 hover:border-[#C89B54] transition-colors">
                                        <div class="flex items-center justify-between gap-2">
                                            <span class="text-xs font-extrabold text-[#F5F1E9]">${p.title}</span>
                                            <span class="text-[10px] font-mono text-[#C89B54]">Repo ↗</span>
                                        </div>
                                        <p class="text-[11px] text-stone-400 line-clamp-1 mt-0.5">${p.desc}</p>
                                    </a>
                                `).join('')}
                            </div>` : `<p class="text-xs text-stone-400">Currently developing through hands-on prototypes.</p>`}
                        </div>
                        ${relatedList.length ? `
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-stone-400 block mb-2">Related Technologies</span>
                            <div class="flex flex-wrap gap-1.5">
                                ${relatedList.map((t) => `
                                    <button type="button" data-jump-node="${t.id}" class="px-2.5 py-1 rounded-lg bg-white/5 border border-stone-700 text-[11px] font-bold text-stone-200 hover:border-[#C89B54] cursor-pointer">${t.label}</button>
                                `).join('')}
                            </div>
                        </div>` : ''}
                    </div>
                `;
            }

            inspectorEl.querySelectorAll('[data-jump-node]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    activePathwayId = null;
                    if (pathwayWrap) pathwayWrap.querySelectorAll('[data-pathway]').forEach((b) => b.classList.remove('is-active'));
                    selectNode(btn.getAttribute('data-jump-node'));
                });
            });
        }

        function selectNode(id, centerOnNode = false) {
            selectedId = id;
            const n = nodes.get(id);
            if (centerOnNode && n) {
                vbX = n.x - vbW / 2;
                vbY = n.y - vbH / 2;
                applyViewBox();
            }
            refreshHighlights();
            renderInspector(id);
            if (currentMode === 'progression') renderProgression();
        }

        // Pathways
        if (pathwayWrap) {
            pathwayWrap.innerHTML = data.pathways.map((pw) => `
                <button type="button" data-pathway="${pw.id}" class="tree-pathway-pill">${pw.label}</button>
            `).join('');
            pathwayWrap.querySelectorAll('[data-pathway]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-pathway');
                    activePathwayId = activePathwayId === id ? null : id;
                    pathwayWrap.querySelectorAll('[data-pathway]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-pathway') === activePathwayId));
                    refreshHighlights();
                    if (activePathwayId) {
                        const pw = data.pathways.find((p) => p.id === activePathwayId);
                        if (pw && inspectorEl) {
                            const techs = pw.nodes.map((nid) => nodes.get(nid)).filter((x) => x && x.kind === 'tech');
                            inspectorEl.innerHTML = `
                                <div class="space-y-4">
                                    <span class="tree-status-badge tree-status-APPLIED">Engineering Pathway</span>
                                    <div>
                                        <h3 class="text-xl font-black text-[#F5F1E9] font-display">${pw.label}</h3>
                                        <p class="text-xs sm:text-sm text-stone-300 mt-1.5 leading-relaxed">${pw.desc}</p>
                                    </div>
                                    <div>
                                        <span class="text-[10px] font-black uppercase tracking-wider text-stone-400 block mb-2">Pathway Sequence</span>
                                        <div class="flex flex-wrap gap-1.5">
                                            ${techs.map((t) => `<button type="button" data-jump-node="${t.id}" class="px-2.5 py-1 rounded-lg bg-white/5 border border-stone-700 text-xs font-bold text-stone-200 hover:border-[#C89B54] cursor-pointer">${t.label}</button>`).join('')}
                                        </div>
                                    </div>
                                </div>
                            `;
                            inspectorEl.querySelectorAll('[data-jump-node]').forEach((b) => b.addEventListener('click', () => {
                                activePathwayId = null;
                                pathwayWrap.querySelectorAll('[data-pathway]').forEach((p) => p.classList.remove('is-active'));
                                selectNode(b.getAttribute('data-jump-node'));
                            }));
                        }
                    } else {
                        selectNode(selectedId || 'tech-python');
                    }
                });
            });
        }

        // Mode switching
        function setMode(mode) {
            currentMode = mode;
            modeBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-tree-mode') === mode));
            if (viewTree) viewTree.classList.toggle('hidden', mode !== 'tree');
            if (viewProg) viewProg.classList.toggle('hidden', mode !== 'progression');
            if (viewTrace) viewTrace.classList.toggle('hidden', mode !== 'trace');
            if (mode === 'progression') renderProgression();
            if (mode === 'trace') renderProjectTrace();
            refreshHighlights();
        }
        modeBtns.forEach((btn) => btn.addEventListener('click', () => setMode(btn.getAttribute('data-tree-mode'))));

        // Progression Mode
        function renderProgression() {
            if (!viewProg) return;
            const dom = data.domains.find((d) => d.id === activeDomainId) || data.domains[0];
            viewProg.innerHTML = `
                <div class="space-y-5">
                    <div class="flex flex-wrap gap-2">
                        ${data.domains.map((d) => `
                            <button type="button" data-prog-dom="${d.id}" class="tree-pathway-pill ${d.id === dom.id ? 'is-active' : ''}">${d.short}</button>
                        `).join('')}
                    </div>
                    <div class="p-5 sm:p-6 rounded-2xl bg-white/[0.03] border border-amber-500/20 space-y-6">
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-stone-800">
                            <div>
                                <span class="text-[10px] font-black uppercase tracking-widest text-[#C89B54]">Progression Branch</span>
                                <h3 class="text-xl font-black text-[#F5F1E9] font-display">${dom.label}</h3>
                            </div>
                            <div class="flex flex-wrap gap-2 text-[10px]">
                                <span class="tree-status-badge tree-status-MASTERED">Mastered</span>
                                <span class="tree-status-badge tree-status-APPLIED">Applied</span>
                                <span class="tree-status-badge tree-status-EXPLORING">Exploring</span>
                            </div>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            ${dom.tree.map((branch, idx) => `
                                <div class="space-y-3">
                                    <div class="flex items-center gap-2">
                                        <span class="size-6 rounded-full bg-[#C89B54] text-[#0D0E12] text-[11px] font-black flex items-center justify-center">${idx + 1}</span>
                                        <h4 class="text-xs font-black uppercase tracking-wider text-stone-200">${branch.stage}</h4>
                                    </div>
                                    <div class="space-y-2.5 pl-3 border-l-2 border-amber-500/30">
                                        ${branch.items.map((tid) => {
                                            const t = nodes.get(tid);
                                            if (!t) return '';
                                            const pc = getProjectsForTech(t.id).length;
                                            return `
                                                <button type="button" data-tree-node="${t.id}" class="tree-prog-card w-full flex items-center justify-between gap-3 ${selectedId === t.id ? 'is-selected' : ''}">
                                                    <div>
                                                        <span class="text-sm font-extrabold text-[#F5F1E9] block">${t.label}</span>
                                                        <span class="text-[11px] text-stone-400">${pc} ${pc === 1 ? 'project' : 'projects'} linked</span>
                                                    </div>
                                                    <span class="tree-status-badge tree-status-${t.status}">${t.status}</span>
                                                </button>
                                            `;
                                        }).join('')}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
            viewProg.querySelectorAll('[data-prog-dom]').forEach((b) => b.addEventListener('click', () => {
                activeDomainId = b.getAttribute('data-prog-dom');
                renderProgression();
                selectNode(activeDomainId);
            }));
            viewProg.querySelectorAll('[data-tree-node]').forEach((b) => b.addEventListener('click', () => {
                selectNode(b.getAttribute('data-tree-node'));
            }));
        }

        // Project Trace Mode
        function renderProjectTrace() {
            if (!viewTrace) return;
            const proj = data.projects.find((p) => p.id === activeProjectId) || data.projects[0];
            const stack = proj.tech.map((tid) => nodes.get(tid)).filter(Boolean);
            const dom = nodes.get(proj.domain);

            viewTrace.innerHTML = `
                <div class="space-y-5">
                    <div class="p-5 sm:p-6 rounded-2xl bg-white/[0.04] border border-amber-500/25 space-y-4">
                        <div class="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <span class="text-[10px] font-black uppercase tracking-widest text-[#C89B54]">Project-Powered Skill Trace</span>
                                <h3 class="text-xl sm:text-2xl font-black text-[#F5F1E9] font-display">${proj.title}</h3>
                            </div>
                            <a href="https://github.com/YashwanthNavari/${proj.repo}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-[#C89B54] text-[#0D0E12] text-xs font-black">GitHub Repo ↗</a>
                        </div>
                        <p class="text-xs sm:text-sm text-stone-300 leading-relaxed">${proj.desc}</p>
                        <div class="flex flex-wrap items-center gap-2 pt-1">
                            ${dom ? `<span class="px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 text-[#F5F1E9]">${dom.fullLabel || dom.label}</span>` : ''}
                            ${stack.map((t) => `<button type="button" data-trace-tech="${t.id}" class="px-3 py-1 rounded-full text-[11px] font-bold bg-white/5 border border-stone-700 text-stone-200 hover:border-[#C89B54] cursor-pointer">${t.label}</button>`).join('')}
                        </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
                        ${data.projects.map((p) => `
                            <button type="button" data-trace-proj="${p.id}" class="tree-prog-card ${p.id === proj.id ? 'is-selected' : ''}">
                                <div class="flex items-center justify-between gap-2 mb-1">
                                    <span class="text-xs font-extrabold text-[#F5F1E9] truncate">${p.title}</span>
                                    ${p.featured ? `<span class="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-[#FCD34D]">Featured</span>` : ''}
                                </div>
                                <p class="text-[11px] text-stone-400 line-clamp-2">${p.desc}</p>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
            viewTrace.querySelectorAll('[data-trace-proj]').forEach((b) => b.addEventListener('click', () => {
                activeProjectId = b.getAttribute('data-trace-proj');
                renderProjectTrace();
                renderInspector(activeProjectId);
                refreshHighlights();
            }));
            viewTrace.querySelectorAll('[data-trace-tech]').forEach((b) => b.addEventListener('click', () => {
                selectNode(b.getAttribute('data-trace-tech'));
            }));
        }

        // Discovery Search
        if (searchInput && searchResults) {
            const searchable = [
                ...data.domains.map((d) => ({ id: d.id, label: d.label, kind: 'Branch' })),
                ...data.technologies.map((t) => ({ id: t.id, label: t.label, kind: 'Technology' })),
                ...data.projects.map((p) => ({ id: p.id, label: p.title, kind: 'Project' }))
            ];
            searchInput.addEventListener('input', () => {
                const q = searchInput.value.trim().toLowerCase();
                if (!q) {
                    searchResults.classList.add('hidden');
                    return;
                }
                const hits = searchable.filter((x) => x.label.toLowerCase().includes(q)).slice(0, 8);
                searchResults.innerHTML = hits.length
                    ? hits.map((m) => `
                        <button type="button" data-search-hit="${m.id}" data-search-kind="${m.kind}" class="w-full text-left px-4 py-2.5 hover:bg-white/5 flex items-center justify-between gap-2 text-xs border-b last:border-b-0 border-stone-800 cursor-pointer">
                            <span class="font-bold text-[#F5F1E9]">${m.label}</span>
                            <span class="text-[10px] font-mono uppercase text-[#C89B54]">${m.kind}</span>
                        </button>
                    `).join('')
                    : `<div class="p-3 text-xs text-stone-400">No matching branch, technology, or project found.</div>`;
                searchResults.classList.remove('hidden');

                searchResults.querySelectorAll('[data-search-hit]').forEach((btn) => btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-search-hit');
                    const kind = btn.getAttribute('data-search-kind');
                    searchResults.classList.add('hidden');
                    searchInput.value = '';
                    activePathwayId = null;
                    if (kind === 'Project' && !nodes.has(id)) {
                        activeProjectId = id;
                        setMode('trace');
                        renderInspector(id);
                    } else {
                        setMode('tree');
                        selectNode(id, true);
                    }
                }));
            });
            document.addEventListener('click', (e) => {
                if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) searchResults.classList.add('hidden');
            });
        }

        // Mobile Explorer
        if (mobileExplorer) {
            const renderMob = () => {
                const list = mobileDomainFilter === 'all' ? data.domains : data.domains.filter((d) => d.id === mobileDomainFilter);
                mobileExplorer.innerHTML = `
                    <div class="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        <button type="button" data-mob-dom="all" class="tree-pathway-pill ${mobileDomainFilter === 'all' ? 'is-active' : ''}">All Branches</button>
                        ${data.domains.map((d) => `<button type="button" data-mob-dom="${d.id}" class="tree-pathway-pill ${mobileDomainFilter === d.id ? 'is-active' : ''}">${d.short}</button>`).join('')}
                    </div>
                    <div class="space-y-3 mt-2">
                        ${list.map((d) => `
                            <div class="p-4 rounded-2xl bg-white/[0.04] border border-amber-500/20 space-y-2.5">
                                <div class="flex items-center justify-between">
                                    <span class="text-sm font-black text-[#F5F1E9]">${d.label}</span>
                                    <span class="size-2.5 rounded-full" style="background:${d.color}"></span>
                                </div>
                                <div class="flex flex-wrap gap-1.5">
                                    ${getTechsForDomain(d.id).map((t) => `
                                        <button type="button" data-mob-tech="${t.id}" class="px-2.5 py-1 rounded-lg bg-white/5 border border-stone-700 text-xs font-bold text-stone-200 ${selectedId === t.id ? 'border-[#C89B54] text-[#FCD34D]' : ''}">${t.label}</button>
                                    `).join('')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `;
                mobileExplorer.querySelectorAll('[data-mob-dom]').forEach((b) => b.addEventListener('click', () => {
                    mobileDomainFilter = b.getAttribute('data-mob-dom');
                    renderMob();
                }));
                mobileExplorer.querySelectorAll('[data-mob-tech]').forEach((b) => b.addEventListener('click', () => {
                    selectNode(b.getAttribute('data-mob-tech'));
                    renderMob();
                    if (inspectorEl) inspectorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }));
            };
            renderMob();
        }

        // Dynamic Footer Stats
        if (footerStats) {
            const pCount = String(data.projects.length).padStart(2, '0');
            const tCount = String(data.technologies.length).padStart(2, '0');
            const dCount = String(data.domains.length).padStart(2, '0');
            footerStats.textContent = `${pCount} PROJECTS  ·  ${tCount} VERIFIED TECHNOLOGIES  ·  ${dCount} ENGINEERING BRANCHES`;
        }

        buildSvgTree();
        selectNode('tech-python');

        // Pause SVG animateMotion pulses when Skill Tree is outside the viewport
        if (svgEl && 'IntersectionObserver' in window && typeof svgEl.pauseAnimations === 'function') {
            const io = new IntersectionObserver((entries) => {
                if (!entries[0]) return;
                if (entries[0].isIntersecting) {
                    if (typeof svgEl.unpauseAnimations === 'function') svgEl.unpauseAnimations();
                } else {
                    svgEl.pauseAnimations();
                }
            }, { threshold: 0.05 });
            io.observe(svgEl);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSkillTree, { once: true });
    } else {
        initSkillTree();
    }
})();
