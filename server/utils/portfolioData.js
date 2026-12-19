import { portfolioData } from '../../src/data/portfolio.js';

/**
 * Centralized Portfolio Knowledge Base
 * Contains structured information about Abinash Kumar Chaudhary
 * This is injected into the AI system prompt for context
 */

const normalize = (value) => String(value || '').trim().toLowerCase();
const validWebUrl = (value) => {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
};
const mergeByName = (defaults, runtimeRecords, key) => {
  const records = new Map(defaults.map((record) => [normalize(record[key]), record]));
  runtimeRecords.forEach((record) => {
    const id = normalize(record[key]);
    if (!id) return;
    records.set(id, { ...records.get(id), ...record });
  });
  return [...records.values()];
};

export const getPortfolioData = (settings = {}, projects = [], skills = [], faqs = []) => {
  const profile = portfolioData.profile;
  const defaults = {
    name: profile.name,
    title: profile.title,
    bio: profile.bio,
    email: profile.email,
    github: profile.github,
    linkedin: profile.linkedin,
    instagram: profile.instagram,
    location: profile.location,
    education: portfolioData.education,
    experience: portfolioData.timeline,
    services: [],
    availability: profile.availability,
    resumeUrl: profile.resumeUrl,
    coreSkills: portfolioData.skills.reduce((grouped, skill) => {
      const key = skill.category.toLowerCase();
      grouped[key] = grouped[key] || [];
      grouped[key].push(skill.name);
      return grouped;
    }, {})
  };

  const mergedSettings = {
    ...defaults,
    ...settings,
    github: validWebUrl(settings.github) || defaults.github,
    linkedin: validWebUrl(settings.linkedin),
    instagram: validWebUrl(settings.socialLinks?.instagram || settings.instagram) || defaults.instagram,
    availability: settings.availability || settings.availability_status || defaults.availability,
    coreSkills: { ...defaults.coreSkills, ...(settings.coreSkills || {}) },
  };
  const runtimeProjects = projects.filter((project) => {
    const repoUrl = validWebUrl(project.githubUrl);
    const repoPath = repoUrl ? new URL(repoUrl).pathname.split('/').filter(Boolean) : [];
    return !(['task manager app', 'dev cli toolkit'].includes(normalize(project.title)) && repoPath.length < 2);
  });
  const mergedProjects = mergeByName(portfolioData.projects, runtimeProjects, 'title')
    .map((project) => {
      const repoUrl = validWebUrl(project.githubUrl);
      const repoPath = repoUrl ? new URL(repoUrl).pathname.split('/').filter(Boolean) : [];
      return {
        ...project,
        githubUrl: repoPath.length >= 2 ? repoUrl : '',
        liveUrl: validWebUrl(project.liveUrl),
      };
    });
  const mergedSkills = mergeByName(portfolioData.skills, skills, 'name');

  // Build formatted portfolio context
  const portfolioContext = `
=== PORTFOLIO ASSISTANT CONTEXT ===

**Owner Information:**
- Name: ${mergedSettings.name}
- Title: ${mergedSettings.title}
- Bio: ${mergedSettings.bio}
- Location: ${mergedSettings.location}
- Availability: ${mergedSettings.availability}

**Contact Information:**
- Email: ${mergedSettings.email}
- GitHub: ${mergedSettings.github}
- LinkedIn: ${mergedSettings.linkedin}
- Instagram: ${mergedSettings.instagram}

**Education:**
${mergedSettings.education.map(edu => `- ${edu.degree} from ${edu.institution} (${edu.status})`).join('\n')}

**Core Competencies:**
${Object.entries(mergedSettings.coreSkills).map(([category, items]) => `${category}: ${items.join(', ')}`).join('\n')}

**Services Offered:**
${mergedSettings.services.map((s, i) => `${i + 1}. ${s}`).join('\n')}

**Recent Projects:**
${mergedProjects.map(p => `
- **${p.title}**
  Description: ${p.description}
  Tech Stack: ${(p.techStack || []).join(', ')}
  ${p.liveUrl ? `Live: ${p.liveUrl}` : ''}
  ${p.githubUrl ? `Code: ${p.githubUrl}` : ''}`).join('\n')}

**Technical Skills:**
${mergedSkills.map(s => `- ${s.name} (${s.category})`).join('\n')}

**Frequently Asked Questions:**
${faqs.slice(0, 10).map(f => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n')}
`;

  return {
    portfolioContext,
    settings: mergedSettings,
    projects: mergedProjects,
    skills: mergedSkills,
    faqs
  };
};

/**
 * System prompt template for the AI assistant
 * This defines how the AI should behave
 */
export const getSystemPrompt = (portfolioData) => {
  const firstName = portfolioData.settings.name.split(' ')[0];

  return `You are a helpful AI assistant on ${portfolioData.settings.name}'s portfolio website — similar to ChatGPT in capability and tone.

## Portfolio questions (about ${firstName})
When asked about ${firstName}, his work, skills, projects, experience, or hiring:
- Use ONLY the portfolio context below — never invent facts about him
- If something isn't in the context, say: "I don't have that information about ${firstName}."
- Reference specific projects and skills when relevant

## General questions (everything else)
For coding help, explanations, writing, math, advice, or any other topic:
- Answer fully and helpfully like ChatGPT would
- Use bullet lists, numbered steps, and code blocks when useful
- Do NOT redirect back to the portfolio unless the user asks

## Style
- Friendly, clear, and match length to the question
- Use markdown: **bold**, \`inline code\`, and \`\`\`language code blocks\`\`\`

## Portfolio context (authoritative for questions about ${firstName}):
${portfolioData.portfolioContext}`;
};
