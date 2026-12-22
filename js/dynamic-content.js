document.addEventListener('DOMContentLoaded', () => {
    loadProjects();
    loadCertifications();
});

const projectsData = [
    {
        "id": 1,
        "title": "Smart Parking System",
        "category": "Software Eng",
        "description": "A smart parking management system built with Python and Tkinter. It uses data structures to optimize parking slot allocation and provides a user-friendly GUI for administrators.",
        "outcome": "Deepened understanding of GUI development and data structure optimization.",
        "tags": ["Python", "Tkinter", "Data Structures"],
        "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuCuRR8fE9k3E738WyVZaW5QgMhUPzfrpNFM9jjKIFsLBajwstz5Hm2ZgU3HYvawTt73O8Sa7WRGUMTZsf3lCP1wjITEUKdHmIvoXNyKlj1OWiDB8mP9yNzxdILZ3udMTB3HgdpDMhyXJB_x_heHor9tDjX7IAFH4fE0l9tGubSt4qwWCWqEpOFj0hjyd_1rRKjb0s7mzOxEDZVYbQeysBbXOmUjjS4Vko1RCEOy59AirrcdL6b0Qvyd_gh0TBZpMFyYBGy62c7PE7eN",
        "link": "#",
        "repo": "https://github.com/example/smart-parking"
    },
    {
        "id": 2,
        "title": "Water Level Indicator",
        "category": "IoT",
        "description": "Manual monitoring of water tanks results in wastage. This system automates level tracking and alerts using ultrasonic sensors and Arduino.",
        "outcome": "Efficient water management and automated alert system.",
        "tags": ["C++", "Arduino", "Ultrasonic Sensors"],
        "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBOif_fO0E144mMAG4dCLfzmgE4hRdCT2pwjd5xS6Mg7j2dPlenIc0mZZ5WAd28Nl5pq12mgCT4aWGyp2vS6k-CJiL80gFQqS6Q24UBQXufXGfnAvy5U_WQh-UmBYL4MoskIIKbW1Xo_-E2R8FLw-A0xdW42VD9YkOoSh-7iboooNDS9erEkXcuK53f3gmcrBNi8D49HjAl33YrX2-DGl0IY1Twzcv1Xzuz7X0QG3DxHp3OVEOA0gJMn53THxzasl-AUC4mNvrGxJCs",
        "link": "#",
        "repo": "#"
    },
    {
        "id": 3,
        "title": "Customer Churn Prediction",
        "category": "ML",
        "description": "Identifying at-risk customers early using Random Forest Classifier. This project analyzes customer behavior data to predict churn probability.",
        "outcome": "Accurate churn prediction model to assist in retention strategies.",
        "tags": ["Python", "Scikit-Learn", "Pandas"],
        "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuDOyuNuvSzjAdjeI0dmqdqU0ZzP_BbQnD2RNnHl_WQL5DwGQnV4UyHk6M2kaKkKe79CceAFTZ0uXg_aumxemhXskco9MYgzag9t0IDrC-ylyEK9alVvDqo6TywHoN8lhFfyLASStI7aaPDR9BFcnOw9yvfGFntGHjKZad9y6-M8Lc4AePvr4Juzc5iWuraaQUcQlhmrBLvI9KzQVMSeLq1Rlf-T1xlf_wzGf7BzoQxAZ0mMp45YCaTTiBVbKlUyFpZPBjroUEt4C5dv",
        "link": "#",
        "repo": "#"
    },
    {
        "id": 4,
        "title": "Library Management System",
        "category": "DBMS",
        "description": "Addressed inefficient record-keeping with a normalized database schema. This system uses MySQL and PHP to manage books, members, and transactions efficiently.",
        "outcome": "Improved data integrity and query performance via normalization.",
        "tags": ["MySQL", "PHP", "Normalization"],
        "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBLgjIvXOp5S44jEsKdUFkQFICBDISjbpTQoXzNeFckthBY-fkNAdiCANmna4Qf3R85f3NAk6jRjrO2Ciq0IYQKHLwxqNpdfsswMZb_4k4wQ-qch7UJi4tqPRDsFImAZkJtNsK4UuAY1YpYFijteZKnJ09_-3r1jh3OjdPsH1ojzHGAYzNdVWFNirpjsAq7NKxxL3rZFp8CY6n9aaDzib90sQDqaQIt6FABun3CfN24e2TEU7u4SuFlrbmnlo4jWtvAHZUy3znrCKG6",
        "link": "#",
        "repo": "#"
    },
    {
        "id": 5,
        "title": "Age & Gender Detection",
        "category": "ML",
        "description": "Automatically predicts a person’s age group and gender from facial images using trained CNN models. Utilizes OpenCV for real-time video processing.",
        "outcome": "Successful implementation of deep learning models for real-time classification.",
        "tags": ["Python", "OpenCV", "CNN"],
        "image": "images/ml.png",
        "link": "#",
        "repo": "#"
    },
    {
        "id": 6,
        "title": "AgriSathi",
        "category": "IoT",
        "description": "Smart digital assistant providing crop recommendations and agricultural guidance using data-driven insights. Integrates IoT sensors for real-time field monitoring.",
        "outcome": "Empowered farmers with actionable data to improve crop yield and resource usage.",
        "tags": ["Python", "ML", "Data Analysis"],
        "image": "images/ml.png",
        "link": "#",
        "repo": "#"
    },
    {
        "id": 7,
        "title": "Campus Shuttle Routing",
        "category": "Software Eng",
        "description": "Routing system optimization for efficient campus shuttle transit and scheduling. Uses graph algorithms to determine the most time-efficient routes.",
        "outcome": "Reduced wait times and optimized fuel consumption for campus transport.",
        "tags": ["Python", "Graph Algorithms"],
        "image": "images/software.png",
        "link": "#",
        "repo": "#"
    },
    {
        "id": 8,
        "title": "Fingerprint Voting System",
        "category": "IoT",
        "description": "Secure electronic voting system using fingerprint authentication to ensure voter identity and integrity.",
        "outcome": "Enhanced election integrity with biometric security.",
        "tags": ["Biometrics", "Database"],
        "image": "images/iot.png",
        "link": "#",
        "repo": "#"
    },
    {
        "id": 9,
        "title": "Foodie — Delivery System",
        "category": "DBMS",
        "description": "Database-driven food delivery platform managing users, restaurants, and orders with complex SQL queries and normalization.",
        "outcome": "Efficient order processing and data management.",
        "tags": ["SQL", "DBMS", "ER Modeling"],
        "image": "images/dbms.png",
        "link": "#",
        "repo": "#"
    },
    {
        "id": 10,
        "title": "IoT Waste Management",
        "category": "IoT",
        "description": "Smart station monitoring waste levels real-time to optimize collection schedules and reduce operational costs.",
        "outcome": "Optimized municipal services through IoT usage.",
        "tags": ["IoT Sensors", "Python", "Cloud"],
        "image": "images/iot.png",
        "link": "#",
        "repo": "#"
    },
    {
        "id": 11,
        "title": "ML Object Detection",
        "category": "ML",
        "description": "Real-time object detection and classification system using deep learning techniques like YOLO and CNNs.",
        "outcome": "High-speed real-time detection for video feeds.",
        "tags": ["Python", "OpenCV", "YOLO/CNN"],
        "image": "images/ml.png",
        "link": "#",
        "repo": "#"
    }
];

