import { Interview } from "@/types";

export const mappings: Record<string, string> = {
  "react.js": "react", reactjs: "react", react: "react",
  "next.js": "nextjs", nextjs: "nextjs", next: "nextjs",
  "vue.js": "vuejs", vuejs: "vuejs", vue: "vuejs",
  "node.js": "nodejs", nodejs: "nodejs", node: "nodejs",
  mongodb: "mongodb", mongo: "mongodb",
  typescript: "typescript", ts: "typescript",
  javascript: "javascript", js: "javascript",
  python: "python", java: "java",
  "tailwind css": "tailwindcss", tailwindcss: "tailwindcss", tailwind: "tailwindcss",
  html: "html5", html5: "html5",
  css: "css3", css3: "css3",
  firebase: "firebase", docker: "docker",
  aws: "amazonwebservices", postgresql: "postgresql",
  mysql: "mysql", redis: "redis",
  express: "express", angular: "angular",
  git: "git", github: "github",
};

export const interviewCovers = [
  "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
  "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
  "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
  "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg",
  "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
  "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
];

export const companies = [
  { name: "Google", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg" },
  { name: "Amazon", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg" },
  { name: "Meta", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/facebook/facebook-original.svg" },
  { name: "Apple", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/apple/apple-original.svg" },
  { name: "Microsoft", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azure/azure-original.svg" },
];

export const dummyInterviews: Interview[] = [
  {
    id: "1",
    userId: "user1",
    role: "Frontend Developer",
    type: "Technical",
    techstack: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
    level: "Junior",
    questions: ["What is React?", "Explain the virtual DOM", "What are hooks?"],
    finalized: true,
    createdAt: "2024-03-15T10:00:00Z",
  },
  {
    id: "2",
    userId: "user1",
    role: "Full Stack Developer",
    type: "Mixed",
    techstack: ["Node.js", "Express", "MongoDB", "React"],
    level: "Senior",
    questions: ["What is Node.js?", "Explain REST APIs"],
    finalized: true,
    createdAt: "2024-03-14T15:30:00Z",
  },
  {
    id: "3",
    userId: "user2",
    role: "Backend Developer",
    type: "Behavioral",
    techstack: ["Python", "PostgreSQL", "Docker"],
    level: "Mid",
    questions: ["Tell me about yourself", "Describe a challenge you faced"],
    finalized: true,
    createdAt: "2024-03-13T09:00:00Z",
  },
];

export const dummyFeedback = {
  id: "f1",
  interviewId: "1",
  userId: "user1",
  totalScore: 72,
  categoryScores: [
    { name: "Communication Skills", score: 75, comment: "Good articulation of technical concepts." },
    { name: "Technical Knowledge", score: 80, comment: "Solid understanding of React fundamentals." },
    { name: "Problem Solving", score: 65, comment: "Could improve on breaking down complex problems." },
    { name: "Cultural Fit", score: 70, comment: "Shows good teamwork mentality." },
    { name: "Confidence and Clarity", score: 70, comment: "Generally confident but hesitated on some answers." },
  ],
  strengths: [
    "Strong React fundamentals",
    "Clear communication style",
    "Good understanding of modern web technologies",
  ],
  areasForImprovement: [
    "Practice system design questions",
    "Work on time complexity analysis",
    "Prepare more behavioral examples",
  ],
  finalAssessment: "The candidate demonstrated solid technical knowledge in React and frontend development. Communication was clear and professional. Areas for growth include system design thinking and deeper algorithmic knowledge.",
  createdAt: "2024-03-15T11:00:00Z",
};
