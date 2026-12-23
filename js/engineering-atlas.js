/**
 * engineering-atlas.js
 * Interactive Engineering Neural Atlas:
 * - Mode 1: Constellation (2D draggable/zoomable/pannable graph + optional 3D Orbit)
 * - Mode 2: Engineering Progression (RPG-inspired skill tree per domain)
 * - Mode 3: Project Trace (Explore projects -> technology & domain illumination)
 * - Discovery Search, Engineering Pathways, Side Inspector, Mobile Explorer, & Engineering DNA
 */
(function () {
    'use strict';

    function initEngineeringAtlas() {
        const root = document.getElementById('engineering-neural-atlas');
        const data = window.ATLAS_DATA;
        if (!root || !data || root.dataset.atlasMounted === 'true') return;
        root.dataset.atlasMounted = 'true';

        // Build unified node & edge index
        const nodeMap = new Map();
        const edges = [];

        const coreNode = {
            id: data.identity.id,
            kind: 'identity',
            label: data.identity.label,
            subtitle: data.identity.subtitle,
            desc: data.identity.desc,
            color: '#25231F',
            radius: 34,
            x: 0,
            y: 0,
            z: 0
        };
        nodeMap.set(coreNode.id, coreNode);

        // Position 8 domains in an outer ring
        const domCount = data.domains.length;
        data.domains.forEach((d, idx) => {
            const angle = (idx / domCount) * Math.PI * 2 - Math.PI / 2;
            const r = 175;
            const node = {
                id: d.id,
                kind: 'domain',
                label: d.short,
                fullLabel: d.label,
                desc: d.description,
                color: d.color,
                radius: 22,
                angle,
                x: Math.cos(angle) * r,
                y: Math.sin(angle) * r,
                z: Math.sin(angle * 2) * 55
            };
            nodeMap.set(node.id, node);
            edges.push({ from: coreNode.id, to: node.id, kind: 'core-domain' });
        });

        // Position technologies around their primary domain
        const domainTechGroups = new Map();
        data.technologies.forEach((t) => {
            if (!domainTechGroups.has(t.domain)) domainTechGroups.set(t.domain, []);
            domainTechGroups.get(t.domain).push(t);
        });

        domainTechGroups.forEach((list, domId) => {
            const domNode = nodeMap.get(domId);
            const baseAngle = domNode ? domNode.angle : 0;
            list.forEach((t, i) => {
                const spread = (i - (list.length - 1) / 2) * 0.24;
                const a = baseAngle + spread;
                const r = 300 + (i % 2) * 44;
                const node = {
                    id: t.id,
                    kind: 'tech',
                    label: t.label,
                    domain: t.domain,
                    status: t.status,
                    desc: t.desc,
                    color: domNode ? domNode.color : '#2563EB',
                    radius: t.status === 'MASTERED' ? 13 : 10,
                    x: Math.cos(a) * r,
                    y: Math.sin(a) * r,
                    z: ((i % 3) - 1) * 75
                };
                nodeMap.set(node.id, node);
                edges.push({ from: domId, to: t.id, kind: 'domain-tech' });
            });
        });

        // Position featured / prioritized projects on outer orbit so graph stays readable
        const featuredProjects = data.projects.slice(0, 8);
        featuredProjects.forEach((p, idx) => {
            const domNode = nodeMap.get(p.domain);
            const baseAngle = domNode ? domNode.angle : (idx / featuredProjects.length) * Math.PI * 2;
            const a = baseAngle + 0.14;
            const r = 415;
            const node = {
                id: p.id,
                kind: 'project',
                label: p.title,
                repo: p.repo,
                domain: p.domain,
                desc: p.desc,
                tech: p.tech,
                color: '#803F46',
                radius: 14,
                x: Math.cos(a) * r,
                y: Math.sin(a) * r,
                z: ((idx % 2 === 0) ? 1 : -1) * 90
            };
            nodeMap.set(node.id, node);
            p.tech.forEach((tid) => {
                if (nodeMap.has(tid)) {
                    edges.push({ from: p.id, to: tid, kind: 'project-tech' });
                }
            });
        });

        // Build adjacency map for fast illumination
        const adjacency = new Map();
        const addAdj = (a, b) => {
            if (!adjacency.has(a)) adjacency.set(a, new Set());
            if (!adjacency.has(b)) adjacency.set(b, new Set());
            adjacency.get(a).add(b);
            adjacency.get(b).add(a);
        };
        edges.forEach((e) => addAdj(e.from, e.to));

        // State
        let currentMode = 'constellation'; // constellation | progression | trace
        let orbit3D = false;
        let selectedId = 'tech-python';
        let activePathwayId = null;
        let activeProjectId = 'proj-surface-ai';
        let activeDomainId = data.domains[0].id;
        let mobileDomainFilter = 'all';

        // Viewport / Camera state
        let camX = 0;
        let camY = 0;
        let camZoom = 0.92;
        let orbitYaw = 0;
        let orbitPitch = 0.18;

        // DOM References
        const modeBtns = root.querySelectorAll('[data-atlas-mode]');
        const orbitBtn = root.querySelector('#atlas-orbit-btn');
        const pathwayContainer = root.querySelector('#atlas-pathways');
        const searchInput = root.querySelector('#atlas-search-input');
        const searchResults = root.querySelector('#atlas-search-results');

        const viewConstellation = root.querySelector('#atlas-view-constellation');
        const viewProgression = root.querySelector('#atlas-view-progression');
        const viewTrace = root.querySelector('#atlas-view-trace');
        const canvas = root.querySelector('#atlas-canvas');
        const inspectorEl = root.querySelector('#atlas-inspector');
        const dnaPanel = root.querySelector('#atlas-dna-panel');
        const footerBar = root.querySelector('#atlas-footer-stats');
        const mobileExplorer = root.querySelector('#atlas-mobile-explorer');

        // Helpers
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
                    s.add(coreNode.id);
                    return s;
                }
            }
            if (currentMode === 'trace' && activeProjectId) {
                const proj = data.projects.find((p) => p.id === activeProjectId);
                if (proj) {
                    const s = new Set([proj.id, proj.domain, ...proj.tech]);
                    proj.tech.forEach((tid) => {
                        const t = nodeMap.get(tid);
                        if (t && t.domain) s.add(t.domain);
                    });
                    return s;
                }
            }
            if (selectedId) {
                const s = new Set([selectedId]);
                const neighbors = adjacency.get(selectedId);
                if (neighbors) neighbors.forEach((n) => s.add(n));
                // Also include all matching projects if tech is selected
                if (selectedId.startsWith('tech-')) {
                    getProjectsForTech(selectedId).forEach((p) => s.add(p.id));
                }
                return s;
            }
            return null;
        }

        // Render Pathways
        if (pathwayContainer) {
            pathwayContainer.innerHTML = data.pathways.map((pw) => `
                <button type="button" data-pathway="${pw.id}" class="atlas-pathway-pill">
                    ${pw.label}
                </button>
            `).join('');

            pathwayContainer.querySelectorAll('[data-pathway]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-pathway');
                    activePathwayId = activePathwayId === id ? null : id;
                    pathwayContainer.querySelectorAll('[data-pathway]').forEach((b) => {
                        b.classList.toggle('is-active', b.getAttribute('data-pathway') === activePathwayId);
                    });
                    if (activePathwayId) {
                        const pw = data.pathways.find((p) => p.id === activePathwayId);
                        if (pw) renderPathwayInspector(pw);
                    } else {
                        selectNode(selectedId || 'tech-python');
                    }
                });
            });
        }

        function renderPathwayInspector(pw) {
            if (!inspectorEl) return;
            const techs = pw.nodes.map((id) => nodeMap.get(id)).filter((n) => n && n.kind === 'tech');
            const techIds = new Set(techs.map((t) => t.id));
            const matchingProjects = data.projects.filter((p) => p.tech.some((tid) => techIds.has(tid))).slice(0, 5);

            inspectorEl.innerHTML = `
                <div class="space-y-4">
                    <div class="flex items-center justify-between gap-2">
                        <span class="atlas-status-badge atlas-status-APPLIED">Engineering Pathway</span>
                        <button type="button" id="atlas-clear-pathway" class="text-[11px] font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer">Clear</button>
                    </div>
                    <div>
                        <h3 class="text-xl font-black text-[#25231F] dark:text-white font-display">${pw.label}</h3>
                        <p class="text-xs sm:text-sm text-[#77736B] dark:text-slate-300 mt-1.5 leading-relaxed">${pw.desc}</p>
                    </div>
                    <div>
                        <span class="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-2">Pathway Sequence</span>
                        <div class="flex flex-wrap gap-1.5">
                            ${techs.map((t) => `
                                <button type="button" data-jump-node="${t.id}" class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[#D7D0C3] dark:border-slate-700 text-xs font-bold text-[#25231F] dark:text-slate-200 hover:border-blue-500 cursor-pointer">
                                    ${t.label}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    <div>
                        <span class="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-2">Applied In Projects</span>
                        <div class="space-y-2">
                            ${matchingProjects.map((p) => `
                                <a href="https://github.com/YashwanthNavari/${p.repo}" target="_blank" rel="noopener noreferrer" class="block p-3 rounded-xl bg-white/80 dark:bg-slate-800/70 border border-[#D7D0C3] dark:border-slate-700 hover:border-blue-500 transition-colors">
                                    <div class="flex items-center justify-between gap-2">
                                        <span class="text-xs font-extrabold text-[#25231F] dark:text-white">${p.title}</span>
                                        <span class="text-[10px] font-mono text-blue-600 dark:text-blue-400">GitHub ↗</span>
                                    </div>
                                    <p class="text-[11px] text-[#77736B] dark:text-slate-400 line-clamp-1 mt-0.5">${p.desc}</p>
                                </a>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
            bindInspectorLinks();
            const clr = inspectorEl.querySelector('#atlas-clear-pathway');
            if (clr) {
                clr.addEventListener('click', () => {
                    activePathwayId = null;
                    pathwayContainer.querySelectorAll('[data-pathway]').forEach((b) => b.classList.remove('is-active'));
                    selectNode(selectedId || 'tech-python');
                });
            }
        }

        function renderInspector(nodeId) {
            if (!inspectorEl) return;
            const node = nodeMap.get(nodeId) || data.projects.find((p) => p.id === nodeId);
            if (!node) return;

            if (node.kind === 'identity') {
                inspectorEl.innerHTML = `
                    <div class="space-y-4">
                        <span class="atlas-status-badge atlas-status-MASTERED">Central Identity</span>
                        <div>
                            <h3 class="text-2xl font-black text-[#25231F] dark:text-white font-display">${node.label}</h3>
                            <p class="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mt-0.5">${node.subtitle}</p>
                            <p class="text-xs sm:text-sm text-[#77736B] dark:text-slate-300 mt-2 leading-relaxed">${node.desc}</p>
                        </div>
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-2">8 Engineering Domains</span>
                            <div class="flex flex-wrap gap-1.5">
                                ${data.domains.map((d) => `
                                    <button type="button" data-jump-node="${d.id}" class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[#D7D0C3] dark:border-slate-700 text-xs font-bold text-[#25231F] dark:text-slate-200 hover:border-blue-500 cursor-pointer">
                                        ${d.short}
                                    </button>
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
                        <span class="atlas-status-badge atlas-status-CONNECTED">Engineering Domain</span>
                        <div>
                            <h3 class="text-xl font-black text-[#25231F] dark:text-white font-display">${node.fullLabel || node.label}</h3>
                            <p class="text-xs sm:text-sm text-[#77736B] dark:text-slate-300 mt-1.5 leading-relaxed">${node.desc}</p>
                        </div>
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-2">Technologies (${techs.length})</span>
                            <div class="flex flex-wrap gap-1.5">
                                ${techs.map((t) => `
                                    <button type="button" data-jump-node="${t.id}" class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[#D7D0C3] dark:border-slate-700 text-xs font-bold text-[#25231F] dark:text-slate-200 hover:border-blue-500 cursor-pointer">
                                        ${t.label}
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-2">Representative Projects</span>
                            <div class="space-y-2">
                                ${projs.map((p) => `
                                    <a href="https://github.com/YashwanthNavari/${p.repo}" target="_blank" rel="noopener noreferrer" class="block p-3 rounded-xl bg-white/80 dark:bg-slate-800/70 border border-[#D7D0C3] dark:border-slate-700 hover:border-blue-500 transition-colors">
                                        <div class="flex items-center justify-between gap-2">
                                            <span class="text-xs font-extrabold text-[#25231F] dark:text-white">${p.title}</span>
                                            <span class="text-[10px] font-mono text-blue-600 dark:text-blue-400">GitHub ↗</span>
                                        </div>
                                        <p class="text-[11px] text-[#77736B] dark:text-slate-400 line-clamp-1 mt-0.5">${p.desc}</p>
                                    </a>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                `;
            } else if (node.kind === 'project' || node.repo) {
                const proj = data.projects.find((p) => p.id === node.id) || node;
                const techObjs = (proj.tech || []).map((tid) => nodeMap.get(tid)).filter(Boolean);
                inspectorEl.innerHTML = `
                    <div class="space-y-4">
                        <div class="flex items-center justify-between">
                            <span class="atlas-status-badge atlas-status-CONNECTED">Project Trace</span>
                            <span class="text-[11px] font-mono text-slate-500">YashwanthNavari/${proj.repo}</span>
                        </div>
                        <div>
                            <h3 class="text-xl font-black text-[#25231F] dark:text-white font-display">${proj.title || proj.label}</h3>
                            <p class="text-xs sm:text-sm text-[#77736B] dark:text-slate-300 mt-1.5 leading-relaxed">${proj.desc}</p>
                        </div>
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-2">Verified Stack (${techObjs.length})</span>
                            <div class="flex flex-wrap gap-1.5">
                                ${techObjs.map((t) => `
                                    <button type="button" data-jump-node="${t.id}" class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[#D7D0C3] dark:border-slate-700 text-xs font-bold text-[#25231F] dark:text-slate-200 hover:border-blue-500 cursor-pointer">
                                        ${t.label}
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                        <div class="pt-2 flex flex-wrap gap-2">
                            <a href="https://github.com/YashwanthNavari/${proj.repo}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#25231F] hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-bold transition-colors">
                                View GitHub Repo ↗
                            </a>
                            <a href="projects.html" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-[#D7D0C3] dark:border-slate-700 text-xs font-bold text-[#25231F] dark:text-slate-200">
                                Projects Gallery
                            </a>
                        </div>
                    </div>
                `;
            } else {
                // Technology node
                const dom = nodeMap.get(node.domain);
                const projs = getProjectsForTech(node.id);
                const connectedTechs = new Set();
                projs.forEach((p) => p.tech.forEach((tid) => {
                    if (tid !== node.id) connectedTechs.add(tid);
                }));
                const relatedList = Array.from(connectedTechs).slice(0, 8).map((id) => nodeMap.get(id)).filter(Boolean);

                inspectorEl.innerHTML = `
                    <div class="space-y-4">
                        <div class="flex items-center justify-between gap-2">
                            <span class="atlas-status-badge atlas-status-${node.status || 'APPLIED'}">${node.status || 'APPLIED'}</span>
                            ${dom ? `<button type="button" data-jump-node="${dom.id}" class="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">${dom.short}</button>` : ''}
                        </div>
                        <div>
                            <h3 class="text-2xl font-black text-[#25231F] dark:text-white font-display">${node.label}</h3>
                            <p class="text-xs sm:text-sm text-[#77736B] dark:text-slate-300 mt-1.5 leading-relaxed">${node.desc}</p>
                        </div>
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-2">Applied in Projects (${projs.length})</span>
                            ${projs.length ? `
                            <div class="space-y-2 max-h-[210px] overflow-y-auto pr-1">
                                ${projs.map((p) => `
                                    <a href="https://github.com/YashwanthNavari/${p.repo}" target="_blank" rel="noopener noreferrer" class="block p-2.5 rounded-xl bg-white/85 dark:bg-slate-800/70 border border-[#D7D0C3] dark:border-slate-700 hover:border-blue-500 transition-colors">
                                        <div class="flex items-center justify-between gap-2">
                                            <span class="text-xs font-extrabold text-[#25231F] dark:text-white">${p.title}</span>
                                            <span class="text-[10px] font-mono text-blue-600 dark:text-blue-400">Repo ↗</span>
                                        </div>
                                        <p class="text-[11px] text-[#77736B] dark:text-slate-400 line-clamp-1 mt-0.5">${p.desc}</p>
                                    </a>
                                `).join('')}
                            </div>` : `<p class="text-xs text-slate-500">Currently exploring through hands-on prototypes.</p>`}
                        </div>
                        ${relatedList.length ? `
                        <div>
                            <span class="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-2">Connected Technologies</span>
                            <div class="flex flex-wrap gap-1.5">
                                ${relatedList.map((t) => `
                                    <button type="button" data-jump-node="${t.id}" class="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[#D7D0C3] dark:border-slate-700 text-[11px] font-bold text-[#25231F] dark:text-slate-200 hover:border-blue-500 cursor-pointer">
                                        ${t.label}
                                    </button>
                                `).join('')}
                            </div>
                        </div>` : ''}
                    </div>
                `;
            }

            bindInspectorLinks();
        }

        function bindInspectorLinks() {
            if (!inspectorEl) return;
            inspectorEl.querySelectorAll('[data-jump-node]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    activePathwayId = null;
                    if (pathwayContainer) {
                        pathwayContainer.querySelectorAll('[data-pathway]').forEach((b) => b.classList.remove('is-active'));
                    }
                    selectNode(btn.getAttribute('data-jump-node'));
                });
            });
        }

        function selectNode(id, centerOnNode = false) {
            selectedId = id;
            const node = nodeMap.get(id);
            if (centerOnNode && node && !orbit3D) {
                camX = -node.x * camZoom;
                camY = -node.y * camZoom;
            }
            renderInspector(id);
            if (currentMode === 'progression') renderProgression();
        }

        // Mode Switching
        function setMode(mode) {
            currentMode = mode;
            modeBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-atlas-mode') === mode));
            if (viewConstellation) viewConstellation.classList.toggle('hidden', mode !== 'constellation');
            if (viewProgression) viewProgression.classList.toggle('hidden', mode !== 'progression');
            if (viewTrace) viewTrace.classList.toggle('hidden', mode !== 'trace');

            if (mode === 'progression') renderProgression();
            if (mode === 'trace') renderProjectTrace();
        }

        modeBtns.forEach((btn) => {
            btn.addEventListener('click', () => setMode(btn.getAttribute('data-atlas-mode')));
        });

        if (orbitBtn) {
            orbitBtn.addEventListener('click', () => {
                orbit3D = !orbit3D;
                orbitBtn.classList.toggle('is-active', orbit3D);
                if (currentMode !== 'constellation') setMode('constellation');
            });
        }

        // Mode 2: RPG Progression Tree
        function renderProgression() {
            if (!viewProgression) return;
            const dom = data.domains.find((d) => d.id === activeDomainId) || data.domains[0];
            viewProgression.innerHTML = `
                <div class="space-y-5">
                    <div class="flex flex-wrap gap-2">
                        ${data.domains.map((d) => `
                            <button type="button" data-prog-dom="${d.id}" class="atlas-pathway-pill ${d.id === dom.id ? 'is-active' : ''}">
                                ${d.short}
                            </button>
                        `).join('')}
                    </div>

                    <div class="p-5 sm:p-6 rounded-2xl bg-white/65 dark:bg-slate-900/60 border border-[#D7D0C3] dark:border-slate-800 space-y-6">
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#D7D0C3]/70 dark:border-slate-800">
                            <div>
                                <span class="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">Progression Branch</span>
                                <h3 class="text-xl font-black text-[#25231F] dark:text-white font-display">${dom.label}</h3>
                            </div>
                            <div class="flex flex-wrap gap-2 text-[10px]">
                                <span class="atlas-status-badge atlas-status-MASTERED">Mastered</span>
                                <span class="atlas-status-badge atlas-status-APPLIED">Applied</span>
                                <span class="atlas-status-badge atlas-status-EXPLORING">Exploring</span>
                            </div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            ${dom.tree.map((branch, idx) => `
                                <div class="space-y-3">
                                    <div class="flex items-center gap-2">
                                        <span class="size-6 rounded-full bg-[#25231F] dark:bg-blue-600 text-white text-[11px] font-black flex items-center justify-center">${idx + 1}</span>
                                        <h4 class="text-xs font-black uppercase tracking-wider text-[#25231F] dark:text-slate-200">${branch.stage}</h4>
                                    </div>
                                    <div class="space-y-2.5 pl-3 border-l-2 border-[#D7D0C3] dark:border-slate-700">
                                        ${branch.items.map((tid) => {
                                            const t = nodeMap.get(tid);
                                            if (!t) return '';
                                            const projCount = getProjectsForTech(t.id).length;
                                            return `
                                                <button type="button" data-tree-node="${t.id}" class="atlas-tree-node w-full flex items-center justify-between gap-3 ${selectedId === t.id ? 'is-selected' : ''}">
                                                    <div>
                                                        <span class="text-sm font-extrabold text-[#25231F] dark:text-white block">${t.label}</span>
                                                        <span class="text-[11px] text-[#77736B] dark:text-slate-400">${projCount} ${projCount === 1 ? 'project' : 'projects'} linked</span>
                                                    </div>
                                                    <span class="atlas-status-badge atlas-status-${t.status}">${t.status}</span>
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

            viewProgression.querySelectorAll('[data-prog-dom]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    activeDomainId = btn.getAttribute('data-prog-dom');
                    renderProgression();
                    selectNode(activeDomainId);
                });
            });

            viewProgression.querySelectorAll('[data-tree-node]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    selectNode(btn.getAttribute('data-tree-node'));
                });
            });
        }

        // Mode 3: Project Trace
        function renderProjectTrace() {
            if (!viewTrace) return;
            const activeProj = data.projects.find((p) => p.id === activeProjectId) || data.projects[0];
            const stackTechs = activeProj.tech.map((tid) => nodeMap.get(tid)).filter(Boolean);
            const dom = nodeMap.get(activeProj.domain);

            viewTrace.innerHTML = `
                <div class="space-y-5">
                    <div class="p-5 sm:p-6 rounded-2xl bg-white/80 dark:bg-slate-900/70 border border-[#D7D0C3] dark:border-slate-800 space-y-4">
                        <div class="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <span class="text-[10px] font-black uppercase tracking-widest text-[#803F46] dark:text-cyan-400">Active Project Trace</span>
                                <h3 class="text-xl sm:text-2xl font-black text-[#25231F] dark:text-white font-display">${activeProj.title}</h3>
                            </div>
                            <a href="https://github.com/YashwanthNavari/${activeProj.repo}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-[#25231F] dark:bg-blue-600 text-white text-xs font-bold">
                                GitHub Repo ↗
                            </a>
                        </div>
                        <p class="text-xs sm:text-sm text-[#77736B] dark:text-slate-300 leading-relaxed">${activeProj.desc}</p>
                        <div class="flex flex-wrap items-center gap-2 pt-1">
                            ${dom ? `<span class="px-3 py-1 rounded-full text-[11px] font-bold bg-[#EAE5DA] dark:bg-slate-800 text-[#25231F] dark:text-slate-200">${dom.fullLabel || dom.label}</span>` : ''}
                            ${stackTechs.map((t) => `
                                <button type="button" data-trace-tech="${t.id}" class="px-3 py-1 rounded-full text-[11px] font-bold bg-white dark:bg-slate-800 border border-[#D7D0C3] dark:border-slate-700 hover:border-blue-500 cursor-pointer">
                                    ${t.label}
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[340px] overflow-y-auto pr-1">
                        ${data.projects.map((p) => `
                            <button type="button" data-trace-proj="${p.id}" class="atlas-tree-node ${p.id === activeProj.id ? 'is-selected' : ''}">
                                <div class="flex items-center justify-between gap-2 mb-1">
                                    <span class="text-xs font-extrabold text-[#25231F] dark:text-white truncate">${p.title}</span>
                                    ${p.featured ? `<span class="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-blue-600/15 text-blue-700 dark:text-blue-300">Featured</span>` : ''}
                                </div>
                                <p class="text-[11px] text-[#77736B] dark:text-slate-400 line-clamp-2">${p.desc}</p>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;

            viewTrace.querySelectorAll('[data-trace-proj]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    activeProjectId = btn.getAttribute('data-trace-proj');
                    renderProjectTrace();
                    renderInspector(activeProjectId);
                });
            });

            viewTrace.querySelectorAll('[data-trace-tech]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    selectNode(btn.getAttribute('data-trace-tech'));
                });
            });
        }

        // Discovery Search
        if (searchInput && searchResults) {
            const searchable = [
                ...data.domains.map((d) => ({ id: d.id, label: d.label, kind: 'Domain' })),
                ...data.technologies.map((t) => ({ id: t.id, label: t.label, kind: 'Technology' })),
                ...data.projects.map((p) => ({ id: p.id, label: p.title, kind: 'Project' }))
            ];

            searchInput.addEventListener('input', () => {
                const q = searchInput.value.trim().toLowerCase();
                if (!q) {
                    searchResults.classList.add('hidden');
                    searchResults.innerHTML = '';
                    return;
                }
                const matches = searchable.filter((item) => item.label.toLowerCase().includes(q)).slice(0, 8);
                if (!matches.length) {
                    searchResults.innerHTML = `<div class="p-3 text-xs text-slate-500">No matching technologies, domains, or projects found.</div>`;
                    searchResults.classList.remove('hidden');
                    return;
                }
                searchResults.innerHTML = matches.map((m) => `
                    <button type="button" data-search-hit="${m.id}" data-search-kind="${m.kind}" class="w-full text-left px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 text-xs border-b last:border-b-0 border-slate-100 dark:border-slate-800 cursor-pointer">
                        <span class="font-bold text-[#25231F] dark:text-white">${m.label}</span>
                        <span class="text-[10px] font-mono uppercase text-slate-500">${m.kind}</span>
                    </button>
                `).join('');
                searchResults.classList.remove('hidden');

                searchResults.querySelectorAll('[data-search-hit]').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-search-hit');
                        const kind = btn.getAttribute('data-search-kind');
                        searchResults.classList.add('hidden');
                        searchInput.value = '';
                        activePathwayId = null;
                        if (kind === 'Project' && !nodeMap.has(id)) {
                            activeProjectId = id;
                            setMode('trace');
                            renderInspector(id);
                        } else {
                            setMode('constellation');
                            selectNode(id, true);
                        }
                    });
                });
            });

            document.addEventListener('click', (e) => {
                if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
                    searchResults.classList.add('hidden');
                }
            });
        }

        // Engineering DNA Panel (Project-based distribution calculated from data)
        if (dnaPanel) {
            const totalLinks = data.projects.reduce((sum, p) => sum + p.tech.length, 0);
            const domainCounts = data.domains.map((d) => ({
                label: d.short,
                color: d.color,
                count: getProjectsForDomain(d.id).length
            })).sort((a, b) => b.count - a.count).slice(0, 6);
            const maxC = Math.max(1, ...domainCounts.map((c) => c.count));

            dnaPanel.innerHTML = `
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                    <div>
                        <h3 class="text-sm font-black uppercase tracking-wider text-[#25231F] dark:text-white font-display">Engineering DNA</h3>
                        <p class="text-[11px] text-[#77736B] dark:text-slate-400">Project-based representation calculated from ${data.projects.length} verified repositories</p>
                    </div>
                    <div class="flex flex-wrap gap-3 text-xs font-mono font-bold text-[#25231F] dark:text-slate-200">
                        <span>${data.projects.length} Projects</span>
                        <span>·</span>
                        <span>${data.technologies.length} Technologies</span>
                        <span>·</span>
                        <span>${totalLinks} Links</span>
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    ${domainCounts.map((dc) => `
                        <div class="p-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-[#D7D0C3] dark:border-slate-800 space-y-1.5">
                            <div class="flex items-center justify-between text-xs font-bold">
                                <span class="text-[#25231F] dark:text-slate-200">${dc.label}</span>
                                <span class="font-mono text-[11px] text-[#77736B] dark:text-slate-400">${dc.count} projects</span>
                            </div>
                            <div class="h-1.5 w-full rounded-full bg-[#EAE5DA] dark:bg-slate-800 overflow-hidden">
                                <div class="h-full rounded-full" style="width: ${Math.round((dc.count / maxC) * 100)}%; background: ${dc.color};"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        // Bottom Stats Bar
        if (footerBar) {
            const pCount = String(data.projects.length).padStart(2, '0');
            const tCount = String(data.technologies.length).padStart(2, '0');
            const dCount = String(data.domains.length).padStart(2, '0');
            footerBar.textContent = `${pCount} PROJECTS  ·  ${tCount} VERIFIED TECHNOLOGIES  ·  ${dCount} ENGINEERING DOMAINS`;
        }

        // Mobile Node Explorer
        if (mobileExplorer) {
            const renderMobile = () => {
                const filteredDomains = mobileDomainFilter === 'all'
                    ? data.domains
                    : data.domains.filter((d) => d.id === mobileDomainFilter);

                mobileExplorer.innerHTML = `
                    <div class="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        <button type="button" data-mob-dom="all" class="atlas-pathway-pill ${mobileDomainFilter === 'all' ? 'is-active' : ''}">All Domains</button>
                        ${data.domains.map((d) => `
                            <button type="button" data-mob-dom="${d.id}" class="atlas-pathway-pill ${mobileDomainFilter === d.id ? 'is-active' : ''}">${d.short}</button>
                        `).join('')}
                    </div>
                    <div class="space-y-3 mt-2">
                        ${filteredDomains.map((d) => {
                            const techs = getTechsForDomain(d.id);
                            return `
                                <div class="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/70 border border-[#D7D0C3] dark:border-slate-800 space-y-2.5">
                                    <div class="flex items-center justify-between">
                                        <span class="text-sm font-black text-[#25231F] dark:text-white">${d.label}</span>
                                        <span class="size-2.5 rounded-full" style="background:${d.color}"></span>
                                    </div>
                                    <div class="flex flex-wrap gap-1.5">
                                        ${techs.map((t) => `
                                            <button type="button" data-mob-tech="${t.id}" class="px-2.5 py-1 rounded-lg bg-[#F5F1E9] dark:bg-slate-800 border border-[#D7D0C3] dark:border-slate-700 text-xs font-bold text-[#25231F] dark:text-slate-200 ${selectedId === t.id ? 'ring-2 ring-blue-500' : ''}">
                                                ${t.label}
                                            </button>
                                        `).join('')}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                `;

                mobileExplorer.querySelectorAll('[data-mob-dom]').forEach((b) => {
                    b.addEventListener('click', () => {
                        mobileDomainFilter = b.getAttribute('data-mob-dom');
                        renderMobile();
                    });
                });
                mobileExplorer.querySelectorAll('[data-mob-tech]').forEach((b) => {
                    b.addEventListener('click', () => {
                        selectNode(b.getAttribute('data-mob-tech'));
                        renderMobile();
                        if (inspectorEl) inspectorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    });
                });
            };
            renderMobile();
        }

        // Interactive Canvas Renderer (2D Constellation + Optional 3D Orbit)
        if (canvas) {
            const ctx = canvas.getContext('2d');
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            let width = 800;
            let height = 560;
            let dpr = Math.min(window.devicePixelRatio || 1, 2);

            function resizeCanvas() {
                const parent = canvas.parentElement;
                if (!parent) return;
                dpr = Math.min(window.devicePixelRatio || 1, 2);
                width = Math.max(300, parent.clientWidth);
                height = Math.max(420, parent.clientHeight);
                canvas.width = Math.floor(width * dpr);
                canvas.height = Math.floor(height * dpr);
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            resizeCanvas();
            if ('ResizeObserver' in window) {
                new ResizeObserver(resizeCanvas).observe(canvas.parentElement);
            } else {
                window.addEventListener('resize', resizeCanvas);
            }

            // Zoom buttons
            const zoomInBtn = root.querySelector('#atlas-zoom-in');
            const zoomOutBtn = root.querySelector('#atlas-zoom-out');
            const zoomResetBtn = root.querySelector('#atlas-zoom-reset');
            if (zoomInBtn) zoomInBtn.addEventListener('click', () => { camZoom = Math.min(1.8, camZoom * 1.18); });
            if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => { camZoom = Math.max(0.45, camZoom / 1.18); });
            if (zoomResetBtn) zoomResetBtn.addEventListener('click', () => { camX = 0; camY = 0; camZoom = 0.92; orbitYaw = 0; orbitPitch = 0.18; });

            function projectNode(n) {
                if (orbit3D) {
                    const cosY = Math.cos(orbitYaw);
                    const sinY = Math.sin(orbitYaw);
                    const cosP = Math.cos(orbitPitch);
                    const sinP = Math.sin(orbitPitch);

                    const x1 = n.x * cosY - n.z * sinY;
                    const z1 = n.x * sinY + n.z * cosY;
                    const y2 = n.y * cosP - z1 * sinP;
                    const z2 = n.y * sinP + z1 * cosP;

                    const perspective = 680 / Math.max(220, 680 + z2);
                    return {
                        sx: width / 2 + camX + x1 * perspective * camZoom,
                        sy: height / 2 + camY + y2 * perspective * camZoom,
                        scale: perspective * camZoom,
                        depth: z2
                    };
                }
                return {
                    sx: width / 2 + camX + n.x * camZoom,
                    sy: height / 2 + camY + n.y * camZoom,
                    scale: camZoom,
                    depth: 0
                };
            }

            let dragMode = null; // 'node' | 'pan'
            let dragNode = null;
            let lastPtrX = 0;
            let lastPtrY = 0;
            let movedDist = 0;
            let hoverId = null;

            function hitTest(px, py) {
                const list = Array.from(nodeMap.values());
                for (let i = list.length - 1; i >= 0; i--) {
                    const n = list[i];
                    const p = projectNode(n);
                    const r = Math.max(12, n.radius * p.scale + 4);
                    if (Math.hypot(px - p.sx, py - p.sy) <= r) {
                        return n;
                    }
                }
                return null;
            }

            canvas.addEventListener('pointerdown', (e) => {
                const rect = canvas.getBoundingClientRect();
                const px = e.clientX - rect.left;
                const py = e.clientY - rect.top;
                lastPtrX = e.clientX;
                lastPtrY = e.clientY;
                movedDist = 0;

                const hit = hitTest(px, py);
                if (hit && !orbit3D) {
                    dragMode = 'node';
                    dragNode = hit;
                } else {
                    dragMode = 'pan';
                }
                canvas.classList.add('is-dragging');
            });

            window.addEventListener('pointermove', (e) => {
                const rect = canvas.getBoundingClientRect();
                if (!dragMode) {
                    const px = e.clientX - rect.left;
                    const py = e.clientY - rect.top;
                    if (px >= 0 && py >= 0 && px <= rect.width && py <= rect.height) {
                        const hit = hitTest(px, py);
                        hoverId = hit ? hit.id : null;
                        canvas.style.cursor = hit ? 'pointer' : 'grab';
                    }
                    return;
                }
                const dx = e.clientX - lastPtrX;
                const dy = e.clientY - lastPtrY;
                movedDist += Math.hypot(dx, dy);
                lastPtrX = e.clientX;
                lastPtrY = e.clientY;

                if (dragMode === 'node' && dragNode) {
                    dragNode.x += dx / camZoom;
                    dragNode.y += dy / camZoom;
                } else if (dragMode === 'pan') {
                    if (orbit3D) {
                        orbitYaw += dx * 0.008;
                        orbitPitch = Math.max(-0.8, Math.min(0.8, orbitPitch + dy * 0.006));
                    } else {
                        camX += dx;
                        camY += dy;
                    }
                }
            }, { passive: true });

            window.addEventListener('pointerup', (e) => {
                if (!dragMode) return;
                const wasClick = movedDist < 6;
                if (wasClick) {
                    const rect = canvas.getBoundingClientRect();
                    const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top);
                    if (hit) {
                        activePathwayId = null;
                        if (pathwayContainer) {
                            pathwayContainer.querySelectorAll('[data-pathway]').forEach((b) => b.classList.remove('is-active'));
                        }
                        selectNode(hit.id);
                    }
                }
                dragMode = null;
                dragNode = null;
                canvas.classList.remove('is-dragging');
            });

            canvas.addEventListener('wheel', (e) => {
                e.preventDefault();
                const factor = e.deltaY < 0 ? 1.08 : 0.92;
                camZoom = Math.max(0.45, Math.min(1.85, camZoom * factor));
            }, { passive: false });

            let inView = true;
            let rafId = null;

            function drawFrame(now) {
                const isDark = document.documentElement.classList.contains('dark');
                ctx.clearRect(0, 0, width, height);

                if (orbit3D && !dragMode && !reducedMotion) {
                    orbitYaw += 0.0022;
                }

                const hi = getHighlightedSet();
                const projected = new Map();
                nodeMap.forEach((n, id) => projected.set(id, projectNode(n)));

                // Draw Edges
                edges.forEach((e) => {
                    const p1 = projected.get(e.from);
                    const p2 = projected.get(e.to);
                    if (!p1 || !p2) return;
                    const isLit = !hi || (hi.has(e.from) && hi.has(e.to));

                    ctx.beginPath();
                    ctx.moveTo(p1.sx, p1.sy);
                    ctx.lineTo(p2.sx, p2.sy);
                    if (isLit) {
                        ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.55)' : 'rgba(37, 99, 235, 0.42)';
                        ctx.lineWidth = e.kind === 'core-domain' ? 2 : 1.3;
                    } else {
                        ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(119, 115, 107, 0.14)';
                        ctx.lineWidth = 0.8;
                    }
                    ctx.stroke();
                });

                // Sort back-to-front in 3D mode
                const ordered = Array.from(nodeMap.values()).sort((a, b) => projected.get(b.id).depth - projected.get(a.id).depth);

                ordered.forEach((n) => {
                    const p = projected.get(n.id);
                    const isLit = !hi || hi.has(n.id);
                    const isSel = n.id === selectedId || n.id === hoverId;
                    const r = Math.max(4, n.radius * p.scale);
                    const alpha = isLit ? 1 : 0.22;

                    ctx.save();
                    ctx.globalAlpha = alpha;

                    // Distinct shapes by category:
                    // Project = rounded diamond; Identity = double ring; Domain/Tech = circle
                    if (n.kind === 'project') {
                        ctx.translate(p.sx, p.sy);
                        ctx.rotate(Math.PI / 4);
                        ctx.fillStyle = n.color;
                        ctx.fillRect(-r * 0.78, -r * 0.78, r * 1.56, r * 1.56);
                        ctx.strokeStyle = isDark ? '#e2e8f0' : '#F5F1E9';
                        ctx.lineWidth = 1.6;
                        ctx.strokeRect(-r * 0.78, -r * 0.78, r * 1.56, r * 1.56);
                        ctx.restore();
                    } else {
                        ctx.beginPath();
                        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
                        ctx.fillStyle = n.kind === 'identity' ? (isDark ? '#2563EB' : '#25231F') : n.color;
                        ctx.fill();

                        if (isSel || n.kind === 'identity' || n.kind === 'domain') {
                            ctx.lineWidth = isSel ? 2.5 : 1.5;
                            ctx.strokeStyle = isSel ? '#0891B2' : (isDark ? '#e2e8f0' : '#F5F1E9');
                            ctx.stroke();
                        }
                        ctx.restore();
                    }

                    // Label rendering (always visible for identity, domains, selected/lit nodes)
                    if (n.kind === 'identity' || n.kind === 'domain' || isSel || (hi && isLit) || camZoom > 1.08) {
                        ctx.save();
                        ctx.globalAlpha = isLit ? 0.96 : 0.25;
                        ctx.font = n.kind === 'identity'
                            ? '800 11px Outfit, sans-serif'
                            : n.kind === 'domain'
                                ? '700 10.5px Outfit, sans-serif'
                                : '600 10px Inter, sans-serif';
                        ctx.textAlign = 'center';
                        ctx.fillStyle = n.kind === 'identity'
                            ? '#FFFFFF'
                            : (isDark ? '#F1F5F9' : '#25231F');

                        if (n.kind === 'identity') {
                            ctx.fillText(n.label, p.sx, p.sy - 2);
                            ctx.font = '700 7.5px Inter, sans-serif';
                            ctx.fillStyle = '#93C5FD';
                            ctx.fillText('SWE', p.sx, p.sy + 9);
                        } else {
                            ctx.fillText(n.label, p.sx, p.sy + r + 12);
                        }
                        ctx.restore();
                    }
                });

                if (inView && !document.hidden && (!reducedMotion || orbit3D || dragMode)) {
                    rafId = requestAnimationFrame(drawFrame);
                } else {
                    rafId = null;
                }
            }

            function start() {
                if (rafId === null && inView && !document.hidden) {
                    rafId = requestAnimationFrame(drawFrame);
                }
            }

            if ('IntersectionObserver' in window) {
                const io = new IntersectionObserver((entries) => {
                    inView = entries[0] ? entries[0].isIntersecting : true;
                    if (inView) start();
                    else if (rafId !== null) {
                        cancelAnimationFrame(rafId);
                        rafId = null;
                    }
                }, { threshold: 0.05 });
                io.observe(canvas);
            }

            start();
        }

        // Initial selection
        selectNode('tech-python');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initEngineeringAtlas, { once: true });
    } else {
        initEngineeringAtlas();
    }
})();