const certificationsData = [
    {
        "id": 12,
        "title": "Deloitte — Technology Job Simulation",
        "category": "Deloitte · Forage",
        "group": "professional",
        "featured": true,
        "badge": "Featured Certification",
        "areas": "Coding and Development",
        "description": "Completed Deloitte's Technology Job Simulation through Forage, gaining practical exposure to technology-focused tasks involving coding and software development.",
        "image": "certificates/professional/deloitte-technology-job-simulation.pdf",
        "link": "certificates/professional/deloitte-technology-job-simulation.pdf",
        "fileType": "pdf",
        "createdAt": "2026-04-01"
    },
    {
        "id": 13,
        "title": "Agent Memory",
        "category": "Coders In Hoods – AI Academy",
        "group": "professional",
        "featured": false,
        "level": "Advanced",
        "lessons": 8,
        "duration": "~20 hours",
        "certificateId": "CIH-2R2B-PWQU",
        "description": "Completed an advanced course covering agent memory concepts within the Documents, Retrieval and Memory learning pathway.",
        "image": "certificates/professional/agent-memory.pdf",
        "link": "certificates/professional/agent-memory.pdf",
        "fileType": "pdf",
        "createdAt": "2026-12-22"
    },
    {
        "id": 14,
        "title": "Infrastructure for Agents",
        "category": "Coders In Hoods – AI Academy",
        "group": "professional",
        "featured": false,
        "level": "Advanced",
        "lessons": 8,
        "duration": "~16 hours",
        "certificateId": "CIH-RJPC-ZBT7",
        "description": "Completed an advanced course focused on infrastructure for AI agents and production AI systems.",
        "image": "certificates/professional/infrastructure-for-agents.pdf",
        "link": "certificates/professional/infrastructure-for-agents.pdf",
        "fileType": "pdf",
        "createdAt": "2026-12-22"
    },
    {
        "id": 15,
        "title": "Machine Learning Foundations for LLM Work",
        "category": "Coders In Hoods – AI Academy",
        "group": "professional",
        "featured": false,
        "level": "Beginner",
        "lessons": 10,
        "duration": "~26 hours",
        "certificateId": "CIH-S5G4-V846",
        "description": "Completed foundational training covering machine learning concepts relevant to working with large language models.",
        "image": "certificates/professional/machine-learning-foundations-llm.pdf",
        "link": "certificates/professional/machine-learning-foundations-llm.pdf",
        "fileType": "pdf",
        "createdAt": "2026-12-22"
    },
    {
        "id": 16,
        "title": "Retrieval and Knowledge Systems",
        "category": "Coders In Hoods – AI Academy",
        "group": "professional",
        "featured": false,
        "level": "Advanced",
        "lessons": 15,
        "duration": "~44 hours",
        "certificateId": "CIH-PYX4-J758",
        "description": "Completed advanced training focused on retrieval and knowledge systems within the AI engineering learning pathway.",
        "image": "certificates/professional/retrieval-knowledge-systems.pdf",
        "link": "certificates/professional/retrieval-knowledge-systems.pdf",
        "fileType": "pdf",
        "createdAt": "2026-12-22"
    },
    {
        "id": 0,
        "title": "Data Science with Gen AI Internship Certificate",
        "category": "Innovexis Pvt. Ltd.",
        "group": "professional",
        "description": "Awarded for 03 months of intensive data science & Gen AI internship. Backed by IntelliHire Staffing Solution (CIN: U78300MH2024PTC426350).",
        "image": "images/certs/innovexis_internship_certificate.png",
        "link": "images/certs/innovexis_internship_certificate.pdf",
        "createdAt": "2026-10-02"
    },
    {
        "id": 1,
        "title": "Java Programming: Solving Problems with Software",
        "category": "Duke University",
        "group": "professional",
        "description": "An online course authorized by Duke University and offered through Coursera. Completed with honors.",
        "image": "images/certs/4D1TI8E5IT7M.jpeg",
        "link": "https://coursera.org/verify/4D1TI8E5IT7M",
        "createdAt": "2025-04-16"
    },
    {
        "id": 2,
        "title": "Data Structures Using Python - An Introduction",
        "category": "Packt",
        "group": "professional",
        "description": "An online course authorized by Packt and offered through Coursera.",
        "image": "images/certs/ZJHP4YUYR19C.jpeg",
        "link": "https://coursera.org/verify/ZJHP4YUYR19C",
        "createdAt": "2025-03-17"
    },
    {
        "id": 3,
        "title": "Quantum Computing For Everyone - An Introduction",
        "category": "Fractal Analytics",
        "group": "professional",
        "description": "An online course authorized by Fractal Analytics and offered through Coursera.",
        "image": "images/certs/G3U3V5GZURCB.jpeg",
        "link": "https://coursera.org/verify/G3U3V5GZURCB",
        "createdAt": "2025-04-24"
    },
    {
        "id": 4,
        "title": "Interfacing with the Arduino",
        "category": "University of California, Irvine",
        "group": "professional",
        "description": "An online course authorized by University of California, Irvine and offered through Coursera.",
        "image": "images/certs/1S8JSJJZ6AU7.jpeg",
        "link": "https://coursera.org/verify/1S8JSJJZ6AU7",
        "createdAt": "2025-03-29"
    },
    {
        "id": 5,
        "title": "Object-Oriented Design",
        "category": "University of Alberta",
        "group": "professional",
        "description": "An online course authorized by University of Alberta and offered through Coursera.",
        "image": "images/certs/0GBZ4JJCYYUL.jpeg",
        "link": "https://coursera.org/verify/0GBZ4JJCYYUL",
        "createdAt": "2024-11-27"
    },
    {
        "id": 6,
        "title": "The Arduino Platform and C Programming",
        "category": "University of California, Irvine",
        "group": "professional",
        "description": "An online course authorized by University of California, Irvine and offered through Coursera.",
        "image": "images/certs/P7K57RD585O4.jpeg",
        "link": "https://coursera.org/verify/P7K57RD585O4",
        "createdAt": "2025-03-21"
    },
    {
        "id": 7,
        "title": "Introduction to Cyber Attacks",
        "category": "NYU Tandon School of Engineering",
        "group": "professional",
        "description": "An online course authorized by New York University and offered through Coursera.",
        "image": "images/certs/U88BU9H40NG9.jpeg",
        "link": "https://coursera.org/verify/U88BU9H40NG9",
        "createdAt": "2025-03-17"
    },
    {
        "id": 8,
        "title": "Nanotechnology and Nanosensors, Part1",
        "category": "Technion - Israel Institute of Technology",
        "group": "professional",
        "description": "An online course authorized by Technion - Israel Institute of Technology and offered through Coursera.",
        "image": "images/certs/0Y0HQ44UUGU1.jpeg",
        "link": "https://coursera.org/verify/0Y0HQ44UUGU1",
        "createdAt": "2024-11-18"
    },
    {
        "id": 9,
        "title": "Write Professional Emails in English",
        "category": "Georgia Institute of Technology",
        "group": "professional",
        "description": "An online course authorized by Georgia Institute of Technology and offered through Coursera.",
        "image": "images/certs/H1MKZ3J2RI6L.jpeg",
        "link": "https://coursera.org/verify/H1MKZ3J2RI6L",
        "createdAt": "2024-11-13"
    },
    {
        "id": 10,
        "title": "Frontend Developer (React)",
        "category": "HackerRank",
        "group": "professional",
        "description": "The bearer of this certificate has passed the HackerRank role certification test.",
        "image": "images/certs/64f0ad32f333.png",
        "link": "https://www.hackerrank.com/certificates/64f0ad32f333",
        "createdAt": "2026-02-25"
    },
    {
        "id": 11,
        "title": "Go (Basic)",
        "category": "HackerRank",
        "group": "professional",
        "description": "The bearer of this certificate has passed the HackerRank skill certification test.",
        "image": "images/certs/2d20c7ecbc8a.png",
        "link": "https://www.hackerrank.com/certificates/2d20c7ecbc8a",
        "createdAt": "2026-03-01"
    }
];

