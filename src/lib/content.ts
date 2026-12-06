// Single source of truth for everything the site shows — and for what the
// AI assistant is allowed to say (see src/lib/server/knowledge.ts, which is
// generated from this file). Update a fact here and both stay in sync.
// Facts come from the resume (public/documents/Bahawal_Khan_Resume.pdf). Do not
// invent data: metrics, links and copy must be real or clearly marked.

export const owner = {
  name: "Bahawal Khan",
  displayName: "Bahawal Khan",
  role: "Full Stack AI/ML Engineer",
  location: "Lahore, Pakistan",
  github: "https://github.com/bahawal-khan",
  linkedin: "https://linkedin.com/in/bahawal-khan",
  email: "khanbahawal2004@gmail.com",
  phone: "+92 335 2691598",
  phoneHref: "tel:+923352691598",
};

export const resume = {
  resumeHref: "/documents/Bahawal_Khan_Resume.pdf",
  fileName: "Bahawal_Khan_Resume.pdf",
  updated: "2026",
};

export const siteMeta = {
  title: "Bahawal Khan — Full Stack AI/ML Engineer",
  description:
    "Full Stack AI/ML engineer in Lahore building RAG, agentic AI and machine-learning products, with FastAPI, PostgreSQL and Next.js behind them.",
};

// ---------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------
export const hero = {
  greeting: "Hi, I'm",
  typingLines: [
    "I build full-stack AI products.",
    "RAG, agents and LLM evaluation.",
    "ML models behind real APIs.",
  ],
  supportingText:
    "BSCS student (7th semester) at the University of Lahore. I build AI products with RAG, agents and ML models, and ship them as full-stack apps.",
  portraitSrc: "/images/portrait.webp",
  portraitAlt: "Portrait of Bahawal Khan",
};

// Two rows of the marquee strip under the hero.
export const marquee = {
  rowA: ["Python", "FastAPI", "LangChain", "LangGraph", "RAG", "MCP", "DeepEval", "LangSmith", "Scikit-learn", "XGBoost", "TensorFlow", "Keras", "Transformers"],
  rowB: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "pgvector", "Neon", "Vercel", "Streamlit", "Pytest", "GitHub Actions", "Kafka", "Git"],
};

// ---------------------------------------------------------------------
// About
// ---------------------------------------------------------------------
export const about = {
  headline: "Building AI that ships, and can be measured.",
  paragraphs: [
    "I'm an AI/ML engineer and BSCS student at the University of Lahore. I build and deploy AI-powered applications across classical machine learning, deep learning, anomaly detection, RAG and agentic AI with LangChain, LangGraph, tool calling and MCP.",
    "I deliver FastAPI and PostgreSQL backends with automated testing and CI/CD pipelines, put them behind React and Next.js interfaces, and have working knowledge of system design. I care about evaluation: RAG and LLM quality should be measured, not guessed.",
  ],
  facts: [
    { label: "Based in", value: "Lahore, Pakistan" },
    { label: "Studying", value: "BSCS, University of Lahore" },
    { label: "Experience", value: "AI Intern, Dartsyn" },
    { label: "Final year project", value: "Electricity theft detection (in progress)" },
  ],
};

// ---------------------------------------------------------------------
// Experience & education (from the resume)
// ---------------------------------------------------------------------
export const experience = [
  {
    role: "AI Intern",
    org: "Dartsyn",
    period: "July 2026 – September 2026",
  },
];

export const education = [
  {
    degree: "Bachelor of Science in Computer Science (BSCS)",
    org: "University of Lahore, Pakistan",
    period: "August 2023 – Present",
    note: "CGPA 3.06 / 4.00",
  },
];

export const finalYearProject = {
  name: "AI-Based Electricity Theft Detection and Investigation System",
  status: "Final Year Project, in progress",
  summary:
    "Anomaly detection for electricity theft using three models (Isolation Forest, LSTM Autoencoder and MOMENT-Base), with a LangGraph investigation agent, NLP complaint analysis and human auditor approval before any action.",
};

