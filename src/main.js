import { animate, createTimeline, stagger } from 'animejs';
import { FLAGSHIP_PROJECTS } from './projects-data.js';
import './style.css';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
root.classList.remove('no-js');
root.classList.add('js');

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.primary-navigation');

function closeMenu() {
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Open navigation');
  navigation?.classList.remove('is-open');
  document.body.classList.remove('menu-open');
}

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  navigation?.classList.toggle('is-open', !isOpen);
  document.body.classList.toggle('menu-open', !isOpen);
});

navigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 680) closeMenu();
}, { passive: true });

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

const progress = document.querySelector('#reading-progress-bar');
let progressFrame = 0;
function updateProgress() {
  if (!progress) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
  progress.style.transform = `scaleX(${Math.min(1, Math.max(0, amount))})`;
  progressFrame = 0;
}
window.addEventListener('scroll', () => {
  if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
}, { passive: true });
updateProgress();

if (!reduceMotion) {
  const intro = createTimeline({ defaults: { ease: 'out(3)', duration: 760 } });
  intro
    .add('.hero-eyebrow', { opacity: [0, 1], y: [14, 0], duration: 500 }, 100)
    .add('.hero-title', { opacity: [0, 1], y: [26, 0], duration: 900 }, 180)
    .add('.hero-intro', { opacity: [0, 1], y: [16, 0], duration: 700 }, 380)
    .add('.hero-actions', { opacity: [0, 1], y: [12, 0], duration: 600 }, 520)
    .add('.hero-footnote', { opacity: [0, 1], x: [-10, 0], duration: 500 }, 720)
    .add('.hero-art', { opacity: [0, 1], y: [20, 0], rotate: [3, 1], duration: 1050, ease: 'out(4)' }, 330)
    .init();

  // Small ambient motion in the illustration; it stops when the tab is hidden.
  const core = document.querySelector('.art-core');
  const orbit = document.querySelector('.orbit-one');
  const spark = document.querySelector('.spark-one');
  let ambientAnimations = [];
  if (core) ambientAnimations.push(animate(core, { scale: [1, 1.035, 1], rotate: [-8, -5, -8], duration: 4200, ease: 'inOut(2)', loop: true }));
  if (orbit) ambientAnimations.push(animate(orbit, { rotate: [-28, -20], duration: 9000, ease: 'inOut(2)', alternate: true, loop: true }));
  if (spark) ambientAnimations.push(animate(spark, { scale: [1, 1.16, 1], rotate: [0, 14, 0], duration: 2400, ease: 'inOut(2)', loop: true }));

  document.addEventListener('visibilitychange', () => {
    ambientAnimations.forEach((animation) => document.hidden ? animation.pause() : animation.resume());
  });

  // Reveal sections as they enter the viewport, with a restrained stagger.
  const revealElements = document.querySelectorAll('[data-reveal]');
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      element.classList.add('is-visible');
      animate(element, {
        opacity: [0, 1],
        y: [24, 0],
        duration: 760,
        ease: 'out(3)',
      });
      obs.unobserve(element);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' });
  revealElements.forEach((element) => observer.observe(element));

  // Give button presses a tiny spring-like response without relying on CSS-only animation.
  document.querySelectorAll('.button, .nav-contact, .project-corner-link, .text-link, .connect-card').forEach((element) => {
    element.addEventListener('pointerdown', () => {
      animate(element, { scale: 0.965, duration: 90, ease: 'out(4)' });
    });
    const release = () => animate(element, { scale: 1, duration: 520, ease: 'outElastic(1, .55)' });
    element.addEventListener('pointerup', release);
    element.addEventListener('pointercancel', release);
    element.addEventListener('pointerleave', release);
  });

  // Card hover motion is deliberately small so the interface stays calm and readable.
  document.querySelectorAll('.project-card').forEach((card) => {
    const preview = card.querySelector('.project-window') || card.querySelector('.project-visual');
    if (!preview) return;
    card.addEventListener('pointerenter', () => {
      animate(preview, { y: -4, duration: 280, ease: 'out(3)' });
    });
    card.addEventListener('pointerleave', () => {
      animate(preview, { y: 0, duration: 500, ease: 'out(3)' });
    });
  });

  // Animate the native details disclosure indicator while preserving keyboard semantics.
  document.querySelectorAll('.project-details').forEach((details) => {
    details.addEventListener('toggle', () => {
      const plus = details.querySelector('.details-plus');
      if (plus) animate(plus, { rotate: details.open ? 45 : 0, duration: 260, ease: 'out(3)' });
    });
  });
} else {
  document.querySelectorAll('[data-reveal]').forEach((element) => element.classList.add('is-visible'));
}

