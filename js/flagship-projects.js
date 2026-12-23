/**
 * flagship-projects.js
 * THE FLAGSHIP COLLECTION — ClipForge AI, SupportSphere AI & DeployPulse
 * Scroll reveals + accessible Project Detail Modal backed by verified repo data.
 */
(function () {
    'use strict';

    const FLAGSHIP_PROJECTS = {
        clipforge: {
            code: '01 / CLIPFORGE',
            title: 'ClipForge AI',
            category: 'AI VIDEO INTELLIGENCE',
            status: 'FEATURE-COMPLETE MVP',
            image: 'assets/images/flagship/01-clipforge-ai.webp',
            imageAlt: 'Conceptual 3D illustration of ClipForge AI video timeline and audio waveform processing',
            overview: 'AI-powered video clipping and highlight extraction studio combining speech transcription, voice activity detection, and automated media segmentation.',
            problem: 'Long-form video creators spend hours manually scrubbing recordings to locate high-energy segments, transcribe speech, and cut vertical highlights.',
            approach: 'Built a Python/FastAPI backend pairing faster-whisper word-level transcription and Silero VAD with FFmpeg media segmentation, connected to a Next.js 15 studio interface.',
            features: [
                'Automated speech transcription with word-level timestamps using faster-whisper',
                'Silero Voice Activity Detection (VAD) for clean segment boundaries',
                'FFmpeg-driven automated media segmentation and clip extraction',
                'Next.js 15 + FastAPI full-stack media processing architecture'
            ],
            tech: ['Python', 'FastAPI', 'Next.js 15', 'faster-whisper', 'Silero VAD', 'FFmpeg'],
            repoUrl: 'https://github.com/YashwanthNavari/ClipForge-AI',
            liveUrl: null
        },
        supportsphere: {
            code: '02 / SUPPORTSPHERE',
            title: 'SupportSphere AI',
            category: 'INTELLIGENT CUSTOMER SUPPORT',
            status: 'DEPLOYED',
            image: 'assets/images/flagship/02-supportsphere-ai.webp',
            imageAlt: 'Conceptual 3D illustration of SupportSphere AI conversational multi-agent and knowledge graph system',
            overview: 'Enterprise-grade AI-powered customer support platform featuring conversational AI, multi-agent workflows, automated classification, and support analytics.',
            problem: 'Traditional support queues struggle with repetitive triage, fragmented knowledge bases, and slow response routing across customer inquiries.',
            approach: 'Combined a TypeScript/React conversational interface with Python-backed REST APIs, intelligent ticket classification, and multi-agent support workflows.',
            features: [
                'Conversational AI support assistant with automated inquiry classification',
                'Multi-agent workflow orchestration for specialized ticket handling',
                'TypeScript & React frontend paired with REST API integration',
                'Live deployed web application on Vercel'
            ],
            tech: ['TypeScript', 'React', 'Python', 'Machine Learning', 'REST APIs'],
            repoUrl: 'https://github.com/YashwanthNavari/SupportSphere-AI',
            liveUrl: 'https://support-sphere-ai-flax.vercel.app'
        },
        deploypulse: {
            code: '03 / DEPLOYPULSE',
            title: 'DeployPulse',
            category: 'DEVOPS & ENGINEERING INTELLIGENCE',
            status: 'FEATURE-COMPLETE MVP',
            image: 'assets/images/flagship/03-deploypulse.webp',
            imageAlt: 'Conceptual 3D illustration of DeployPulse CI/CD deployment pipeline and failure diagnostics',
            overview: 'Intelligent DevOps platform that analyzes CI/CD deployment failures using deterministic rule-based diagnostics and locally hosted AI.',
            problem: 'Diagnosing broken CI/CD pipelines across multiple branches requires sifting through noisy build logs, missing env vars, and recent commit diffs.',
            approach: 'Paired TypeScript multi-branch GitHub monitoring and deterministic rule-based log parsers with local AI diagnostics for actionable root-cause analysis.',
            features: [
                'Deterministic rule-based CI/CD failure diagnostics before AI triage',
                'Multi-branch GitHub activity and build failure tracking',
                'Locally hosted AI-assisted commit & log intelligence',
                'Evidence-backed deployment readiness assessments'
            ],
            tech: ['TypeScript', 'CI/CD', 'GitHub Monitoring', 'Local AI', 'DevOps'],
            repoUrl: 'https://github.com/YashwanthNavari/deploypulse-devops',
            liveUrl: null
        }
    };

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function initReveals(section) {
        const headingWrap = section.querySelector('[data-flagship-heading]');
        const cards = section.querySelectorAll('.flagship-glass-card');

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            if (headingWrap) headingWrap.classList.add('is-flagship-visible');
            cards.forEach((c) => c.classList.add('is-visible'));
            return;
        }

        const io = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        if (entry.target === headingWrap) {
                            entry.target.classList.add('is-flagship-visible');
                        } else {
                            entry.target.classList.add('is-visible');
                        }
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        if (headingWrap) io.observe(headingWrap);
        cards.forEach((c, idx) => {
            c.style.transitionDelay = `${idx * 90}ms`;
            io.observe(c);
        });
    }

    function initModal() {
        const modal = document.getElementById('flagship-detail-modal');
        const body = document.getElementById('flagship-modal-body');
        const closeBtn = document.getElementById('flagship-modal-close');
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
            const p = FLAGSHIP_PROJECTS[key];
            if (!p) return;
            lastTrigger = triggerEl || null;

            const liveBtn = p.liveUrl
                ? `<a href="${p.liveUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs font-bold shadow-md transition-all">
                       <span>Live Demo</span>
                       <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                   </a>`
                : '';

            body.innerHTML = `
                <div class="space-y-5">
                    <div class="rounded-2xl overflow-hidden bg-[#08111F] border border-blue-200/30">
                        <img src="${p.image}" alt="${p.imageAlt}" width="1280" height="720" class="w-full aspect-video object-cover" />
                    </div>
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                            <span class="text-[11px] font-mono font-bold text-blue-600 dark:text-cyan-400">${p.code}</span>
                            <span class="text-slate-400">·</span>
                            <span class="text-[11px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">${p.category}</span>
                        </div>
                        <span class="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[10px] font-black uppercase tracking-wider text-blue-700 dark:text-cyan-300">${p.status}</span>
                    </div>
                    <div>
                        <h3 class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">${p.title}</h3>
                        <p class="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${p.overview}</p>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div class="p-4 rounded-2xl bg-blue-50/70 dark:bg-slate-800/70 border border-blue-200/60 dark:border-slate-700">
                            <span class="text-[10px] font-black uppercase tracking-widest text-blue-700 dark:text-cyan-400 block mb-1">Engineering Problem</span>
                            <p class="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">${p.problem}</p>
                        </div>
                        <div class="p-4 rounded-2xl bg-cyan-50/70 dark:bg-slate-800/70 border border-cyan-200/60 dark:border-slate-700">
                            <span class="text-[10px] font-black uppercase tracking-widest text-cyan-700 dark:text-cyan-400 block mb-1">Technical Approach</span>
                            <p class="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">${p.approach}</p>
                        </div>
                    </div>
                    <div>
                        <span class="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 block mb-2">Verified Implemented Features</span>
                        <ul class="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                            ${p.features.map((f) => `<li class="flex items-start gap-2"><span class="size-1.5 rounded-full bg-blue-600 dark:bg-cyan-400 mt-1.5 shrink-0"></span><span>${f}</span></li>`).join('')}
                        </ul>
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                        ${p.tech.map((t) => `<span class="flagship-tech-badge">${t}</span>`).join('')}
                    </div>
                    <div class="pt-4 border-t border-blue-200/60 dark:border-slate-800 flex flex-wrap items-center gap-3">
                        <a href="${p.repoUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-colors">
                            <span>GitHub Repository</span>
                            <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </a>
                        ${liveBtn}
                    </div>
                </div>
            `;

            modal.classList.remove('hidden');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            closeBtn.focus();
        }

        document.querySelectorAll('[data-flagship-open]').forEach((btn) => {
            btn.addEventListener('click', () => openModal(btn.dataset.flagshipOpen, btn));
        });

        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const section = document.getElementById('flagship-projects');
        if (!section) return;
        initReveals(section);
        initModal();
    });
})();
