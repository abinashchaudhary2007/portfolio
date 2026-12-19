// Local, zero-CDN inline SVG icons for skills and tech marquee.
// Uses currentColor so every icon (incl. GitHub, Express, Vercel, Socket.io)
// stays crisp in both dark and light modes.

const ICON_PATHS = {
  html5:
    '<path d="M4 3l1.4 15.6L12 21l6.6-2.4L20 3H4zm12.9 4.8H9.2l.2 2.2h7.3l-.6 6.1L12 17.5l-4.1-1.4-.3-3.1h2l.1 1.5L12 15.3l2.3-.8.3-2.6H7.5L7 6h10.1l-.2 1.8z"/>',
  css3:
    '<path d="M4 3l1.4 15.6L12 21l6.6-2.4L20 3H4zm12.7 6.8l-.6 6.4L12 17.5l-4.1-1.3-.3-3.2h2l.1 1.6 2.3.8 2.3-.8.3-2.8H7.6L7.4 10h7.4l.2-2.1H7.1L6.9 6h10.3l-.5 3.8z"/>',
  javascript:
    '<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M11 9v6.2a2.3 2.3 0 0 1-2.3 2.3c-.9 0-1.6-.4-2-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M17.2 10.7c-.3-.6-1-.9-1.8-.9-1 0-1.8.5-1.8 1.3 0 .8.6 1.2 1.8 1.5 1.3.3 2.1.8 2.1 1.9 0 1.2-1 1.9-2.3 1.9-1.1 0-2-.5-2.3-1.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  react:
    '<circle cx="12" cy="12" r="2.1"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="currentColor" stroke-width="1.5" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="currentColor" stroke-width="1.5" transform="rotate(120 12 12)"/>',
  vuejs:
    '<path d="M2.5 4h3.9L12 13.7 17.6 4h3.9L12 20.5 2.5 4zm5.8 0h2.8l.9 1.6L12.9 4h2.8L12 10.4 8.3 4z"/>',
  tailwindcss:
    '<path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C15.61 7.15 14.5 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.39 16.85 9.5 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C10.61 13.15 9.5 12 7 12z"/>',
  vitejs:
    '<path d="M4.2 5.4L12 19.6l7.8-14.2c.2-.4-.1-.9-.6-.8L12 6.1 4.8 4.6c-.5-.1-.8.4-.6.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M13.5 4.8L11 11.4l2.7-.6-1.8 4.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  nodejs:
    '<path d="M12 2.5L4 7.1v9.8l8 4.6 8-4.6V7.1L12 2.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M10.4 9.2v4.3a1.4 1.4 0 0 1-1.4 1.4c-.5 0-.9-.2-1.2-.5M15.8 10.4c-.3-.5-.9-.8-1.6-.8-.9 0-1.6.4-1.6 1.1 0 .7.5 1 1.6 1.3 1.1.3 1.7.7 1.7 1.5 0 .9-.8 1.5-1.9 1.5-.9 0-1.6-.4-1.9-.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  express:
    '<path d="M4 15.5l4-7 4 7M5.5 13h5M13.8 8.5l6 7M19.8 8.5l-6 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  mongodb:
    '<path d="M12 2.5c3.5 3.6 5.2 7.2 5.2 10.5 0 3.7-2.2 6.5-4.7 7.6V22h-1v-1.4C9 19.5 6.8 16.7 6.8 13c0-3.3 1.7-6.9 5.2-10.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 7v12.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  mysql:
    '<ellipse cx="12" cy="6.2" rx="7" ry="2.8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 6.2v5.8c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6.2M5 12v5.8c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V12" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  git:
    '<path d="M21.2 10.9L13.1 2.8a1.6 1.6 0 0 0-2.2 0L8.8 4.9l2.4 2.4a1.9 1.9 0 0 1 2.4 2.4l2.3 2.3a1.9 1.9 0 1 1-1.1 1.1l-2.1-2.1v5.6a1.9 1.9 0 1 1-1.6 0v-5.7a1.9 1.9 0 0 1-1-2.5L7.7 6 2.8 10.9a1.6 1.6 0 0 0 0 2.2l8.1 8.1a1.6 1.6 0 0 0 2.2 0l8.1-8.1a1.6 1.6 0 0 0 0-2.2z"/>',
  github:
    '<path d="M12 .8A11.2 11.2 0 0 0 8.46 22.6c.56.1.76-.24.76-.54v-1.9c-3.1.68-3.75-1.5-3.75-1.5-.5-1.28-1.24-1.62-1.24-1.62-1-.7.08-.68.08-.68 1.12.08 1.7 1.14 1.7 1.14 1 1.7 2.6 1.2 3.24.92.1-.72.38-1.2.7-1.48-2.48-.28-5.08-1.24-5.08-5.5 0-1.22.44-2.2 1.14-2.98-.1-.28-.5-1.42.1-2.96 0 0 .94-.3 3.08 1.14a10.7 10.7 0 0 1 5.6 0c2.14-1.44 3.08-1.14 3.08-1.14.6 1.54.22 2.68.1 2.96.72.78 1.14 1.76 1.14 2.98 0 4.28-2.6 5.22-5.1 5.5.4.34.76 1.02.76 2.06v3.06c0 .3.2.64.76.54A11.2 11.2 0 0 0 12 .8z"/>',
  vscode:
    '<path d="M17.6 3.3L9.2 11 4.8 7.6 3 8.8l4 3.2-4 3.2 1.8 1.2 4.4-3.4 8.4 7.7L21 19V5l-3.4-1.7zM17.6 16.6L11.7 12l5.9-4.6v9.2z"/>',
  postman:
    '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 14.5l6.5-5M15 9.5l-1.5 5.5-2.2-2.2L8.5 14.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  figma:
    '<path d="M9 3h3v6H9a3 3 0 0 1 0-6zm3 0h3a3 3 0 0 1 0 6h-3V3zm0 6h3a3 3 0 1 1-3 3V9zm-3 0h3v6H9a3 3 0 0 1 0-6zm0 6h3v3a3 3 0 1 1-3-3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  vercel: '<path d="M12 4L21 19.5H3L12 4z"/>',
  socketio:
    '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M13.5 6.8L8.8 12.6h3.6l-1.9 4.6 4.7-5.8h-3.6l1.9-4.6z"/>',
  api:
    '<path d="M8 7l-4 5 4 5M16 7l4 5-4 5M13.5 6l-3 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
};