// 3-tab section switching: Selected Work / Experience / Education
const tabButtons = Array.from(document.querySelectorAll('.section-tab-btn'));
const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));
const tabAsides = Array.from(document.querySelectorAll('[data-tab-aside]'));

function switchTab(tabId, options = { animate: true, updateHash: false }) {
  const activeBtn = tabButtons.find((btn) => btn.getAttribute('data-tab') === tabId);
  if (!activeBtn) return;

  tabButtons.forEach((btn) => {
    const isTarget = btn === activeBtn;
    btn.classList.toggle('is-active', isTarget);
    btn.setAttribute('aria-selected', String(isTarget));
    btn.setAttribute('tabindex', isTarget ? '0' : '-1');
  });

  tabAsides.forEach((aside) => {
    aside.classList.toggle('is-active', aside.getAttribute('data-tab-aside') === tabId);
  });

  tabPanels.forEach((panel) => {
    const isTarget = panel.getAttribute('data-tab-panel') === tabId;
    if (isTarget) {
      panel.hidden = false;
      panel.classList.add('is-active');
      if (!reduceMotion && options.animate) {
        animate(panel, {
          opacity: [0, 1],
          y: [18, 0],
          duration: 380,
          ease: 'out(3)',
        });
      }
    } else {
      panel.hidden = true;
      panel.classList.remove('is-active');
    }
  });

  if (options.updateHash) {
    history.replaceState(null, '', `#${tabId}`);
  }
}

tabButtons.forEach((btn, index) => {
  btn.addEventListener('click', () => {
    const tabId = btn.getAttribute('data-tab');
    if (tabId) switchTab(tabId, { animate: true, updateHash: true });
  });

  btn.addEventListener('keydown', (e) => {
    let nextIndex = index;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (index + 1) % tabButtons.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = tabButtons.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    tabButtons[nextIndex].focus();
    const tabId = tabButtons[nextIndex].getAttribute('data-tab');
    if (tabId) switchTab(tabId, { animate: true, updateHash: true });
  });
});

document.querySelectorAll('[data-switch-tab]').forEach((link) => {
  link.addEventListener('click', () => {
    const tabId = link.getAttribute('data-switch-tab');
    if (tabId) switchTab(tabId, { animate: true, updateHash: false });
  });
});

const initialTabHash = window.location.hash.replace('#', '');
if (['work', 'experience', 'education'].includes(initialTabHash)) {
  switchTab(initialTabHash, { animate: false, updateHash: false });
}

window.addEventListener('hashchange', () => {
  const hash = window.location.hash.replace('#', '');
  if (['work', 'experience', 'education'].includes(hash)) {
    switchTab(hash, { animate: true, updateHash: false });
  }
});

// --- Figure 01 Halftone Dot Transition & Rotation ---
const artFrame = document.getElementById('hero-art-frame');
const layerArt = document.getElementById('manga-layer-art');
const layerPhoto = document.getElementById('manga-layer-photo');
const halftoneCurtain = document.getElementById('halftone-curtain');
const artModeLabel = document.getElementById('art-mode-label');
const artSubLabel = document.getElementById('art-sub-label');
const flipLabel = document.getElementById('flip-label');
const artFlipBtn = document.getElementById('art-flip-btn');

let showingPhoto = false;
let isFlipping = false;

