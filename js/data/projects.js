export const PROJECTS = [
  {
    id: 'smart-campus-complaint-system',
    flagship: true,
    title: 'Smart Campus Complaint System',
    subtitle: 'GH Raisoni College, Nagpur · April 2026 · Deployed on Vercel',
    year: '2026',
    awardBadge: '2ND PLACE - THE SANDBOX HACKATHON 2026',
    awardCertId: 'sandbox-hackathon-2026',
    summary: 'Full-stack complaint platform with role-based Student, Staff and Admin portals, JWT authentication, real-time WebSocket updates and an analytics dashboard; deployed on Vercel.',
    highlights: [
      'Awarded 2nd Place at The Sandbox Hackathon (GH Raisoni College of Engineering and Management, Nagpur, April 2026).',
      'Separate role-based Student, Staff, and Admin portals secured with JWT authentication.',
      'Real-time complaint status notifications via Socket.io WebSockets and an administrative analytics dashboard.',
      'Built with PostgreSQL and Prisma ORM; deployed on Vercel.'
    ],
    tags: ['React.js', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express.js', 'PostgreSQL', 'Prisma ORM', 'Socket.io'],
    // Exact skill-chip match aliases strictly grounded in the technologies above
    skillAliases: ['JWT Authentication', 'WebSockets (Socket.io)', 'REST APIs', 'Vercel', 'HTML', 'CSS'],
    githubUrl: 'https://github.com/JawaleOm/smart-campus-complaint-system',
    liveUrl: null
  },
  {
    id: 'peoples-priorities',
    flagship: false,
    title: "People's Priorities",
    subtitle: 'AI for Constituency Development Planning · 2026',
    year: '2026',
    summary: 'Multilingual governance platform that ranks citizen complaints into development recommendations via a six-stage AI pipeline (speech-to-text, translation, topic classification, urgency detection, duplicate scan, multi-factor Priority Score).',
    pipelineStages: [
      '1. Speech-to-Text',
      '2. Translation',
      '3. Topic Classification',
      '4. Urgency Detection',
      '5. Duplicate Scan',
      '6. Priority Score'
    ],
    highlights: [
      'Six-stage multilingual NLP/LLM pipeline using Gemini API to process citizen complaints across languages.',
      'Interactive analytics and geospatial constituency visualization with Recharts and Leaflet.',
      'Full-stack architecture backed by Next.js, React, TypeScript, Express.js, and PostgreSQL.'
    ],
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Express.js', 'PostgreSQL', 'Gemini API', 'Recharts', 'Leaflet'],
    skillAliases: ['React.js', 'NLP', 'LLMs (Gemini, Llama 3)', 'Prompt Engineering', 'REST APIs', 'Node.js'],
    githubUrl: 'https://github.com/JawaleOm/peoples-priorities',
    liveUrl: null
  },
  {
    id: 'webvault',
    flagship: false,
    title: 'WebVault',
    subtitle: 'Intelligent Website Data Explorer & Search Dashboard · 2026',
    year: '2026',
    summary: 'Web-scraping and AI content-extraction platform with asynchronous crawling, queue-based background processing, LLM-driven categorization, tagging and summarization, and a full-text search dashboard.',
    highlights: [
      'Asynchronous browser crawling with Playwright and queue-based background workers via Celery and Redis.',
      'Local LLM categorization, tagging, and summarization powered by Ollama (Llama 3).',
      'Instant full-text search experience using Meilisearch paired with PostgreSQL storage and a Next.js + TypeScript dashboard.'
    ],
    tags: ['FastAPI', 'Celery', 'Redis', 'PostgreSQL', 'Meilisearch', 'Playwright', 'Ollama (Llama 3)', 'Next.js', 'TypeScript', 'Docker'],
    skillAliases: ['Python', 'LLMs (Gemini, Llama 3)', 'NLP', 'REST APIs'],
    githubUrl: 'https://github.com/JawaleOm/WebVault',
    liveUrl: null
  },
  {
    id: 'sales-forecasting',
    flagship: false,
    title: 'Sales Forecasting Using Machine Learning',
    subtitle: 'Time-Series Model Comparison · 2026',
    year: '2026',
    summary: 'Compared ARIMA, Facebook Prophet and LSTM time-series models on the Superstore dataset, covering data cleaning, exploratory data analysis (EDA) and visualization of predicted sales trends.',
    highlights: [
      'Cleaned and analyzed Superstore historical sales data through structured exploratory data analysis (EDA).',
      'Trained and compared statistical (ARIMA), additive (Prophet), and deep learning (LSTM via TensorFlow) forecasting models.',
      'Visualized predicted vs. actual sales trends using Matplotlib and Seaborn.'
    ],
    tags: ['Python', 'Pandas', 'NumPy', 'Statsmodels', 'Prophet', 'TensorFlow', 'Matplotlib', 'Seaborn'],
    skillAliases: ['EDA', 'Data Cleaning', 'Time Series Forecasting'],
    githubUrl: 'https://github.com/JawaleOm/Sales-Forecasting-Using-Machine-Learning',
    liveUrl: null
  },
  {
    id: 'customer-churn-prediction',
    flagship: false,
    title: 'Customer Churn Prediction',
    subtitle: 'Telecom Classification & Model Evaluation · 2026',
    year: '2026',
    summary: 'Predicted telecom customer churn on the IBM Telco dataset with Logistic Regression, Random Forest and XGBoost, evaluated on accuracy, recall and ROC-AUC.',
    highlights: [
      'Preprocessed and engineered features on the IBM Telco customer churn dataset.',
      'Benchmarked Logistic Regression, Random Forest, and XGBoost classifiers.',
      'Evaluated model performance across accuracy, recall, and ROC-AUC with Matplotlib and Seaborn plots.'
    ],
    tags: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'XGBoost', 'Matplotlib', 'Seaborn'],
    skillAliases: ['EDA', 'Data Cleaning'],
    githubUrl: 'https://github.com/JawaleOm/Customer-Churn-Prediction',
    liveUrl: null
  }
];
