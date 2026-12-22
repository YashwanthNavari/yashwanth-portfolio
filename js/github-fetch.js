/**
 * Live GitHub Repository Fetcher & Interactive 3D Flip Card Renderer
 * Fetches non-fork repositories for YashwanthNavari and renders each project
 * once in its designated primary category as an accessible 3D flip card.
 */

document.addEventListener('DOMContentLoaded', async () => {
    const categoryKeys = ['ai-ml', 'cv', 'web', 'desktop', 'data', 'iot', 'healthcare', 'systems', 'smartcity', 'devtools'];
    const grids = {};
    categoryKeys.forEach(key => {
        grids[key] = document.getElementById(`grid-${key}`);
    });

    const githubUsername = 'YashwanthNavari';
    const apiUrl = `https://api.github.com/users/${githubUsername}/repos?sort=updated&per_page=100`;

    // Deterministic 1-to-1 category mapping
    const repoCategoryMap = {
        'Surface-AI': 'ai-ml',
        'ClipForge-AI': 'ai-ml',
        '-Heart-Disease-Risk-Prediction-System': 'ai-ml',
        'nuerovision-ml-platform': 'ai-ml',
        'SupportSphere-AI': 'ai-ml',
        'EMI-IntelliRisk': 'ai-ml',

        'DeepFER-Live': 'cv',
        'age_gender_detection': 'cv',
        'ml-object-detection-system': 'cv',

        'attendance-tracking-system': 'web',
        'NayePankh-Volunteer-Internship-Management-System': 'web',
        'yashwanth-portfolio': 'web',
        'YashwanthNavari': 'web',
        'yashwanthreddyportfolio': 'web',
        'pixels-to-products-cloudinary-ai-hackathon-2026-build-bros': 'web',
        'print-station-': 'web',

        'Hospital-Management-System': 'desktop',
        'Outing-PDF-Generator': 'desktop',

        '-Cricbuzz-LiveStats': 'data',
        'Netflix-Movies-and-TV-Shows-Clustering-using-Unsupervised-Machine-Learning': 'data',
        'Patient360-Big-Data-Analytics': 'data',
        'tourism-experience-analytics': 'data',

        'smart-campus-network': 'iot',

        'organ-donation-app': 'healthcare',

        'Real-Time-Priority-Aware-Disk-Scheduling-Using-Live-Folder-Monitoring-in-Gaming-Environments': 'systems',
        'sandbox': 'systems',

        'SmartPark-Intelligent-Parking-Management': 'smartcity',
        'agrisathi--smart-farmer-assistant': 'smartcity',

        'releascope': 'devtools',
        'deploypulse-devops': 'devtools',
        'DeveloperZip-Intelligent-Project-Packaging-for-Software-Developers': 'devtools',
        'testingfile': 'devtools'
    };

    // Priority order for featured projects
    const priorityOrder = {
        'Surface-AI': 1,
        'releascope': 2,
        'ClipForge-AI': 3,
        'deploypulse-devops': 4
    };

    // Verified metadata for prioritized and key repositories
    const projectMeta = {
        'Surface-AI': {
            displayName: 'Surface AI',
            featured: true,
            tagline: 'Industrial surface-defect detection, explainability & reliability-aware AI.',
            tech: ['Python', 'PyTorch', 'FastAPI', 'React', 'SQLite'],
            highlights: [
                'AI-powered surface defect classification with CNN & transfer learning',
                'Explainability visualizations for inspecting model decisions',
                'Reliability-aware prediction and abstention handling'
            ]
        },
        'releascope': {
            displayName: 'Releascope',
            featured: true,
            tagline: 'Evidence-backed software delivery intelligence & release assurance.',
            tech: ['TypeScript', 'CI/CD Diagnostics', 'Release Assurance'],
            highlights: [
                'Automated CI/CD failure diagnostics and root-cause analysis',
                'Remediation validation before shipping production releases',
                'Evidence-backed release readiness intelligence'
            ]
        },
        'ClipForge-AI': {
            displayName: 'ClipForge AI',
            featured: true,
            tagline: 'Specialized AI-powered video clipping & highlight extraction tool.',
            tech: ['Python', 'AI Video Processing', 'Automation'],
            highlights: [
                'Automated media segmentation and intelligent clip extraction',
                'Streamlined Python processing pipeline for creator workflows',
                'Targeted highlight generation from long-form video'
            ]
        },
        'deploypulse-devops': {
            displayName: 'DeployPulse',
            featured: true,
            tagline: 'Intelligent DevOps CI/CD diagnostics & deployment readiness platform.',
            tech: ['TypeScript', 'GitHub Monitoring', 'Local AI', 'DevOps'],
            highlights: [
                'Deterministic rule-based + local AI CI/CD failure analysis',
                'Multi-branch GitHub activity and build failure tracking',
                'Evidence-backed deployment readiness assessments'
            ]
        }
    };

    const repoDescriptionFallback = {
        'age_gender_detection': 'Real-time computer vision deep learning model for age and gender estimation using OpenCV & CNN.',
        'NayePankh-Volunteer-Internship-Management-System': 'NGO internship and volunteer management platform with applicant tracking and certificate generation.',
        'Outing-PDF-Generator': 'Automated PDF generator and pass issuance utility for college student outings.',
        'sandbox': 'Experimental code playground and system testing environment.',
        'testingfile': 'Testing script repository for data processing pipelines and algorithms.',
        'YashwanthNavari': 'GitHub profile README and developer identity showcase repository.',
        'yashwanthreddyportfolio': 'Modern high-performance developer portfolio built with Tailwind CSS and vanilla JavaScript.'
    };

    const backupRepos = [
        { "name": "Surface-AI", "description": "AI-Based Manufacturing Surface Defect Detection and Classification Using Custom CNN and Transfer Learning.", "language": "Python", "homepage": "https://surface-ai-theta.vercel.app", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/Surface-AI" },
        { "name": "releascope", "description": "Evidence-backed software delivery intelligence and release assurance platform for CI/CD diagnostics, remediation validation, and confident releases.", "language": "TypeScript", "homepage": null, "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/releascope" },
        { "name": "ClipForge-AI", "description": "Specialized AI Clipping Tool for automated video processing and highlight extraction.", "language": "Python", "homepage": null, "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/ClipForge-AI" },
        { "name": "deploypulse-devops", "description": "DeployPulse is an intelligent DevOps platform that analyzes CI/CD failures using deterministic rule-based diagnostics and locally hosted AI.", "language": "TypeScript", "homepage": null, "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/deploypulse-devops" },
        { "name": "-Cricbuzz-LiveStats", "description": "Real-Time Cricket Analytics Dashboard built using Python, PostgreSQL, Streamlit, SQL, and the Cricbuzz RapidAPI.", "language": "Python", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/-Cricbuzz-LiveStats" },
        { "name": "-Heart-Disease-Risk-Prediction-System", "description": "Supervised machine learning model that predicts the presence of heart disease using patient medical parameters.", "language": "Python", "stargazers_count": 1, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/-Heart-Disease-Risk-Prediction-System" },
        { "name": "age_gender_detection", "description": "Real-time computer vision deep learning model for age and gender estimation using OpenCV & CNN.", "language": "Python", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/age_gender_detection" },
        { "name": "agrisathi--smart-farmer-assistant", "description": "AgriSathi is a machine learning–driven agricultural assistance platform for crop recommendation, disease detection, and yield prediction.", "language": "TypeScript", "stargazers_count": 1, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/agrisathi--smart-farmer-assistant" },
        { "name": "attendance-tracking-system", "description": "An automated attendance tracking system that records, manages, and reports attendance efficiently using digital technology.", "language": "JavaScript", "homepage": "https://attendance-tracking-system-eta.vercel.app", "stargazers_count": 1, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/attendance-tracking-system" },
        { "name": "DeepFER-Live", "description": "Live webcam facial emotion recognition using a custom CNN trained on the FER-2013 dataset.", "language": "Python", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/DeepFER-Live" },
        { "name": "DeveloperZip-Intelligent-Project-Packaging-for-Software-Developers", "description": "Intelligent application designed to simplify and optimize the compression and packaging of software projects.", "language": "TypeScript", "homepage": "https://yashwanthnavari.github.io/DeveloperZip-Intelligent-Project-Packaging-for-Software-Developers/", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/DeveloperZip-Intelligent-Project-Packaging-for-Software-Developers" },
        { "name": "Hospital-Management-System", "description": "Interactive Hospital Management System with patient & doctor management, record search, and database handling.", "language": "Python", "stargazers_count": 1, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/Hospital-Management-System" },
        { "name": "ml-object-detection-system", "description": "A machine learning-based object detection system that identifies and localizes objects in real time using deep learning and computer vision.", "language": "Python", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/ml-object-detection-system" },
        { "name": "NayePankh-Volunteer-Internship-Management-System", "description": "NGO internship and volunteer management platform with applicant tracking and certificate generation.", "language": "JavaScript", "homepage": "https://yashwanthnavari.github.io/NayePankh-Volunteer-Internship-Management-System/", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/NayePankh-Volunteer-Internship-Management-System" },
        { "name": "Netflix-Movies-and-TV-Shows-Clustering-using-Unsupervised-Machine-Learning", "description": "Unsupervised machine learning model that clusters Netflix movies and TV shows based on textual features and metadata.", "language": "Python", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/Netflix-Movies-and-TV-Shows-Clustering-using-Unsupervised-Machine-Learning" },
        { "name": "nuerovision-ml-platform", "description": "Deep learning object detection and neurological model training platform with data augmentation and real-time OpenCV inference.", "language": "TypeScript", "stargazers_count": 1, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/nuerovision-ml-platform" },
        { "name": "organ-donation-app", "description": "A smart organ donation app matching donors and recipients using secure data processing and intelligent recommendation algorithms.", "language": "PHP", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/organ-donation-app" },
        { "name": "Outing-PDF-Generator", "description": "Automated PDF generator and pass issuance utility for college student outings.", "language": "Python", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/Outing-PDF-Generator" },
        { "name": "Real-Time-Priority-Aware-Disk-Scheduling-Using-Live-Folder-Monitoring-in-Gaming-Environments", "description": "Operating system disk I/O scheduling simulation visualizing FCFS, SSTF, SCAN, and C-SCAN algorithms with live folder telemetry.", "language": "Python", "stargazers_count": 1, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/Real-Time-Priority-Aware-Disk-Scheduling-Using-Live-Folder-Monitoring-in-Gaming-Environments" },
        { "name": "sandbox", "description": "Experimental code playground and system testing environment.", "language": "JavaScript", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/sandbox" },
        { "name": "smart-campus-network", "description": "Smart Campus Network architecture with automatic access control and sensor monitoring.", "language": "Python", "stargazers_count": 1, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/smart-campus-network" },
        { "name": "SmartPark-Intelligent-Parking-Management", "description": "Smart Parking System simulating real-time vehicle entry, automated slot allocation, duration billing, and telemetry.", "language": "JavaScript", "stargazers_count": 1, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/SmartPark-Intelligent-Parking-Management" },
        { "name": "SupportSphere-AI", "description": "Enterprise-grade AI-powered customer support platform featuring conversational AI, multi-agent workflows, and analytics.", "language": "TypeScript", "homepage": "https://support-sphere-ai-flax.vercel.app", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/SupportSphere-AI" },
        { "name": "testingfile", "description": "Testing script repository for data processing pipelines and algorithms.", "language": "TypeScript", "homepage": "https://testingfile-theta.vercel.app", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/testingfile" },
        { "name": "yashwanth-portfolio", "description": "Personal developer portfolio website showcasing technical skills, projects, and software engineering experience.", "language": "HTML", "homepage": "https://navariyashwanthreddy.vercel.app/", "stargazers_count": 1, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/yashwanth-portfolio" },
        { "name": "YashwanthNavari", "description": "GitHub profile README and developer identity showcase repository.", "language": "Markdown", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/YashwanthNavari" },
        { "name": "yashwanthreddyportfolio", "description": "Modern high-performance developer portfolio built with Tailwind CSS and vanilla JavaScript.", "language": "JavaScript", "homepage": "https://yashwanthnavari.github.io/yashwanthreddyportfolio/", "stargazers_count": 0, "forks_count": 0, "html_url": "https://github.com/YashwanthNavari/yashwanthreddyportfolio" }
    ];

    const getPrimaryCategory = (repo) => {
        if (repoCategoryMap[repo.name]) {
            return repoCategoryMap[repo.name];
        }
        const text = (repo.name + ' ' + (repo.description || '')).toLowerCase();
        const lang = (repo.language || '').toLowerCase();

        if (text.includes('cv') || text.includes('vision') || text.includes('detect') || text.includes('fer')) return 'cv';
        if (text.includes('ai') || text.includes('ml') || text.includes('predict') || text.includes('model') || text.includes('learning')) return 'ai-ml';
        if (text.includes('data') || text.includes('analytic') || text.includes('stats') || text.includes('cluster') || text.includes('cricbuzz')) return 'data';
        if (text.includes('iot') || text.includes('sensor')) return 'iot';
        if (text.includes('health') || text.includes('medical') || text.includes('hospital') || text.includes('organ') || text.includes('heart')) return 'healthcare';
        if (text.includes('parking') || text.includes('city') || text.includes('farmer') || text.includes('agri')) return 'smartcity';
        if (text.includes('system') || text.includes('disk') || text.includes('schedul') || text.includes('os')) return 'systems';
        if (text.includes('desktop') || text.includes('pdf') || text.includes('gui') || text.includes('tkinter')) return 'desktop';
        if (text.includes('tool') || text.includes('zip') || text.includes('packag') || text.includes('devops') || text.includes('release')) return 'devtools';
        if (text.includes('web') || text.includes('app') || lang.includes('html') || lang.includes('javascript') || lang.includes('typescript')) return 'web';
        return 'web';
    };

    let repos = [];
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('GitHub API rate limit or network error');
        const fetched = await response.json();
        if (Array.isArray(fetched) && fetched.length > 0) {
            repos = fetched.filter(r => !r.fork);
        }
    } catch (e) {
        console.warn('Falling back to embedded GitHub repositories data:', e);
        repos = backupRepos;
    }

    if (!repos || repos.length === 0) {
        repos = backupRepos;
    }

    // Sort prioritized projects first
    repos.sort((a, b) => {
        const pa = priorityOrder[a.name] || 999;
        const pb = priorityOrder[b.name] || 999;
        if (pa !== pb) return pa - pb;
        return 0;
    });

    const themeConfig = {
        'ai-ml': { accent: 'text-violet-600 dark:text-violet-400', badgeBg: 'bg-violet-600', headerBg: 'from-violet-600/15 via-blue-600/10 to-slate-900/5 dark:from-violet-500/20 dark:via-blue-500/10 dark:to-slate-950', label: 'AI & ML', icon: 'neurology' },
        'cv': { accent: 'text-purple-600 dark:text-purple-400', badgeBg: 'bg-purple-600', headerBg: 'from-purple-600/15 via-indigo-600/10 to-slate-900/5 dark:from-purple-500/20 dark:via-indigo-500/10 dark:to-slate-950', label: 'Computer Vision', icon: 'visibility' },
        'web': { accent: 'text-rose-600 dark:text-rose-400', badgeBg: 'bg-rose-600', headerBg: 'from-rose-600/15 via-blue-600/10 to-slate-900/5 dark:from-rose-500/20 dark:via-blue-500/10 dark:to-slate-950', label: 'Web Apps', icon: 'language' },
        'desktop': { accent: 'text-orange-600 dark:text-orange-400', badgeBg: 'bg-orange-600', headerBg: 'from-orange-500/15 via-amber-500/10 to-slate-900/5 dark:from-orange-500/20 dark:via-amber-500/10 dark:to-slate-950', label: 'Desktop', icon: 'desktop_windows' },
        'data': { accent: 'text-amber-600 dark:text-amber-400', badgeBg: 'bg-amber-600', headerBg: 'from-amber-500/15 via-orange-500/10 to-slate-900/5 dark:from-amber-500/20 dark:via-orange-500/10 dark:to-slate-950', label: 'Data Science', icon: 'analytics' },
        'iot': { accent: 'text-emerald-600 dark:text-emerald-400', badgeBg: 'bg-emerald-600', headerBg: 'from-emerald-500/15 via-teal-500/10 to-slate-900/5 dark:from-emerald-500/20 dark:via-teal-500/10 dark:to-slate-950', label: 'IoT & Smart Systems', icon: 'sensors' },
        'healthcare': { accent: 'text-red-600 dark:text-red-400', badgeBg: 'bg-red-600', headerBg: 'from-red-500/15 via-rose-500/10 to-slate-900/5 dark:from-red-500/20 dark:via-rose-500/10 dark:to-slate-950', label: 'Healthcare', icon: 'medical_services' },
        'systems': { accent: 'text-blue-600 dark:text-blue-400', badgeBg: 'bg-blue-600', headerBg: 'from-blue-600/15 via-cyan-500/10 to-slate-900/5 dark:from-blue-500/20 dark:via-cyan-500/10 dark:to-slate-950', label: 'Systems', icon: 'memory' },
        'smartcity': { accent: 'text-sky-600 dark:text-sky-400', badgeBg: 'bg-sky-600', headerBg: 'from-sky-500/15 via-teal-500/10 to-slate-900/5 dark:from-sky-500/20 dark:via-teal-500/10 dark:to-slate-950', label: 'Smart City', icon: 'location_city' },
        'devtools': { accent: 'text-indigo-600 dark:text-indigo-400', badgeBg: 'bg-indigo-600', headerBg: 'from-indigo-600/15 via-teal-500/10 to-slate-900/5 dark:from-indigo-500/20 dark:via-teal-500/10 dark:to-slate-950', label: 'Dev Tools', icon: 'build' }
    };

    const fallbackImage = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop';

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function buildHighlights(repo, meta, cfg) {
        if (meta && Array.isArray(meta.highlights)) {
            return meta.highlights;
        }
        const lang = repo.language || 'Software';
        return [
            `Built with ${lang} using modular architecture`,
            `${cfg.label} workflow & problem-solving implementation`,
            `Source code and documentation maintained on GitHub`
        ];
    }

    function buildTechStack(repo, meta) {
        if (meta && Array.isArray(meta.tech)) {
            return meta.tech;
        }
        const list = [];
        if (repo.language) list.push(repo.language);
        list.push('GitHub');
        if (repo.homepage) list.push('Deployed');
        return list;
    }

    function getFrontVisual(repo, meta, cfg) {
        if (repo.name === 'Surface-AI') {
            return `
            <div class="relative w-full h-48 bg-slate-950 overflow-hidden border-b border-slate-800 p-5 flex flex-col justify-between">
                <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.28),transparent_60%)] pointer-events-none"></div>
                <div class="absolute inset-0 opacity-20" style="background-image: linear-gradient(to right, rgba(148,163,184,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.2) 1px, transparent 1px); background-size: 24px 24px;"></div>
                <div class="relative z-10 flex items-center justify-between gap-2">
                    <span class="px-2.5 py-1 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest">Featured</span>
                    <span class="px-2.5 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-[10px] font-mono font-bold">CNN · Explainability</span>
                </div>
                <div class="relative z-10 flex items-center justify-between gap-3 my-auto">
                    <div class="size-12 rounded-2xl bg-blue-600/20 border border-blue-400/30 flex items-center justify-center text-blue-300">
                        <span class="material-symbols-outlined text-2xl">precision_manufacturing</span>
                    </div>
                    <div class="flex-1 text-right">
                        <span class="block text-[10px] font-mono uppercase tracking-widest text-slate-400">Industrial Vision</span>
                        <span class="text-xs font-bold text-teal-300">Defect Inspection &amp; Abstention</span>
                    </div>
                </div>
            </div>`;
        }

        if (repo.name === 'releascope') {
            return `
            <div class="relative w-full h-48 bg-slate-950 overflow-hidden border-b border-slate-800 p-5 flex flex-col justify-between">
                <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(20,184,166,0.25),transparent_60%)] pointer-events-none"></div>
                <div class="relative z-10 flex items-center justify-between gap-2">
                    <span class="px-2.5 py-1 rounded-full bg-teal-600 text-white text-[10px] font-black uppercase tracking-widest">Featured</span>
                    <span class="px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[10px] font-mono font-bold">CI/CD Intelligence</span>
                </div>
                <div class="relative z-10 flex items-center justify-between gap-3 my-auto">
                    <div class="size-12 rounded-2xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
                        <span class="material-symbols-outlined text-2xl">verified_user</span>
                    </div>
                    <div class="flex-1 text-right">
                        <span class="block text-[10px] font-mono uppercase tracking-widest text-slate-400">Release Assurance</span>
                        <span class="text-xs font-bold text-blue-300">Diagnostics &amp; Remediation</span>
                    </div>
                </div>
            </div>`;
        }

        return `
        <div class="relative w-full h-44 bg-gradient-to-br ${cfg.headerBg} border-b border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between overflow-hidden">
            <div class="relative z-10 flex items-center justify-between gap-2">
                <span class="px-2.5 py-1 rounded-full ${cfg.badgeBg} text-white text-[10px] font-black uppercase tracking-widest">${cfg.label}</span>
                ${meta && meta.featured
                    ? '<span class="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-700 dark:text-amber-300 text-[10px] font-black uppercase tracking-widest">Featured</span>'
                    : `<span class="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-mono font-bold">${escapeHtml(repo.language || 'Code')}</span>`
                }
            </div>
            <div class="relative z-10 flex items-center justify-between mt-auto">
                <div class="size-11 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 flex items-center justify-center ${cfg.accent} shadow-sm">
                    <span class="material-symbols-outlined text-2xl">${cfg.icon}</span>
                </div>
                <div class="flex items-center gap-3 text-xs font-mono text-slate-600 dark:text-slate-400">
                    <span class="inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">star</span>${repo.stargazers_count || 0}</span>
                    <span class="inline-flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">fork_right</span>${repo.forks_count || 0}</span>
                </div>
            </div>
        </div>`;
    }

    const counts = {};
    categoryKeys.forEach(k => counts[k] = 0);

    Object.values(grids).forEach(grid => {
        if (grid) grid.innerHTML = '';
    });

    repos.forEach(repo => {
        const category = getPrimaryCategory(repo);
        counts[category]++;

        const cfg = themeConfig[category] || themeConfig['web'];
        const meta = projectMeta[repo.name] || null;
        const displayName = (meta && meta.displayName) ? meta.displayName : repo.name.replace(/^[-_]+/, '');
        const rawDesc = (repo.description || repoDescriptionFallback[repo.name] || 'Software engineering project repository on GitHub.').replace(/^\*/, '').trim();
        const tagline = (meta && meta.tagline) ? meta.tagline : rawDesc;
        const techStack = buildTechStack(repo, meta);
        const highlights = buildHighlights(repo, meta, cfg);
        const liveUrl = repo.homepage && repo.homepage.trim() ? repo.homepage.trim() : '';

        const wrapper = document.createElement('article');
        wrapper.className = 'flip-card project-item animate-fade-in';
        wrapper.setAttribute('tabindex', '0');
        wrapper.setAttribute('role', 'button');
        wrapper.setAttribute('aria-pressed', 'false');
        wrapper.setAttribute('aria-label', `Flip project card for ${displayName}`);
        wrapper.setAttribute('data-category', category);
        wrapper.setAttribute('data-repo', repo.name);
        wrapper.setAttribute('data-image', fallbackImage);

        wrapper.innerHTML = `
            <div class="flip-card-inner">
                <!-- FRONT FACE -->
                <div class="flip-card-front bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                    ${getFrontVisual(repo, meta, cfg)}

                    <div class="p-5 sm:p-6 flex flex-col flex-1 justify-between bg-white dark:bg-[#0d1117]">
                        <div>
                            <div class="flex items-center justify-between gap-2 mb-1.5">
                                <span class="text-[11px] font-bold uppercase tracking-wider ${cfg.accent}">${cfg.label}</span>
                                ${meta && meta.featured ? '<span class="text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400">Priority Project</span>' : ''}
                            </div>
                            <h3 class="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-snug line-clamp-1 mb-2">
                                ${escapeHtml(displayName)}
                            </h3>
                            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                                ${escapeHtml(tagline)}
                            </p>
                        </div>

                        <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                            <span class="inline-flex items-center gap-1.5">
                                <span class="material-symbols-outlined text-[16px] text-primary">360</span>
                                Click to view stack &amp; details
                            </span>
                            <span class="material-symbols-outlined text-[16px] text-slate-400">arrow_forward</span>
                        </div>
                    </div>
                </div>

                <!-- BACK FACE -->
                <div class="flip-card-back bg-slate-50 dark:bg-[#0b1220] border border-blue-500/30 dark:border-blue-500/35 shadow-lg p-5 sm:p-6 flex flex-col justify-between">
                    <div class="space-y-3 overflow-y-auto pr-1">
                        <div class="flex items-start justify-between gap-2">
                            <div class="min-w-0">
                                <span class="text-[10px] font-mono font-bold uppercase tracking-widest ${cfg.accent}">${cfg.label}</span>
                                <h3 class="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug truncate">
                                    ${escapeHtml(displayName)}
                                </h3>
                            </div>
                            <button type="button" data-flip-back class="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer" aria-label="Flip back to front of ${escapeHtml(displayName)}">
                                <span class="material-symbols-outlined text-[14px]">flip_to_front</span>
                                Back
                            </button>
                        </div>

                        <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                            ${escapeHtml(rawDesc)}
                        </p>

                        <div>
                            <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Tech Stack</p>
                            <div class="flex flex-wrap gap-1.5">
                                ${techStack.map(t => `<span class="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200">${escapeHtml(t)}</span>`).join('')}
                            </div>
                        </div>

                        <div>
                            <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Technical Highlights</p>
                            <ul class="space-y-1 text-[11.5px] text-slate-600 dark:text-slate-300">
                                ${highlights.map(h => `<li class="flex items-start gap-1.5"><span class="text-teal-600 dark:text-teal-400 font-bold leading-tight">•</span><span>${escapeHtml(h)}</span></li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <div class="pt-3 mt-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0">
                        <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer" data-no-flip
                            class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-bold transition-colors">
                            <span class="material-symbols-outlined text-[15px]">code</span>
                            <span>GitHub</span>
                        </a>
                        ${liveUrl ? `
                        <a href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer" data-no-flip
                            class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors">
                            <span class="material-symbols-outlined text-[15px]">open_in_new</span>
                            <span>Live Demo</span>
                        </a>` : `
                        <button type="button" data-open-readme data-no-flip
                            class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer">
                            <span class="material-symbols-outlined text-[15px]">description</span>
                            <span>README</span>
                        </button>`}
                    </div>
                </div>
            </div>
        `;

        // Prevent action links/buttons from triggering card flip
        wrapper.querySelectorAll('[data-no-flip]').forEach(el => {
            el.addEventListener('click', (e) => e.stopPropagation());
            el.addEventListener('keydown', (e) => e.stopPropagation());
        });

        const toggleFlip = () => {
            const flipped = wrapper.classList.toggle('is-flipped');
            wrapper.setAttribute('aria-pressed', flipped ? 'true' : 'false');
        };

        // Desktop & mobile tap/swipe handling
        let touchStartX = 0;
        let touchStartY = 0;
        let handledTouch = false;

        wrapper.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
                handledTouch = false;
            }
        }, { passive: true });

        wrapper.addEventListener('touchend', (e) => {
            if (e.target.closest('[data-no-flip]')) return;
            if (e.changedTouches.length === 1) {
                const dx = e.changedTouches[0].clientX - touchStartX;
                const dy = e.changedTouches[0].clientY - touchStartY;
                const absX = Math.abs(dx);
                const absY = Math.abs(dy);

                // Flip on clean tap OR intentional horizontal swipe; ignore vertical scroll
                if ((absX < 10 && absY < 10) || (absX > 42 && absX > absY * 1.4)) {
                    handledTouch = true;
                    toggleFlip();
                }
            }
        }, { passive: true });

        wrapper.addEventListener('click', (e) => {
            if (handledTouch) {
                handledTouch = false;
                return;
            }
            if (e.target.closest('[data-no-flip]')) return;
            toggleFlip();
        });

        wrapper.addEventListener('keydown', (e) => {
            if (e.target !== wrapper && !e.target.hasAttribute('data-flip-back')) return;
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleFlip();
            }
        });

        const targetGrid = grids[category];
        if (targetGrid) {
            targetGrid.appendChild(wrapper);
        }
    });

    // Update total count on the "All Projects" filter button
    const totalCount = repos.length;
    const btnAll = document.querySelector('[data-filter="all"]');
    if (btnAll) btnAll.textContent = `✦ All Projects (${totalCount})`;

    const buttonLabels = {
        'ai-ml': '🤖 AI & ML',
        'cv': '👁 Computer Vision',
        'web': '🌐 Web Apps',
        'desktop': '💻 Desktop',
        'data': '📊 Data Science',
        'iot': '📡 IoT & Smart Systems',
        'healthcare': '🏥 Healthcare',
        'systems': '⚙️ Systems',
        'smartcity': '🚗 Smart City',
        'devtools': '🛠 Dev Tools'
    };

    categoryKeys.forEach(k => {
        const btn = document.querySelector(`[data-filter="${k}"]`);
        if (btn) btn.textContent = `${buttonLabels[k]} (${counts[k]})`;

        const grid = document.getElementById(`grid-${k}`);
        if (grid && grid.previousElementSibling) {
            const span = grid.previousElementSibling.querySelector('span');
            if (span) {
                span.textContent = `${counts[k]} Project${counts[k] !== 1 ? 's' : ''}`;
            }
        }
    });

    const heroDesc = document.querySelector('section p.text-slate-500');
    if (heroDesc) {
        heroDesc.textContent = `A collection of ${totalCount} projects spanning AI, Computer Vision, Web Apps, Desktop Systems, Data Science, and IoT — click any card to flip for tech stack and details.`;
    }

    if (typeof window.filterProjects === 'function') {
        setTimeout(window.filterProjects, 50);
    }
});