function rotateFigureArt() {
  if (isFlipping) return;
  isFlipping = true;

  if (reduceMotion) {
    showingPhoto = !showingPhoto;
    layerArt?.classList.toggle('is-hidden', showingPhoto);
    layerPhoto?.classList.toggle('is-active', showingPhoto);
    if (artModeLabel) artModeLabel.textContent = showingPhoto ? 'FIG. 01 // PORTRAIT' : 'FIG. 01 // ART';
    if (artSubLabel) artSubLabel.textContent = showingPhoto ? 'ENGINEER → CODE' : 'IDEA → IMPACT';
    if (flipLabel) flipLabel.textContent = showingPhoto ? 'ART' : 'PHOTO';
    isFlipping = false;
    return;
  }

  // Smooth halftone dots pulse transition
  if (halftoneCurtain) {
    animate(halftoneCurtain, {
      opacity: [0, 0.95],
      scale: [1.08, 1],
      duration: 320,
      ease: 'inOut(2)',
      onComplete: () => {
        showingPhoto = !showingPhoto;
        layerArt?.classList.toggle('is-hidden', showingPhoto);
        layerPhoto?.classList.toggle('is-active', showingPhoto);
        if (artModeLabel) artModeLabel.textContent = showingPhoto ? 'FIG. 01 // PORTRAIT' : 'FIG. 01 // ART';
        if (artSubLabel) artSubLabel.textContent = showingPhoto ? 'ENGINEER → CODE' : 'IDEA → IMPACT';
        if (flipLabel) flipLabel.textContent = showingPhoto ? 'ART' : 'PHOTO';

        animate(halftoneCurtain, {
          opacity: [0.95, 0],
          scale: [1, 0.96],
          duration: 360,
          ease: 'out(3)',
          onComplete: () => {
            isFlipping = false;
          }
        });
      }
    });
  } else {
    isFlipping = false;
  }
}

// Automatic rotation every 4.5 seconds
let artRotationInterval = setInterval(rotateFigureArt, 4500);

artFrame?.addEventListener('click', () => {
  clearInterval(artRotationInterval);
  rotateFigureArt();
  artRotationInterval = setInterval(rotateFigureArt, 4500);
});

artFlipBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  clearInterval(artRotationInterval);
  rotateFigureArt();
  artRotationInterval = setInterval(rotateFigureArt, 4500);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearInterval(artRotationInterval);
  } else {
    clearInterval(artRotationInterval);
    artRotationInterval = setInterval(rotateFigureArt, 4500);
  }
});

// --- Flagship Project Deep-Dive Modal ---
const modalBackdrop = document.getElementById('case-study-modal');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalBadge = document.getElementById('modal-project-badge');
const modalCategory = document.getElementById('modal-project-category');
const modalTimeline = document.getElementById('modal-project-timeline');
const modalGithubLink = document.getElementById('modal-github-link');
const modalTitle = document.getElementById('modal-case-title');
const modalSubtitle = document.getElementById('modal-case-subtitle');
const modalTagline = document.getElementById('modal-case-tagline');
const modalTags = document.getElementById('modal-case-tags');
const modalProblem = document.getElementById('modal-problem-text');
const modalArchSummary = document.getElementById('modal-architecture-summary');
const modalFlowStages = document.getElementById('modal-flow-stages');
const modalNodes = document.getElementById('modal-component-nodes');
const modalChallengesList = document.getElementById('modal-challenges-list');
const modalResultsGrid = document.getElementById('modal-results-grid');
const modalHighlightsList = document.getElementById('modal-highlights-list');
const modalAgentSteps = document.getElementById('modal-agent-steps');
const modalGalleryGrid = document.getElementById('modal-gallery-grid');
const modalTabBtns = Array.from(document.querySelectorAll('.modal-tab-btn'));
const modalPanels = Array.from(document.querySelectorAll('.modal-panel'));

function switchModalTab(tabName) {
  modalTabBtns.forEach(btn => {
    const isTarget = btn.getAttribute('data-modal-tab') === tabName;
    btn.classList.toggle('is-active', isTarget);
    btn.setAttribute('aria-selected', String(isTarget));
  });

  modalPanels.forEach(panel => {
    const isTarget = panel.id === `modal-panel-${tabName}`;
    panel.hidden = !isTarget;
    panel.classList.toggle('is-active', isTarget);
  });
}

modalTabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const tabName = btn.getAttribute('data-modal-tab');
    if (tabName) switchModalTab(tabName);
  });
});

