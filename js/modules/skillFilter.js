export function initSkillFilter() {
  const chips = Array.from(document.querySelectorAll('.skill-chip[data-skill]'));
  const projectCards = Array.from(document.querySelectorAll('.project-card[data-project-tags]'));
  const filterBar = document.getElementById('project-filter-bar');
  const filterLabel = document.getElementById('project-filter-label');
  const clearBtn = document.getElementById('project-filter-clear');

  if (!chips.length || !projectCards.length) return;

  let activeSkill = null;

  function clearFilter() {
    activeSkill = null;
    for (const c of chips) {
      c.classList.remove('is-selected');
      c.setAttribute('aria-pressed', 'false');
    }
    for (const card of projectCards) {
      card.classList.remove('is-dimmed', 'is-highlighted');
      for (const tag of card.querySelectorAll('.tech-tag')) {
        tag.classList.remove('is-matched');
      }
    }
    if (filterBar) filterBar.classList.remove('is-active');
  }

  function applyFilter(skill) {
    if (activeSkill === skill) {
      clearFilter();
      return;
    }
    activeSkill = skill;
    const needle = skill.toLowerCase();

    for (const c of chips) {
      const selected = c.dataset.skill === skill;
      c.classList.toggle('is-selected', selected);
      c.setAttribute('aria-pressed', String(selected));
    }

    let matchCount = 0;
    for (const card of projectCards) {
      const tokens = (card.dataset.projectTags || '').toLowerCase().split('|').filter(Boolean);
      const isMatch = tokens.includes(needle);
      if (isMatch) matchCount += 1;
      card.classList.toggle('is-highlighted', isMatch);
      card.classList.toggle('is-dimmed', !isMatch);

      for (const tag of card.querySelectorAll('.tech-tag')) {
        const t = tag.textContent.trim().toLowerCase();
        const exactAlias =
          (needle === 'react.js' && t === 'react') ||
          (needle === 'llms (gemini, llama 3)' && (t === 'gemini api' || t === 'ollama (llama 3)')) ||
          (needle === 'websockets (socket.io)' && t === 'socket.io');
        tag.classList.toggle('is-matched', t === needle || exactAlias);
      }
    }

    if (filterBar && filterLabel) {
      filterLabel.textContent = `Filtering by: ${skill} (${matchCount} ${matchCount === 1 ? 'project' : 'projects'})`;
      filterBar.classList.add('is-active');
    }

    const projectsSection = document.getElementById('projects');
    if (projectsSection) {
      const rect = projectsSection.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.72 || rect.bottom < 0) {
        projectsSection.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    }
  }

  for (const chip of chips) {
    chip.addEventListener('click', () => applyFilter(chip.dataset.skill));
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', clearFilter);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeSkill) {
      clearFilter();
    }
  });
}
