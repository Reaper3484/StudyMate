// js/main.js
// StudyMate - main frontend interactions
// Handles: dark mode toggle, mock summarization, email export, feedback submit, reminders, file uploads, toasts

(function () {
  /* ---------------------------
     Utilities
  --------------------------- */
  function qs(selector, ctx = document) { return ctx.querySelector(selector); }
  function qsa(selector, ctx = document) { return Array.from(ctx.querySelectorAll(selector)); }

  function showToast(message, opts = {}) {
    // opts: { duration }
    const duration = opts.duration ?? 3500;
    const t = document.createElement('div');
    t.className = 'sm-toast';
    t.innerText = message;
    Object.assign(t.style, {
      position: 'fixed',
      right: '20px',
      bottom: '20px',
      background: 'rgba(0,0,0,0.85)',
      color: 'white',
      padding: '10px 14px',
      borderRadius: '8px',
      zIndex: 9999,
      boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
      fontSize: '14px'
    });
    document.body.appendChild(t);
    setTimeout(() => {
      t.style.transition = 'opacity 300ms';
      t.style.opacity = '0';
      setTimeout(() => t.remove(), 300);
    }, duration);
  }

  /* ---------------------------
     THEME (dark / light)
  --------------------------- */
  const THEME_KEY = 'studymate_theme'; // 'dark' or 'light'

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      // update toggle buttons icon if present
      qsa('#themeToggle').forEach(btn => btn.innerText = '☀️');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      qsa('#themeToggle').forEach(btn => btn.innerText = '🌙');
    }
  }

  function readSavedTheme() {
    try {
      return localStorage.getItem(THEME_KEY) || null;
    } catch {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch { /* ignore */ }
  }

  function toggleTheme() {
    const current = (document.body.classList.contains('dark')) ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    saveTheme(next);
  }

  function initTheme() {
    // prefer stored setting, else respect prefers-color-scheme, else light
    const stored = readSavedTheme();
    if (stored) {
      applyTheme(stored);
    } else {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'light');
    }
    // wire toggles
    qsa('#themeToggle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleTheme();
      });
    });
  }

  /* ---------------------------
     NOTE FORM (mock summarizer)
  --------------------------- */
  function handleNoteForm() {
    const form = qs('#noteForm');
    if (!form) return;

    const textarea = qs('#noteText');
    const summaryOutput = qs('#summaryOutput');
    const emailBtn = qs('#emailExport');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = textarea?.value?.trim();
      if (!text) {
        showToast('Please paste or type some notes before summarizing.');
        return;
      }

      // show loading state
      const originalBtn = form.querySelector('button[type="submit"]');
      if (originalBtn) {
        const prevText = originalBtn.innerText;
        originalBtn.disabled = true;
        originalBtn.innerText = 'Summarizing...';
      }
      summaryOutput.innerText = 'Summarizing your notes — one moment...';

      // If you have an API endpoint, replace this block with a fetch call.
      // For demo, a light rule-based summarizer:
      await new Promise(res => setTimeout(res, 800)); // simulate processing

      const sentences = text
        .replace(/\n+/g, ' ')
        .split(/(?<=[.?!])\s+/)
        .filter(s => s.trim().length > 20);

      let summary = '';
      if (sentences.length === 0) {
        // fallback: truncated text
        summary = text.slice(0, 300) + (text.length > 300 ? '…' : '');
      } else {
        // pick top 3 longest sentences as "key points"
        const sorted = sentences.sort((a, b) => b.length - a.length);
        const top = sorted.slice(0, 3);
        summary = top.join(' ');
      }

      summaryOutput.innerText = summary;
      if (originalBtn) {
        originalBtn.disabled = false;
        originalBtn.innerText = 'Summarize';
      }
      showToast('Summary ready — you can export or save it.');
      // enable email button if present
      if (emailBtn) emailBtn.disabled = false;
    });

    // Email export handler
    if (qs('#emailExport')) {
      qs('#emailExport').addEventListener('click', async (e) => {
        e.preventDefault();
        const summaryText = (qs('#summaryOutput')?.innerText || '').trim();
        if (!summaryText || summaryText === 'Your summary will appear here.') {
          showToast('No summary to email. Create one first.');
          return;
        }
        const email = prompt('Enter the email address to send this summary to:');
        if (!email) {
          showToast('Email cancelled.');
          return;
        }
        // basic email validation
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRe.test(email)) {
          showToast('Please provide a valid email address.');
          return;
        }

        // Simulate send
        qs('#emailExport').disabled = true;
        qs('#emailExport').innerText = 'Sending…';
        try {
          // If you implement a backend (SES via Lambda), call it here.
          await new Promise(res => setTimeout(res, 900));
          showToast(`Summary sent to ${email}`);
        } catch (err) {
          console.error(err);
          showToast('Failed to send summary (demo mode).');
        } finally {
          qs('#emailExport').disabled = false;
          qs('#emailExport').innerText = '📧 Email This Summary';
        }
      });
    }
  }

  /* ---------------------------
     FEEDBACK FORM (demo)
  --------------------------- */
  function handleFeedbackForms() {
    const forms = qsa('.feedback-form');
    if (!forms.length) return;
    forms.forEach(form => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        // collect fields (best-effort)
        const inputs = form.querySelectorAll('input, textarea');
        const data = {};
        inputs.forEach(inp => {
          const name = inp.name || inp.placeholder || `field_${Math.random().toString(36).slice(2,6)}`;
          data[name] = inp.value;
        });

        // show simple local success
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
          const prev = submitBtn.innerText;
          submitBtn.disabled = true;
          submitBtn.innerText = 'Sending…';
          await new Promise(res => setTimeout(res, 700)); // simulate
          submitBtn.disabled = false;
          submitBtn.innerText = prev;
        }

        // clear fields lightly
        inputs.forEach(inp => { inp.value = ''; });
        showToast('Thanks — feedback submitted (demo).');

        // If backend exists: POST to /feedback endpoint
        // fetch('/feedback', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(data) })
      });
    });
  }

  /* ---------------------------
     REMINDERS FORM (UI-only demo)
  --------------------------- */
  function handleReminders() {
    const form = qs('#reminderForm');
    if (!form) return;
    const list = qs('#reminders');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = (qs('#reminderTitle')?.value || '').trim();
      const time = (qs('#reminderTime')?.value || '').trim();
      if (!title || !time) {
        showToast('Please enter a title and time.');
        return;
      }
      const li = document.createElement('li');
      const date = new Date(time);
      const human = isNaN(date.getTime()) ? time : date.toLocaleString();
      li.textContent = `${title} — ${human}`;
      if (list) {
        // remove "no reminders yet" placeholder if present
        if (list.children.length === 1 && list.children[0].innerText.includes('No reminders')) {
          list.innerHTML = '';
        }
        list.prepend(li);
      }
      showToast('Reminder scheduled (demo).');
      form.reset();
    });
  }

  /* ---------------------------
     File input: read small .txt into textarea
  --------------------------- */
  function handleFileInputs() {
    const fileInputs = qsa('input[type="file"]');
    if (!fileInputs.length) return;
    fileInputs.forEach(inp => {
      inp.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const name = file.name;
        // If there's a nearby textarea (noteText), fill it for demo
        const wrapper = inp.closest('form') || document;
        const textArea = qs('#noteText', wrapper) || qs('#noteText');
        if (file.type === 'text/plain' || name.toLowerCase().endsWith('.txt')) {
          const reader = new FileReader();
          reader.onload = () => {
            if (textArea) textArea.value = String(reader.result);
            showToast(`${name} loaded.`);
          };
          reader.readAsText(file);
        } else {
          // for other file types (pdf) we just notify (you could integrate Textract or PyPDF in backend)
          showToast(`${name} uploaded — PDF text extraction requires backend processing.`);
        }
      });
    });
  }

  function handleLogin() {
  const form = document.querySelector('#loginForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.querySelector('#email').value.trim();
    const password = document.querySelector('#password').value.trim();
    if (!email || !password) {
      alert('Please fill out both fields.');
      return;
    }
    showToast(`Welcome back, ${email.split('@')[0]}!`);
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1200);
  });
}

  function handleSignup() {
  const form = document.querySelector('#signupForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.querySelector('#name').value.trim();
    const email = document.querySelector('#email').value.trim();
    const pass = document.querySelector('#password').value.trim();
    const confirm = document.querySelector('#confirmPassword').value.trim();

    if (!name || !email || !pass || !confirm) {
      showToast('Please fill all fields.');
      return;
    }
    if (pass !== confirm) {
      showToast('Passwords do not match.');
      return;
    }

    showToast(`Welcome, ${name}! Your account has been created.`);
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
  });
}


  /* ---------------------------
     Initialization
  --------------------------- */
  function init() {
    try {
      initTheme();
      handleNoteForm();
      handleFeedbackForms();
      handleReminders();
      handleFileInputs();
      handleLogin();
      handleSignup();
    } catch (err) {
      console.error('init error', err);
    }
  }

  // run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ---------------------------
     Optional: expose a small API for debugging in console
  --------------------------- */
  window.StudyMate = {
    toggleTheme,
    applyTheme,
    showToast,
  };
})();
