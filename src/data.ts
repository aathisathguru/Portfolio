export type Project = {
  title: string
  slug: string
  category: string
  cardSummary: string
  cardStack?: string
  description: string
  nodes: string
  workflow: string
  features: string
  status?: string
  overview?: string
  problem?: string
  solution?: string
  stack?: string
  role?: string
  challenges?: string
  learning?: string
  cover?: string
  diagram?: string
  images?: string[]
  github?: string
  demo?: string
}
export type CredentialEntry = {
  title: string
  category: string
  description: string
  organization?: string
  date?: string
  expiry?: string
  linkedin?: string
  verify?: string
  skills?: string
  files: { url: string; title: string }[]
}
export type Skill = { title: string; category: string; icon?: string }
type Experience = {
  title: string
  category: string
  icon: 'plant' | 'team' | 'database'
  project?: string
  role: string
  description: string
  contributions: string
  attachment?: string
}
export const nav = [
  'Home',
  'About',
  'Projects',
  'Skills',
  'Certifications',
  'Coding',
  'Education',
  'Experience',
  'Contact',
]
export const categories = [
  'Programming Languages',
  'Frontend Development',
  'Backend & Databases',
  'Development Tools',
  'Cloud, AI & Deployment',
]
export const profile = {
  photo: '/aathi.png',
  resume: '',
  phone: '+91 62824 53839',
  title: 'Aathi Sathguru M',
  designation: 'Aspiring Software Developer & AI Engineer',
  tagline: 'Building intelligent solutions. Solving meaningful problems.',
  intro:
    "I'm an engineering undergraduate interested in Python, web development and practical applications of AI.",
  email: 'aathiboopathymi@gmail.com',
  summary: `I'm an Electrical and Electronics Engineering undergraduate with a passion for software development, artificial intelligence, and building solutions to real-world challenges. I enjoy exploring the intersection of engineering and modern technology to transform ideas into practical applications.

My hands-on experience spans frontend development, backend integration, and database management. Through academic projects and hackathons, I have developed my technical abilities while gaining experience in team leadership, collaboration, task delegation, and project execution.

I approach every challenge with creativity, adaptability, and a strong work ethic. I value effective teamwork, taking responsibility, and continuously improving both my technical and interpersonal skills.

I believe in learning by building. I continuously explore emerging technologies, strengthen my problem-solving skills, and turn innovative ideas into functional applications. My goal is to become a skilled software and AI engineer who creates reliable, intelligent, and meaningful digital solutions.`,
  focus: 'Software Development · AI Engineering',
  interests: 'Full-Stack Development · Artificial Intelligence · Problem Solving',
  strengths: [
    'Team Leadership',
    'Adaptability',
    'Continuous Learning',
    'Delegation',
    'Strong Work Ethic',
    'Creativity',
  ],
  contact:
    "I'm currently exploring internship opportunities in software development, Python development, and artificial intelligence.\n\nI'm always open to discussing new opportunities, innovative projects, and meaningful collaborations.\n\nLet's connect!",
}
export const socialLinks = {
  github: 'https://github.com/aathisathguru',
  linkedin: 'https://www.linkedin.com/in/aathisathguru',
  gfg: '',
}
export const projects: Project[] = [
  {
    slug: 'loanflow-ai',
    cardSummary: 'AI agents would verify applicants, assess loans and draft approval letters.',
    title: 'LoanFlow AI',
    category: 'Agentic AI',
    status: 'Planned',
    overview: 'From Conversation to Sanction.',
    description:
      'An agentic AI solution designed to automate personal loan processing through intelligent conversations, customer verification, underwriting, and sanction letter generation.',
    problem:
      'A personal loan request moves through several separate checks before a letter can be issued.',
    solution: 'The proposed master agent coordinates four specialist agents.',
    nodes:
      'Master Agent,Sales Agent,Verification Agent,Underwriting Agent,Sanction Agent',
    workflow:
      'Conversation → Customer verification → Underwriting → Sanction letter',
    features:
      'Conversational intake,Verification,Underwriting,Letter generation',
    stack: 'Python,React,FastAPI,LangGraph,Gemini,Supabase',
  },
  {
    slug: 'phoenix-ai',
    cardSummary: 'Farmers can check local market prices and get advice based on soil and crop stage.',
    title: 'Phoenix AI',
    category: 'Agriculture',
    description:
      'A crop advisory platform that pairs soil and growth-stage guidance with mandi market prices.',
    problem:
      'Farmers need local market information alongside crop-specific guidance.',
    solution:
      'A rule-based system uses soil pH, location and growth stage to recommend inputs.',
    features:
      'NPK dosage,Irrigation guidance,Disease risk estimates,Market price search',
    stack: 'React,Node.js,Express,MongoDB',
    nodes: 'React,Express,MongoDB',
    workflow:
      'Select crop and growing conditions → Review recommendations → Compare local prices',
    github: 'https://github.com/AAKAS-07/phoenix-ai',
  },
  {
    slug: 'echocalc',
    cardSummary: 'Speak or type calculations, from basic arithmetic to factorials and logarithms.',
    cardStack: 'Voice recognition,Expression parsing',
    title: 'EchoCalc',
    category: 'Voice interfaces',
    description:
      'A hands-free calculator that parses spoken or typed expressions, from basic arithmetic to logarithms.',
    problem: 'Traditional calculator input requires manual entry.',
    solution:
      'Combine voice recognition and mathematical parsing with a text input option.',
    features: 'Speech input,Text input,Factorials,Logarithms',
    nodes: 'Speech or text,Expression parser,Calculation,Result',
    workflow: 'Speak or type an expression → Parse → Calculate',
    github: 'https://github.com/aathisathguru/EchoCalc',
  },
  {
    slug: 'aimds',
    cardSummary: 'AIMDS learns how each floor uses water and electricity and flags unusual readings.',
    title: 'AIMDS',
    category: 'Semester 6 — Academic Project',
    role: 'Team Lead at INTELLATHON. I coordinated the team and contributed to frontend, backend and database development.',
    overview: 'AI-Based Multi-Utility Monitoring and Decision Support System',
    description:
      'A monitoring system that learns typical utility usage by floor and flags unusual readings across buildings.',
    problem:
      'Raw readings across multiple utilities make deviations difficult to spot.',
    solution:
      'Compare simulated readings with floor-level baselines and present recommendations.',
    features:
      'Electricity and water monitoring,Temperature and humidity,Anomaly detection',
    stack: 'React,Vite,FastAPI',
    nodes: 'Simulation,FastAPI,Database,AI analysis,React dashboard',
    workflow: 'Collect readings → Identify anomalies → Recommend action',
    github: 'https://github.com/aathisathguru/AIMDS',
  },
  {
    slug: 'stockmaster',
    cardSummary: 'Teams can track stock receipts, deliveries and transfers in one shared ledger.',
    title: 'Oodo – StockMaster',
    category: 'Inventory management',
    description:
      'A shared inventory workspace designed to replace paper registers and scattered stock spreadsheets.',
    problem: 'Separate registers make it difficult to trace stock movements.',
    solution:
      'Centralize product records and inventory operations around a stock ledger.',
    features: 'Receipts,Deliveries,Transfers,Adjustments,Low-stock alerts',
    nodes: 'React,Node.js API,MySQL',
    stack: 'React,Node.js,MySQL',
    workflow: 'Register product → Record movement → Review ledger',
    github: 'https://github.com/aathisathguru/Oodo',
  },
]
export const skills: Skill[] = [
  ['Python', 'Java (Basic)', 'C', 'JavaScript', 'TypeScript', 'SQL'],
  ['HTML5', 'CSS3', 'React.js'],
  ['Supabase', 'MySQL Server', 'MongoDB'],
  ['Visual Studio Code', 'Android Studio', 'Postman', 'GitHub'],
  [
    'Vercel',
    'Netlify',
    'Railway',
    'Render',
    'Google AI Studio',
    'Google Cloud Console',
    'Claude',
  ],
].flatMap((list, i) =>
  list.map((title) => ({ title, category: categories[i] })),
)
export const education = [
  {
    level: 'Undergraduate Education',
    institution: 'Bannari Amman Institute of Technology',
    location: 'Sathyamangalam, Tamil Nadu',
    degree: 'Bachelor of Engineering (B.E.)',
    department: 'Electrical and Electronics Engineering',
    year: '2024–2028',
    status: 'Currently Pursuing — Third Year',
    score: 'CGPA 6.85/10',
  },
  {
    level: 'Higher Secondary Education — Class XII',
    institution: 'ARB International School',
    location: 'Pollachi, Tamil Nadu',
    year: '2024',
    score: '77%',
  },
  {
    level: 'Secondary Education — Class X',
    institution: 'ARB International School',
    location: 'Pollachi, Tamil Nadu',
    year: '2022',
    score: '80.4%',
  },
]
export const experiences: Experience[] = [
  {
    title: 'Smart India Hackathon (SIH)',
    category: 'Hackathon',
    icon: 'plant',
    project: 'AI Plant Disease Detection System',
    role: 'Frontend Developer',
    description:
      'Contributed to the frontend development of an AI-powered plant disease detection system, focusing on creating a user-friendly interface for interacting with the disease detection solution.',
    contributions: 'Frontend Development,UI Development',
  },
  {
    title: 'INTELLATHON',
    category: 'Hackathon',
    icon: 'team',
    project: 'AIMDS',
    role: 'Team Lead & Full-Stack Developer',
    description:
      'Led the development team and contributed to the frontend, backend and database integration of AIMDS. Coordinated project development and worked across multiple application layers.',
    contributions:
      'Team Leadership,Frontend Development,Backend Development,Database Integration',
  },
  {
    title: 'TECHNOVA',
    category: 'Hackathon',
    icon: 'database',
    role: 'Team Lead & Database Developer',
    description:
      'Led the team and handled database-related development, focusing on database implementation, data organization and management.',
    contributions: 'Team Leadership,Database Development',
  },
]
export const credentials: CredentialEntry[] = [
  {
    title:
      'Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate',
    files: [
      {
        url: '/Certificate_images/Oracle.png',
        title:
          'Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate',
      },
    ],
    organization: 'Oracle',
    category: 'Professional certification',
    date: '2025-05-14',
    expiry: '2027-05-14',
    description:
      'Foundational knowledge of artificial intelligence, machine learning and OCI AI services.',
    linkedin: 'https://lnkd.in/p/dTwP-y7S',
  },
  {
    title: 'Salesforce Trailhead — Agentblazer Champion & Innovator 2025',
    files: [
      {
        url: '/Certificate_images/image.png',
        title: 'Salesforce Agentblazer Innovator 2025',
      },
      {
        url: '/Certificate_images/image%20copy.png',
        title: 'Salesforce Agentblazer Champion 2025',
      },
    ],
    organization: 'Salesforce Trailhead',
    category: 'Digital badges',
    description:
      'Practical exposure to Agentforce, AI agents, intelligent automation and responsible AI implementation.',
    linkedin: 'https://lnkd.in/p/dWhTfJ-a',
  },
  {
    title: 'MATLAB Onramp',
    files: [
      { url: '/Certificate_images/Mathworks.png', title: 'MATLAB Onramp' },
    ],
    organization: 'MathWorks',
    category: 'Course completion certificate',
    date: '2025-11-21',
    description:
      'Completed foundational training in MATLAB programming, numerical computation, data analysis and visualization.',
  },
  {
    title: 'IP UTSAV 2025',
    files: [{ url: '/Certificate_images/IpUtsav.png', title: 'IP UTSAV 2025' }],
    category: 'Certificate of Participation',
    description:
      'Participation in an event focused on intellectual property, innovation, creativity and collaboration.',
    linkedin: 'https://lnkd.in/p/dPApbQRy',
  },
]
export const sections = {
  projectIntro:
    'Five projects spanning lending, agriculture, voice interfaces, building utilities and inventory management.',
  skillIntro:
    'Languages, frameworks and tools I use to build and deploy software.',
  certIntro:
    'Credentials in cloud services, AI, MATLAB and intellectual property.',
  codingIntro:
    'My LeetCode submissions and problem-solving activity over time.',
  statement: 'Everything happen for a reason.',
}
export const split = (s = '') =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
export const safe = (url?: string) =>
  url && /^https:\/\//i.test(url) ? url : undefined
