import bcrypt from 'bcryptjs';
import { portfolioData } from '../../src/data/portfolio.js';

const fallbackStore = {
  contacts: [],
  projects: [],
  skills: [],
  experiences: [],
  certifications: [],
  settings: null,
  admin: null,
  visitors: [],
  aiSettings: {
    enabled: true,
    welcome_message: "Hi, I'm Abinash's AI Assistant. How can I help you today?",
    suggested_questions: [
      "Tell me about Abinash",
      "What projects has he built?",
      "What technologies does he know?",
      "How can I contact him?"
    ],
    availability_status: portfolioData.profile.availability
  },
  aiFaqs: []
};

export const setFallbackMode = (value) => {
  globalThis.__fallbackMode = value;
};

export const isFallbackMode = () => Boolean(globalThis.__fallbackMode);

export const getFallbackStore = () => fallbackStore;

export const seedFallbackData = async () => {
  if (!fallbackStore.admin) {
    const adminUsername = process.env.ADMIN_USERNAME?.trim();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (adminUsername && adminPassword) {
      fallbackStore.admin = {
        username: adminUsername,
        password: await bcrypt.hash(adminPassword, 10),
      };
    }
  }

  if (!fallbackStore.settings) {
    fallbackStore.settings = {
      _id: 'settings-1',
      name: portfolioData.profile.name,
      title: portfolioData.profile.title,
      bio: portfolioData.profile.bio,
      email: portfolioData.profile.email,
      github: portfolioData.profile.github,
      linkedin: portfolioData.profile.linkedin,
      profilePhoto: portfolioData.profile.photo,
      socialLinks: {
        instagram: portfolioData.profile.instagram,
        facebook: portfolioData.profile.facebook,
      },
    };
  }

  if (!fallbackStore.projects.length) {
    fallbackStore.projects = portfolioData.projects.map((project) => ({
      ...project,
      _id: project.id,
      createdAt: new Date().toISOString(),
    }));
  }

  if (!fallbackStore.skills.length) {
    fallbackStore.skills = portfolioData.skills.map((skill, index) => ({
      ...skill,
      _id: `skill-${index + 1}`,
      percentage: 0,
    }));
  }

  if (!fallbackStore.experiences.length) {
    fallbackStore.experiences = portfolioData.timeline.map((experience, index) => ({
      ...experience,
      _id: experience.id || `exp-${index + 1}`,
      createdAt: new Date().toISOString(),
    }));
  }

  if (!fallbackStore.certifications.length) {
    fallbackStore.certifications = portfolioData.certificates;
  }

  if (!fallbackStore.aiFaqs.length) {
    fallbackStore.aiFaqs = [
      {
        id: 'faq-1',
        question: 'What is his college degree?',
        answer: 'Abinash is currently pursuing a B.Sc. in Computer Science and Information Technology (CSIT).',
        created_at: new Date().toISOString()
      },
      {
        id: 'faq-2',
        question: 'What is his main development focus?',
        answer: 'He specializes in building modern web applications using HTML, CSS, JavaScript, Node.js, Express, and Supabase.',
        created_at: new Date().toISOString()
      }
    ];
  }
};