// Four short facts shown right under the hero: who I am and what I do.
export const aboutCards = [
  { icon: "study", label: "Education", title: "BSCS, 7th semester", note: "University of Lahore" },
  { icon: "work", label: "Experience", title: "AI Intern", note: "Dartsyn · Jul – Sep 2026" },
  { icon: "build", label: "Doing now", title: "Final year project", note: "AI-Based Electricity Theft Detection and Investigation System, built with LangGraph" },
  { icon: "focus", label: "What I do", title: "Full-stack AI/ML", note: "RAG, agents, ML models, FastAPI and Next.js" },
] as const;

// ---------------------------------------------------------------------
// Technical skills — taken from the resume, grouped. Frontend is listed because
// the projects and this site use it.
// ---------------------------------------------------------------------
export type SkillCategory = {
  title: string;
  icon: "ai" | "ml" | "dl" | "eval" | "backend" | "frontend" | "testing" | "system" | "deploy";
  items: string[];
};

export const skillCategories: SkillCategory[] = [
  {
    title: "Generative & Agentic AI",
    icon: "ai",
    items: ["LLMs", "LangChain", "LangGraph", "RAG", "Vector Stores", "Embeddings", "AI Agents", "Tool Calling", "MCP"],
  },
  {
    title: "Machine Learning",
    icon: "ml",
    items: [
      "Linear Regression",
      "Logistic Regression",
      "Naive Bayes",
      "KNN",
      "Decision Trees",
      "K-Means",
      "Random Forest",
      "XGBoost",
      "Scikit-learn",
      "NumPy",
      "Pandas",
      "Matplotlib",
      "EDA",
      "Feature Engineering",
    ],
  },
  {
    title: "Deep Learning",
    icon: "dl",
    items: ["TensorFlow", "Keras", "ANN", "CNN", "RNN", "LSTM", "Transformers"],
  },
  {
    title: "Evaluation",
    icon: "eval",
    items: ["DeepEval", "LangSmith", "RAG Evaluation", "LLM Evaluation"],
  },
  {
    title: "Backend & Databases",
    icon: "backend",
    items: ["Python", "FastAPI", "REST APIs", "PostgreSQL", "pgvector", "Indexing", "ACID Transactions"],
  },
  {
    title: "Frontend",
    icon: "frontend",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "HTML & CSS"],
  },
  {
    title: "Testing & CI/CD",
    icon: "testing",
    items: ["Pytest", "GitHub Actions", "CI/CD", "Test Automation", "Unit Testing", "Integration Testing", "End-to-End Testing", "Load Testing", "Stress Testing"],
  },
  {
    title: "System Design",
    icon: "system",
    items: ["HLD", "Caching", "Sharding", "Replication", "Load Balancing", "Kafka", "Load Testing", "Stress Testing"],
  },
  {
    title: "Deployment & Tools",
    icon: "deploy",
    items: ["Vercel", "Supabase", "Neon Postgres", "Hostinger", "Azure", "Streamlit Cloud", "Git", "GitHub", "VS Code"],
  },
];

// ---------------------------------------------------------------------
// Projects — update this array freely; the chatbot's knowledge base and
// link answers are generated from it. Add `github` / `liveUrl` / `image`
// when you have them (a project without them simply hides that button).
// ---------------------------------------------------------------------
export type FlowStep = { label: string; branches?: string[]; highlight?: boolean };

export type Project = {
  slug: string;
  name: string;
  kicker: string;
  status: string;
  description: string;
  built: string;
  how: string;
  problem: string;
  tech: string[];
  highlights: { label: string; value: string }[];
  image?: string;
  imageAlt?: string;
  /** CSS object-position for wide screenshots, e.g. "left top". */
  imagePosition?: string;
  github?: string;
  liveUrl?: string;
};

