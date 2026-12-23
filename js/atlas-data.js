/**
 * atlas-data.js
 * Structured, evidence-backed dataset for the Engineering Neural Atlas.
 * Grounded in verified repositories (YashwanthNavari/*) and portfolio records.
 */
(function () {
    'use strict';

    const DOMAINS = [
        {
            id: 'dom-swe',
            label: 'Software Engineering',
            short: 'Software Eng',
            color: '#2563EB',
            description: 'Programming languages, modular architecture, data structures, and reliable software construction.',
            tree: [
                { stage: 'Core Languages', items: ['tech-python', 'tech-js', 'tech-ts', 'tech-java', 'tech-cpp'] },
                { stage: 'Engineering Craft', items: ['tech-dsa', 'tech-sysdesign', 'tech-git'] }
            ]
        },
        {
            id: 'dom-frontend',
            label: 'Frontend Engineering',
            short: 'Frontend',
            color: '#0891B2',
            description: 'Responsive web interfaces, component architecture, interactive UI systems, and accessibility.',
            tree: [
                { stage: 'Markup & Styling', items: ['tech-htmlcss', 'tech-tailwind'] },
                { stage: 'Interactive Frameworks', items: ['tech-react', 'tech-nextjs', 'tech-js', 'tech-ts'] }
            ]
        },
        {
            id: 'dom-backend',
            label: 'Backend Engineering',
            short: 'Backend',
            color: '#4F46E5',
            description: 'API design, server-side services, authentication flows, and reliable business logic.',
            tree: [
                { stage: 'Runtimes & Frameworks', items: ['tech-python', 'tech-fastapi', 'tech-nodejs', 'tech-flask'] },
                { stage: 'API & Security', items: ['tech-rest', 'tech-auth'] }
            ]
        },
        {
            id: 'dom-ai',
            label: 'AI & Intelligent Systems',
            short: 'AI Systems',
            color: '#7C3AED',
            description: 'Machine learning, deep learning, computer vision, explainability, and applied model inference.',
            tree: [
                { stage: 'ML Foundations', items: ['tech-ml', 'tech-sklearn', 'tech-xgboost'] },
                { stage: 'Deep Learning & Vision', items: ['tech-dl', 'tech-pytorch', 'tech-tensorflow', 'tech-cv', 'tech-opencv', 'tech-xai'] }
            ]
        },
        {
            id: 'dom-data',
            label: 'Data Engineering',
            short: 'Data Eng',
            color: '#059669',
            description: 'Relational databases, analytical pipelines, numerical computing, and structured data modeling.',
            tree: [
                { stage: 'Storage & Querying', items: ['tech-sql', 'tech-mysql', 'tech-sqlite', 'tech-postgres'] },
                { stage: 'Processing & Analytics', items: ['tech-numpy', 'tech-pandas', 'tech-analytics'] }
            ]
        },
        {
            id: 'dom-cloud',
            label: 'Cloud & DevOps',
            short: 'Cloud & DevOps',
            color: '#0284C7',
            description: 'Containerization, CI/CD diagnostics, cloud deployment workflows, and release assurance.',
            tree: [
                { stage: 'Containers & OS', items: ['tech-docker', 'tech-linux'] },
                { stage: 'Delivery & Cloud', items: ['tech-aws', 'tech-cicd', 'tech-git'] }
            ]
        },
        {
            id: 'dom-automation',
            label: 'Automation Engineering',
            short: 'Automation',
            color: '#D97706',
            description: 'Automated media processing, workflow orchestration, CLI packaging, and event-driven tooling.',
            tree: [
                { stage: 'Media & Pipelines', items: ['tech-ffmpeg', 'tech-whisper', 'tech-automation'] },
                { stage: 'Tooling & Integration', items: ['tech-n8n', 'tech-cicd'] }
            ]
        },
        {
            id: 'dom-systems',
            label: 'Systems & Research',
            short: 'Systems',
            color: '#803F46',
            description: 'Algorithms, OS scheduling, IoT hardware prototyping, and technical research.',
            tree: [
                { stage: 'Algorithms & Architecture', items: ['tech-dsa', 'tech-sysdesign', 'tech-os'] },
                { stage: 'Hardware & Research', items: ['tech-iot', 'tech-arduino'] }
            ]
        }
    ];

    const TECHNOLOGIES = [
        { id: 'tech-python', label: 'Python', domain: 'dom-backend', status: 'MASTERED', desc: 'Primary language across backend services, ML inference, computer vision, and automation pipelines.' },
        { id: 'tech-fastapi', label: 'FastAPI', domain: 'dom-backend', status: 'APPLIED', desc: 'High-performance Python API framework used for ML inference backends and reliability-aware endpoints.' },
        { id: 'tech-react', label: 'React', domain: 'dom-frontend', status: 'MASTERED', desc: 'Component-driven UI engineering for interactive AI platforms and web applications.' },
        { id: 'tech-nextjs', label: 'Next.js', domain: 'dom-frontend', status: 'APPLIED', desc: 'Full-stack React framework used for modern AI web applications.' },
        { id: 'tech-js', label: 'JavaScript', domain: 'dom-frontend', status: 'MASTERED', desc: 'Core web language powering interactive UIs, WebGL visualizations, and Node.js services.' },
        { id: 'tech-ts', label: 'TypeScript', domain: 'dom-swe', status: 'APPLIED', desc: 'Strongly-typed JavaScript used in DevOps diagnostics and release assurance tooling.' },
        { id: 'tech-nodejs', label: 'Node.js', domain: 'dom-backend', status: 'APPLIED', desc: 'Server-side JavaScript runtime for backend APIs and web platforms.' },
        { id: 'tech-flask', label: 'Flask', domain: 'dom-backend', status: 'APPLIED', desc: 'Lightweight Python web framework for rapid ML & web service backends.' },
        { id: 'tech-rest', label: 'REST APIs', domain: 'dom-backend', status: 'MASTERED', desc: 'Structured HTTP API design, validation, and frontend-backend integration.' },
        { id: 'tech-auth', label: 'Authentication', domain: 'dom-backend', status: 'APPLIED', desc: 'Session, role-based access control, and biometric/user verification workflows.' },
        { id: 'tech-htmlcss', label: 'HTML & CSS', domain: 'dom-frontend', status: 'MASTERED', desc: 'Semantic markup, modern CSS layout, glassmorphism, and responsive engineering.' },
        { id: 'tech-tailwind', label: 'Tailwind CSS', domain: 'dom-frontend', status: 'MASTERED', desc: 'Utility-first design system with production CSS compilation.' },
        { id: 'tech-java', label: 'Java', domain: 'dom-swe', status: 'APPLIED', desc: 'Object-oriented software engineering and algorithmic problem solving.' },
        { id: 'tech-cpp', label: 'C / C++', domain: 'dom-swe', status: 'APPLIED', desc: 'Embedded microcontroller programming and low-level systems fundamentals.' },
        { id: 'tech-ml', label: 'Machine Learning', domain: 'dom-ai', status: 'MASTERED', desc: 'Supervised and unsupervised predictive modeling, classification, and risk scoring.' },
        { id: 'tech-dl', label: 'Deep Learning', domain: 'dom-ai', status: 'APPLIED', desc: 'Convolutional neural networks and transfer learning architectures.' },
        { id: 'tech-pytorch', label: 'PyTorch', domain: 'dom-ai', status: 'APPLIED', desc: 'Deep learning framework powering defect classification and vision inference.' },
        { id: 'tech-tensorflow', label: 'TensorFlow', domain: 'dom-ai', status: 'APPLIED', desc: 'Neural network training and inference pipelines.' },
        { id: 'tech-cv', label: 'Computer Vision', domain: 'dom-ai', status: 'MASTERED', desc: 'Image classification, facial emotion/age detection, and real-time object tracking.' },
        { id: 'tech-opencv', label: 'OpenCV', domain: 'dom-ai', status: 'APPLIED', desc: 'Real-time video frame processing and computer vision pipelines.' },
        { id: 'tech-xai', label: 'Explainable AI', domain: 'dom-ai', status: 'APPLIED', desc: 'Visual model decision inspection and reliability-aware abstention.' },
        { id: 'tech-sklearn', label: 'Scikit-Learn', domain: 'dom-ai', status: 'MASTERED', desc: 'Classical ML pipelines, clustering, and ensemble classification.' },
        { id: 'tech-xgboost', label: 'XGBoost', domain: 'dom-ai', status: 'APPLIED', desc: 'Gradient boosted trees for predictive analytics and risk modeling.' },
        { id: 'tech-sql', label: 'SQL', domain: 'dom-data', status: 'MASTERED', desc: 'Relational schema design, normalization, and analytical querying.' },
        { id: 'tech-mysql', label: 'MySQL', domain: 'dom-data', status: 'APPLIED', desc: 'Relational database management for web and desktop systems.' },
        { id: 'tech-sqlite', label: 'SQLite', domain: 'dom-data', status: 'MASTERED', desc: 'Embedded relational persistence for AI platforms and developer tools.' },
        { id: 'tech-postgres', label: 'PostgreSQL', domain: 'dom-data', status: 'EXPLORING', desc: 'Advanced relational data modeling and scalable backend storage.' },
        { id: 'tech-numpy', label: 'NumPy', domain: 'dom-data', status: 'MASTERED', desc: 'Vectorized numerical computing and matrix transformations.' },
        { id: 'tech-pandas', label: 'Pandas', domain: 'dom-data', status: 'MASTERED', desc: 'Tabular data wrangling, feature engineering, and exploratory analysis.' },
        { id: 'tech-analytics', label: 'Data Analytics', domain: 'dom-data', status: 'MASTERED', desc: 'Statistical exploration, clustering, and decision-support dashboards.' },
        { id: 'tech-docker', label: 'Docker', domain: 'dom-cloud', status: 'APPLIED', desc: 'Containerized application packaging and reproducible environments.' },
        { id: 'tech-aws', label: 'AWS', domain: 'dom-cloud', status: 'EXPLORING', desc: 'Cloud deployment workflows and AWS-backed hackathon architectures.' },
        { id: 'tech-cicd', label: 'CI/CD', domain: 'dom-cloud', status: 'APPLIED', desc: 'Build failure diagnostics, GitHub monitoring, and release assurance.' },
        { id: 'tech-linux', label: 'Linux', domain: 'dom-cloud', status: 'APPLIED', desc: 'Shell scripting, server environments, and deployment operations.' },
        { id: 'tech-git', label: 'Git & GitHub', domain: 'dom-swe', status: 'MASTERED', desc: 'Version control, branching workflows, and repository automation.' },
        { id: 'tech-ffmpeg', label: 'FFmpeg', domain: 'dom-automation', status: 'APPLIED', desc: 'Automated audio/video segmentation and media pipeline processing.' },
        { id: 'tech-whisper', label: 'faster-whisper', domain: 'dom-automation', status: 'APPLIED', desc: 'Fast speech-to-text transcription for automated video highlight extraction.' },
        { id: 'tech-automation', label: 'Workflow Automation', domain: 'dom-automation', status: 'APPLIED', desc: 'Automated packaging, PDF generation, and pipeline orchestration.' },
        { id: 'tech-n8n', label: 'n8n & Integrations', domain: 'dom-automation', status: 'EXPLORING', desc: 'Event-driven workflow automation and API service integrations.' },
        { id: 'tech-dsa', label: 'Data Structures & Algorithms', domain: 'dom-systems', status: 'MASTERED', desc: 'Graph search, scheduling optimization, and algorithmic problem solving.' },
        { id: 'tech-sysdesign', label: 'System Design', domain: 'dom-systems', status: 'APPLIED', desc: 'Modular service boundaries, reliability handling, and scalable data flow.' },
        { id: 'tech-os', label: 'OS & Disk Scheduling', domain: 'dom-systems', status: 'APPLIED', desc: 'Real-time priority-aware disk scheduling and live folder monitoring.' },
        { id: 'tech-iot', label: 'IoT Architecture', domain: 'dom-systems', status: 'MASTERED', desc: 'Patented IoT connectivity device design and smart campus telemetry.' },
        { id: 'tech-arduino', label: 'Arduino & Sensors', domain: 'dom-systems', status: 'APPLIED', desc: 'Embedded sensor interfacing, biometrics, and hardware prototyping.' }
    ];

    const PROJECTS = [
        {
            id: 'proj-surface-ai',
            title: 'Surface AI',
            repo: 'Surface-AI',
            domain: 'dom-ai',
            featured: true,
            desc: 'Industrial computer-vision platform for steel surface-defect classification, explainability visualizations, and reliability-aware abstention.',
            tech: ['tech-python', 'tech-fastapi', 'tech-react', 'tech-pytorch', 'tech-cv', 'tech-xai', 'tech-sqlite', 'tech-docker']
        },
        {
            id: 'proj-clipforge-ai',
            title: 'ClipForge AI',
            repo: 'ClipForge-AI',
            domain: 'dom-automation',
            featured: true,
            desc: 'AI-powered video clipping and highlight extraction studio combining speech transcription, VAD, and automated media segmentation.',
            tech: ['tech-python', 'tech-fastapi', 'tech-nextjs', 'tech-whisper', 'tech-ffmpeg', 'tech-cv', 'tech-automation']
        },
        {
            id: 'proj-releascope',
            title: 'Releascope',
            repo: 'releascope',
            domain: 'dom-cloud',
            featured: true,
            desc: 'Evidence-backed software delivery intelligence and release assurance platform analyzing CI/CD readiness.',
            tech: ['tech-ts', 'tech-cicd', 'tech-docker', 'tech-sqlite', 'tech-git', 'tech-automation', 'tech-aws']
        },
        {
            id: 'proj-deploypulse',
            title: 'DeployPulse',
            repo: 'deploypulse-devops',
            domain: 'dom-cloud',
            featured: true,
            desc: 'Intelligent DevOps CI/CD failure diagnostics and multi-branch GitHub deployment readiness platform.',
            tech: ['tech-ts', 'tech-cicd', 'tech-git', 'tech-ml', 'tech-linux']
        },
        {
            id: 'proj-deepfer',
            title: 'DeepFER Live',
            repo: 'DeepFER-Live',
            domain: 'dom-ai',
            desc: 'Real-time facial emotion recognition system built with deep learning and OpenCV.',
            tech: ['tech-python', 'tech-dl', 'tech-cv', 'tech-opencv', 'tech-tensorflow']
        },
        {
            id: 'proj-neurovision',
            title: 'NeuroVision ML Platform',
            repo: 'nuerovision-ml-platform',
            domain: 'dom-ai',
            desc: 'Interactive machine learning and computer vision experimentation platform.',
            tech: ['tech-python', 'tech-ml', 'tech-cv', 'tech-react', 'tech-rest']
        },
        {
            id: 'proj-supportsphere',
            title: 'SupportSphere AI',
            repo: 'SupportSphere-AI',
            domain: 'dom-ai',
            desc: 'Intelligent customer support automation and classification system.',
            tech: ['tech-python', 'tech-ml', 'tech-rest', 'tech-react']
        },
        {
            id: 'proj-emi-intellirisk',
            title: 'EMI IntelliRisk',
            repo: 'EMI-IntelliRisk',
            domain: 'dom-ai',
            desc: 'Predictive financial credit and EMI risk assessment platform.',
            tech: ['tech-python', 'tech-ml', 'tech-sklearn', 'tech-pandas', 'tech-numpy']
        },
        {
            id: 'proj-heart-disease',
            title: 'Heart Disease Risk Prediction',
            repo: '-Heart-Disease-Risk-Prediction-System',
            domain: 'dom-ai',
            desc: 'Clinical risk prediction using ensemble ML classification and exploratory analytics.',
            tech: ['tech-python', 'tech-ml', 'tech-sklearn', 'tech-pandas', 'tech-analytics']
        },
        {
            id: 'proj-age-gender',
            title: 'Age & Gender Detection',
            repo: 'age_gender_detection',
            domain: 'dom-ai',
            desc: 'Real-time computer vision deep learning model for age and gender estimation.',
            tech: ['tech-python', 'tech-opencv', 'tech-dl', 'tech-cv']
        },
        {
            id: 'proj-object-detection',
            title: 'ML Object Detection System',
            repo: 'ml-object-detection-system',
            domain: 'dom-ai',
            desc: 'Real-time object detection and classification for live video feeds.',
            tech: ['tech-python', 'tech-opencv', 'tech-dl', 'tech-cv']
        },
        {
            id: 'proj-attendance',
            title: 'Attendance Tracking System',
            repo: 'attendance-tracking-system',
            domain: 'dom-frontend',
            desc: 'Full-stack attendance management application with structured data persistence.',
            tech: ['tech-react', 'tech-js', 'tech-nodejs', 'tech-rest', 'tech-sql']
        },
        {
            id: 'proj-nayepankh',
            title: 'NayePankh VIMS',
            repo: 'NayePankh-Volunteer-Internship-Management-System',
            domain: 'dom-backend',
            desc: 'NGO internship and volunteer management platform with applicant tracking and certificate generation.',
            tech: ['tech-js', 'tech-nodejs', 'tech-rest', 'tech-auth', 'tech-sql']
        },
        {
            id: 'proj-portfolio',
            title: 'Personal Engineering Portfolio',
            repo: 'yashwanth-portfolio',
            domain: 'dom-frontend',
            desc: 'Multi-page engineering portfolio featuring Aurora Glass UI, Three.js Lanyard, WebGL2 Antigravity, and Engineering Atlas.',
            tech: ['tech-htmlcss', 'tech-tailwind', 'tech-js', 'tech-react', 'tech-git']
        },
        {
            id: 'proj-pixels',
            title: 'Pixels to Products (Hackathon)',
            repo: 'pixels-to-products-cloudinary-ai-hackathon-2026-build-bros',
            domain: 'dom-frontend',
            desc: 'Cloudinary AI Hackathon 2026 web product built with Team Build Bros.',
            tech: ['tech-react', 'tech-js', 'tech-rest', 'tech-cv']
        },
        {
            id: 'proj-print-station',
            title: 'Print Station',
            repo: 'print-station-',
            domain: 'dom-frontend',
            desc: 'Web-based print job queue and document management utility.',
            tech: ['tech-htmlcss', 'tech-js', 'tech-rest']
        },
        {
            id: 'proj-hospital',
            title: 'Hospital Management System',
            repo: 'Hospital-Management-System',
            domain: 'dom-swe',
            desc: 'Desktop and database-backed hospital records, patient, and appointment management.',
            tech: ['tech-python', 'tech-mysql', 'tech-sql', 'tech-sysdesign']
        },
        {
            id: 'proj-outing-pdf',
            title: 'Outing PDF Generator',
            repo: 'Outing-PDF-Generator',
            domain: 'dom-automation',
            desc: 'Automated campus outing pass and PDF document generation tool.',
            tech: ['tech-python', 'tech-automation']
        },
        {
            id: 'proj-cricbuzz',
            title: 'Cricbuzz LiveStats',
            repo: '-Cricbuzz-LiveStats',
            domain: 'dom-data',
            desc: 'Live cricket statistics ingestion, SQL analytics, and interactive dashboarding.',
            tech: ['tech-python', 'tech-sql', 'tech-pandas', 'tech-analytics', 'tech-rest']
        },
        {
            id: 'proj-netflix',
            title: 'Netflix Clustering Analytics',
            repo: 'Netflix-Movies-and-TV-Shows-Clustering-using-Unsupervised-Machine-Learning',
            domain: 'dom-data',
            desc: 'Unsupervised ML clustering and exploratory data analysis on streaming catalog datasets.',
            tech: ['tech-python', 'tech-ml', 'tech-sklearn', 'tech-pandas', 'tech-numpy', 'tech-analytics']
        },
        {
            id: 'proj-patient360',
            title: 'Patient360 Big Data Analytics',
            repo: 'Patient360-Big-Data-Analytics',
            domain: 'dom-data',
            desc: 'Healthcare analytics pipeline processing multi-dimensional patient datasets.',
            tech: ['tech-python', 'tech-pandas', 'tech-numpy', 'tech-sql', 'tech-analytics']
        },
        {
            id: 'proj-tourism',
            title: 'Tourism Experience Analytics',
            repo: 'tourism-experience-analytics',
            domain: 'dom-data',
            desc: 'Data-driven analysis and modeling of tourism satisfaction and experience factors.',
            tech: ['tech-python', 'tech-pandas', 'tech-analytics', 'tech-ml']
        },
        {
            id: 'proj-smart-campus',
            title: 'Smart Campus Network',
            repo: 'smart-campus-network',
            domain: 'dom-systems',
            desc: 'IoT-enabled campus connectivity and smart network monitoring architecture.',
            tech: ['tech-iot', 'tech-python', 'tech-sysdesign']
        },
        {
            id: 'proj-organ-donation',
            title: 'Organ Donation App',
            repo: 'organ-donation-app',
            domain: 'dom-backend',
            desc: 'Healthcare matching and donor registration web application.',
            tech: ['tech-htmlcss', 'tech-js', 'tech-sql', 'tech-auth']
        },
        {
            id: 'proj-disk-scheduling',
            title: 'Real-Time Disk Scheduling',
            repo: 'Real-Time-Priority-Aware-Disk-Scheduling-Using-Live-Folder-Monitoring-in-Gaming-Environments',
            domain: 'dom-systems',
            desc: 'OS-level priority-aware disk scheduling with live folder monitoring for gaming I/O.',
            tech: ['tech-python', 'tech-os', 'tech-dsa', 'tech-sysdesign']
        },
        {
            id: 'proj-smartpark',
            title: 'SmartPark Management',
            repo: 'SmartPark-Intelligent-Parking-Management',
            domain: 'dom-systems',
            desc: 'Intelligent parking slot optimization using data structures and GUI automation.',
            tech: ['tech-python', 'tech-dsa', 'tech-automation']
        },
        {
            id: 'proj-agrisathi',
            title: 'AgriSathi Smart Assistant',
            repo: 'agrisathi--smart-farmer-assistant',
            domain: 'dom-ai',
            desc: 'Intelligent crop and agricultural recommendation system using ML and data analysis.',
            tech: ['tech-python', 'tech-ml', 'tech-pandas', 'tech-analytics']
        },
        {
            id: 'proj-developerzip',
            title: 'DeveloperZip Packager',
            repo: 'DeveloperZip-Intelligent-Project-Packaging-for-Software-Developers',
            domain: 'dom-automation',
            desc: 'Intelligent CLI & workflow tool for clean, reproducible developer project packaging.',
            tech: ['tech-python', 'tech-automation', 'tech-git']
        },
        {
            id: 'proj-smartbin',
            title: 'Smart Bin Predictive System',
            repo: 'smart-campus-network',
            domain: 'dom-data',
            desc: 'Predictive waste-level analytics and collection scheduling using XGBoost and IoT data.',
            tech: ['tech-python', 'tech-xgboost', 'tech-analytics', 'tech-iot']
        }
    ];

    const PATHWAYS = [
        {
            id: 'path-fullstack',
            label: 'Full-Stack Engineering',
            color: '#0891B2',
            desc: 'End-to-end product engineering from responsive React UIs to REST APIs and relational persistence.',
            nodes: ['dom-frontend', 'dom-backend', 'tech-react', 'tech-nextjs', 'tech-js', 'tech-tailwind', 'tech-nodejs', 'tech-fastapi', 'tech-rest', 'tech-sql']
        },
        {
            id: 'path-ai',
            label: 'AI Application Engineering',
            color: '#7C3AED',
            desc: 'Bridging PyTorch/Scikit-Learn models with FastAPI backends, explainability, and real-time vision.',
            nodes: ['dom-ai', 'dom-backend', 'tech-python', 'tech-ml', 'tech-dl', 'tech-pytorch', 'tech-cv', 'tech-xai', 'tech-fastapi']
        },
        {
            id: 'path-backend',
            label: 'Backend & API Engineering',
            color: '#4F46E5',
            desc: 'Designing reliable APIs, authentication, database schemas, and Python/Node.js services.',
            nodes: ['dom-backend', 'dom-data', 'tech-python', 'tech-fastapi', 'tech-nodejs', 'tech-rest', 'tech-auth', 'tech-sqlite', 'tech-mysql']
        },
        {
            id: 'path-cloud',
            label: 'Cloud & DevOps',
            color: '#0284C7',
            desc: 'Containerization, CI/CD failure diagnostics, release assurance, and cloud workflows.',
            nodes: ['dom-cloud', 'tech-docker', 'tech-aws', 'tech-cicd', 'tech-linux', 'tech-git', 'tech-ts']
        },
        {
            id: 'path-automation',
            label: 'Automation & Integration',
            color: '#D97706',
            desc: 'Media pipelines, speech transcription, project packaging, and workflow orchestration.',
            nodes: ['dom-automation', 'tech-python', 'tech-ffmpeg', 'tech-whisper', 'tech-automation', 'tech-n8n']
        }
    ];

    window.ATLAS_DATA = {
        identity: {
            id: 'core-yashwanth',
            label: 'YASHWANTH',
            subtitle: 'SOFTWARE ENGINEER',
            desc: 'Building scalable full-stack systems, backend architectures, and applied AI products backed by 29+ real-world repositories and a Govt. of India Design Patent.'
        },
        domains: DOMAINS,
        technologies: TECHNOLOGIES,
        projects: PROJECTS,
        pathways: PATHWAYS
    };
})();