const ALIASES = {
  html5: 'html5',
  css3: 'css3',
  javascript: 'javascript',
  js: 'javascript',
  react: 'react',
  reactjs: 'react',
  vuejs: 'vuejs',
  vue: 'vuejs',
  tailwindcss: 'tailwindcss',
  tailwind: 'tailwindcss',
  vitejs: 'vitejs',
  vite: 'vitejs',
  nodejs: 'nodejs',
  node: 'nodejs',
  express: 'express',
  expressjs: 'express',
  restapis: 'api',
  restapi: 'api',
  mongodb: 'mongodb',
  mysql: 'mysql',
  git: 'git',
  github: 'github',
  vscode: 'vscode',
  postman: 'postman',
  figma: 'figma',
  vercel: 'vercel',
  socketio: 'socketio',
};

export function getSkillIconSVG(skill) {
  const key = String(skill?.icon || skill?.name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  let id = ALIASES[key];
  if (!id) {
    if (key.includes('react')) id = 'react';
    else if (key.includes('node')) id = 'nodejs';
    else if (key.includes('mongo')) id = 'mongodb';
    else if (key.includes('vue')) id = 'vuejs';
    else if (key.includes('tailwind')) id = 'tailwindcss';
    else if (key.includes('express')) id = 'express';
    else if (key.includes('git')) id = 'git';
    else id = 'api';
  }
  const body = ICON_PATHS[id] || ICON_PATHS.api;
  return `<svg class="tech-icon" aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">${body}</svg>`;
}