export const projects: Project[] = [
  {
    slug: "nexor-ai",
    name: "Nexor AI",
    kicker: "Multi-tool AI assistant",
    status: "Built",
    description:
      "Multi-tool AI assistant: search, document Q&A, file and image generation in one chat.",
    built:
      "Integrates 7+ tools: web search, weather, calculator, Wikipedia, YouTube video search, URL content extraction, and PDF, Word and image generation, plus speech-to-text and image understanding.",
    how: "A LangGraph/LangChain agent with tool calling routes each request to the right tool. RAG over uploaded documents uses pgvector embeddings, chat history persists in PostgreSQL, and sign-in uses SMTP email codes. React frontend, FastAPI backend.",
    problem: "Replaces switching between separate tools for search, calculation, document Q&A and file creation.",
    tech: ["React", "FastAPI", "LangGraph", "LangChain", "Groq", "PostgreSQL", "pgvector"],
    highlights: [
      { label: "Tools", value: "7+" },
      { label: "Memory", value: "Postgres" },
      { label: "RAG", value: "pgvector" },
    ],
    image: "/images/project-chatmodel.webp",
    imageAlt: "Nexor AI chat generating an image from a text prompt",
    github: "https://github.com/bahawal-khan/Nexor-ai",
  },
  {
    slug: "plantcare-ai",
    name: "PlantCare AI",
    kicker: "Plant disease detection",
    status: "Built",
    description:
      "Detects plant diseases from a leaf photo and explains each prediction with Grad-CAM.",
    built: "Classifies plant diseases across 38 classes, reaching 98.64% validation accuracy on 54,305 images.",
    how: "Fine-tuned EfficientNetB0 in two stages, served through FastAPI and Next.js, with Grad-CAM heatmaps that explain each prediction. Trained CPU-only in about 21 hours.",
    problem: "Helps farmers identify crop diseases early, with visual evidence they can trust.",
    tech: ["EfficientNetB0", "Grad-CAM", "FastAPI", "Next.js", "Transfer Learning"],
    highlights: [
      { label: "Accuracy", value: "98.64%" },
      { label: "Classes", value: "38" },
      { label: "Images", value: "54,305" },
    ],
    image: "/images/project-plantcare-ai.webp",
    imageAlt: "PlantCare AI: uploaded leaf, Grad-CAM heatmap and disease prediction",
    github: "https://github.com/bahawal-khan/plantcare-ai",
  },
  {
    slug: "rag-evaluator",
    name: "Automated RAG Evaluation",
    kicker: "Document RAG Evaluator",
    status: "Live",
    description:
      "Cited-answer RAG app that scores its own answer quality with DeepEval.",
    built: "Cited-answer RAG app supporting 6 LLM providers, deployed live on Streamlit Cloud.",
    how: "Hybrid retrieval (dense + BM25 + reranker), then automated DeepEval evaluation across 4 metric groups (retrieval, answer quality, safety, scope) with golden datasets and PDF reports.",
    problem: "Gives users sourced answers from their documents and shows how good those answers actually are.",
    tech: ["Python", "Streamlit", "Chroma", "BM25", "DeepEval"],
    highlights: [
      { label: "LLMs", value: "6" },
      { label: "Metrics", value: "4 groups" },
      { label: "Retrieval", value: "Hybrid" },
    ],
    image: "/images/project-rag-evaluator.webp",
    imageAlt: "Document RAG Assistant with hybrid search, cited answers and golden dataset generation",
    imagePosition: "left top",
    github: "https://github.com/bahawal-khan/document-rag-evaluator",
  },
  {
    slug: "churnai",
    name: "ChurnAI",
    kicker: "Customer churn prediction",
    status: "Built",
    description:
      "Churn prediction pipeline that compares four models on 21,043 rows.",
    built: "Compared Logistic Regression, Random Forest, HistGradientBoosting and an ANN on 21,043 rows with 9 engineered features, and selected Random Forest.",
    how: "A decision threshold of 0.37 gives a recall-leaning operating point on the held-out test set. The pipeline ships with 131 passing pytest tests.",
    problem: "Flags customers likely to churn so retention effort can go where it matters.",
    tech: ["Scikit-learn", "Random Forest", "HistGradientBoosting", "ANN", "Pytest"],
    highlights: [
      { label: "Recall", value: "0.82" },
      { label: "ROC-AUC", value: "0.7777" },
      { label: "Rows", value: "21,043" },
    ],
    image: "/images/project-churnai.webp",
    imageAlt: "ChurnAI prediction page showing churn probability and top reasons",
    github: "https://github.com/bahawal-khan/churn-ai",
  },
  {
    slug: "bankpulse",
    name: "BankPulse",
    kicker: "Bank term deposit prediction",
    status: "Live",
    description:
      "Scores each customer's chance of subscribing to a term deposit before the bank calls.",
    built:
      "Classification model on the UCI Bank Marketing dataset (45,211 customer records) that handles class imbalance and ranks customers by predicted probability, plus a web app with explanations for every score.",
    how: "Python, Scikit-learn and XGBoost with Pandas for the data work; scores are explained with SHAP in the web app.",
    problem: "Lets the bank call only high-probability customers, cutting wasted calls and improving campaign conversion.",
    tech: ["Python", "Scikit-learn", "XGBoost", "Pandas", "SHAP"],
    highlights: [
      { label: "Records", value: "45,211" },
      { label: "ROC-AUC", value: "0.81" },
      { label: "Model", value: "XGBoost" },
    ],
    image: "/images/project-bankpulse.webp",
    imageAlt: "BankPulse landing page: know who will say yes before you pick up the phone",
    imagePosition: "left top",
    github: "https://github.com/bahawal-khan/bankpulse-ml-project",
  },
];