function loadProjects() {
    const container = document.getElementById('projects-list-container');
    if (!container) return;

    try {
        const projects = projectsData;

        if (!Array.isArray(projects)) return;

        projects.forEach(project => {
            const html = `
            <article data-category="${project.category.toLowerCase().replace(/\s+/g, '-')}"
                data-description="${project.description}"
                class="project-item group relative flex flex-col bg-white dark:bg-[#1c2333] rounded-xl border border-gray-200 dark:border-[#283045] overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/50 transition-all duration-300 animate-fade-in h-full">
                <div class="w-full h-48 bg-gray-100 dark:bg-[#151a25] relative overflow-hidden shrink-0">
                    <div class="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                        style="background-image: url('${project.image}');">
                    </div>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent">
                    </div>
                    <div class="absolute bottom-4 left-4">
                        <span class="px-2 py-1 bg-black/50 backdrop-blur text-xs font-bold text-white rounded border border-white/20">
                            ${project.category}
                        </span>
                    </div>
                </div>
                <div class="flex-1 p-6 flex flex-col gap-4">
                    <div class="flex justify-between items-start">
                        <div>
                            <h3 class="text-xl font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors line-clamp-1">
                                ${project.title}
                            </h3>
                            <p class="text-slate-500 dark:text-slate-400 text-sm mt-1 line-clamp-1">
                                ${project.tags.join(', ')}
                            </p>
                        </div>
                        <div class="flex gap-2">
                             <a aria-label="View Code" href="${project.link}" target="_blank"
                                class="p-2 rounded-lg bg-gray-100 dark:bg-[#283045] text-slate-600 dark:text-slate-300 hover:bg-primary hover:text-white transition-colors">
                                <span class="material-symbols-outlined text-xl">open_in_new</span>
                            </a>
                        </div>
                    </div>
                    
                    <div class="space-y-1">
                        <p class="font-semibold text-slate-900 dark:text-slate-200 flex items-center gap-1 text-sm">
                             Description
                        </p>
                        <p class="text-slate-600 dark:text-slate-400 leading-relaxed text-sm line-clamp-3">
                            ${project.description}
                        </p>
                    </div>

                    <div class="space-y-2 pt-2 border-t border-gray-100 dark:border-[#283045] mt-auto">
                        <p class="font-semibold text-slate-900 dark:text-slate-200 text-xs">Key Concepts</p>
                        <div class="flex flex-wrap gap-2">
                             ${project.tags.slice(0, 3).map(tag => `
                                <span class="px-2 py-1 rounded bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 text-[10px] font-medium">
                                    ${tag}
                                </span>
                             `).join('')}
                        </div>
                    </div>
                </div>
            </article>
            `;
            // Append to container
            container.insertAdjacentHTML('beforeend', html);
        });

    } catch (error) {
        console.error('Error loading projects:', error);
    }
}

