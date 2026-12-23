/**
 * career-timeline.js
 * Animated vertical career timeline + accessible Experience Details modal
 * for #experience on index.html.
 */
(function () {
    'use strict';

    const EXPERIENCE_DETAILS = {
        innovexis: {
            badge: 'COMPLETED & VERIFIED INTERNSHIP',
            role: 'Data Science with Gen AI Intern',
            org: 'Innovexis Pvt. Ltd. (IntelliHire Staffing Solution Pvt. Ltd.)',
            period: '01 July 2026 – 01 October 2026 · 3 Months · Remote',
            summary: 'Completed an intensive three-month production internship building intelligent AI-powered applications, machine learning & deep learning pipelines, and LLM-based workflows.',
            contributions: [
                'Engineered end-to-end Python data pipelines, predictive ML models, and statistical analysis workflows.',
                'Built Generative AI and LLM-powered application features using Python, Pandas, NumPy, Scikit-learn, and SQL.',
                'Collaborated with cross-functional engineering teams and earned both an official Certificate of Internship and an executive Letter of Recommendation from Founder / CEO Arushi Mittal.'
            ],
            stack: ['Python', 'Generative AI', 'Large Language Models', 'Machine Learning', 'Deep Learning', 'Data Science'],
            docs: [
                { label: 'Certificate of Internship (PDF)', url: 'images/certs/innovexis_internship_certificate.pdf', tone: 'emerald' },
                { label: 'Letter of Recommendation (PDF)', url: 'images/certs/innovexis_internship_letter.pdf', tone: 'blue' }
            ]
        },
        inamigos: {
            badge: 'VERIFIED INTERNSHIP',
            role: 'AI Web Development Intern',
            org: 'InAmigos Foundation (IAF)',
            period: '23 June 2026 – 06 July 2026 · Remote',
            summary: 'Engineered AI-powered web applications utilizing React, JavaScript, HTML/CSS, and REST APIs, integrating artificial intelligence features into production-oriented software solutions.',
            contributions: [
                'Architected responsive frontend components in React and modern JavaScript.',
                'Integrated REST APIs and embedded AI capabilities into clean web workflows.',
                'Earned the official InAmigos Foundation Internship Completion Certificate.'
            ],
            stack: ['AI Web Integration', 'React Development', 'REST API Integration', 'Frontend Engineering'],
            docs: [
                { label: 'Verified Internship Certificate', url: 'images/certs/inamigos_internship.webp', tone: 'blue' }
            ]
        },
        research: {
            badge: 'RESEARCH & COMPUTER VISION',
            role: 'ML Research Assistant',
            org: 'University AI Lab',
            period: 'January 2022 – December 2022 (Pre-University Research)',
            summary: 'Conducted deep learning research utilizing PyTorch to build computer vision models for anomaly detection in medical imaging.',
            contributions: [
                'Implemented and trained PyTorch-based convolutional vision architectures for medical image anomaly detection.',
                'Evaluated model generalization and preprocessing pipelines across diagnostic imaging datasets.'
            ],
            stack: ['PyTorch', 'Computer Vision', 'Deep Learning', 'Medical Imaging Research'],
            docs: []
        }
    };

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function initReveals(section) {
        const items = section.querySelectorAll('.career-heading-reveal, .career-glass-card');
        if (!items.length) return;

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            items.forEach((el) => el.classList.add('is-visible'));
            return;
        }

        const io = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        items.forEach((el, idx) => {
            el.style.transitionDelay = `${Math.min(idx * 75, 225)}ms`;
            io.observe(el);
        });
    }

    function initTrackProgress(section) {
        const bar = document.getElementById('career-track-progress');
        if (!bar) return;
        if (prefersReducedMotion()) {
            bar.style.transform = 'scaleY(1)';
            return;
        }

        let ticking = false;
        const update = () => {
            ticking = false;
            const rect = section.getBoundingClientRect();
            const vh = window.innerHeight || 800;
            const total = rect.height + vh * 0.35;
            const progressed = vh * 0.65 - rect.top;
            const ratio = Math.max(0.12, Math.min(1, progressed / Math.max(1, total)));
            bar.style.transform = `scaleY(${ratio.toFixed(3)})`;
        };

        window.addEventListener(
            'scroll',
            () => {
                if (!ticking) {
                    ticking = true;
                    requestAnimationFrame(update);
                }
            },
            { passive: true }
        );
        update();
    }

    function initDetailsModal() {
        const modal = document.getElementById('career-details-modal');
        const body = document.getElementById('career-modal-body');
        const closeBtn = document.getElementById('career-modal-close');
        if (!modal || !body || !closeBtn) return;

        let lastTrigger = null;

        function closeModal() {
            modal.classList.add('hidden');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            if (lastTrigger) {
                lastTrigger.focus();
                lastTrigger = null;
            }
        }

        function openModal(key, triggerEl) {
            const data = EXPERIENCE_DETAILS[key];
            if (!data) return;
            lastTrigger = triggerEl || null;

            const docsHtml = data.docs.length
                ? `
                    <div class="pt-4 border-t border-white/10 space-y-2.5">
                        <span class="text-[10px] font-black uppercase tracking-widest text-cyan-400 block">Supporting Credentials</span>
                        <div class="flex flex-wrap gap-2.5">
                            ${data.docs
                                .map(
                                    (d) => `
                                <a href="${d.url}" target="_blank" rel="noopener noreferrer"
                                   class="inline-flex items-center gap-2 px-4 py-2 rounded-xl ${d.tone === 'emerald' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30' : 'bg-blue-500/20 border-blue-500/40 text-blue-300 hover:bg-blue-500/30'} border text-xs font-bold transition-colors">
                                    <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                    <span>${d.label}</span>
                                </a>
                            `
                                )
                                .join('')}
                        </div>
                    </div>
                `
                : '';

            body.innerHTML = `
                <div class="space-y-5">
                    <div>
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-cyan-300 text-[10px] font-black uppercase tracking-wider mb-2">
                            ${data.badge}
                        </span>
                        <h3 class="text-2xl font-black text-white leading-tight">${data.role}</h3>
                        <p class="text-sm font-bold text-blue-400 mt-1">${data.org}</p>
                        <p class="text-xs font-mono text-slate-400 mt-1">${data.period}</p>
                    </div>
                    <p class="text-sm text-slate-300 leading-relaxed">${data.summary}</p>
                    <div class="space-y-2">
                        <span class="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Key Contributions</span>
                        <ul class="space-y-2 text-xs sm:text-sm text-slate-300">
                            ${data.contributions
                                .map(
                                    (c) => `
                                <li class="flex items-start gap-2.5">
                                    <span class="size-1.5 rounded-full bg-cyan-400 mt-2 shrink-0"></span>
                                    <span>${c}</span>
                                </li>
                            `
                                )
                                .join('')}
                        </ul>
                    </div>
                    <div class="space-y-2">
                        <span class="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Technical Stack</span>
                        <div class="flex flex-wrap gap-2">
                            ${data.stack.map((s) => `<span class="career-tech-pill">${s}</span>`).join('')}
                        </div>
                    </div>
                    ${docsHtml}
                </div>
            `;

            modal.classList.remove('hidden');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            closeBtn.focus();
        }

        document.querySelectorAll('[data-exp-detail]').forEach((btn) => {
            btn.addEventListener('click', () => openModal(btn.dataset.expDetail, btn));
        });

        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
                closeModal();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const section = document.getElementById('experience');
        if (!section) return;
        initReveals(section);
        initTrackProgress(section);
        initDetailsModal();
    });
})();
