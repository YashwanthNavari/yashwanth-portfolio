/**
 * journal-app.js
 * Powers The Engineering Journal (blog.html) discovery/filtering/fieldnotes
 * and the Editorial Article Reader (article.html?slug=...).
 */
(function () {
    'use strict';

    function initBlogJournal() {
        const coverEl = document.getElementById('journal-cover-story');
        const gridEl = document.getElementById('journal-articles-grid');
        const fieldnotesEl = document.getElementById('journal-fieldnotes-grid');
        const data = window.JOURNAL_DATA;
        if (!gridEl || !data) return;

        let activeCategory = 'all';
        let searchQuery = '';
        let sortMode = 'featured';

        const filterBtns = document.querySelectorAll('[data-journal-cat]');
        const searchInput = document.getElementById('journal-search-input');
        const sortSelect = document.getElementById('journal-sort-select');
        const countEl = document.getElementById('journal-result-count');

        // Render Featured Cover Story
        const coverArticle = data.articles.find((a) => a.featured) || data.articles[0];
        if (coverEl && coverArticle) {
            coverEl.innerHTML = `
                <article class="journal-cover-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    <div class="lg:col-span-5 bg-[#EAE5DA] dark:bg-slate-950 p-6 sm:p-8 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#D7D0C3] dark:border-slate-800">
                        <a href="article.html?slug=${coverArticle.slug}" class="block w-full rounded-2xl overflow-hidden shadow-md bg-white/90 dark:bg-slate-900 p-3">
                            <img src="${coverArticle.image}" alt="${coverArticle.imageAlt || coverArticle.title}" loading="eager" decoding="async" class="w-full max-h-[310px] object-contain rounded-xl transition-transform duration-500 hover:scale-[1.02]" />
                        </a>
                    </div>
                    <div class="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
                        <div class="space-y-4">
                            <div class="flex flex-wrap items-center gap-3 text-xs font-black uppercase tracking-widest text-[#803F46] dark:text-amber-400">
                                <span>Cover Story</span>
                                <span class="text-[#77736B] dark:text-slate-500">·</span>
                                <span>${coverArticle.category}</span>
                            </div>
                            <h2 class="text-2xl sm:text-4xl font-black text-[#25231F] dark:text-white leading-[1.12] font-display">
                                <a href="article.html?slug=${coverArticle.slug}" class="hover:text-[#803F46] dark:hover:text-blue-400 transition-colors">
                                    ${coverArticle.title}
                                </a>
                            </h2>
                            <p class="text-sm sm:text-base text-[#77736B] dark:text-slate-300 leading-relaxed">
                                ${coverArticle.excerpt}
                            </p>
                        </div>

                        <div class="pt-5 border-t border-[#D7D0C3] dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                            <div class="flex items-center gap-3">
                                <img src="images/avatar_circle.webp" alt="${coverArticle.author}" loading="lazy" decoding="async" class="size-10 rounded-full object-cover border border-[#D7D0C3]" />
                                <div class="text-xs">
                                    <span class="font-extrabold text-[#25231F] dark:text-white block">${coverArticle.author}</span>
                                    <span class="text-[#77736B] dark:text-slate-400 font-mono">${coverArticle.date} · ${coverArticle.readTime}</span>
                                </div>
                            </div>
                            <a href="article.html?slug=${coverArticle.slug}" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25231F] hover:bg-[#803F46] dark:bg-blue-600 dark:hover:bg-blue-500 text-[#F5F1E9] text-xs font-black uppercase tracking-wider transition-colors">
                                <span>Read Story</span>
                                <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                            </a>
                        </div>
                    </div>
                </article>
            `;
        }

        function renderArticles() {
            const q = searchQuery.trim().toLowerCase();
            let list = data.articles.filter((a) => !a.featured);

            if (activeCategory !== 'all') {
                list = list.filter((a) => a.category === activeCategory);
            }

            if (q) {
                list = list.filter((a) => {
                    const hay = `${a.title} ${a.excerpt} ${a.category} ${(a.tags || []).join(' ')}`.toLowerCase();
                    return hay.includes(q);
                });
            }

            if (sortMode === 'latest') {
                list.sort((a, b) => (b.sortDate || '').localeCompare(a.sortDate || ''));
            } else if (sortMode === 'quick') {
                list.sort((a, b) => parseInt(a.readTime, 10) - parseInt(b.readTime, 10));
            }

            if (countEl) {
                countEl.textContent = `Showing ${list.length} ${list.length === 1 ? 'entry' : 'entries'}`;
            }

            if (!list.length) {
                gridEl.innerHTML = `
                    <div class="md:col-span-2 lg:col-span-3 p-10 rounded-3xl bg-white/75 dark:bg-slate-900/70 border border-[#D7D0C3] dark:border-slate-800 text-center space-y-2">
                        <p class="text-base font-extrabold text-[#25231F] dark:text-white">No matching journal entries</p>
                        <p class="text-xs text-[#77736B] dark:text-slate-400">Try clearing your search or switching categories.</p>
                    </div>
                `;
                return;
            }

            gridEl.innerHTML = list.map((a) => {
                const href = `article.html?slug=${a.slug}`;
                if (a.treatment === 'case-study') {
                    return `
                        <article class="journal-case-card md:col-span-2 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-stretch gap-6">
                            <a href="${href}" class="w-full sm:w-48 shrink-0 rounded-2xl overflow-hidden bg-[#EAE5DA] dark:bg-slate-900 border border-[#D7D0C3] dark:border-slate-800 flex items-center justify-center p-2">
                                <img src="${a.image}" alt="${a.imageAlt || a.title}" loading="lazy" decoding="async" class="w-full h-40 sm:h-full object-contain rounded-xl" />
                            </a>
                            <div class="flex-1 flex flex-col justify-between gap-4">
                                <div class="space-y-2.5">
                                    <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                                        <span class="text-[#803F46] dark:text-cyan-400">Engineering Case Study · ${a.category}</span>
                                        <span class="font-mono text-[#77736B] dark:text-slate-400">${a.date} · ${a.readTime}</span>
                                    </div>
                                    <h3 class="text-xl sm:text-2xl font-black text-[#25231F] dark:text-white leading-snug font-display">
                                        <a href="${href}" class="hover:text-[#803F46] dark:hover:text-blue-400 transition-colors">${a.title}</a>
                                    </h3>
                                    ${a.problem ? `<p class="text-xs font-semibold text-[#25231F] dark:text-slate-200 bg-[#EAE5DA]/75 dark:bg-slate-800/70 px-3 py-2 rounded-xl"><span class="uppercase tracking-wider text-[10px] text-[#803F46] dark:text-cyan-400 mr-1.5">Problem:</span>${a.problem}</p>` : ''}
                                    <p class="text-sm text-[#77736B] dark:text-slate-300 leading-relaxed">${a.excerpt}</p>
                                </div>
                                <div class="pt-3 border-t border-[#D7D0C3]/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                                    ${a.project ? `<a href="https://github.com/YashwanthNavari/${a.project.repo}" target="_blank" rel="noopener noreferrer" class="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 hover:underline">Project: ${a.project.name} ↗</a>` : '<span></span>'}
                                    <a href="${href}" class="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#25231F] dark:text-white hover:text-[#803F46]">
                                        <span>Read Case Study</span>
                                        <span aria-hidden="true">→</span>
                                    </a>
                                </div>
                            </div>
                        </article>
                    `;
                }

                if (a.treatment === 'note') {
                    return `
                        <article class="journal-note-card rounded-2xl p-6 flex flex-col justify-between gap-4">
                            <div class="space-y-2.5">
                                <div class="flex items-center justify-between gap-2 text-[10.5px] font-bold uppercase tracking-wider">
                                    <span class="text-blue-700 dark:text-blue-400">Technical Note · ${a.category}</span>
                                    <span class="font-mono text-[#77736B] dark:text-slate-400">${a.readTime}</span>
                                </div>
                                <h3 class="text-lg font-black text-[#25231F] dark:text-white leading-snug font-display">
                                    <a href="${href}" class="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">${a.title}</a>
                                </h3>
                                <p class="text-xs sm:text-sm text-[#77736B] dark:text-slate-300 leading-relaxed">${a.excerpt}</p>
                            </div>
                            <div class="pt-3 border-t border-[#D7D0C3]/70 dark:border-slate-800 flex items-center justify-between text-xs">
                                <span class="font-mono text-[11px] text-[#77736B] dark:text-slate-400">${a.date}</span>
                                <a href="${href}" class="font-black uppercase tracking-wider text-[#25231F] dark:text-white hover:text-blue-600">Read Note →</a>
                            </div>
                        </article>
                    `;
                }

                // Editorial Story
                return `
                    <article class="journal-story-card rounded-3xl overflow-hidden flex flex-col justify-between">
                        <div>
                            <a href="${href}" class="block h-44 bg-[#EAE5DA] dark:bg-slate-900 border-b border-[#D7D0C3] dark:border-slate-800 overflow-hidden p-3 flex items-center justify-center">
                                <img src="${a.image}" alt="${a.imageAlt || a.title}" loading="lazy" decoding="async" class="max-h-full max-w-full object-contain rounded-xl transition-transform duration-500 hover:scale-[1.03]" />
                            </a>
                            <div class="p-6 space-y-2.5">
                                <div class="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                                    <span class="text-[#803F46] dark:text-cyan-400">${a.category}</span>
                                    <span class="font-mono text-[#77736B] dark:text-slate-400">${a.date} · ${a.readTime}</span>
                                </div>
                                <h3 class="text-xl font-black text-[#25231F] dark:text-white leading-snug font-display">
                                    <a href="${href}" class="hover:text-[#803F46] dark:hover:text-blue-400 transition-colors">${a.title}</a>
                                </h3>
                                <p class="text-xs sm:text-sm text-[#77736B] dark:text-slate-300 leading-relaxed">${a.excerpt}</p>
                            </div>
                        </div>
                        <div class="px-6 pb-6 pt-3 border-t border-[#D7D0C3]/70 dark:border-slate-800 flex items-center justify-between text-xs">
                            <span class="font-semibold text-[#77736B] dark:text-slate-400">${a.author}</span>
                            <a href="${href}" class="font-black uppercase tracking-wider text-[#25231F] dark:text-white hover:text-[#803F46]">Read Story →</a>
                        </div>
                    </article>
                `;
            }).join('');
        }

        // Render Fieldnotes
        if (fieldnotesEl && Array.isArray(data.fieldnotes)) {
            fieldnotesEl.innerHTML = data.fieldnotes.map((fn) => `
                <article class="journal-fieldnote-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-3">
                    <div class="space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <span class="px-2.5 py-0.5 rounded-full bg-[#EAE5DA] dark:bg-slate-800 text-[10px] font-black uppercase tracking-wider text-[#803F46] dark:text-cyan-400">${fn.topic}</span>
                            <span class="text-[11px] font-mono text-[#77736B] dark:text-slate-400">${fn.project}</span>
                        </div>
                        <h3 class="text-base font-black text-[#25231F] dark:text-white leading-snug font-display">${fn.title}</h3>
                        <p class="text-xs sm:text-sm text-[#77736B] dark:text-slate-300 leading-relaxed">${fn.observation}</p>
                    </div>
                    <div class="pt-3 border-t border-[#D7D0C3]/70 dark:border-slate-800 flex items-center justify-between text-xs">
                        <a href="https://github.com/YashwanthNavari/${fn.repo}" target="_blank" rel="noopener noreferrer" class="font-bold text-blue-600 dark:text-blue-400 hover:underline">
                            Inspect ${fn.project} on GitHub ↗
                        </a>
                        <a href="projects.html" class="text-[11px] font-bold text-[#77736B] hover:text-[#25231F] dark:hover:text-white">Projects →</a>
                    </div>
                </article>
            `).join('');
        }

        filterBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                activeCategory = btn.getAttribute('data-journal-cat');
                filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
                renderArticles();
            });
        });

        if (searchInput) {
            searchInput.addEventListener('input', () => {
                searchQuery = searchInput.value;
                renderArticles();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                sortMode = sortSelect.value;
                renderArticles();
            });
        }

        renderArticles();
    }

    function initArticleReader() {
        const readerEl = document.getElementById('journal-article-reader');
        const data = window.JOURNAL_DATA;
        if (!readerEl || !data) return;

        const params = new URLSearchParams(window.location.search);
        const slug = params.get('slug') || 'iot-design-patent';
        const idx = data.articles.findIndex((a) => a.slug === slug);
        const article = idx >= 0 ? data.articles[idx] : data.articles[0];
        const prevArticle = idx > 0 ? data.articles[idx - 1] : null;
        const nextArticle = idx >= 0 && idx < data.articles.length - 1 ? data.articles[idx + 1] : null;

        // Update SEO metadata dynamically
        document.title = `${article.title} | The Engineering Journal — Navari Yashwanth Reddy`;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.setAttribute('content', article.excerpt);

        const tocEl = document.getElementById('article-toc');
        if (tocEl && article.sections) {
            tocEl.innerHTML = article.sections.map((s, i) => `
                <a href="#sec-${i}" class="block text-xs font-semibold text-[#77736B] dark:text-slate-400 hover:text-[#25231F] dark:hover:text-white py-1 border-l-2 border-transparent hover:border-[#803F46] pl-3 transition-colors">
                    ${s.heading}
                </a>
            `).join('');
        }

        const sectionsHTML = (article.sections || []).map((s, i) => `
            <section id="sec-${i}" class="scroll-mt-24">
                <h2>${s.heading}</h2>
                ${(s.paragraphs || []).map((p) => `<p>${p}</p>`).join('')}
                ${s.code ? `<pre><code>${s.code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>` : ''}
            </section>
        `).join('');

        const related = data.articles.filter((a) => a.slug !== article.slug && a.category === article.category).slice(0, 2);

        readerEl.innerHTML = `
            <header class="space-y-5 pb-8 border-b border-[#D7D0C3] dark:border-slate-800">
                <div class="flex flex-wrap items-center gap-3 text-xs font-black uppercase tracking-widest text-[#803F46] dark:text-cyan-400">
                    <a href="blog.html" class="hover:underline">The Engineering Journal</a>
                    <span>/</span>
                    <span>${article.category}</span>
                </div>
                <h1 class="text-3xl sm:text-5xl font-black text-[#25231F] dark:text-white leading-[1.1] font-display">${article.title}</h1>
                <p class="text-base sm:text-xl text-[#77736B] dark:text-slate-300 leading-relaxed">${article.excerpt}</p>
                <div class="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <div class="flex items-center gap-3">
                        <img src="images/avatar_circle.webp" alt="${article.author}" class="size-11 rounded-full object-cover border border-[#D7D0C3]" />
                        <div class="text-xs">
                            <span class="font-extrabold text-[#25231F] dark:text-white block">${article.author}</span>
                            <span class="text-[#77736B] dark:text-slate-400 font-mono">Software Engineer · ${article.date} · ${article.readTime}</span>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                        ${(article.tags || []).map((t) => `<span class="px-2.5 py-1 rounded-full bg-white/80 dark:bg-slate-800 border border-[#D7D0C3] dark:border-slate-700 text-[11px] font-bold">${t}</span>`).join('')}
                    </div>
                </div>
            </header>

            ${article.image ? `
            <figure class="my-8 rounded-3xl overflow-hidden bg-[#EAE5DA] dark:bg-slate-900 border border-[#D7D0C3] dark:border-slate-800 p-4 flex items-center justify-center">
                <img src="${article.image}" alt="${article.imageAlt || article.title}" class="max-h-[420px] w-auto object-contain rounded-2xl shadow-md" />
            </figure>` : ''}

            <div class="journal-prose">${sectionsHTML}</div>

            ${article.project ? `
            <div class="my-10 p-6 rounded-2xl bg-white/85 dark:bg-slate-900/80 border border-[#D7D0C3] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <span class="text-[10px] font-black uppercase tracking-widest text-[#803F46] dark:text-cyan-400 block mb-1">Related Engineering Project</span>
                    <h3 class="text-lg font-black text-[#25231F] dark:text-white">${article.project.name}</h3>
                </div>
                <div class="flex flex-wrap gap-2.5">
                    <a href="https://github.com/YashwanthNavari/${article.project.repo}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-[#25231F] dark:bg-blue-600 text-white text-xs font-bold">GitHub Repository ↗</a>
                    <a href="projects.html" class="px-4 py-2 rounded-xl bg-[#EAE5DA] dark:bg-slate-800 text-[#25231F] dark:text-white text-xs font-bold">Explore Projects</a>
                </div>
            </div>` : ''}

            <nav class="mt-10 pt-8 border-t border-[#D7D0C3] dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4" aria-label="Article navigation">
                ${prevArticle ? `<a href="article.html?slug=${prevArticle.slug}" class="p-4 rounded-2xl bg-white/75 dark:bg-slate-900/70 border border-[#D7D0C3] dark:border-slate-800 hover:border-[#803F46] transition-colors"><span class="text-[10px] font-bold uppercase tracking-wider text-[#77736B] block">← Previous</span><span class="text-sm font-black text-[#25231F] dark:text-white">${prevArticle.title}</span></a>` : '<div></div>'}
                ${nextArticle ? `<a href="article.html?slug=${nextArticle.slug}" class="p-4 rounded-2xl bg-white/75 dark:bg-slate-900/70 border border-[#D7D0C3] dark:border-slate-800 hover:border-[#803F46] transition-colors text-right"><span class="text-[10px] font-bold uppercase tracking-wider text-[#77736B] block">Next →</span><span class="text-sm font-black text-[#25231F] dark:text-white">${nextArticle.title}</span></a>` : ''}
            </nav>

            ${related.length ? `
            <section class="mt-12 pt-8 border-t border-[#D7D0C3] dark:border-slate-800 space-y-4">
                <h3 class="text-lg font-black text-[#25231F] dark:text-white font-display">Related Articles</h3>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    ${related.map((r) => `
                        <a href="article.html?slug=${r.slug}" class="p-5 rounded-2xl bg-white/75 dark:bg-slate-900/70 border border-[#D7D0C3] dark:border-slate-800 hover:border-[#803F46] transition-colors block">
                            <span class="text-[10px] font-bold uppercase tracking-wider text-[#803F46] dark:text-cyan-400">${r.category} · ${r.readTime}</span>
                            <h4 class="text-base font-black text-[#25231F] dark:text-white mt-1">${r.title}</h4>
                        </a>
                    `).join('')}
                </div>
            </section>` : ''}
        `;

        // Reading Progress Indicator
        const bar = document.getElementById('reading-progress-bar');
        if (bar) {
            window.addEventListener('scroll', () => {
                const docH = document.documentElement.scrollHeight - window.innerHeight;
                const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
                bar.style.width = pct + '%';
            }, { passive: true });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initBlogJournal();
            initArticleReader();
        }, { once: true });
    } else {
        initBlogJournal();
        initArticleReader();
    }
})();
