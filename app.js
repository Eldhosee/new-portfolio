(async function () {
  'use strict';

  // Load portfolio data from data.json
  let data;
  try {
    const response = await fetch('data.json');
    if (!response.ok) {
      throw new Error(`Failed to load data.json: ${response.status}`);
    }
    data = await response.json();
  } catch (err) {
    console.error('Error loading portfolio data:', err);
    return;
  }

  const {
    contactEmail: CONTACT_EMAIL,
    briefData,
    tcsStages,
    shopizerStages,
    skillItems,
    categories
  } = data;

  /* ---------------------------------------------------------
     1. TOAST + COPY EMAIL (Using execCommand fallback)
  --------------------------------------------------------- */
  const toastEl = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  let toastTimer = null;

  function showToast(msg) {
    toastMsg.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  document.querySelectorAll('[data-copy-email]').forEach(btn => {
    btn.addEventListener('click', () => {
      const temp = document.createElement('textarea');
      temp.value = CONTACT_EMAIL;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
        showToast('Email copied — ' + CONTACT_EMAIL);
      } catch (e) {
        showToast('Email: ' + CONTACT_EMAIL);
      }
      document.body.removeChild(temp);
    });
  });

  /* ---------------------------------------------------------
     2. CUSTOM MAGNETIC CURSOR (Desktop only)
  --------------------------------------------------------- */
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isFinePointer && !prefersReducedMotion) {
    document.body.classList.add('has-custom-cursor');
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';
    });

    function renderCursor() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';
      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, .magnetic')) {
        ring.classList.add('active');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('a, button, .magnetic')) {
        ring.classList.remove('active');
      }
    });
  }

  /* ---------------------------------------------------------
     3. INTERSECTION OBSERVER REVEALS
  --------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal-mask, .reveal-fade');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => revealObserver.observe(el));

  // Trigger hero lines immediately on load
  setTimeout(() => {
    document.querySelectorAll('#hero .reveal-mask').forEach((el, idx) => {
      setTimeout(() => el.classList.add('in-view'), idx * 120);
    });
  }, 80);

  /* ---------------------------------------------------------
     4. SCROLL-LINKED PROGRESS, PARALLAX & EDUCATION SVG DRAW
  --------------------------------------------------------- */
  const progressEl = document.getElementById('scroll-progress');
  const heroLine1 = document.getElementById('hero-line-1');
  const heroLine2 = document.getElementById('hero-line-2');
  const heroLine3 = document.getElementById('hero-line-3');
  const eduStage = document.getElementById('education-stage');
  const eduPath = document.getElementById('education-svg-path');
  const eduMobileFill = document.getElementById('education-mobile-fill');
  const eduMilestones = document.querySelectorAll('.edu-milestone');

  let eduPathLen = 0;
  if (eduPath) {
    eduPathLen = eduPath.getTotalLength();
    eduPath.style.strokeDasharray = eduPathLen;
    eduPath.style.strokeDashoffset = eduPathLen;
  }

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressEl.style.width = pct + '%';

    // Subtle Hero parallax
    if (!prefersReducedMotion && scrollTop < window.innerHeight * 1.2) {
      heroLine1.style.transform = `translateX(${scrollTop * -0.06}px)`;
      heroLine2.style.transform = `translateX(${scrollTop * 0.08}px)`;
      heroLine3.style.transform = `translateX(${scrollTop * -0.04}px)`;
    }

    // Education self-drawing path
    if (eduStage) {
      const rect = eduStage.getBoundingClientRect();
      const winH = window.innerHeight;
      const totalDist = rect.height + winH * 0.35;
      const progressed = Math.max(0, Math.min(1, (winH * 0.8 - rect.top) / totalDist));

      if (eduPath && eduPathLen) {
        eduPath.style.strokeDashoffset = eduPathLen * (1 - progressed);
      }
      if (eduMobileFill) {
        eduMobileFill.style.height = (progressed * 100) + '%';
      }

      eduMilestones.forEach(item => {
        const thresh = parseFloat(item.getAttribute('data-threshold') || '0.2');
        const dot = item.querySelector('.edu-dot');
        if (progressed >= thresh) {
          item.style.opacity = '1';
          if (dot) dot.style.backgroundColor = '#C8FF00';
        } else {
          item.style.opacity = '0.35';
          if (dot) dot.style.backgroundColor = '#232320';
        }
      });
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     5. SECTION 2: RECRUITER MANIFESTO QUICK BRIEF TOGGLE
  --------------------------------------------------------- */
  const briefContent = document.getElementById('brief-content');
  const briefRecruiterBtn = document.getElementById('brief-recruiter-btn');
  const briefInterviewerBtn = document.getElementById('brief-interviewer-btn');

  function renderBrief(mode) {
    briefContent.style.opacity = '0';
    setTimeout(() => {
      briefContent.innerHTML = briefData[mode].map(item => `
        <div class="border-l-2 border-lime pl-5">
          <p class="font-mono text-xs uppercase tracking-widest text-lime mb-1">${item.label}</p>
          <p class="text-bone/90 text-base sm:text-lg leading-relaxed font-display font-medium">${item.text}</p>
        </div>
      `).join('');
      briefContent.style.opacity = '1';
    }, 120);

    const isRec = mode === 'recruiter';
    briefRecruiterBtn.setAttribute('aria-pressed', isRec);
    briefInterviewerBtn.setAttribute('aria-pressed', !isRec);
    briefRecruiterBtn.className = isRec
      ? 'magnetic px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider bg-lime text-void font-semibold transition-all'
      : 'magnetic px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider border border-line text-bone/80 hover:border-lime hover:text-lime transition-all';
    briefInterviewerBtn.className = !isRec
      ? 'magnetic px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider bg-lime text-void font-semibold transition-all'
      : 'magnetic px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider border border-line text-bone/80 hover:border-lime hover:text-lime transition-all';
  }

  briefRecruiterBtn.addEventListener('click', () => renderBrief('recruiter'));
  briefInterviewerBtn.addEventListener('click', () => renderBrief('interviewer'));
  renderBrief('recruiter');

  /* ---------------------------------------------------------
     6. SECTION 3: TCS EVENT-DRIVEN PIPELINE
  --------------------------------------------------------- */
  const pipelineEl = document.getElementById('tcs-pipeline');
  const detailPanelEl = document.getElementById('tcs-detail-panel');
  let activeTcsIdx = 0;

  function renderTcsPipeline() {
    pipelineEl.innerHTML = tcsStages.map((stage, i) => {
      const isActive = i === activeTcsIdx;
      const connector = i < tcsStages.length - 1 ? `
        <div class="relative h-9 w-full flex justify-center items-center" aria-hidden="true">
          <div class="w-px h-full bg-line relative overflow-hidden">
            <div class="packet-v" style="animation-delay: ${i * 0.35}s;"></div>
          </div>
        </div>
      ` : '';

      return `
        <button type="button" data-tcs-idx="${i}" class="magnetic text-left w-full px-6 py-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
          isActive
            ? 'bg-lime text-void border-lime shadow-lg'
            : 'bg-surface text-bone border-line hover:border-lime/70'
        }">
          <div class="flex items-center gap-4">
            <span class="font-mono text-xs font-semibold ${isActive ? 'text-void/70' : 'text-lime'}">${stage.id}</span>
            <div>
              <span class="block font-display font-bold text-lg sm:text-xl leading-tight">${stage.title}</span>
              <span class="block font-mono text-[11px] uppercase tracking-wider mt-0.5 ${isActive ? 'text-void/70' : 'text-muted'}">${stage.tag}</span>
            </div>
          </div>
          <span class="font-mono text-sm ${isActive ? 'text-void' : 'text-lime'}">${isActive ? '●' : '→'}</span>
        </button>
        ${connector}
      `;
    }).join('');

    pipelineEl.querySelectorAll('[data-tcs-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTcsIdx = parseInt(btn.getAttribute('data-tcs-idx'), 10);
        renderTcsPipeline();
        renderTcsDetail();
      });
    });
  }

  function renderTcsDetail() {
    const s = tcsStages[activeTcsIdx];
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    detailPanelEl.style.opacity = '0';
    setTimeout(() => {
      if (isMobile) {
        detailPanelEl.innerHTML = `
          <div class="flex items-center gap-3 border-b border-line pb-3">
            <span class="font-display font-extrabold text-4xl text-lime leading-none">${s.id}</span>
            <div class="min-w-0">
              <p class="font-mono text-[10px] uppercase tracking-widest text-muted">${s.tag}</p>
              <h3 class="font-display font-bold text-xl text-bone leading-tight">${s.title}</h3>
            </div>
          </div>
          <div class="pt-3">
            <p class="font-mono text-[10px] uppercase tracking-widest text-lime mb-1">My contribution</p>
            <p class="text-sm text-bone/90 leading-relaxed">${s.contribution}</p>
            <details class="tcs-mobile-extra">
              <summary>Technical context</summary>
              <div class="pt-2 space-y-3">
                <p><span class="text-lime font-mono text-[10px] uppercase">Problem · </span>${s.problem}</p>
                <p><span class="text-lime font-mono text-[10px] uppercase">Approach · </span>${s.approach}</p>
              </div>
            </details>
          </div>
        `;
      } else {
        detailPanelEl.innerHTML = `
          <div class="flex items-baseline gap-4 border-b border-line pb-5">
            <span class="font-display font-extrabold text-5xl sm:text-7xl text-lime leading-none">${s.id}</span>
            <div>
              <p class="font-mono text-xs uppercase tracking-widest text-muted">${s.tag}</p>
              <h3 class="font-display font-extrabold text-3xl sm:text-4xl text-bone">${s.title}</h3>
            </div>
          </div>
          <div class="space-y-7 pt-2">
            <div>
              <h4 class="font-mono text-xs uppercase tracking-widest text-lime mb-2">The Problem</h4>
              <p class="text-lg sm:text-xl text-bone/90 leading-relaxed font-display font-medium">${s.problem}</p>
            </div>
            <div>
              <h4 class="font-mono text-xs uppercase tracking-widest text-lime mb-2">Technical Approach</h4>
              <p class="text-lg sm:text-xl text-bone/85 leading-relaxed font-display">${s.approach}</p>
            </div>
            <div class="p-6 rounded-2xl bg-surface border border-line">
              <h4 class="font-mono text-xs uppercase tracking-widest text-lime mb-2">My Contribution</h4>
              <p class="text-base sm:text-lg text-bone leading-relaxed">${s.contribution}</p>
            </div>
          </div>
        `;
      }
      detailPanelEl.style.opacity = '1';
    }, 100);
  }

  renderTcsPipeline();
  renderTcsDetail();
  let tcsMobileMode = window.matchMedia('(max-width: 767px)').matches;
  window.addEventListener('resize', () => {
    const nextMode = window.matchMedia('(max-width: 767px)').matches;
    if (nextMode !== tcsMobileMode) {
      tcsMobileMode = nextMode;
      renderTcsPipeline();
      renderTcsDetail();
    }
  }, { passive: true });

  /* ---------------------------------------------------------
     7. SECTION 5: SHOPIZER 7-STAGE INTERACTIVE LAB + TERMINAL
  --------------------------------------------------------- */
  let activeShopIdx = 0;
  let shopDepth = 'recruiter';
  let isSimulating = false;
  let terminalTimers = [];

  const stepsContainer = document.getElementById('shopizer-steps');
  const simStageTag = document.getElementById('sim-stage-tag');
  const simStatusPill = document.getElementById('sim-status-pill');
  const shopDiagram = document.getElementById('shopizer-diagram');
  const shopRecBtn = document.getElementById('shopizer-recruiter-btn');
  const shopEngBtn = document.getElementById('shopizer-engineer-btn');
  const simulateBtn = document.getElementById('simulate-race-btn');
  const simulateLabel = document.getElementById('simulate-btn-label');

  // Terminal elements
  const terminalShell = document.getElementById('shopizer-terminal');
  const terminalCommand = document.getElementById('terminal-command');
  const terminalOutput = document.getElementById('terminal-output');
  const terminalModeBadge = document.getElementById('terminal-mode-badge');
  const terminalStageBadge = document.getElementById('terminal-stage-badge');

  function clearTerminalTimers() {
    terminalTimers.forEach(t => clearTimeout(t));
    terminalTimers = [];
  }

  function renderTerminal() {
    clearTerminalTimers();
    const current = shopizerStages[activeShopIdx];
    const isMobileView = window.matchMedia('(max-width: 767px)').matches;
    const lines = shopDepth === 'recruiter'
      ? (isMobileView ? [current.recruiter[0], current.recruiter[current.recruiter.length - 1]] : current.recruiter)
      : (isMobileView ? current.engineer.slice(0, 3) : current.engineer);
    const modeFlag = shopDepth === 'recruiter' ? '--recruiter' : '--deep-dive';

    terminalShell.classList.add('switching');
    terminalModeBadge.textContent = modeFlag;
    terminalStageBadge.textContent = `${current.id}/07`;
    terminalCommand.textContent = `inspect stage-${current.id} ${modeFlag} # ${current.slug}`;
    terminalOutput.innerHTML = '';

    const startTimer = setTimeout(() => {
      terminalShell.classList.remove('switching');

      lines.forEach((line, idx) => {
        const row = document.createElement('div');
        row.className = 'terminal-line flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3';
        row.innerHTML = `
          <span class="text-muted shrink-0 sm:w-36 uppercase text-[11px] tracking-wider">[${line.key}]</span>
          <span class="text-bone/90">${line.text}</span>
        `;
        terminalOutput.appendChild(row);

        if (prefersReducedMotion) {
          row.classList.add('visible');
        } else {
          const t = setTimeout(() => row.classList.add('visible'), idx * 140);
          terminalTimers.push(t);
        }
      });
    }, prefersReducedMotion ? 0 : 90);

    terminalTimers.push(startTimer);
  }

  function getShopizerDiagram(idx) {
    if (idx === 0 || idx === 1) {
      return `
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
          <div class="p-4 rounded-2xl bg-void border border-line text-center">
            <span class="font-mono text-xs text-lime uppercase">Customer A</span>
            <p class="font-display font-bold text-lg mt-1">POST /checkout</p>
            <span class="inline-block mt-2 w-full h-1.5 bg-line rounded-full overflow-hidden">
              <span class="block h-full bg-lime ${idx === 1 ? 'race-pulse w-4/5' : 'w-1/2'}"></span>
            </span>
          </div>
          <div class="p-5 rounded-2xl bg-void border-2 ${idx === 1 ? 'border-lime' : 'border-line'} text-center">
            <span class="font-mono text-xs text-muted uppercase">Inventory Row</span>
            <p class="font-display font-extrabold text-3xl text-bone mt-1">STOCK: 1</p>
            <p class="font-mono text-xs text-lime mt-1">${idx === 1 ? '⚡ Competing Claim' : 'Last Available Unit'}</p>
          </div>
          <div class="p-4 rounded-2xl bg-void border border-line text-center">
            <span class="font-mono text-xs text-bone/70 uppercase">Customer B</span>
            <p class="font-display font-bold text-lg mt-1">POST /checkout</p>
            <span class="inline-block mt-2 w-full h-1.5 bg-line rounded-full overflow-hidden">
              <span class="block h-full bg-bone/80 ${idx === 1 ? 'race-pulse w-4/5' : 'w-1/2'}"></span>
            </span>
          </div>
        </div>
      `;
    }
    if (idx === 2 || idx === 3) {
      return `
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
          <div class="p-4 rounded-2xl bg-void border border-lime text-center w-full sm:w-44">
            <span class="font-mono text-xs text-lime">REQ A</span>
            <p class="font-display font-bold text-lg mt-1">LOCK ACQUIRED</p>
            <p class="font-mono text-[11px] text-lime mt-1">✓ Reserved (1)</p>
          </div>
          <div class="font-mono text-lime text-xl hidden sm:block">→</div>
          <div class="p-5 rounded-2xl bg-lime text-void text-center w-full sm:w-52 shadow-lg">
            <span class="font-mono text-xs uppercase font-semibold">MySQL Boundary</span>
            <p class="font-display font-extrabold text-xl mt-1">AVAILABLE: 0</p>
            <p class="font-mono text-[11px] font-semibold mt-1">RESERVED: 1</p>
          </div>
          <div class="font-mono text-muted text-xl hidden sm:block">✕</div>
          <div class="p-4 rounded-2xl bg-void border border-line text-center w-full sm:w-44 opacity-60">
            <span class="font-mono text-xs text-muted">REQ B</span>
            <p class="font-display font-bold text-lg mt-1">REJECTED</p>
            <p class="font-mono text-[11px] text-muted mt-1">Out of Stock</p>
          </div>
        </div>
      `;
    }
    if (idx === 4) {
      return `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl mx-auto">
          <div class="p-5 rounded-2xl bg-void border border-lime">
            <span class="font-mono text-xs text-lime uppercase">Attempt #1</span>
            <p class="font-mono text-sm text-bone mt-2">Idempotency-Key: <span class="text-lime">chk_882a</span></p>
            <p class="font-display font-bold text-lg text-bone mt-2">→ Creates Reservation</p>
          </div>
          <div class="p-5 rounded-2xl bg-void border border-line">
            <span class="font-mono text-xs text-muted uppercase">Retry Attempt #2</span>
            <p class="font-mono text-sm text-bone mt-2">Idempotency-Key: <span class="text-lime">chk_882a</span></p>
            <p class="font-display font-bold text-lg text-lime mt-2">→ Returns Existing Hold</p>
          </div>
        </div>
      `;
    }
    if (idx === 5) {
      return `
        <div class="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <span class="px-5 py-3 rounded-full border border-line bg-void font-mono text-xs uppercase text-bone">PENDING</span>
          <span class="text-lime font-mono">→</span>
          <span class="px-5 py-3 rounded-full border-2 border-lime bg-lime/10 font-mono text-xs uppercase text-lime font-semibold">RESERVED</span>
          <span class="text-lime font-mono">→</span>
          <span class="px-5 py-3 rounded-full bg-lime text-void font-mono text-xs uppercase font-bold">PAID</span>
          <span class="text-muted font-mono">/</span>
          <span class="px-5 py-3 rounded-full border border-line bg-void font-mono text-xs uppercase text-muted">EXPIRED</span>
          <span class="text-muted font-mono">/</span>
          <span class="px-5 py-3 rounded-full border border-line bg-void font-mono text-xs uppercase text-muted">RELEASED</span>
        </div>
      `;
    }
    return `
      <div class="flex flex-wrap items-center justify-center gap-3 font-mono text-xs">
        <span class="px-4 py-2 rounded-full bg-void border border-lime text-lime">✓ Concurrent Final Unit</span>
        <span class="px-4 py-2 rounded-full bg-void border border-lime text-lime">✓ Idempotency Replay</span>
        <span class="px-4 py-2 rounded-full bg-void border border-lime text-lime">✓ Expiry &amp; Release</span>
        <span class="px-4 py-2 rounded-full bg-void border border-lime text-lime">✓ Backward Compatibility</span>
      </div>
    `;
  }

  function renderShopizer() {
    stepsContainer.innerHTML = shopizerStages.map((s, i) => {
      const active = i === activeShopIdx;
      return `
        <button type="button" data-shop-idx="${i}" class="w-full text-left py-4 px-3 flex items-center justify-between gap-4 transition-colors ${
          active ? 'bg-lime/10 text-lime' : 'text-bone/80 hover:text-lime'
        }">
          <div class="flex items-center gap-4">
            <span class="font-mono text-xs ${active ? 'text-lime font-semibold' : 'text-muted'}">${s.id}</span>
            <span class="font-display font-semibold text-base sm:text-lg">${s.title}</span>
          </div>
          <span class="font-mono text-xs">${active ? '●' : ''}</span>
        </button>
      `;
    }).join('');

    stepsContainer.querySelectorAll('[data-shop-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeShopIdx = parseInt(btn.getAttribute('data-shop-idx'), 10);
        renderShopizer();
      });
    });

    const current = shopizerStages[activeShopIdx];
    simStageTag.textContent = `Stage ${current.id} / 07`;
    simStatusPill.textContent = current.status;
    shopDiagram.innerHTML = getShopizerDiagram(activeShopIdx);
    renderTerminal();
  }

  shopRecBtn.addEventListener('click', () => {
    shopDepth = 'recruiter';
    shopRecBtn.setAttribute('aria-pressed', 'true');
    shopEngBtn.setAttribute('aria-pressed', 'false');
    shopRecBtn.className = 'magnetic px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider bg-lime text-void font-semibold transition-all';
    shopEngBtn.className = 'magnetic px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider border border-line text-bone/80 hover:border-lime hover:text-lime transition-all';
    renderTerminal();
  });

  shopEngBtn.addEventListener('click', () => {
    shopDepth = 'engineer';
    shopRecBtn.setAttribute('aria-pressed', 'false');
    shopEngBtn.setAttribute('aria-pressed', 'true');
    shopEngBtn.className = 'magnetic px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider bg-lime text-void font-semibold transition-all';
    shopRecBtn.className = 'magnetic px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider border border-line text-bone/80 hover:border-lime hover:text-lime transition-all';
    renderTerminal();
  });

  document.getElementById('shopizer-prev').addEventListener('click', () => {
    activeShopIdx = (activeShopIdx - 1 + shopizerStages.length) % shopizerStages.length;
    renderShopizer();
  });
  document.getElementById('shopizer-next').addEventListener('click', () => {
    activeShopIdx = (activeShopIdx + 1) % shopizerStages.length;
    renderShopizer();
  });

  // Live Race Condition Auto-Stepping Simulation
  simulateBtn.addEventListener('click', () => {
    if (isSimulating) return;
    isSimulating = true;
    simulateLabel.textContent = 'Simulating...';
    activeShopIdx = 0;
    renderShopizer();

    let step = 0;
    const timer = setInterval(() => {
      step++;
      if (step >= shopizerStages.length) {
        clearInterval(timer);
        isSimulating = false;
        simulateLabel.textContent = 'Replay Simulation';
        showToast('Simulation complete — Double-claim prevented');
        return;
      }
      activeShopIdx = step;
      renderShopizer();
    }, 1500);
  });

  renderShopizer();

  /* ---------------------------------------------------------
     8. SECTION 6: SKILLS CONSTELLATION
  --------------------------------------------------------- */
  const filterEl = document.getElementById('skill-filters');
  const nodesEl = document.getElementById('constellation-nodes');
  const readoutCat = document.getElementById('skill-readout-cat');
  const readoutTitle = document.getElementById('skill-readout-title');
  const readoutDesc = document.getElementById('skill-readout-desc');
  let activeCat = 'All';

  function renderFilters() {
    filterEl.innerHTML = categories.map(cat => {
      const active = cat === activeCat;
      return `
        <button type="button" data-cat="${cat}" class="magnetic px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider transition-all ${
          active
            ? 'bg-lime text-void font-semibold'
            : 'border border-line text-bone/75 hover:border-lime hover:text-lime'
        }">${cat}</button>
      `;
    }).join('');

    filterEl.querySelectorAll('[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCat = btn.getAttribute('data-cat');
        renderFilters();
        updateConstellationFilter();
      });
    });
  }

  function renderSkillNodes() {
    const orbiting = skillItems.filter(s => s.name !== 'Java' && s.name !== 'Spring Boot');
    nodesEl.innerHTML = orbiting.map(s => `
      <button type="button" data-skill="${s.name}" data-cat="${s.cat}" class="constellation-node magnetic px-4 sm:px-5 py-2.5 rounded-full border border-line bg-void text-bone font-mono text-xs sm:text-sm hover:border-lime hover:text-lime">
        ${s.name}
      </button>
    `).join('');

    document.querySelectorAll('[data-skill]').forEach(btn => {
      const skillName = btn.getAttribute('data-skill');
      const item = skillItems.find(x => x.name === skillName);
      const activate = () => {
        if (!item) return;
        readoutCat.textContent = item.cat;
        readoutTitle.textContent = item.name;
        readoutDesc.textContent = item.desc;
      };
      btn.addEventListener('mouseenter', activate);
      btn.addEventListener('focus', activate);
      btn.addEventListener('click', activate);
    });
  }

  function updateConstellationFilter() {
    document.querySelectorAll('#constellation-nodes [data-skill]').forEach(node => {
      const nodeCat = node.getAttribute('data-cat');
      if (activeCat === 'All' || nodeCat === activeCat) {
        node.classList.remove('dimmed');
        node.classList.toggle('highlighted', activeCat !== 'All');
      } else {
        node.classList.add('dimmed');
        node.classList.remove('highlighted');
      }
    });
  }

  renderFilters();
  renderSkillNodes();
})();
