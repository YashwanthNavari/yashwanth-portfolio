/**
 * journal-app.js
 * Signature Edition controller for blog.html (The Engineering Journal)
 * and article.html (Editorial Long-Form Reader).
 */
(function () {
    'use strict';

    const FALLBACK_IMAGE = 'assets/images/journal/08-software-architecture.webp';
    const GITHUB_BASE = 'https://github.com/YashwanthNavari/';

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function highlightMatch(text, query) {
        const safe = escapeHtml(text);
        if (!query) return safe;
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (!escapedQuery) return safe;
        const regex = new RegExp(`(${escapedQuery})`, 'gi');
        return safe.replace(regex, '<mark class="journal-highlight">$1</mark>');
    }

    function slugifyHeading(text) {
        return String(text || '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }

    function initBackToTop() {
        const btn = document.getElementById('journal-back-to-top');
        if (!btn) return;
        const toggle = () => {
            if (window.scrollY > 360) {
                btn.classList.add('is-visible');
            } else {
                btn.classList.remove('is-visible');
            }
        };
        window.addEventListener('scroll', toggle, { passive: true });
        toggle();
        btn.addEventListener('click', () => {
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        });
    }

    function observeScrollReveals(container) {
        if (!container) return;
        const targets = container.querySelectorAll('.journal-scroll-reveal');
        if (!targets.length) return;

        if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            targets.forEach((el) => el.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
        );

        targets.forEach((el, idx) => {
            el.style.transitionDelay = `${Math.min(idx * 45, 240)}ms`;
            observer.observe(el);
        });
    }

    function renderCoverStory(article) {
        const host = document.getElementById('journal-cover-story');
        if (!host || !article) return;

        const tags = (article.tags || [])
            .map((t) => `<span class="px-2.5 py-1 rounded-full bg-white/75 dark:bg-slate-800/80 border border-blue-200/70 dark:border-slate-700 text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">${escapeHtml(t)}</span>`)
            .join('');

        host.innerHTML = `
            <article class="journal-glass-surface journal-interactive-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div class="lg:col-span-6 relative bg-gradient-to-br from-[#08111F] via-[#0F1E36] to-[#13294B] p-6 sm:p-8 flex flex-col justify-between gap-4 overflow-hidden">
                    <div class="flex items-center justify-between gap-2 relative z-10">
                        <span class="px-3 py-1 rounded-full bg-blue-600/90 text-white text-[10px] font-black uppercase tracking-widest shadow-sm">
                            Cover Story
                        </span>
                        <span class="px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-cyan-300 text-[10px] font-mono font-bold">
                            Design No. 470097-001
                        </span>
                    </div>

                    <a href="article.html?slug=${encodeURIComponent(article.slug)}" class="block relative rounded-2xl overflow-hidden bg-white/5 border border-white/15 p-3 shadow-2xl">
                        <img src="${escapeHtml(article.image)}"
                             alt="${escapeHtml(article.imageAlt)}"
                             width="${article.imageWidth || 1200}"
                             height="${article.imageHeight || 850}"
                             loading="eager"
                             decoding="async"
                             onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';"
                             class="journal-card-img w-full h-64 sm:h-72 lg:h-80 object-contain rounded-xl" />
                    </a>

                    <div class="flex items-center justify-between text-[11px] font-mono text-slate-300/90 relative z-10">
                        <span>Official Patent Certificate</span>
                        <span class="text-cyan-300">Government of India</span>
                    </div>
                </div>

                <div class="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
                    <div class="space-y-4">
                        <div class="flex flex-wrap items-center gap-2.5 text-xs font-bold">
                            <span class="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-cyan-300 uppercase tracking-wider text-[10px]">
                                ${escapeHtml(article.category)}
                            </span>
                            <span class="text-slate-400">·</span>
                            <span class="text-slate-600 dark:text-slate-400 font-mono text-[11px]">${escapeHtml(article.date)}</span>
                            <span class="text-slate-400">·</span>
                            <span class="text-cyan-700 dark:text-cyan-400 font-mono text-[11px]">${escapeHtml(article.readTime)}</span>
                        </div>

                        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white leading-[1.12] tracking-tight">
                            <a href="article.html?slug=${encodeURIComponent(article.slug)}" class="hover:text-blue-600 dark:hover:text-cyan-400 transition-colors">
                                ${escapeHtml(article.title)}
                            </a>
                        </h2>

                        <p class="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                            ${escapeHtml(article.excerpt)}
                        </p>

                        <div class="flex flex-wrap gap-2 pt-1">${tags}</div>
                    </div>

                    <div class="pt-5 border-t border-blue-200/60 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                        <div class="flex items-center gap-3">
                            <img src="images/avatar_circle.webp" alt="Navari Yashwanth Reddy" width="38" height="38" class="size-9 rounded-full object-cover border border-blue-200 dark:border-slate-700" loading="lazy" />
                            <div>
                                <div class="text-xs font-extrabold text-slate-900 dark:text-white">${escapeHtml(article.author)}</div>
                                <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Software Engineer</div>
                            </div>
                        </div>
                        <a href="article.html?slug=${encodeURIComponent(article.slug)}"
                           class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 transition-all">
                            <span>Read Cover Story</span>
                            <svg class="size-4 journal-arrow-shift" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </a>
                    </div>
                </div>
            </article>
        `;
    }

    function renderArticleCard(article, query) {
        const href = `article.html?slug=${encodeURIComponent(article.slug)}`;
        const titleHtml = highlightMatch(article.title, query);
        const excerptHtml = highlightMatch(article.excerpt, query);
        const imgTag = `
            <img src="${escapeHtml(article.image)}"
                 alt="${escapeHtml(article.imageAlt)}"
                 width="${article.imageWidth || 1280}"
                 height="${article.imageHeight || 720}"
                 loading="lazy"
                 decoding="async"
                 onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';"
                 class="journal-card-img w-full h-full object-cover" />
        `;

        if (article.treatment === 'case-study') {
            return `
                <article class="journal-glass-surface journal-case-card journal-interactive-card journal-scroll-reveal flex flex-col justify-between overflow-hidden">
                    <a href="${href}" class="block relative aspect-video overflow-hidden bg-slate-900/5">
                        ${imgTag}
                        <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-cyan-300 text-[10px] font-black uppercase tracking-wider border border-white/15">
                            Case Study
                        </span>
                    </a>
                    <div class="p-6 flex-1 flex flex-col justify-between gap-4">
                        <div class="space-y-3">
                            <div class="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                <span class="font-bold text-blue-600 dark:text-cyan-400">${escapeHtml(article.category)}</span>
                                <span>${escapeHtml(article.readTime)}</span>
                            </div>
                            <h3 class="text-lg font-black text-slate-900 dark:text-white leading-snug">
                                <a href="${href}" class="hover:text-blue-600 dark:hover:text-cyan-400 transition-colors">${titleHtml}</a>
                            </h3>
                            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${excerptHtml}</p>
                            ${article.problem ? `<div class="p-3 rounded-xl bg-blue-50/70 dark:bg-slate-800/70 border border-blue-200/60 dark:border-slate-700 text-[11.5px] text-slate-700 dark:text-slate-300"><strong class="text-blue-700 dark:text-cyan-400 font-bold">Focus:</strong> ${escapeHtml(article.problem)}</div>` : ''}
                        </div>
                        <div class="pt-3 border-t border-blue-200/50 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                            <span class="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">${escapeHtml(article.project ? article.project.name : article.date)}</span>
                            <a href="${href}" class="inline-flex items-center gap-1.5 font-bold text-blue-600 dark:text-cyan-400 shrink-0">
                                <span>Read Case Study</span>
                                <svg class="size-3.5 journal-arrow-shift" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                            </a>
                        </div>
                    </div>
                </article>
            `;
        }

        if (article.treatment === 'note') {
            const tagsHtml = (article.tags || []).slice(0, 3)
                .map((t) => `<span class="px-2 py-0.5 rounded-md bg-blue-50/80 dark:bg-slate-800/90 border border-blue-200/60 dark:border-slate-700 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300">${escapeHtml(t)}</span>`)
                .join('');

            return `
                <article class="journal-glass-surface journal-note-card journal-interactive-card journal-scroll-reveal flex flex-col justify-between overflow-hidden">
                    <a href="${href}" class="block relative aspect-[16/9] overflow-hidden bg-slate-900/5">
                        ${imgTag}
                        <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/85 dark:bg-slate-900/85 backdrop-blur-md text-cyan-700 dark:text-cyan-300 text-[10px] font-black uppercase tracking-wider border border-cyan-200/80 dark:border-cyan-800/60">
                            Technical Note
                        </span>
                    </a>
                    <div class="p-6 flex-1 flex flex-col justify-between gap-4">
                        <div class="space-y-3">
                            <div class="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                <span class="font-bold text-cyan-700 dark:text-cyan-400">${escapeHtml(article.category)}</span>
                                <span>${escapeHtml(article.date)} · ${escapeHtml(article.readTime)}</span>
                            </div>
                            <h3 class="text-lg font-black text-slate-900 dark:text-white leading-snug">
                                <a href="${href}" class="hover:text-blue-600 dark:hover:text-cyan-400 transition-colors">${titleHtml}</a>
                            </h3>
                            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${excerptHtml}</p>
                            <div class="flex flex-wrap gap-1.5 pt-1">${tagsHtml}</div>
                        </div>
                        <div class="pt-3 border-t border-blue-200/50 dark:border-slate-800 flex items-center justify-between text-xs">
                            <span class="font-mono text-[11px] text-slate-500 dark:text-slate-400">${escapeHtml(article.project ? article.project.name : 'Engineering Note')}</span>
                            <a href="${href}" class="inline-flex items-center gap-1.5 font-bold text-blue-600 dark:text-cyan-400">
                                <span>Read Note</span>
                                <svg class="size-3.5 journal-arrow-shift" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                            </a>
                        </div>
                    </div>
                </article>
            `;
        }

        // Default: Featured Editorial / Technical Story card
        return `
            <article class="journal-glass-surface journal-story-card journal-interactive-card journal-scroll-reveal flex flex-col justify-between overflow-hidden">
                <a href="${href}" class="block relative aspect-video overflow-hidden bg-slate-900/5">
                    ${imgTag}
                    <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-blue-600/90 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-wider">
                        Engineering Story
                    </span>
                </a>
                <div class="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div class="space-y-2.5">
                        <div class="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            <span class="font-bold text-blue-600 dark:text-cyan-400">${escapeHtml(article.category)}</span>
                            <span>${escapeHtml(article.date)} · ${escapeHtml(article.readTime)}</span>
                        </div>
                        <h3 class="text-lg font-black text-slate-900 dark:text-white leading-snug">
                            <a href="${href}" class="hover:text-blue-600 dark:hover:text-cyan-400 transition-colors">${titleHtml}</a>
                        </h3>
                        <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${excerptHtml}</p>
                    </div>
                    <div class="pt-3 border-t border-blue-200/50 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span class="font-mono text-[11px] text-slate-500 dark:text-slate-400">${escapeHtml(article.project ? article.project.name : 'Technical Essay')}</span>
                        <a href="${href}" class="inline-flex items-center gap-1.5 font-bold text-blue-600 dark:text-cyan-400">
                            <span>Read Story</span>
                            <svg class="size-3.5 journal-arrow-shift" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </a>
                    </div>
                </div>
            </article>
        `;
    }

    function renderFieldnotes(notes) {
        const host = document.getElementById('journal-fieldnotes-grid');
        if (!host) return;
        host.innerHTML = notes
            .map(
                (n) => `
                <article class="journal-glass-surface journal-interactive-card journal-scroll-reveal rounded-2xl p-6 flex flex-col justify-between gap-4">
                    <div class="space-y-2.5">
                        <div class="flex items-center justify-between gap-2">
                            <span class="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-cyan-400">
                                <span class="size-1.5 rounded-full bg-cyan-500 journal-pulse-dot"></span>
                                ${escapeHtml(n.topic)}
                            </span>
                            <span class="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-slate-800 border border-blue-200/70 dark:border-slate-700 text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300">
                                ${escapeHtml(n.project)}
                            </span>
                        </div>
                        <h3 class="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug">
                            ${escapeHtml(n.title)}
                        </h3>
                        <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            ${escapeHtml(n.observation)}
                        </p>
                    </div>
                    <div class="pt-3 border-t border-blue-200/50 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span class="font-mono text-[11px] text-slate-500 dark:text-slate-400">Verified Repository Note</span>
                        <a href="${GITHUB_BASE}${encodeURIComponent(n.repo)}" target="_blank" rel="noopener noreferrer"
                           class="inline-flex items-center gap-1.5 font-bold text-blue-600 dark:text-cyan-400 hover:underline">
                            <span>Inspect Repo</span>
                            <svg class="size-3.5 journal-arrow-shift" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </a>
                    </div>
                </article>
            `
            )
            .join('');
        observeScrollReveals(host);
    }

    function initBlogJournal() {
        const grid = document.getElementById('journal-articles-grid');
        if (!grid || !window.JOURNAL_DATA) return;

        const allArticles = window.JOURNAL_DATA.articles || [];
        const featured = allArticles.find((a) => a.featured) || allArticles[0];
        renderCoverStory(featured);
        renderFieldnotes(window.JOURNAL_DATA.fieldnotes || []);

        const state = {
            category: 'all',
            query: '',
            sort: 'featured'
        };

        const searchInput = document.getElementById('journal-search-input');
        const sortSelect = document.getElementById('journal-sort-select');
        const countLabel = document.getElementById('journal-result-count');
        const filterButtons = Array.from(document.querySelectorAll('[data-journal-cat]'));

        function applyFilters() {
            const q = state.query.trim().toLowerCase();
            let list = allArticles.filter((a) => {
                if (state.category === 'all' && featured && a.slug === featured.slug && !q) {
                    return false;
                }
                const catMatch = state.category === 'all' || a.category === state.category;
                if (!catMatch) return false;
                if (!q) return true;
                const haystack = `${a.title} ${a.category} ${a.excerpt} ${(a.tags || []).join(' ')} ${a.project ? a.project.name : ''}`.toLowerCase();
                return haystack.includes(q);
            });

            if (state.sort === 'latest') {
                list = [...list].sort((a, b) => (b.sortDate || '').localeCompare(a.sortDate || ''));
            } else if (state.sort === 'quick') {
                list = [...list].sort((a, b) => parseInt(a.readTime, 10) - parseInt(b.readTime, 10));
            }

            if (countLabel) {
                countLabel.textContent = `${list.length} ${list.length === 1 ? 'entry' : 'entries'} shown`;
            }

            if (!list.length) {
                grid.innerHTML = `
                    <div class="col-span-full journal-glass-surface p-10 rounded-3xl text-center space-y-3">
                        <p class="text-base font-bold text-slate-900 dark:text-white">No engineering entries match your current filter.</p>
                        <p class="text-xs text-slate-500 dark:text-slate-400">Try clearing the search query or selecting All Stories.</p>
                        <button type="button" id="journal-reset-btn" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">Reset Filters</button>
                    </div>
                `;
                const resetBtn = document.getElementById('journal-reset-btn');
                if (resetBtn) {
                    resetBtn.addEventListener('click', () => {
                        state.category = 'all';
                        state.query = '';
                        if (searchInput) searchInput.value = '';
                        filterButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.journalCat === 'all'));
                        applyFilters();
                    });
                }
                return;
            }

            grid.innerHTML = list.map((a) => renderArticleCard(a, state.query.trim())).join('');
            observeScrollReveals(grid);
        }

        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                state.category = btn.dataset.journalCat || 'all';
                filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
                applyFilters();
            });
        });

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                state.query = e.target.value || '';
                applyFilters();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                state.sort = e.target.value;
                applyFilters();
            });
        }

        applyFilters();
    }

    function initArticleReader() {
        const reader = document.getElementById('journal-article-reader');
        if (!reader || !window.JOURNAL_DATA) return;

        const articles = window.JOURNAL_DATA.articles || [];
        const params = new URLSearchParams(window.location.search);
        const slug = params.get('slug') || articles[0].slug;
        const idx = articles.findIndex((a) => a.slug === slug);
        const article = idx >= 0 ? articles[idx] : articles[0];
        const currentIdx = idx >= 0 ? idx : 0;

        document.title = `${article.title} | The Engineering Journal — Navari Yashwanth Reddy`;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.setAttribute('content', article.excerpt);

        const sections = article.sections || [];
        const tocHost = document.getElementById('article-toc');
        if (tocHost) {
            tocHost.innerHTML = sections
                .map((s) => {
                    const id = slugifyHeading(s.heading);
                    return `<a href="#${id}" class="block text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 py-1 transition-colors">${escapeHtml(s.heading)}</a>`;
                })
                .join('');
        }

        const bodyHtml = sections
            .map((s) => {
                const id = slugifyHeading(s.heading);
                const paras = (s.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('');
                const code = s.code ? `<pre><code>${escapeHtml(s.code)}</code></pre>` : '';
                return `<section id="${id}" class="mb-8"><h2>${escapeHtml(s.heading)}</h2>${paras}${code}</section>`;
            })
            .join('');

        const conceptualBlock = article.conceptualImage
            ? `
                <figure class="my-8 journal-glass-surface rounded-2xl p-4">
                    <img src="${escapeHtml(article.conceptualImage)}"
                         alt="Conceptual 3D illustration of IoT connectivity mesh architecture"
                         width="1280"
                         height="720"
                         loading="lazy"
                         decoding="async"
                         class="w-full rounded-xl object-cover aspect-video" />
                    <figcaption class="mt-2.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        Conceptual Architecture Illustration — Distributed M2M IoT sensor mesh telemetry (distinct from the official Design Patent certificate above).
                    </figcaption>
                </figure>
            `
            : '';

        const prevArticle = currentIdx > 0 ? articles[currentIdx - 1] : null;
        const nextArticle = currentIdx < articles.length - 1 ? articles[currentIdx + 1] : null;
        const related = articles
            .filter((a) => a.slug !== article.slug && a.category === article.category)
            .slice(0, 2);

        const repoUrl = article.project ? `${GITHUB_BASE}${encodeURIComponent(article.project.repo)}` : 'https://github.com/YashwanthNavari';
        const isPatentCert = article.imageType === 'verified-certificate';

        reader.innerHTML = `
            <div class="space-y-8">
                <div class="journal-glass-surface rounded-3xl p-6 sm:p-8 lg:p-10 space-y-6">
                    <div class="flex flex-wrap items-center gap-2.5 text-xs font-bold">
                        <a href="blog.html" class="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors">← The Engineering Journal</a>
                        <span class="text-slate-400">/</span>
                        <span class="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-cyan-300 uppercase tracking-wider text-[10px]">${escapeHtml(article.category)}</span>
                    </div>

                    <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white leading-[1.1] tracking-tight">
                        ${escapeHtml(article.title)}
                    </h1>

                    <p class="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                        ${escapeHtml(article.excerpt)}
                    </p>

                    <div class="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-blue-200/60 dark:border-slate-800 text-xs">
                        <div class="flex items-center gap-3">
                            <img src="images/avatar_circle.webp" alt="Navari Yashwanth Reddy" width="36" height="36" class="size-9 rounded-full object-cover border border-blue-200 dark:border-slate-700" />
                            <div>
                                <div class="font-bold text-slate-900 dark:text-white">${escapeHtml(article.author)}</div>
                                <div class="text-[11px] text-slate-500 dark:text-slate-400">Software Engineer</div>
                            </div>
                        </div>
                        <div class="flex items-center gap-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            <span>${escapeHtml(article.date)}</span>
                            <span>·</span>
                            <span class="font-bold text-blue-600 dark:text-cyan-400">${escapeHtml(article.readTime)}</span>
                        </div>
                    </div>
                </div>

                <div class="rounded-3xl overflow-hidden journal-glass-surface p-3 ${isPatentCert ? 'bg-gradient-to-br from-[#08111F] to-[#0F1E36]' : ''}">
                    <img src="${escapeHtml(article.image)}"
                         alt="${escapeHtml(article.imageAlt)}"
                         width="${article.imageWidth || 1280}"
                         height="${article.imageHeight || 720}"
                         onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';"
                         class="w-full max-h-[440px] rounded-2xl ${isPatentCert ? 'object-contain' : 'object-cover'}" />
                </div>

                <div class="journal-glass-surface rounded-3xl p-6 sm:p-8 lg:p-10 journal-prose">
                    ${bodyHtml}
                    ${conceptualBlock}
                </div>

                <div class="journal-dark-glass p-6 sm:p-7 rounded-2xl flex flex-wrap items-center justify-between gap-4 text-white">
                    <div>
                        <span class="text-[10px] font-black uppercase tracking-widest text-cyan-400 block">Related Engineering Project</span>
                        <h3 class="text-lg font-bold mt-0.5">${escapeHtml(article.project ? article.project.name : 'GitHub Portfolio')}</h3>
                    </div>
                    <div class="flex flex-wrap gap-3">
                        <a href="${repoUrl}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors">
                            View on GitHub
                        </a>
                        <a href="projects.html" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-colors">
                            All Projects
                        </a>
                    </div>
                </div>

                <nav class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2" aria-label="Article navigation">
                    ${prevArticle ? `<a href="article.html?slug=${encodeURIComponent(prevArticle.slug)}" class="journal-glass-surface journal-interactive-card p-5 rounded-2xl"><span class="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 block mb-1">← Previous</span><span class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(prevArticle.title)}</span></a>` : '<div></div>'}
                    ${nextArticle ? `<a href="article.html?slug=${encodeURIComponent(nextArticle.slug)}" class="journal-glass-surface journal-interactive-card p-5 rounded-2xl sm:text-right"><span class="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 block mb-1">Next →</span><span class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(nextArticle.title)}</span></a>` : ''}
                </nav>

                ${related.length ? `
                    <section class="pt-4 space-y-4">
                        <h3 class="text-xl font-black text-slate-900 dark:text-white">Related in ${escapeHtml(article.category)}</h3>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            ${related.map((r) => `
                                <a href="article.html?slug=${encodeURIComponent(r.slug)}" class="journal-glass-surface journal-interactive-card p-5 rounded-2xl block">
                                    <span class="text-[10px] font-mono text-blue-600 dark:text-cyan-400 font-bold">${escapeHtml(r.readTime)}</span>
                                    <h4 class="text-base font-bold text-slate-900 dark:text-white mt-1">${escapeHtml(r.title)}</h4>
                                </a>
                            `).join('')}
                        </div>
                    </section>
                ` : ''}
            </div>
        `;

        const progressBar = document.getElementById('reading-progress-bar');
        if (progressBar) {
            const updateProgress = () => {
                const scrollTop = window.scrollY;
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
                progressBar.style.width = `${pct.toFixed(1)}%`;
            };
            window.addEventListener('scroll', updateProgress, { passive: true });
            updateProgress();
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        initBlogJournal();
        initArticleReader();
        initBackToTop();
    });
})();
