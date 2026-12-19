export const portfolioData = {
  profile: {
    name: 'Abinash Kumar Chaudhary',
    title: 'Full-Stack Developer',
    bio: 'I build thoughtful web products that help solve real problems in Nepal, from access to legal aid to everyday digital tools.',
    email: 'abinashchaudhary2007@gmail.com',
    location: 'Kathmandu, Nepal',
    github: 'https://github.com/abinashchaudhary2007',
    linkedin: '', // TODO: add LinkedIn URL
    instagram: 'https://www.instagram.com/jaiz_abhi08',
    facebook: '', // TODO: add Facebook URL if it should be shown
    availability: 'Available for work',
    resumeUrl: '/resume.pdf', // TODO: add public/resume.pdf
    photo: '/abinash-profile.jpg',
    currentFocus: 'Building useful web experiences',
    currentlyLearning: 'Modern JavaScript and full-stack development',
  },
  education: [
    {
      institution: 'Tribhuvan University',
      degree: 'BSc. Computer Science and Information Technology (CSIT)',
      status: 'Pursuing',
    },
  ],
  projects: [
    {
      id: 'nyaya-mitra',
      title: 'Nyaya Mitra',
      category: 'fullstack',
      description:
        'A legal aid platform connecting citizens with legal resources, featuring AI-powered document analysis and lawyer matching.',
      techStack: ['React', 'Node.js', 'MongoDB', 'Express'],
      image: '/images/nyaya-mitra.jpeg',
      liveUrl: 'https://anthropicaah-nyayamitra.vercel.app/',
      githubUrl: '', // TODO: add the Nyaya Mitra repository URL
      featured: true,
    },
    {
      id: 'portfolio-website',
      title: 'Portfolio Website',
      category: 'frontend',
      description:
        'A personal portfolio built with vanilla JavaScript and Vite, with responsive layouts, theme switching, and a connected Express API.',
      techStack: ['HTML5', 'CSS3', 'JavaScript', 'Vite'],
      image: '/images/portfolio.webp', // Fallback gradient card renders until screenshot is added
      liveUrl: 'https://www.chaudharyabinash.com.np/',
      githubUrl: '', // TODO: add this portfolio's repository URL
      featured: false,
    },
  ],
  // TODO: Publish Task Manager App only after its verified repo/live URL are supplied.
  // TODO: Publish Dev CLI Toolkit only after its verified repository URL is supplied.
  skills: [
    { name: 'HTML5', category: 'Frontend', icon: 'html5' },
    { name: 'CSS3', category: 'Frontend', icon: 'css3' },
    { name: 'JavaScript', category: 'Frontend', icon: 'javascript' },
    { name: 'React', category: 'Frontend', icon: 'react' },
    { name: 'Vue.js', category: 'Frontend', icon: 'vuejs' },
    { name: 'Tailwind CSS', category: 'Frontend', icon: 'tailwindcss' },
    { name: 'Vite', category: 'Frontend', icon: 'vitejs' },
    { name: 'Node.js', category: 'Backend', icon: 'nodejs' },
    { name: 'Express.js', category: 'Backend', icon: 'express' },
    { name: 'REST APIs', category: 'Backend', icon: 'nodejs' },
    { name: 'MongoDB', category: 'Database', icon: 'mongodb' },
    { name: 'MySQL', category: 'Database', icon: 'mysql' },
    { name: 'Git', category: 'Tools', icon: 'git' },
    { name: 'GitHub', category: 'Tools', icon: 'github' },
    { name: 'VS Code', category: 'Tools', icon: 'vscode' },
    { name: 'Postman', category: 'Tools', icon: 'postman' },
    { name: 'Figma', category: 'Tools', icon: 'figma' },
    { name: 'Vercel', category: 'Tools', icon: 'vercel' },
    { name: 'Socket.io', category: 'Tools', icon: 'socketio' },
  ],
  timeline: [
    {
      id: 'hackathons',
      title: '3+ Hackathons',
      period: '2026',
      description:
        'Participated in hackathons, including building Nyaya Mitra, a legal aid platform for underserved communities.',
      order: 1,
    },
    {
      id: 'csit-student',
      title: 'BSc. CSIT Student',
      period: '2026–Present',
      description:
        'Pursuing Computer Science and Information Technology, with a focus on software engineering and web development.',
      order: 2,
    },
  ],
  certificates: [], // TODO: add certificate image, issuer, and issue date for each verified certificate
  passions: [
    {
      id: 'films',
      title: 'Films',
      description:
        'Deep-diving into cinematic storytelling, visual direction, and screenplays. I appreciate complex narratives, editing techniques, and the art of modern film composition.',
      image: 'https://images.unsplash.com/photo-1754871814404-314d64e61d1e?auto=format&fit=crop&w=1200&q=80',
      alt: 'Vintage cinema film projector with reel and lens in moody lighting',
    },
    {
      id: 'chess',
      title: 'Chess',
      description:
        'Strategic thinking and pattern recognition on the board, skills that carry straight into how I solve problems in code.',
      image: 'https://images.unsplash.com/photo-1619334358492-6977a4d4f643?auto=format&fit=crop&w=1200&q=80',
      alt: 'Chess pieces arranged on a dark chessboard with dramatic shallow depth of field',
    },
    {
      id: 'building-design',
      title: 'Building & Design',
      description:
        'Turning ideas into clean, usable interfaces and experimenting with new tools and frameworks in my free time.',
      image: 'https://images.unsplash.com/photo-1781914476939-91a41b914899?auto=format&fit=crop&w=1200&q=80',
      alt: 'Minimal dark developer workspace with laptop and monitor displaying code',
    },
    {
      id: 'reading',
      title: 'Reading',
      description:
        'Books on technology, psychology and self-growth that shape how I think and work.',
      image: 'https://images.unsplash.com/photo-1758272423676-21a8b4c5f0f7?auto=format&fit=crop&w=1200&q=80',
      alt: 'Cozy reading scene with a book and cup of coffee indoors',
    },
    {
      id: 'cooking',
      title: 'Cooking',
      description:
        'Experimenting in the kitchen, where creativity, timing and a bit of trial and error come together.',
      image: 'https://images.unsplash.com/photo-1705917893080-f269fe053c43?auto=format&fit=crop&w=1200&q=80',
      alt: 'Chef cooking in a warm kitchen with a frying pan',
    },
    {
      id: 'writing',
      title: 'Writing',
      description:
        'Journaling and writing about what I learn to sharpen my thinking and share ideas.',
      image: 'https://images.unsplash.com/photo-1761322572550-967ea8c0bfd9?auto=format&fit=crop&w=1200&q=80',
      alt: 'Open notebook with pens and pencils on a minimalist desk',
    },
    {
      id: 'photography',
      title: 'Photography',
      description:
        'Capturing everyday moments, light, and composition—training my eye for balance and detail that also shapes how I design interfaces.',
      image: 'https://images.unsplash.com/photo-1770365297537-1b95d6000492?auto=format&fit=crop&w=1200&q=80',
      alt: 'Close-up of a camera lens in dark lighting with subtle blue ambient tones',
    },
  ],
  claimsRequiringProof: [
    {
      title: 'Open Source Contributor', // TODO: add proof link
      visible: false,
    },
    {
      title: 'Certified Full-Stack Developer', // TODO: add proof link
      visible: false,
    },
    {
      title: 'Competitive Programming Finalist', // TODO: add proof link
      visible: false,
    },
  ],
  stats: {
    hackathons: 3,
  },
  assistant: {
    welcomeMessage:
      "Hi! I'm Abinash's portfolio assistant. Ask me about his projects, skills, or how to get in touch.",
    availability: 'Available for work',
    suggestions: [
      'What projects has Abinash built?',
      'What technologies does he use?',
      'How can I contact Abinash?',
    ],
  },
};

export const getPortfolioStats = ({ projects, skills, timeline }) => ({
  projects: projects.length,
  skills: skills.length,
  hackathons: portfolioData.stats.hackathons,
});
