// Reusable decorative glowing circular/blob outline background layer.
// Purely visual: aria-hidden, pointer-events: none, sits below section content.

export const SECTION_ORB_PRESETS = {
  about: [
    { color: 'violet', size: 720, top: '-22%', right: '-20%', filled: true, duration: 24, delay: -6, variant: 'b', mobile: true },
    { color: 'blue', size: 580, bottom: '-24%', left: '-16%', filled: false, duration: 20, delay: -11, variant: 'a', mobile: true },
  ],
  projects: [
    { color: 'blue', size: 820, top: '-20%', left: '-24%', filled: false, duration: 27, delay: -7, variant: 'c', mobile: true },
    { color: 'violet', size: 660, top: '26%', right: '-22%', filled: true, duration: 21, delay: -3, variant: 'a', mobile: true },
    { color: 'blue', size: 500, bottom: '-26%', left: '14%', filled: false, duration: 18, delay: -13, variant: 'b', mobile: false },
  ],
  experience: [
    { color: 'blue', size: 700, top: '-18%', right: '-18%', filled: false, duration: 25, delay: -8, variant: 'a', mobile: true },
    { color: 'violet', size: 620, bottom: '-22%', left: '-18%', filled: true, duration: 23, delay: -5, variant: 'c', mobile: true },
  ],
  interests: [
    { color: 'violet', size: 760, top: '-24%', left: '-22%', filled: true, duration: 28, delay: -10, variant: 'b', mobile: true },
    { color: 'blue', size: 560, top: '18%', right: '-20%', filled: false, duration: 17, delay: -1, variant: 'a', mobile: true },
    { color: 'violet', size: 440, bottom: '-28%', right: '18%', filled: false, duration: 22, delay: -12, variant: 'c', mobile: false },
  ],
  contact: [
    { color: 'violet', size: 740, top: '-20%', right: '-22%', filled: true, duration: 24, delay: -6, variant: 'c', mobile: true },
    { color: 'blue', size: 600, bottom: '-28%', left: '-18%', filled: false, duration: 20, delay: -4, variant: 'b', mobile: true },
  ],
  'site-footer': [
    { color: 'blue', size: 620, top: '-12%', left: '-18%', filled: true, duration: 23, delay: -5, variant: 'a', mobile: true },
    { color: 'violet', size: 540, top: '4%', right: '-16%', filled: false, duration: 26, delay: -10, variant: 'b', mobile: false },
  ],
};

export function createBackgroundOrbs(orbs = []) {
  const layer = document.createElement('div');
  layer.className = 'bg-orbs';
  layer.setAttribute('aria-hidden', 'true');

  orbs.forEach((orb) => {
    const el = document.createElement('span');
    el.className = [
      'bg-orb',
      `bg-orb--${orb.color || 'blue'}`,
      `bg-orb--${orb.variant || 'a'}`,
      orb.filled ? 'bg-orb--filled' : '',
      orb.mobile ? '' : 'bg-orb--desktop-only',
    ]
      .filter(Boolean)
      .join(' ');

    el.style.setProperty('--orb-size', `${orb.size || 600}px`);
    el.style.setProperty('--orb-dur', `${orb.duration || 22}s`);
    el.style.setProperty('--orb-delay', `${orb.delay || 0}s`);
    if (orb.top !== undefined) el.style.top = orb.top;
    if (orb.bottom !== undefined) el.style.bottom = orb.bottom;
    if (orb.left !== undefined) el.style.left = orb.left;
    if (orb.right !== undefined) el.style.right = orb.right;

    layer.appendChild(el);
  });

  return layer;
}

export function initBackgroundOrbs(presets = SECTION_ORB_PRESETS) {
  Object.entries(presets).forEach(([sectionId, orbs]) => {
    const section = document.getElementById(sectionId);
    if (!section || section.querySelector(':scope > .bg-orbs')) return;
    section.insertBefore(createBackgroundOrbs(orbs), section.firstChild);
  });
}
