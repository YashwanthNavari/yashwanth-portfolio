/**
 * journal-data.js
 * Verified editorial inventory for The Engineering Journal & article.html reader.
 * Preserves all existing articles from blog.html and data/blog-posts.json,
 * connected to real portfolio projects and GitHub repositories.
 */
(function () {
    'use strict';

    const ARTICLES = [
        {
            slug: 'iot-design-patent',
            title: 'The Journey to a Design Patent: Building an IoT Connectivity Device',
            category: 'Hardware & IoT',
            treatment: 'story',
            featured: true,
            date: 'Aug 19, 2025',
            sortDate: '2025-08-19',
            author: 'Navari Yashwanth Reddy',
            image: 'images/certs/patent.webp',
            imageWidth: 1200,
            imageHeight: 850,
            imageType: 'verified-certificate',
            conceptualImage: 'assets/images/journal/01-iot-connectivity.webp',
            imageAlt: 'Government of India Design Patent Certificate No. 470097-001',
            excerpt: 'Explaining the real-world problem I set out to solve, the rigorous design process, and what it felt like to have my machine-to-machine hardware architecture officially recognized by the Government of India.',
            tags: ['Design Patent', 'IoT', 'Hardware', 'M2M'],
            project: { name: 'Smart Campus Network', repo: 'smart-campus-network' },
            sections: [
                {
                    heading: '1. Identifying the Connectivity Bottleneck',
                    paragraphs: [
                        'When designing IoT deployments across campus buildings and distributed sensor nodes, intermittent link drops and noisy telemetry packets quickly degrade system reliability. Rather than treating connectivity as an afterthought in firmware, I focused on a dedicated hardware enclosure and communication layout built for resilient edge telemetry.',
                        'The goal was straightforward: create a compact, reproducible IoT connectivity device architecture that maintains stable machine-to-machine communication while simplifying sensor array integration.'
                    ]
                },
                {
                    heading: '2. Iterative Prototyping & Patent Filing',
                    paragraphs: [
                        'Moving from breadboard experiments to a formal Industrial Design registration under the Designs Act, 2000 required documenting exact orthographic views, physical ergonomics, port placement, and structural novelty.',
                        'On August 19, 2025, the Intellectual Property Office, Government of India officially granted Design No. 470097-001 for the IoT Connectivity Device.'
                    ]
                },
                {
                    heading: '3. Key Engineering Takeaways',
                    paragraphs: [
                        'Hardware-oriented innovation demands the same rigor as backend architecture: clear interfaces, fault tolerance under real environmental constraints, and thorough documentation.'
                    ],
                    code: `// Edge Telemetry Validation Pattern
function validatePacket(frame) {
  if (!frame || !frame.deviceId || frame.checksum !== computeCrc(frame.payload)) {
    return { accepted: false, reason: 'CORRUPT_FRAME' };
  }
  return { accepted: true, timestamp: Date.now(), payload: frame.payload };
}`
                }
            ]
        },
        {
            slug: 'neurovision-architecture',
            title: 'Behind the Architecture of NeuroVision',
            category: 'AI & Intelligent Systems',
            treatment: 'case-study',
            featured: false,
            date: '2026',
            sortDate: '2026-06-01',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/02-surface-ai-cv.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of NeuroVision computer vision analysis planes',
            excerpt: 'A technical breakdown of how I built my ML platform. Discussing the models utilized, data pipeline strategies, and the engineering challenges overcome.',
            problem: 'Unifying multiple computer vision and ML inference workflows behind a single responsive web interface.',
            tags: ['Machine Learning', 'Computer Vision', 'Python', 'React'],
            project: { name: 'NeuroVision ML Platform', repo: 'nuerovision-ml-platform' },
            sections: [
                {
                    heading: '1. System Architecture',
                    paragraphs: [
                        'NeuroVision separates interactive frontend visualization from Python-based inference services via clean REST endpoints. Keeping model preprocessing deterministic on the backend ensures consistent predictions regardless of client device capabilities.'
                    ]
                },
                {
                    heading: '2. Pipeline & Reliability',
                    paragraphs: [
                        'Each inference request validates image dimensions, normalizes color channels, and returns structured confidence metadata so the UI can communicate uncertainty clearly rather than surfacing opaque predictions.'
                    ]
                }
            ]
        },
        {
            slug: 'age-gender-cv',
            title: 'Real-Time CV: Optimizing Age & Gender Detection',
            category: 'AI & Intelligent Systems',
            treatment: 'case-study',
            featured: false,
            date: '2025',
            sortDate: '2025-11-15',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/03-clipforge-ai-video.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of real-time computer vision frame pipelines',
            excerpt: 'A technical tutorial on achieving ultra-low latency in object detection and facial analysis using modern computer vision frameworks.',
            problem: 'Reducing per-frame inference latency in OpenCV webcam streams without sacrificing classification stability.',
            tags: ['OpenCV', 'CNN', 'Computer Vision', 'Python'],
            project: { name: 'Age & Gender Detection', repo: 'age_gender_detection' },
            sections: [
                {
                    heading: '1. Frame Capture & ROI Extraction',
                    paragraphs: [
                        'Running full CNN classification on every raw video frame creates unnecessary CPU load. By isolating face regions of interest first with lightweight cascade/SSD detection and resizing only the cropped ROI, throughput improves dramatically.'
                    ],
                    code: `face_blob = cv2.dnn.blobFromImage(
    face_roi, 1.0, (227, 227), MODEL_MEAN_VALUES, swapRB=False
)
gender_net.setInput(face_blob)
gender_preds = gender_net.forward()`
                },
                {
                    heading: '2. Smoothing Predictions Across Frames',
                    paragraphs: [
                        'Applying temporal smoothing across consecutive frames prevents label flicker when lighting or head angle shifts slightly.'
                    ]
                }
            ]
        },
        {
            slug: 'heart-disease-ai',
            title: 'AI in Healthcare: Predicting Heart Disease Risk',
            category: 'AI & Intelligent Systems',
            treatment: 'story',
            featured: false,
            date: '2025',
            sortDate: '2025-10-12',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/05-predictive-analytics.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of predictive healthcare risk analytics',
            excerpt: 'Exploring the datasets used, data cleaning pipelines, and the algorithms that proved most accurate for critical medical predictions.',
            tags: ['Scikit-Learn', 'Pandas', 'Healthcare', 'ML'],
            project: { name: 'Heart Disease Risk Prediction', repo: '-Heart-Disease-Risk-Prediction-System' },
            sections: [
                {
                    heading: '1. Data Preprocessing & Feature Hygiene',
                    paragraphs: [
                        'Clinical tabular datasets frequently contain skewed distributions and missing measurements. Careful train/test splitting before scaling and encoding prevents data leakage and yields realistic evaluation metrics.'
                    ]
                },
                {
                    heading: '2. Model Selection & Evaluation',
                    paragraphs: [
                        'In healthcare screening, recall on positive risk cases matters alongside overall accuracy. Comparing Logistic Regression, Random Forest, and gradient-boosted ensembles clarified precision-recall trade-offs.'
                    ]
                }
            ]
        },
        {
            slug: 'netflix-clustering',
            title: 'Clustering the Netflix Catalog',
            category: 'AI & Intelligent Systems',
            treatment: 'note',
            featured: false,
            date: '2025',
            sortDate: '2025-09-05',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/05-predictive-analytics.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of unsupervised ML data clustering',
            excerpt: 'A fun, data-driven look at how unsupervised learning techniques like K-Means can effectively group similar movies and TV shows.',
            tags: ['K-Means', 'Unsupervised ML', 'Pandas', 'NumPy'],
            project: { name: 'Netflix Clustering Analytics', repo: 'Netflix-Movies-and-TV-Shows-Clustering-using-Unsupervised-Machine-Learning' },
            sections: [
                {
                    heading: '1. Text Vectorization & Cluster Discovery',
                    paragraphs: [
                        'Combining genres, cast metadata, and descriptions into TF-IDF vectors allowed K-Means clustering to uncover thematic groupings across thousands of catalog titles without manual labels.'
                    ]
                }
            ]
        },
        {
            slug: 'agrisathi-smart-farming',
            title: 'AgriSathi: The Future of Smart Farming',
            category: 'Hardware & IoT',
            treatment: 'story',
            featured: false,
            date: '2025',
            sortDate: '2025-08-01',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/06-smart-farming-iot.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of AgriSathi smart farming IoT telemetry',
            excerpt: 'Discussing how technology, IoT sensors, and AI can be seamlessly combined to create an intelligent assistant for modern farmers.',
            tags: ['IoT', 'Machine Learning', 'Python', 'Agriculture'],
            project: { name: 'AgriSathi Smart Assistant', repo: 'agrisathi--smart-farmer-assistant' },
            sections: [
                {
                    heading: '1. Combining Soil Telemetry with ML',
                    paragraphs: [
                        'AgriSathi pairs soil nutrient and environmental readings with crop recommendation models so farmers receive actionable, season-appropriate guidance.'
                    ]
                }
            ]
        },
        {
            slug: 'm2m-iot-communication',
            title: 'Machine-to-Machine (M2M) Communication Explained',
            category: 'Hardware & IoT',
            treatment: 'case-study',
            featured: false,
            date: '2025',
            sortDate: '2025-07-18',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/07-m2m-networking.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of M2M IoT wireless communication nodes',
            excerpt: 'A highly technical deep-dive breaking down the protocols, hardware layers, and security required for reliable IoT communication.',
            problem: 'Designing predictable, low-overhead communication across constrained embedded nodes.',
            tags: ['M2M', 'Networking', 'IoT', 'Protocols'],
            project: { name: 'Smart Campus Network', repo: 'smart-campus-network' },
            sections: [
                {
                    heading: '1. Protocol & Reliability Layers',
                    paragraphs: [
                        'Reliable M2M communication depends on lightweight framing, deterministic retry backoffs, and clear separation between telemetry transport and edge actuation.'
                    ]
                }
            ]
        },
        {
            slug: 'developerzip-packaging',
            title: 'Architecting DeveloperZip: Intelligent Packaging',
            category: 'Software Engineering',
            treatment: 'case-study',
            featured: false,
            date: '2026',
            sortDate: '2026-04-10',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/04-cloud-deployment.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of DeveloperZip modular packaging pipelines',
            excerpt: 'Explaining the logic behind the intelligent packaging system and how I built the native application.',
            problem: 'Eliminating node_modules, virtualenvs, and build artifacts automatically when packaging developer repositories.',
            tags: ['Python', 'CLI', 'Automation', 'Tooling'],
            project: { name: 'DeveloperZip', repo: 'DeveloperZip-Intelligent-Project-Packaging-for-Software-Developers' },
            sections: [
                {
                    heading: '1. Smart Exclusion & Manifest Rules',
                    paragraphs: [
                        'DeveloperZip inspects project structure and .gitignore conventions to strip heavy ephemeral directories while preserving reproducible source trees.'
                    ]
                }
            ]
        },
        {
            slug: 'nayepankh-system',
            title: 'Building for a Cause: The NayePankh System',
            category: 'Research & Architecture',
            treatment: 'case-study',
            featured: false,
            date: '2026',
            sortDate: '2026-03-14',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/08-software-architecture.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of NayePankh backend system architecture',
            excerpt: 'Discussing the database architecture and user-flow required to manage a large-scale volunteer system.',
            problem: 'Coordinating volunteer onboarding, task tracking, and certificate issuance in one clean workflow.',
            tags: ['Node.js', 'SQL', 'Backend', 'System Design'],
            project: { name: 'NayePankh VIMS', repo: 'NayePankh-Volunteer-Internship-Management-System' },
            sections: [
                {
                    heading: '1. Relational Schema & Role Flows',
                    paragraphs: [
                        'Separating applicant profiles, internship cohorts, and verification records kept queries fast and audit trails clean.'
                    ]
                }
            ]
        },
        {
            slug: 'smartpark-algorithms',
            title: 'SmartPark: Algorithms for Parking Management',
            category: 'Software Engineering',
            treatment: 'note',
            featured: false,
            date: '2025',
            sortDate: '2025-05-20',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/09-intelligent-navigation.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of SmartPark shortest-slot pathfinding algorithms',
            excerpt: 'Writing about the logic and state management required to handle real-time parking spot allocations efficiently.',
            tags: ['Python', 'Data Structures', 'Algorithms'],
            project: { name: 'SmartPark Management', repo: 'SmartPark-Intelligent-Parking-Management' },
            sections: [
                {
                    heading: '1. Nearest-Slot Priority Allocation',
                    paragraphs: [
                        'Using priority queues and indexed slot availability maps ensures O(log n) nearest-slot assignment and O(1) release updates.'
                    ]
                }
            ]
        },
        {
            slug: 'btech-production-engineering',
            title: 'Balancing B.Tech Data Science with Production-Ready Engineering',
            category: 'Career & Fieldnotes',
            treatment: 'story',
            featured: false,
            date: '2026',
            sortDate: '2026-02-18',
            author: 'Navari Yashwanth Reddy',
            image: 'images/avatar_square.webp',
            imageWidth: 800,
            imageHeight: 800,
            imageType: 'verified-portrait',
            imageAlt: 'Navari Yashwanth Reddy Software Engineer',
            excerpt: 'Sharing my personal advice on how I manage to architect and deploy complex applications while balancing rigorous university studies.',
            tags: ['Career', 'Software Engineering', 'Woxsen University'],
            project: { name: 'Personal Engineering Portfolio', repo: 'yashwanth-portfolio' },
            sections: [
                {
                    heading: '1. Treating Every Project Like Production Software',
                    paragraphs: [
                        'Academic coursework provides theoretical foundations, while building end-to-end applications—with real APIs, databases, and deployments—turns theory into engineering judgment.'
                    ]
                }
            ]
        },
        {
            slug: 'open-source-journey',
            title: 'The Value of Open Source Contributions in My Journey',
            category: 'Career & Fieldnotes',
            treatment: 'story',
            featured: false,
            date: '2026',
            sortDate: '2026-01-25',
            author: 'Navari Yashwanth Reddy',
            image: 'images/software.webp',
            imageWidth: 1000,
            imageHeight: 667,
            imageType: 'verified-asset',
            imageAlt: 'Open Source Software Engineering',
            excerpt: 'Discussing my hands-on experiences in the open-source community and how contributing to global projects has made me a significantly better developer.',
            tags: ['Open Source', 'Git', 'Engineering'],
            project: { name: 'GitHub Portfolio', repo: 'YashwanthNavari' },
            sections: [
                {
                    heading: '1. Reading Real Codebases & Writing Clean PRs',
                    paragraphs: [
                        'Publishing repositories publicly forces better documentation, reproducible setups, and cleaner modular boundaries.'
                    ]
                }
            ]
        },
        {
            slug: 'edge-neural-networks',
            title: 'Optimizing Neural Networks for Edge Devices',
            category: 'AI & Intelligent Systems',
            treatment: 'note',
            featured: false,
            date: 'Dec 15, 2024',
            sortDate: '2024-12-15',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/10-edge-neural-networks.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of edge neural network silicon optimization',
            excerpt: 'Techniques for model quantization and pruning to run advanced AI on mobile hardware.',
            tags: ['Edge AI', 'Quantization', 'Deep Learning'],
            sections: [
                {
                    heading: '1. Quantization & Pruning Trade-Offs',
                    paragraphs: [
                        'Post-training INT8 quantization and structured channel pruning significantly cut memory footprint and inference latency on constrained edge hardware with minimal accuracy loss.'
                    ]
                }
            ]
        },
        {
            slug: 'wasm-data-science',
            title: 'The Future of Web Assembly in Data Science',
            category: 'Software Engineering',
            treatment: 'note',
            featured: false,
            date: 'Nov 28, 2024',
            sortDate: '2024-11-28',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/08-software-architecture.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of WebAssembly modular browser compute',
            excerpt: 'How WASM is processing heavy datasets directly in the browser with near-native performance.',
            tags: ['WebAssembly', 'Performance', 'Browser'],
            sections: [
                {
                    heading: '1. Near-Native Client Compute',
                    paragraphs: [
                        'Running numerical transforms and CSV/Parquet parsing in WebAssembly keeps sensitive datasets local to the user browser while avoiding backend round-trips.'
                    ]
                }
            ]
        },
        {
            slug: 'python-etl-pipelines',
            title: 'Building Scalable ETL Pipelines with Python',
            category: 'Research & Architecture',
            treatment: 'note',
            featured: false,
            date: 'Nov 10, 2024',
            sortDate: '2024-11-10',
            author: 'Navari Yashwanth Reddy',
            image: 'assets/images/journal/04-cloud-deployment.webp',
            imageWidth: 1280,
            imageHeight: 720,
            imageType: 'conceptual-illustration',
            imageAlt: 'Conceptual 3D illustration of scalable Python ETL data pipelines',
            excerpt: 'Best practices for handling large-scale data ingestion and transformation using Airflow and Pandas.',
            tags: ['Python', 'ETL', 'Pandas', 'Data Engineering'],
            sections: [
                {
                    heading: '1. Idempotent Ingestion & Schema Checks',
                    paragraphs: [
                        'Designing idempotent batch stages with explicit schema assertions ensures failed runs can be safely retried without duplicating downstream records.'
                    ]
                }
            ]
        }
    ];

    const FIELDNOTES = [
        {
            id: 'fn-surface-abstention',
            topic: 'Reliability & ML',
            title: 'Why Model Abstention Matters in Industrial Vision',
            observation: 'In Surface AI, returning a low-confidence guess on an ambiguous steel surface image is worse than abstaining. Routing uncertain predictions to human review keeps downstream defect metrics trustworthy.',
            project: 'Surface AI',
            repo: 'Surface-AI'
        },
        {
            id: 'fn-clipforge-vad',
            topic: 'Media Pipelines',
            title: 'Combining Silero VAD with faster-whisper for Clip Boundaries',
            observation: 'Running voice activity detection before word-level transcription eliminates dead-air timestamps and produces cleaner highlight cut points in FFmpeg.',
            project: 'ClipForge AI',
            repo: 'ClipForge-AI'
        },
        {
            id: 'fn-deploypulse-ci',
            topic: 'DevOps & CI/CD',
            title: 'Deterministic Rules Before LLM Triage in CI Logs',
            observation: 'Parsing deterministic exit codes, missing env vars, and lockfile mismatches first makes CI failure diagnostics instant and keeps AI reasoning focused on ambiguous stack traces.',
            project: 'DeployPulse',
            repo: 'deploypulse-devops'
        },
        {
            id: 'fn-disk-scheduling',
            topic: 'Systems & OS',
            title: 'Priority-Aware Disk Scheduling Under Live I/O Pressure',
            observation: 'Monitoring active asset folders allows scheduling queues to prioritize latency-sensitive reads ahead of background writes.',
            project: 'Real-Time Disk Scheduling',
            repo: 'Real-Time-Priority-Aware-Disk-Scheduling-Using-Live-Folder-Monitoring-in-Gaming-Environments'
        }
    ];

    function computeReadTime(article) {
        const words = (article.sections || [])
            .map((s) => `${s.heading} ${(s.paragraphs || []).join(' ')} ${s.code || ''}`)
            .join(' ')
            .trim()
            .split(/\s+/).length;
        const mins = Math.max(2, Math.ceil(words / 180));
        return `${mins} min read`;
    }

    ARTICLES.forEach((a) => {
        a.readTime = computeReadTime(a);
    });

    window.JOURNAL_DATA = {
        articles: ARTICLES,
        fieldnotes: FIELDNOTES
    };
})();