// ---------------------------------------------------------------------
// System Design — real design notes, not a generic technology map.
// ---------------------------------------------------------------------
export type DesignStep = { step: string; note: string };
export type DesignStudy = { id: string; title: string; summary: string; flow: DesignStep[] };

export const systemDesign = {
  title: "How my projects work inside",
  description: "What happens behind the screen, step by step.",
  studies: [
    {
      id: "portfolio",
      title: "This portfolio",
      summary: "What happens when you open this website or send me a message.",
      flow: [
        { step: "Browser", note: "Visitor opens the page or the chat" },
        { step: "Next.js on Vercel", note: "Serves the site and the API routes" },
        { step: "Groq and Resend", note: "Write chat replies, send contact emails" },
        { step: "Neon Postgres", note: "Stores chats, messages and rate limits" },
      ],
    },
    {
      id: "assistant",
      title: "AI assistant",
      summary: "What happens when you type a question in the chat on this site.",
      flow: [
        { step: "Visitor message", note: "Typed in the chat widget" },
        { step: "Guardrails", note: "Rate limits and topic rules" },
        { step: "Verified knowledge", note: "Answers only from my resume and projects" },
        { step: "Groq LLM", note: "Streams the reply word by word" },
        { step: "Email relay", note: "Sent only after the visitor says yes" },
      ],
    },
    {
      id: "nexor",
      title: "Nexor AI",
      summary: "What happens when someone gives Nexor AI a task.",
      flow: [
        { step: "React app", note: "User sends a request" },
        { step: "FastAPI", note: "Receives it and loads the chat history" },
        { step: "LangGraph agent", note: "Decides which tool to use" },
        { step: "7+ tools", note: "Search, weather, files, images and more" },
        { step: "PostgreSQL + pgvector", note: "Saves memory and document vectors" },
      ],
    },
    {
      id: "rag-evaluation",
      title: "RAG evaluation",
      summary: "What happens when someone uploads files and asks a question.",
      flow: [
        { step: "Documents", note: "PDF, DOCX or TXT files" },
        { step: "Hybrid retrieval", note: "Dense search, BM25 and a reranker" },
        { step: "Cited answer", note: "Any of 6 LLM providers" },
        { step: "DeepEval", note: "Scores retrieval, quality, safety and scope" },
        { step: "PDF report", note: "Results against golden datasets" },
      ],
    },
  ] satisfies DesignStudy[],
};

// ---------------------------------------------------------------------
// Contact
// ---------------------------------------------------------------------
export const contact = {
  headline: "Let's build something useful.",
  text: "Have a project or an opportunity? Send a message.",
};

// ---------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------
export const navLinks = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#system-design", label: "System Design" },
  { href: "#resume", label: "Resume" },
  { href: "#contact", label: "Contact" },
];
