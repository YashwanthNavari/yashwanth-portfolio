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

            // Featured Deloitte Card
            if (cert.featured) {
                const featuredHTML = `
                <article class="sm:col-span-2 lg:col-span-3 relative overflow-hidden rounded-[2rem] border-2 border-emerald-500/35 bg-white dark:bg-slate-900/90 shadow-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                    <div class="p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                        <div class="flex-1 space-y-4">
                            <div class="flex flex-wrap items-center gap-2.5">
                                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest">
                                    <span class="material-symbols-outlined text-[13px]">star</span>
                                    ${cert.badge || 'Featured Certification'}
                                </span>
                                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-bold border border-slate-200 dark:border-slate-700">
                                    Deloitte · Forage
                                </span>
                                <span class="text-xs font-mono text-slate-500 dark:text-slate-400">
                                    Issued: ${dateLabel}
                                </span>
                            </div>

                            <h3 class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                                ${cert.title}
                            </h3>

                            <p class="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                                ${cert.description}
                            </p>

                            <div class="flex flex-wrap items-center gap-2 pt-1 text-xs">
                                <span class="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-200/70 dark:border-emerald-800/50">
                                    Areas: ${cert.areas || 'Coding and Development'}
                                </span>
                                <span class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-slate-700">
                                    Job Simulation Certificate
                                </span>
                            </div>

                            <div class="flex flex-wrap items-center gap-3 pt-2">
                                <button type="button"
                                    onclick="openCertificateModal({ src: '${cert.link}', title: '${cert.title.replace(/'/g, "\\'")}', subtitle: 'Deloitte · Forage · Issued ${dateLabel}', type: 'pdf', downloadName: 'Deloitte-Technology-Job-Simulation.pdf' })"
                                    class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 font-bold text-xs shadow-sm transition-all cursor-pointer"
                                    aria-label="View Deloitte Technology Job Simulation Certificate">
                                    <span class="material-symbols-outlined text-base">visibility</span>
                                    <span>View Certificate</span>
                                </button>
                                <a href="${cert.link}" download="Deloitte-Technology-Job-Simulation.pdf"
                                    class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs border border-slate-200 dark:border-slate-700 transition-colors">
                                    <span class="material-symbols-outlined text-base">download</span>
                                    <span>Download PDF</span>
                                </a>
                            </div>
                        </div>

                        <div class="w-full lg:w-[320px] shrink-0">
                            <button type="button"
                                onclick="openCertificateModal({ src: '${cert.link}', title: '${cert.title.replace(/'/g, "\\'")}', subtitle: 'Deloitte · Forage · Issued ${dateLabel}', type: 'pdf', downloadName: 'Deloitte-Technology-Job-Simulation.pdf' })"
                                class="w-full text-left rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-6 hover:border-emerald-500/60 transition-all group cursor-pointer"
                                aria-label="Preview Deloitte Certificate PDF">
                                <div class="flex items-center justify-between mb-4">
                                    <span class="text-xl font-black tracking-tight text-slate-900 dark:text-white">Deloitte<span class="text-emerald-500">.</span></span>
                                    <span class="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold uppercase">PDF</span>
                                </div>
                                <p class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Forage Virtual Experience</p>
                                <p class="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">Technology Job Simulation</p>
                                <div class="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                    <span>Open Official PDF</span>
                                    <span class="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">arrow_forward</span>
                                </div>
                            </button>
                        </div>
                    </div>
                </article>`;
                container.insertAdjacentHTML('beforeend', featuredHTML);
                return;
            }

            // Standard Professional Certification Card (PDF or Image)
            const hasStructuredMeta = Boolean(cert.level || cert.lessons || cert.duration || cert.certificateId);
            const previewHTML = isPdf
                ? `
                <div class="relative h-44 w-full bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between cursor-pointer"
                    onclick="openCertificateModal({ src: '${cert.link}', title: '${cert.title.replace(/'/g, "\\'")}', subtitle: '${cert.category.replace(/'/g, "\\'")} · ${dateLabel}', type: 'pdf' })">
                    <div class="flex items-center justify-between gap-2">
                        <span class="rounded-lg bg-white dark:bg-slate-900 px-3 py-1 text-[10px] font-black tracking-widest uppercase text-primary border border-slate-200 dark:border-slate-700 truncate">
                            ${cert.category}
                        </span>
                        <span class="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-mono font-bold uppercase shrink-0">PDF</span>
                    </div>
                    <div class="flex items-center gap-3 my-auto">
                        <div class="size-11 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                            <span class="material-symbols-outlined text-2xl">picture_as_pdf</span>
                        </div>
                        <div class="min-w-0">
                            <p class="text-xs font-bold text-slate-900 dark:text-white truncate">${cert.title}</p>
                            <p class="text-[11px] font-mono text-slate-500 dark:text-slate-400">${cert.certificateId || 'Verified Certificate'}</p>
                        </div>
                    </div>
                    ${hasStructuredMeta ? `
                    <div class="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        ${cert.level ? `<span class="px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">${cert.level}</span>` : ''}
                        ${cert.lessons ? `<span class="px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">${cert.lessons} Lessons</span>` : ''}
                        ${cert.duration ? `<span class="px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">${cert.duration}</span>` : ''}
                    </div>` : ''}
                </div>`
                : `
                <div class="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-slate-950 p-4 pb-0 cursor-pointer"
                    onclick="openCertificateModal({ src: '${cert.image}', title: '${cert.title.replace(/'/g, "\\'")}', subtitle: '${cert.category.replace(/'/g, "\\'")} · ${dateLabel}' })">
                    <div class="relative w-full h-full rounded-t-xl overflow-hidden shadow-lg border-x border-t border-slate-200 dark:border-slate-800 z-10 group-hover:shadow-2xl transition-all duration-500 group-hover:-translate-y-1">
                        <img alt="${cert.title} - ${cert.category}"
                            class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                            src="${cert.image}" />
                    </div>
                    <div class="absolute top-6 left-6 rounded-lg bg-white/90 dark:bg-slate-900/90 px-3 py-1.5 text-[10px] font-black tracking-widest uppercase text-primary shadow-lg backdrop-blur-md z-20 border border-white/20 dark:border-slate-700">
                        ${cert.category}
                    </div>
                </div>`;

            const actionHTML = isPdf
                ? `
                <button type="button"
                    onclick="openCertificateModal({ src: '${cert.link}', title: '${cert.title.replace(/'/g, "\\'")}', subtitle: '${cert.category.replace(/'/g, "\\'")} · ${dateLabel}', type: 'pdf' })"
                    class="text-sm font-black text-primary hover:text-blue-700 dark:hover:text-blue-300 transition-colors flex items-center gap-1 cursor-pointer"
                    aria-label="View ${cert.title} Certificate">
                    View Certificate <span class="material-symbols-outlined text-[16px]">visibility</span>
                </button>`
                : `
                <a class="text-sm font-black text-primary hover:text-primary-dark transition-colors flex items-center gap-1 group/link"
                    href="${cert.link}" target="_blank" rel="noopener noreferrer">
                    Verify <span class="material-symbols-outlined text-[16px] group-hover/link:translate-x-1 group-hover/link:-translate-y-1 transition-transform">arrow_outward</span>
                </a>`;

            const cardHTML = `
            <article class="group relative flex flex-col overflow-hidden rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 backdrop-blur-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                ${previewHTML}
                <div class="flex flex-1 flex-col p-6 sm:p-7">
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                            ${dateLabel}
                        </span>
                        <div class="flex items-center justify-center size-6 rounded-full bg-emerald-500/10 text-emerald-500">
                            <span class="material-symbols-outlined text-[14px]" title="Verified">verified</span>
                        </div>
                    </div>
                    <h3 class="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight mb-3 group-hover:text-primary transition-colors">
                        ${cert.title}
                    </h3>
                    <p class="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed flex-grow">
                        ${cert.description}
                    </p>
                    <div class="mt-auto pt-4 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-2">
                        <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                            ${cert.certificateId ? cert.certificateId : 'ID: C-' + cert.id.toString().padStart(3, '0')}
                        </span>
                        ${actionHTML}
                    </div>
                </div>
            </article>`;
            container.insertAdjacentHTML('beforeend', cardHTML);
        });
    } catch (error) {
        console.error('Error loading certifications:', error);
    }
}

window.filterCertificationsCategory = function (category) {
    const hackathonsSec = document.getElementById('hackathons');
    const workshopsSec = document.getElementById('workshops');
    const professionalSec = document.getElementById('professional-certifications');
    const buttons = document.querySelectorAll('[data-cert-filter]');

    buttons.forEach(btn => {
        const isSelected = btn.getAttribute('data-cert-filter') === category;
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        if (isSelected) {
            btn.className = 'flex h-10 shrink-0 items-center justify-center gap-x-2 rounded-full bg-primary px-6 transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)] text-white text-xs sm:text-sm font-black tracking-wide uppercase cursor-pointer';
        } else {
            btn.className = 'flex h-10 shrink-0 items-center justify-center gap-x-2 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-6 transition-all hover:bg-slate-200 dark:hover:bg-slate-700 hover:border-primary/30 text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-bold tracking-wide uppercase cursor-pointer';
        }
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
