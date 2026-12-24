/**
 * Yashwanth AI — Signature AI Assistant Widget
 * Standalone SaaS-Grade Glassmorphism Conversational UI
 * Preserves local knowledge base, intent detection, and safe DOM rendering.
 */
window.NavariAI = (() => {
  let isInitialized = false;
  let isOpen = false;
  let isMinimized = false;
  let isGenerating = false;
  let currentView = 'welcome'; // 'welcome' | 'conversation'
  let welcomeTypeTimer = null;
  let welcomeLoopRaf = null;

  // DOM element references
  let fabEl = null;
  let windowEl = null;
  let headerLeftEl = null;
  let statusPillEl = null;
  let confirmBarEl = null;
  let bodyEl = null;
  let scrollBottomBtnEl = null;
  let inputEl = null;
  let sendBtnEl = null;

  // In-memory conversation messages container
  let messageHistoryDOM = [];

  const SCRIPT_DEPS = [
    'js/assistant/data/profile.js',
    'js/assistant/data/skills.js',
    'js/assistant/data/experience.js',
    'js/assistant/data/projects.js',
    'js/assistant/data/research.js',
    'js/assistant/data/certifications.js',
    'js/assistant/data/contact.js',
    'js/assistant/services/conversation-context.js',
    'js/assistant/services/knowledge-retrieval.js',
    'js/assistant/services/intent-detection.js',
    'js/assistant/services/response-builder.js',
    'js/assistant/utils/safe-rendering.js'
  ];

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const formatTime = () => {
    try {
      return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const ensureStylesLoaded = () => {
    if (!document.querySelector('link[href*="assistant.css"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'css/assistant.css';
      document.head.appendChild(link);
    }
  };

  const loadScript = (src) =>
    new Promise((resolve) => {
      if (document.querySelector(`script[src*="${src}"]`)) return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => {
        console.warn(`[Yashwanth AI] Failed loading script: ${src}`);
        resolve();
      };
      document.head.appendChild(s);
    });

  const ensureDependencies = async () => {
    for (const src of SCRIPT_DEPS) {
      await loadScript(src);
    }
  };

  const setStatusPill = (stateText) => {
    if (!statusPillEl) return;
    statusPillEl.textContent = stateText;
  };

  const stopWelcomeAnimations = () => {
    if (welcomeTypeTimer) {
      clearTimeout(welcomeTypeTimer);
      welcomeTypeTimer = null;
    }
    if (welcomeLoopRaf) {
      cancelAnimationFrame(welcomeLoopRaf);
      welcomeLoopRaf = null;
    }
  };

  const updateHeaderView = () => {
    if (!headerLeftEl) return;
    headerLeftEl.innerHTML = '';

    if (currentView === 'conversation') {
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'ai-back-btn';
      backBtn.setAttribute('title', 'Return to Discover Screen');
      backBtn.setAttribute('aria-label', 'Return to Discover Screen');
      backBtn.innerHTML = `
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/>
        </svg>
        <span>Discover</span>
      `;
      backBtn.addEventListener('click', () => switchView('welcome'));
      headerLeftEl.appendChild(backBtn);
    }

    const brandWrap = document.createElement('div');
    brandWrap.className = 'ai-header-brand';
    brandWrap.innerHTML = `
      <div class="ai-avatar-mini" aria-hidden="true">
        <img src="images/assistant-logo.webp" alt="Yashwanth AI" class="w-full h-full object-cover rounded-[9px]" />
        <span class="ai-avatar-presence"></span>
      </div>
      <div class="ai-title-wrap">
        <span class="ai-title">YASHWANTH AI</span>
        <div class="ai-subtitle-row">
          <span class="ai-subtitle">YOUR PERSONAL AI ASSISTANT</span>
          <span class="ai-status-pill" id="ai-status-pill">Ready</span>
        </div>
      </div>
    `;
    headerLeftEl.appendChild(brandWrap);
    statusPillEl = document.getElementById('ai-status-pill');
  };

  const switchView = (targetView) => {
    currentView = targetView;
    updateHeaderView();
    stopWelcomeAnimations();

    if (confirmBarEl) confirmBarEl.classList.add('hidden');
    bodyEl.innerHTML = '';

    if (currentView === 'welcome') {
      renderWelcomeScreen();
    } else {
      messageHistoryDOM.forEach((node) => bodyEl.appendChild(node));
      scrollToBottom();
    }
    updateScrollBottomBtn();
  };

  const buildWidgetDOM = () => {
    ['ai-fab', 'ai-chat', 'navari-ai-fab', 'navari-ai-window'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });

    fabEl = document.createElement('button');
    fabEl.id = 'navari-ai-fab';
    fabEl.type = 'button';
    fabEl.setAttribute('aria-label', 'Open Yashwanth AI Portfolio Assistant');
    fabEl.setAttribute('title', 'Yashwanth AI — Personal AI Assistant');
    fabEl.innerHTML = `
      <img src="images/assistant-logo.webp" alt="Yashwanth AI" class="navari-fab-logo" />
      <span class="navari-fab-status" aria-hidden="true"></span>
    `;

    windowEl = document.createElement('div');
    windowEl.id = 'navari-ai-window';
    windowEl.setAttribute('role', 'dialog');
    windowEl.setAttribute('aria-label', 'Yashwanth AI Assistant Dialog');

    windowEl.innerHTML = `
      <header class="ai-chat-header">
        <div class="ai-header-left" id="ai-header-left"></div>
        <div class="ai-header-actions">
          <button id="ai-new-btn" type="button" class="ai-header-btn" title="New Conversation" aria-label="New Conversation">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
            </svg>
          </button>
          <button id="ai-clear-btn" type="button" class="ai-header-btn" title="Clear Conversation" aria-label="Clear Conversation">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </button>
          <button id="ai-minimize-btn" type="button" class="ai-header-btn" title="Minimize Window" aria-label="Minimize Window">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/>
            </svg>
          </button>
          <button id="ai-close-btn" type="button" class="ai-header-btn" title="Close Assistant" aria-label="Close Assistant">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </header>

      <div id="ai-confirm-bar" class="ai-confirm-bar hidden" role="alert">
        <span>Clear this conversation permanently?</span>
        <div class="ai-confirm-actions">
          <button id="ai-confirm-yes" type="button" class="ai-confirm-yes">Clear</button>
          <button id="ai-confirm-no" type="button" class="ai-confirm-no">Cancel</button>
        </div>
      </div>

      <div class="ai-chat-body" id="ai-messages-body"></div>

      <button id="ai-scroll-bottom" type="button" class="ai-scroll-bottom-btn" title="Scroll to latest message" aria-label="Scroll to latest message">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
        </svg>
      </button>

      <footer class="ai-chat-footer">
        <form class="ai-input-form" id="ai-input-form">
          <textarea
            id="ai-user-input"
            class="ai-input"
            rows="1"
            placeholder="Ask me about my projects, skills, engineering experience..."
            autocomplete="off"
            aria-label="Ask Yashwanth AI"
          ></textarea>
          <button type="submit" id="ai-send-btn" class="ai-send-btn" aria-label="Send Message" title="Send Message" disabled>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
            </svg>
          </button>
        </form>
        <div class="ai-footer-note">Powered by Yashwanth AI · Verified Portfolio Intelligence</div>
      </footer>
    `;

    document.body.appendChild(fabEl);
    document.body.appendChild(windowEl);

    headerLeftEl = document.getElementById('ai-header-left');
    confirmBarEl = document.getElementById('ai-confirm-bar');
    bodyEl = document.getElementById('ai-messages-body');
    scrollBottomBtnEl = document.getElementById('ai-scroll-bottom');
    inputEl = document.getElementById('ai-user-input');
    sendBtnEl = document.getElementById('ai-send-btn');

    updateHeaderView();
  };

  const startWelcomeAnimations = (welcome) => {
    stopWelcomeAnimations();

    // 1. True Focus words
    const focusWords = welcome.querySelectorAll('.true-focus-word');
    if (prefersReducedMotion()) {
      focusWords.forEach((w) => w.classList.add('is-focused'));
    } else {
      focusWords.forEach((w, idx) => {
        setTimeout(() => w.classList.add('is-focused'), 160 + idx * 200);
      });
    }

    // 2. Text Type supporting heading
    const typeEl = welcome.querySelector('[data-ai-text-type]');
    if (typeEl) {
      const phrases = [
        'Explore my engineering journey.',
        'Discover my software projects.',
        'Learn about my technical expertise.',
        'Explore my research and achievements.'
      ];
      if (prefersReducedMotion()) {
        typeEl.textContent = phrases[0];
      } else {
        let pIdx = 0;
        let cIdx = phrases[0].length;
        let deleting = true;
        typeEl.textContent = phrases[0];
        const tick = () => {
          if (currentView !== 'welcome') return;
          const current = phrases[pIdx];
          if (!deleting) {
            if (cIdx < current.length) {
              cIdx++;
              typeEl.textContent = current.slice(0, cIdx);
              welcomeTypeTimer = setTimeout(tick, 52);
            } else {
              deleting = true;
              welcomeTypeTimer = setTimeout(tick, 1900);
            }
          } else {
            if (cIdx > 0) {
              cIdx--;
              typeEl.textContent = current.slice(0, cIdx);
              welcomeTypeTimer = setTimeout(tick, 28);
            } else {
              deleting = false;
              pIdx = (pIdx + 1) % phrases.length;
              welcomeTypeTimer = setTimeout(tick, 260);
            }
          }
        };
        welcomeTypeTimer = setTimeout(tick, 1700);
      }
    }

    // 3. Curved SVG Text Loop
    const textPath = welcome.querySelector('[data-ai-svg-loop]');
    if (textPath && !prefersReducedMotion()) {
      let offset = 0;
      const step = () => {
        if (currentView !== 'welcome') return;
        offset -= 0.04;
        if (offset <= -50) offset += 50;
        textPath.setAttribute('startOffset', `${offset}%`);
        welcomeLoopRaf = requestAnimationFrame(step);
      };
      welcomeLoopRaf = requestAnimationFrame(step);
    }

    // 4. Desktop Text Pressure on MEET YASHWANTH
    const pressureEl = welcome.querySelector('[data-ai-text-pressure]');
    if (
      pressureEl &&
      !prefersReducedMotion() &&
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      const text = pressureEl.textContent.trim();
      pressureEl.innerHTML = '';
      const chars = [];
      for (const ch of text) {
        if (ch === ' ') {
          pressureEl.appendChild(document.createTextNode(' '));
        } else {
          const span = document.createElement('span');
          span.className = 'tp-char';
          span.textContent = ch;
          chars.push(span);
          pressureEl.appendChild(span);
        }
      }
      pressureEl.addEventListener('pointermove', (e) => {
        chars.forEach((span) => {
          const r = span.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          if (d < 85) {
            const s = 1 + (1 - d / 85) * 0.14;
            span.style.transform = `translateY(${(-2 * (1 - d / 85)).toFixed(2)}px) scale(${s.toFixed(3)})`;
          } else {
            span.style.transform = '';
          }
        });
      });
      pressureEl.addEventListener('pointerleave', () => {
        chars.forEach((span) => {
          span.style.transform = '';
        });
      });
    }
  };

  const renderWelcomeScreen = () => {
    bodyEl.innerHTML = '';
    const welcome = document.createElement('div');
    welcome.className = 'ai-welcome-screen';
    welcome.id = 'ai-welcome-state';

    welcome.innerHTML = `
      <!-- Subtle Curved SVG Text Loop -->
      <div class="ai-welcome-svg-loop" aria-hidden="true">
        <svg viewBox="0 0 420 34" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <path id="ai-welcome-curve" d="M -40 24 Q 105 6 210 20 T 460 18" />
          </defs>
          <text fill="#2563EB" fill-opacity="0.48" font-size="8.5" font-weight="800" letter-spacing="0.18em" font-family="Inter, sans-serif">
            <textPath href="#ai-welcome-curve" startOffset="0%" data-ai-svg-loop>
              ENGINEERING · SOFTWARE · INNOVATION · INTELLIGENT SYSTEMS · ENGINEERING · SOFTWARE · INNOVATION · INTELLIGENT SYSTEMS ·
            </textPath>
          </text>
        </svg>
      </div>

      <!-- Illuminated Glass Orb -->
      <div class="ai-hero-visual" aria-hidden="true">
        <div class="ai-visual-outer-ring"></div>
        <div class="ai-visual-glow"></div>
        <div class="ai-visual-core">
          <img src="images/assistant-logo.webp" alt="Yashwanth AI" class="w-full h-full object-cover rounded-full" />
        </div>
        <span class="ai-orb-badge">AI READY</span>
      </div>

      <h2 class="ai-welcome-heading" data-ai-text-pressure>MEET YASHWANTH</h2>
      <div class="ai-welcome-focus">
        <span class="true-focus-word">BUILD.</span>
        <span class="true-focus-word">ENGINEER.</span>
        <span class="true-focus-word">INNOVATE.</span>
      </div>
      <div class="ai-welcome-subheading">
        <span data-ai-text-type>Explore my engineering journey.</span><span class="text-type-cursor" aria-hidden="true"></span>
      </div>
      <p class="ai-welcome-desc">
        Explore my technical background, projects, engineering experience, research, certifications and achievements through an interactive AI assistant.
      </p>

      <!-- 6 Interactive Discovery Cards -->
      <div class="ai-features-grid">
        <button type="button" class="ai-feature-card" data-query="Tell me about Navari Yashwanth Reddy.">
          <span class="ai-feature-bg-num" aria-hidden="true">01</span>
          <div class="ai-feature-card-header">
            <span class="ai-feature-index">01</span>
            <span class="ai-feature-icon" aria-hidden="true">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
            </span>
          </div>
          <span class="ai-feature-title">ABOUT ME</span>
          <span class="ai-feature-desc">Background &amp; journey</span>
        </button>

        <button type="button" class="ai-feature-card" data-query="Show me your most interesting engineering projects.">
          <span class="ai-feature-bg-num" aria-hidden="true">02</span>
          <div class="ai-feature-card-header">
            <span class="ai-feature-index">02</span>
            <span class="ai-feature-icon" aria-hidden="true">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
            </span>
          </div>
          <span class="ai-feature-title">PROJECTS</span>
          <span class="ai-feature-desc">AI, CV &amp; systems</span>
        </button>

        <button type="button" class="ai-feature-card" data-query="What technologies and engineering skills do you have?">
          <span class="ai-feature-bg-num" aria-hidden="true">03</span>
          <div class="ai-feature-card-header">
            <span class="ai-feature-index">03</span>
            <span class="ai-feature-icon" aria-hidden="true">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg>
            </span>
          </div>
          <span class="ai-feature-title">EXPERTISE</span>
          <span class="ai-feature-desc">Skills &amp; experience</span>
        </button>

        <button type="button" class="ai-feature-card" data-query="Tell me about your research and registered design patent.">
          <span class="ai-feature-bg-num" aria-hidden="true">04</span>
          <div class="ai-feature-card-header">
            <span class="ai-feature-index">04</span>
            <span class="ai-feature-icon" aria-hidden="true">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>
            </span>
          </div>
          <span class="ai-feature-title">RESEARCH &amp; IP</span>
          <span class="ai-feature-desc">Patent 470097-001</span>
        </button>

        <button type="button" class="ai-feature-card" data-query="What certifications and professional credentials have you earned?">
          <span class="ai-feature-bg-num" aria-hidden="true">05</span>
          <div class="ai-feature-card-header">
            <span class="ai-feature-index">05</span>
            <span class="ai-feature-icon" aria-hidden="true">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            </span>
          </div>
          <span class="ai-feature-title">CERTIFICATIONS</span>
          <span class="ai-feature-desc">Credentials &amp; badges</span>
        </button>

        <button type="button" class="ai-feature-card" data-query="How can I contact you for professional opportunities?">
          <span class="ai-feature-bg-num" aria-hidden="true">06</span>
          <div class="ai-feature-card-header">
            <span class="ai-feature-index">06</span>
            <span class="ai-feature-icon" aria-hidden="true">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
            </span>
          </div>
          <span class="ai-feature-title">CONTACT</span>
          <span class="ai-feature-desc">Get in touch directly</span>
        </button>
      </div>
    `;

    welcome.querySelectorAll('.ai-feature-card').forEach((card) => {
      card.addEventListener('click', () => {
        const query = card.getAttribute('data-query');
        if (query) handleUserQuery(query);
      });
    });

    bodyEl.appendChild(welcome);
    startWelcomeAnimations(welcome);
  };

  const toggleChat = (show) => {
    isOpen = show !== undefined ? show : !isOpen;
    if (isOpen) {
      windowEl.classList.add('ai-open');
      if (isMinimized) {
        windowEl.classList.remove('ai-minimized');
        isMinimized = false;
      }
      setTimeout(() => inputEl && inputEl.focus(), 160);
    } else {
      windowEl.classList.remove('ai-open');
    }
  };

  const toggleMinimize = () => {
    isMinimized = !isMinimized;
    windowEl.classList.toggle('ai-minimized', isMinimized);
    if (!isMinimized) {
      setTimeout(() => inputEl && inputEl.focus(), 100);
    }
  };

  const clearChat = () => {
    if (window.NavariAI_Context) window.NavariAI_Context.clear();
    messageHistoryDOM = [];
    switchView('welcome');
  };

  const updateScrollBottomBtn = () => {
    if (!bodyEl || !scrollBottomBtnEl) return;
    const awayFromBottom = bodyEl.scrollHeight - bodyEl.scrollTop - bodyEl.clientHeight > 80;
    scrollBottomBtnEl.classList.toggle('is-visible', currentView === 'conversation' && awayFromBottom);
  };

  const scrollToBottom = () => {
    if (bodyEl) {
      bodyEl.scrollTop = bodyEl.scrollHeight;
      updateScrollBottomBtn();
    }
  };

  const resizeInput = () => {
    if (!inputEl) return;
    inputEl.style.height = 'auto';
    inputEl.style.height = `${Math.min(inputEl.scrollHeight, 96)}px`;
    if (sendBtnEl) {
      sendBtnEl.disabled = isGenerating || !inputEl.value.trim();
    }
  };

  const appendUserMessage = (text) => {
    if (currentView !== 'conversation') {
      currentView = 'conversation';
      updateHeaderView();
      stopWelcomeAnimations();
      bodyEl.innerHTML = '';
      messageHistoryDOM.forEach((node) => bodyEl.appendChild(node));
    }

    const msgRow = document.createElement('div');
    msgRow.className = 'ai-message ai-user';

    const bubble = document.createElement('div');
    bubble.className = 'ai-bubble';
    bubble.textContent = text;

    const meta = document.createElement('span');
    meta.className = 'ai-msg-meta';
    meta.textContent = formatTime();

    msgRow.appendChild(bubble);
    msgRow.appendChild(meta);
    bodyEl.appendChild(msgRow);
    messageHistoryDOM.push(msgRow);
    scrollToBottom();
  };

  const showTypingIndicator = () => {
    const indicator = document.createElement('div');
    indicator.id = 'ai-typing-indicator';
    indicator.className = 'ai-message ai-assistant';
    indicator.innerHTML = `
      <div class="ai-avatar-msg" aria-hidden="true">
        <img src="images/assistant-logo.webp" alt="Yashwanth AI" class="w-full h-full object-cover rounded-[8px]" />
      </div>
      <div class="ai-assistant-col">
        <div class="ai-assistant-label">Yashwanth AI</div>
        <div class="ai-typing-indicator">
          <span>Searching portfolio knowledge...</span>
          <span class="ai-typing-dots" aria-hidden="true">
            <span class="ai-typing-dot"></span>
            <span class="ai-typing-dot"></span>
            <span class="ai-typing-dot"></span>
          </span>
        </div>
      </div>
    `;
    bodyEl.appendChild(indicator);
    scrollToBottom();
  };

  const removeTypingIndicator = () => {
    const indicator = document.getElementById('ai-typing-indicator');
    if (indicator) indicator.remove();
  };

  const appendAssistantResponse = (responseData, sourceQuery) => {
    const msgRow = document.createElement('div');
    msgRow.className = 'ai-message ai-assistant';

    const avatar = document.createElement('div');
    avatar.className = 'ai-avatar-msg';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.innerHTML = `
      <img src="images/assistant-logo.webp" alt="Yashwanth AI" class="w-full h-full object-cover rounded-[8px]" />
    `;

    const col = document.createElement('div');
    col.className = 'ai-assistant-col';

    const label = document.createElement('div');
    label.className = 'ai-assistant-label';
    label.innerHTML = `<span>Yashwanth AI</span><span class="ai-msg-meta">${formatTime()}</span>`;

    const bubble = document.createElement('div');
    bubble.className = 'ai-bubble';

    if (window.NavariAI_SafeRender) {
      const contentDOM = window.NavariAI_SafeRender.renderResponseDOM(responseData, {
        onChipClick: (chipText) => handleUserQuery(chipText),
        onProjectAsk: (project) => handleUserQuery(`Explain ${project.title} project in detail`)
      });
      bubble.appendChild(contentDOM);
    } else {
      bubble.textContent = responseData.title || 'Response generated.';
    }

    const actions = document.createElement('div');
    actions.className = 'ai-msg-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'ai-msg-action-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.setAttribute('title', 'Copy response');
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(bubble.innerText.trim());
        copyBtn.textContent = 'Copied';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1600);
      } catch {
        copyBtn.textContent = 'Copy failed';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1600);
      }
    });
    actions.appendChild(copyBtn);

    if (sourceQuery) {
      const regenBtn = document.createElement('button');
      regenBtn.type = 'button';
      regenBtn.className = 'ai-msg-action-btn';
      regenBtn.textContent = 'Regenerate';
      regenBtn.setAttribute('title', 'Regenerate response');
      regenBtn.addEventListener('click', () => handleUserQuery(sourceQuery));
      actions.appendChild(regenBtn);
    }

    col.appendChild(label);
    col.appendChild(bubble);
    col.appendChild(actions);
    msgRow.appendChild(avatar);
    msgRow.appendChild(col);
    bodyEl.appendChild(msgRow);
    messageHistoryDOM.push(msgRow);
    scrollToBottom();
  };

  const handleUserQuery = async (queryText) => {
    if (!queryText || !queryText.trim() || isGenerating) return;
    const cleanText = queryText.trim();

    appendUserMessage(cleanText);
    if (inputEl) {
      inputEl.value = '';
      resizeInput();
    }

    isGenerating = true;
    setStatusPill('Thinking');
    if (sendBtnEl) sendBtnEl.disabled = true;
    showTypingIndicator();

    setTimeout(() => {
      try {
        let responseData = null;
        if (window.NavariAI_Intent && window.NavariAI_ResponseBuilder) {
          const intentResult = window.NavariAI_Intent.detect(cleanText);
          responseData = window.NavariAI_ResponseBuilder.build(intentResult);
        } else {
          responseData = {
            title: 'Yashwanth AI Initialization Notice',
            paragraphs: ['The local knowledge base is synchronizing. Please try your question again in a moment.']
          };
        }
        removeTypingIndicator();
        appendAssistantResponse(responseData, cleanText);
      } catch (err) {
        console.error('[Yashwanth AI] Error processing query:', err);
        removeTypingIndicator();
        appendAssistantResponse({
          title: 'Response Processing Notice',
          paragraphs: ['An error occurred while analyzing that question from the portfolio knowledge base. Please try asking in a different way.'],
          followUps: ['Tell me everything about Yashwanth', 'Explore Projects', 'Contact Yashwanth']
        }, cleanText);
      } finally {
        isGenerating = false;
        setStatusPill('Ready');
        resizeInput();
        if (inputEl) inputEl.focus();
      }
    }, 360);
  };

  const attachEvents = () => {
    fabEl.addEventListener('click', () => toggleChat());

    document.getElementById('ai-new-btn')?.addEventListener('click', () => {
      clearChat();
    });

    document.getElementById('ai-clear-btn')?.addEventListener('click', () => {
      if (currentView === 'welcome' && messageHistoryDOM.length === 0) return;
      confirmBarEl?.classList.toggle('hidden');
    });

    document.getElementById('ai-confirm-yes')?.addEventListener('click', () => {
      clearChat();
    });

    document.getElementById('ai-confirm-no')?.addEventListener('click', () => {
      confirmBarEl?.classList.add('hidden');
    });

    document.getElementById('ai-minimize-btn')?.addEventListener('click', () => toggleMinimize());
    document.getElementById('ai-close-btn')?.addEventListener('click', () => toggleChat(false));
    scrollBottomBtnEl?.addEventListener('click', () => scrollToBottom());
    bodyEl?.addEventListener('scroll', updateScrollBottomBtn);

    const form = document.getElementById('ai-input-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (inputEl) handleUserQuery(inputEl.value);
      });
    }

    if (inputEl) {
      inputEl.addEventListener('input', resizeInput);
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleUserQuery(inputEl.value);
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) toggleChat(false);
    });
  };

  const init = async () => {
    if (isInitialized) return;
    isInitialized = true;

    ensureStylesLoaded();
    await ensureDependencies();
    buildWidgetDOM();
    switchView('welcome');
    attachEvents();
  };

  return {
    init,
    open: () => toggleChat(true),
    close: () => toggleChat(false),
    query: (q) => handleUserQuery(q),
    clear: () => clearChat(),
    showDiscover: () => switchView('welcome')
  };
})();