function openProjectCaseStudy(projectId) {
  const project = FLAGSHIP_PROJECTS.find(p => p.id === projectId);
  if (!project || !modalBackdrop) return;

  // Header meta
  if (modalBadge) modalBadge.textContent = `CASE STUDY ${project.number}`;
  if (modalCategory) modalCategory.textContent = project.category.toUpperCase();
  if (modalTimeline) modalTimeline.textContent = project.timeline;
  if (modalGithubLink) {
    modalGithubLink.href = project.repoUrl || 'https://github.com/AkaZinhle';
    modalGithubLink.style.display = project.repoUrl ? 'inline-flex' : 'none';
  }

  // Hero
  if (modalTitle) modalTitle.textContent = project.title;
  if (modalSubtitle) modalSubtitle.textContent = project.subtitle;
  if (modalTagline) modalTagline.textContent = project.tagline;

  // Tech tags
  if (modalTags) {
    modalTags.innerHTML = project.technologies.map(t => `<span class="modal-tag">${t}</span>`).join('');
  }

  // Problem statement & Architecture
  if (modalProblem) modalProblem.textContent = project.problemStatement;
  if (modalArchSummary) modalArchSummary.textContent = project.architecture.summary;

  // Flow Stages
  if (modalFlowStages) {
    modalFlowStages.innerHTML = project.architecture.flow.map((step, idx) => `
      <div class="modal-flow-stage">
        <div class="stage-kicker">STAGE 0${idx + 1}</div>
        <div class="stage-desc">${step}</div>
      </div>
    `).join('');
  }

  // Component Nodes
  if (modalNodes) {
    modalNodes.innerHTML = project.architecture.diagramNodes.map(node => `
      <div class="modal-node-card">
        <div class="node-header">
          <span class="node-name">${node.name}</span>
          <span class="node-type">${node.type}</span>
        </div>
        <p class="node-desc">${node.description}</p>
      </div>
    `).join('');
  }

  // Challenges
  if (modalChallengesList) {
    modalChallengesList.innerHTML = project.engineeringChallenges.map(c => `
      <div class="modal-challenge-item">
        <p class="challenge-p"><b>CHALLENGE:</b> ${c.challenge}</p>
        <p class="solution-p"><b>SOLUTION:</b> ${c.solution}</p>
      </div>
    `).join('');
  }

  // Results
  if (modalResultsGrid) {
    modalResultsGrid.innerHTML = project.results.map(r => `
      <div class="modal-result-card">
        <div class="result-metric">${r.metric}</div>
        <div class="result-label">${r.label}</div>
        <p class="result-desc">${r.description}</p>
      </div>
    `).join('');
  }

  // Highlights
  if (modalHighlightsList) {
    modalHighlightsList.innerHTML = project.implementation.keyHighlights.map(h => `<li>${h}</li>`).join('');
  }

  // Agent Steps
  if (modalAgentSteps) {
    modalAgentSteps.innerHTML = project.agentWorkflow.map(s => `
      <div class="modal-agent-step">
        <div class="step-num">0${s.step}</div>
        <div class="step-content">
          <h4>${s.title}</h4>
          <p>${s.description}</p>
          <span class="step-tool">${s.tool}</span>
        </div>
      </div>
    `).join('');
  }

  // Gallery
  if (modalGalleryGrid) {
    modalGalleryGrid.innerHTML = project.screenshots.map(img => `
      <div class="modal-gallery-item">
        <img src="${img.url}" alt="${img.title}" loading="lazy" />
        <div class="modal-gallery-caption">
          <b>${img.title}</b>
          <span>${img.caption}</span>
        </div>
      </div>
    `).join('');
  }

  // Reset to first tab
  switchModalTab('architecture');

  // Open modal & lock scroll
  modalBackdrop.classList.add('is-open');
  modalBackdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  if (!reduceMotion) {
    animate('.case-study-dialog', {
      opacity: [0, 1],
      y: [24, 0],
      duration: 320,
      ease: 'out(3)'
    });
  }
}

function closeProjectCaseStudy() {
  if (!modalBackdrop || !modalBackdrop.classList.contains('is-open')) return;
  modalBackdrop.classList.remove('is-open');
  modalBackdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

modalCloseBtn?.addEventListener('click', closeProjectCaseStudy);

modalBackdrop?.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeProjectCaseStudy();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeProjectCaseStudy();
});

// Attach open handlers
document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-open-project]');
  if (trigger) {
    const projectId = trigger.getAttribute('data-open-project');
    if (projectId) {
      e.preventDefault();
      openProjectCaseStudy(projectId);
    }
  }
});