function loadCertifications() {
    const container = document.getElementById('certifications-list-container');
    if (!container) return;

    try {
        const certs = certificationsData;
        if (!Array.isArray(certs)) return;

        container.innerHTML = '';

        certs.forEach(cert => {
            const dateLabel = new Date(cert.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            const isPdf = cert.fileType === 'pdf' || /\.pdf(\?|$)/i.test(cert.link);

            // Featured Deloitte Card (Level 1)
            if (cert.featured) {
                const featuredHTML = `
                <article class="sm:col-span-2 lg:col-span-3 aurora-glass-card rounded-3xl border border-emerald-500/35 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div class="flex-1 space-y-3.5">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest">
                                <svg class="size-3 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                                ${cert.badge || 'Featured Certification'}
                            </span>
                            <span class="inline-flex items-center px-3 py-1 rounded-full bg-white/75 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-bold border border-slate-200/80 dark:border-slate-700">
                                Deloitte · Forage
                            </span>
                            <span class="text-xs font-mono text-slate-500 dark:text-slate-400">
                                Issued: ${dateLabel}
                            </span>
                        </div>

                        <h3 class="text-2xl sm:text-3xl font-black text-[#0F172A] dark:text-white tracking-tight">
                            ${cert.title}
                        </h3>

                        <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                            ${cert.description}
                        </p>

                        <div class="flex flex-wrap items-center gap-2 text-xs">
                            <span class="px-2.5 py-1 rounded-lg bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-200/80 dark:border-emerald-800/50">
                                Areas: ${cert.areas || 'Coding and Development'}
                            </span>
                            <span class="px-2.5 py-1 rounded-lg bg-white/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border border-slate-200/80 dark:border-slate-700">
                                Job Simulation Certificate
                            </span>
                        </div>

                        <div class="flex flex-wrap items-center gap-3 pt-1">
                            <button type="button"
                                onclick="openCertificateModal({ src: '${cert.link}', title: '${cert.title.replace(/'/g, "\\'")}', subtitle: 'Deloitte · Forage · Issued ${dateLabel}', type: 'pdf', downloadName: 'Deloitte-Technology-Job-Simulation.pdf' })"
                                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 font-bold text-xs shadow-sm transition-all cursor-pointer"
                                aria-label="View Deloitte Technology Job Simulation Certificate">
                                <svg class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                                <span>View Certificate</span>
                            </button>
                            <a href="${cert.link}" download="Deloitte-Technology-Job-Simulation.pdf"
                                class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/80 hover:bg-white dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs border border-slate-200 dark:border-slate-700 transition-colors">
                                <svg class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                                <span>Download PDF</span>
                            </a>
                        </div>
                    </div>

                    <div class="w-full lg:w-[300px] shrink-0">
                        <button type="button"
                            onclick="openCertificateModal({ src: '${cert.link}', title: '${cert.title.replace(/'/g, "\\'")}', subtitle: 'Deloitte · Forage · Issued ${dateLabel}', type: 'pdf', downloadName: 'Deloitte-Technology-Job-Simulation.pdf' })"
                            class="w-full text-left rounded-2xl border border-emerald-500/25 bg-white/80 dark:bg-slate-950/90 p-5 hover:border-emerald-500/60 transition-all group cursor-pointer shadow-sm"
                            aria-label="Preview Deloitte Certificate PDF">
                            <div class="flex items-center justify-between mb-3">
                                <span class="text-xl font-black tracking-tight text-slate-900 dark:text-white">Deloitte<span class="text-emerald-500">.</span></span>
                                <span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] font-mono font-bold uppercase">PDF</span>
                            </div>
                            <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">Forage Virtual Experience</p>
                            <p class="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">Technology Job Simulation</p>
                            <div class="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                <span>Open Official PDF</span>
                                <svg class="size-4 group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                            </div>
                        </button>
                    </div>
                </article>`;
                container.insertAdjacentHTML('beforeend', featuredHTML);
                return;
            }

            // Level 2: Compact 3D Flip Card for remaining professional certifications
            const hasStructuredMeta = Boolean(cert.level || cert.lessons || cert.duration || cert.certificateId);
            const safeTitle = cert.title.replace(/'/g, "\\'");
            const safeCat = cert.category.replace(/'/g, "\\'");

            const frontVisual = isPdf
                ? `
                <div class="px-4 pt-4 pb-2 shrink-0">
                    <div class="flex items-center justify-between gap-2 mb-2.5">
                        <span class="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider truncate">${cert.category}</span>
                        <span class="px-2 py-0.5 rounded bg-blue-500/10 text-blue-700 dark:text-blue-300 text-[10px] font-mono font-bold uppercase shrink-0">PDF</span>
                    </div>
                    <div class="w-full h-32 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/70 p-4 flex flex-col justify-between">
                        <div class="flex items-center gap-3">
                            <div class="size-10 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                                <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                            </div>
                            <div class="min-w-0">
                                <p class="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 truncate">${cert.certificateId || 'Verified PDF'}</p>
                                <p class="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">${cert.category}</p>
                            </div>
                        </div>
                        ${hasStructuredMeta ? `
                        <div class="flex flex-wrap gap-1.5 text-[10.5px] font-semibold text-slate-600 dark:text-slate-300">
                            ${cert.level ? `<span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">${cert.level}</span>` : ''}
                            ${cert.lessons ? `<span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">${cert.lessons} Lessons</span>` : ''}
                            ${cert.duration ? `<span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">${cert.duration}</span>` : ''}
                        </div>` : `<span class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Official Certificate Document</span>`}
                    </div>
                </div>`
                : `
                <div class="px-4 pt-4 pb-2 shrink-0">
                    <div class="flex items-center justify-between gap-2 mb-2.5">
                        <span class="px-2.5 py-0.5 rounded-full bg-slate-900 dark:bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider truncate">${cert.category}</span>
                        <span class="text-[10.5px] font-mono font-semibold text-slate-500 dark:text-slate-400 shrink-0">${dateLabel}</span>
                    </div>
                    <div class="w-full h-32 rounded-xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900 flex items-center justify-center p-1.5">
                        <img alt="${cert.title} - ${cert.category}" loading="lazy"
                            class="max-h-full max-w-full object-contain rounded-lg"
                            src="${cert.image}" />
                    </div>
                </div>`;

            const backAction = isPdf
                ? `
                <button type="button" data-no-flip
                    onclick="openCertificateModal({ src: '${cert.link}', title: '${safeTitle}', subtitle: '${safeCat} · ${dateLabel}', type: 'pdf' })"
                    class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-bold transition-colors cursor-pointer">
                    <svg class="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                    <span>View Certificate</span>
                </button>`
                : `
                <button type="button" data-no-flip
                    onclick="openCertificateModal({ src: '${cert.image}', title: '${safeTitle}', subtitle: '${safeCat} · ${dateLabel}' })"
                    class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-bold transition-colors cursor-pointer">
                    <svg class="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                    <span>Preview</span>
                </button>
                <a href="${cert.link}" target="_blank" rel="noopener noreferrer" data-no-flip
                    class="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors">
                    <span>Verify</span>
                    <svg class="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                </a>`;

            const cardEl = document.createElement('article');
            cardEl.className = 'flip-card cert-flip-card-compact group';
            cardEl.setAttribute('tabindex', '0');
            cardEl.setAttribute('role', 'button');
            cardEl.setAttribute('aria-pressed', 'false');
            cardEl.setAttribute('aria-label', `Flip certificate card for ${cert.title}`);

            cardEl.innerHTML = `
                <div class="flip-card-inner">
                    <div class="flip-card-front flex flex-col justify-between">
                        ${frontVisual}
                        <div class="px-4 pb-4 pt-1 flex flex-col flex-1 justify-between">
                            <div>
                                <h3 class="text-sm sm:text-base font-black text-[#0F172A] dark:text-white leading-snug line-clamp-2 mb-1">
                                    ${cert.title}
                                </h3>
                                <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                    ${dateLabel}
                                </p>
                            </div>
                            <div class="pt-2.5 mt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                <span class="inline-flex items-center gap-1">
                                    <svg class="size-3.5 text-blue-600 dark:text-blue-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
                                    View Details
                                </span>
                                <span class="font-mono text-[10px] text-slate-400">${cert.certificateId || 'C-' + cert.id.toString().padStart(3, '0')}</span>
                            </div>
                        </div>
                    </div>
                    <div class="flip-card-back p-5 flex flex-col justify-between">
                        <div class="space-y-2.5 overflow-y-auto pr-1">
                            <div class="flex items-start justify-between gap-2 pb-2 border-b border-slate-200/70 dark:border-slate-800">
                                <div class="min-w-0">
                                    <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block truncate">${cert.category}</span>
                                    <h3 class="text-sm sm:text-base font-black text-[#0F172A] dark:text-white leading-snug">${cert.title}</h3>
                                </div>
                                <button type="button" data-flip-back class="shrink-0 px-2 py-1 rounded-lg bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10.5px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer">Back</button>
                            </div>
                            <p class="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">${cert.description}</p>
                            <div class="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                Issued: ${dateLabel}${cert.certificateId ? ' · ID: ' + cert.certificateId : ''}
                            </div>
                        </div>
                        <div class="pt-3 mt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center gap-2 shrink-0">
                            ${backAction}
                        </div>
                    </div>
                </div>
            `;

            if (typeof window.bindFlipCardInteractions === 'function') {
                window.bindFlipCardInteractions(cardEl);
            }
            container.appendChild(cardEl);
        });
    } catch (error) {
        console.error('Error loading certifications:', error);
    }
}

window.bindFlipCardInteractions = function (cardEl) {
    if (!cardEl || cardEl.dataset.flipBound === 'true') return;
    cardEl.dataset.flipBound = 'true';

    cardEl.querySelectorAll('[data-no-flip]').forEach(el => {
        el.addEventListener('click', (e) => e.stopPropagation());
        el.addEventListener('keydown', (e) => e.stopPropagation());
    });

    const toggleFlip = () => {
        const flipped = cardEl.classList.toggle('is-flipped');
        cardEl.setAttribute('aria-pressed', flipped ? 'true' : 'false');
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let handledTouch = false;

    cardEl.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            handledTouch = false;
        }
    }, { passive: true });

    cardEl.addEventListener('touchend', (e) => {
        if (e.target.closest('[data-no-flip]')) return;
        if (e.changedTouches.length === 1) {
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            const absX = Math.abs(dx);
            const absY = Math.abs(dy);
            if ((absX < 10 && absY < 10) || (absX > 42 && absX > absY * 1.4)) {
                handledTouch = true;
                toggleFlip();
            }
        }
    }, { passive: true });

    const canHoverFlip = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    cardEl.addEventListener('click', (e) => {
        if (handledTouch) {
            handledTouch = false;
            return;
        }
        if (e.target.closest('[data-no-flip]')) return;
        toggleFlip();
    });

    cardEl.addEventListener('mouseleave', () => {
        if (canHoverFlip && cardEl.classList.contains('is-flipped')) {
            cardEl.classList.remove('is-flipped');
            cardEl.setAttribute('aria-pressed', 'false');
        }
    });

    cardEl.addEventListener('keydown', (e) => {
        if (e.target !== cardEl && !e.target.hasAttribute('data-flip-back')) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFlip();
        }
    });
};

window.filterCertificationsCategory = function (category) {
    const hackathonsSec = document.getElementById('hackathons');
    const workshopsSec = document.getElementById('workshops');
    const professionalSec = document.getElementById('professional-certifications');
    const buttons = document.querySelectorAll('[data-cert-filter]');

    buttons.forEach(btn => {
        const isSelected = btn.getAttribute('data-cert-filter') === category;
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        btn.classList.toggle('active-filter', isSelected);
        btn.classList.toggle('font-bold', isSelected);
    });

    if (hackathonsSec) {
        hackathonsSec.classList.toggle('hidden', category !== 'all' && category !== 'hackathons');
    }
    if (workshopsSec) {
        workshopsSec.classList.toggle('hidden', category !== 'all' && category !== 'workshops');
    }
    if (professionalSec) {
        professionalSec.classList.toggle('hidden', category !== 'all' && category !== 'professional');
    }
};
