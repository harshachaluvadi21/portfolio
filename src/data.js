export const SKILLS_DATA = [
  { cat: "Languages", tags: ["Java", "Python", "C", "SQL"] },
  { cat: "AI & GenAI", tags: ["RAG", "LLMs", "Multi-Agent Systems", "LangChain", "LangGraph", "Generative AI", "Prompt Engineering"] },
  { cat: "Frameworks", tags: ["Spring Boot", "React", "Next.js", "FastAPI", "LangChain", "LangGraph", "OpenCV", "Streamlit"] },
  { cat: "Databases", tags: ["PostgreSQL", "MongoDB", "MySQL", "SQLite", "ChromaDB"] },
  { cat: "Tools & Platforms", tags: ["Git", "GitHub", "REST APIs", "JWT Authentication", "WebSockets", "Docker", "Vercel", "Render"] },
  { cat: "Core CS", tags: ["DSA", "OOP", "DBMS", "Operating Systems", "Computer Networks", "Machine Learning", "System Design", "SDLC", "CI/CD"] },
];

export const PROJECTS_DATA = [
  {
    num: "01 / Featured",
    title: "Kurukshetra AI",
    sub: "Multi-Agent Startup Validation Platform",
    desc: "Multi-agent startup validation platform with 5 specialized LangGraph agents (Strategy, Intelligence, Opponent, Treasury, Critic) streaming real-time analysis over WebSockets, grounded by a RAG pipeline using live market data.",
    impacts: [
      "5-agent LangGraph system streaming output over WebSockets",
      "RAG pipeline with ChromaDB + Tavily/Serper live market data",
      "3-tier LLM fallback router (Gemini, Groq) with Google OAuth & JWT",
    ],
    tags: ["FastAPI", "LangGraph", "Next.js", "React", "PostgreSQL", "ChromaDB", "Docker"],
    github: "https://github.com/harshachaluvadi21/Kurukshetra_AI",
    live: "https://kurukshetra-ai-nine.vercel.app/",
    badge: "🤖 GenAI",
  },
  {
    num: "02 / Featured",
    title: "Bank RAG Assistant",
    sub: "LLM + RAG Chatbot for Banking",
    desc: "Retrieval-Augmented Generation chatbot that answers banking policy questions using ChromaDB vector store, Gemini LLM, and LangChain, with contextual document chunking.",
    impacts: [
      "Semantic search over 100+ banking policy docs",
      "ChromaDB vector store with persistent embeddings",
      "Context-aware answers with source citations",
    ],
    tags: ["Python", "LangChain", "ChromaDB", "Gemini", "Streamlit"],
    github: "https://github.com/harshachaluvadi21/Bank_Rag",
    live: "https://bank-rag.vercel.app/",
    badge: "📚 RAG",
  },
  {
    num: "03 / Live Project",
    title: "Rent Loop",
    sub: "Full Stack Peer-to-Peer Rental Platform",
    desc: "Full-stack peer-to-peer rental marketplace built with Java Spring Boot + React (MVC), featuring JWT authentication with role-based access, QR-code booking verification, and complete MongoDB CRUD lifecycle.",
    impacts: [
      "JWT auth with renter/owner role-based access control",
      "QR-code booking lifecycle verification for security",
      "MongoDB data model with full booking CRUD",
      "REST APIs for listings, bookings & user management",
    ],
    tags: ["Spring Boot", "React", "MongoDB", "JWT", "REST APIs"],
    badge: "🌐 Live",
    github: "https://github.com/harshachaluvadi21/rentloop_frontend",
    githubBackend: "https://github.com/harshachaluvadi21/rentloop_backend",
    live: "https://rentloop-frontend.vercel.app/",
    isWide: true,
  },
  {
    num: "04 / Featured",
    title: "Smart Drive",
    sub: "AI Drowsiness Detection App",
    desc: "Flutter & ML Kit app for real-time driver drowsiness detection with AI voice assistant and automated GPS emergency alerts.",
    impacts: [
      "100% hands-free interface via STT/TTS",
      "Low-latency AI assistant with Groq Llama 3.3",
      "Automated GPS SMS alerts on fatigue events",
    ],
    tags: ["Flutter", "ML Kit", "Groq AI", "Dart"],
    github: "https://github.com/harshachaluvadi21/smart_drive",
    badge: "🚗 Flutter + AI",
  },
  {
    num: "05 / Featured",
    title: "CinemaStudio AI",
    sub: "AI Movie Script & Pitch Generator",
    desc: "GenAI-powered creative studio that generates complete movie scripts, character breakdowns, and investor pitch decks from a single prompt. Built with Gemini + LangChain multi-step pipelines.",
    impacts: [
      "Multi-step LangChain pipeline for structured script generation",
      "Gemini 1.5 Pro for cinematic narrative generation",
      "Exportable PDF pitchdecks with scene-by-scene breakdown",
    ],
    tags: ["Python", "LangChain", "Gemini", "Streamlit", "FastAPI"],
    badge: "🎬 GenAI",
    github: "https://github.com/harshachaluvadi21",
  },
  {
    num: "06 / Featured",
    title: "Face Recognition Attendance",
    sub: "AI Smart Attendance System",
    desc: "Computer vision attendance system using KNN classification with a real-time Streamlit dashboard and automated record management.",
    impacts: [
      "95% accuracy in real-time face detection",
      "50% reduction in manual attendance logging time",
      "25% fewer false positives via optimized KNN tweaks",
      "Automated record tracking with SQLite & CSV export",
    ],
    tags: ["Python", "OpenCV", "KNN", "Streamlit", "SQLite"],
    github: "https://github.com/harshachaluvadi21/smart_attendance1",
    badge: "👁️ Vision",
    isWide: true,
  },
];

export const EXPERIENCE_DATA = [
  {
    type: "💻 Internship",
    role: "Virtual Intern — Artificial Intelligence",
    org: "Infosys · Remote",
    period: "Jul 2026 – Sep 2026",
    bullets: [
      "Built multilingual AI agricultural advisory system (3 regional languages) using RAG, LangChain & OpenAI LLMs",
      "Delivered guidance on crop management, soil health & government schemes",
      "Built voice-first PWA with FastAPI, Next.js & Sarvam AI for voice/text input in 3 regional languages",
    ],
  },
  {
    type: "👑 Leadership",
    role: "President, Android Development Club",
    org: "Anurag University",
    period: "Aug 2025 – Aug 2026",
    bullets: [
      "Led 4+ technical workshops on Flutter, Figma & Android Studio for 100+ students",
      "Mentored 20+ beginners → 40% proficiency improvement (feedback-verified)",
      "Grew club participation by 30% via recurring sessions & structured onboarding",
    ],
  },
];

export const ACHIEVEMENTS_DATA = [
  { icon: "🏆", title: "1st Prize — V Hack 2.0 National Hackathon (2026)", det: "Built Android app for Smart Helmet IoT rider-safety project · Bluetooth sensor data · crash detection · automated emergency alerts", highlight: true },
  { icon: "🧠", title: "NPTEL — Machine Learning (Elite)", det: "NPTEL" },
  { icon: "💻", title: "NPTEL — Operating Systems", det: "NPTEL" },
  { icon: "☁️", title: "AWS Solutions Architecture Job Simulation", det: "Forage" },
  { icon: "☕", title: "Spring Boot for Back-end Development", det: "CodeChef" },
  { icon: "🐍", title: "Complete Python Bootcamp", det: "Udemy" },
];

export const CINEMA_PROJECT = PROJECTS_DATA[4];
export const WIDE_PROJECT = PROJECTS_DATA[2];

