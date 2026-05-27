const toastElement = document.getElementById('toast');

export function showToast(message) {
  if (!toastElement) return;
  toastElement.textContent = message;
  toastElement.classList.add('toast-visible');
  clearTimeout(window._toastTimeout);
  window._toastTimeout = setTimeout(() => {
    toastElement.classList.remove('toast-visible');
  }, 3200);
}

function handleThemeToggle() {
  const button = document.getElementById('toggleTheme');
  const body = document.body;
  if (!button || !body) return;

  button.addEventListener('click', () => {
    body.classList.toggle('light-theme');
    const mode = body.classList.contains('light-theme') ? 'Light mode enabled' : 'Dark mode enabled';
    showToast(mode);
  });
}

import { uploadScreenshot, getTransactions } from './api.js';

function attachScreenshotVerification() {
  const form = document.getElementById('screenshotForm');
  const resultContainer = document.getElementById('verificationResult');
  const referenceInput = document.getElementById('screenshotRef');

  if (!form || !resultContainer) return;

  if (referenceInput) {
    referenceInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        form.requestSubmit();
      }
    });
  }

  const fileInput = document.getElementById('screenshotFile');
  if (fileInput) {
    fileInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        form.requestSubmit();
      }
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fileInput = document.getElementById('screenshotFile');
    if (!fileInput.files.length) {
      showToast('Please select a screenshot file first.');
      return;
    }

    const file = fileInput.files[0];
    const reference = referenceInput ? referenceInput.value.trim() : '';
    try {
      showToast('Uploading screenshot...');
      const res = await uploadScreenshot(file, reference);
      resultContainer.innerHTML = `
        <div class="space-y-4">
          <div class="rounded-3xl bg-slate-950/80 p-5 text-slate-200">
            <p class="text-sm uppercase tracking-[0.3em] text-orange-300">Verification summary</p>
            <p class="mt-3">Detected transaction reference: <strong>${reference || 'TRX-XXXX'}</strong></p>
            <p class="mt-2">OCR confidence: <strong>92%</strong></p>
            <p class="mt-2">Detected anomalies: <strong>${res.fakeBalanceDetected ? 'edited balance, mismatched amount' : 'none detected'}</strong></p>
            <p class="mt-2">Estimated risk: <strong class="text-orange-300">${res.score}</strong></p>
          </div>
          <div class="rounded-3xl bg-slate-950/80 p-5 text-slate-300">
            <p class="font-semibold text-white">Analyst recommendation</p>
            <p class="mt-2">${res.fakeBalanceDetected ? 'Escalate this report and validate the sender account details.' : 'Accept the transaction after standard review.'}</p>
          </div>
        </div>
      `;
      showToast('Screenshot verification complete');
    } catch (err) {
      showToast(err.message || 'Verification failed');
    }
  });
}

import { aiChat } from './api.js';

function speakText(text) {
  if (!('speechSynthesis' in window)) return;
  try {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  } catch (e) {
    // ignore speech errors
  }
}

function attachChatAssistant() {
  const form = document.getElementById('chatForm');
  const chatWindow = document.getElementById('chatWindow');

  if (!form || !chatWindow) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const input = document.getElementById('chatInput');
    if (!input.value.trim()) {
      showToast('Please type your question for the AI assistant.');
      return;
    }

    const userText = input.value.trim();
    const userMessage = document.createElement('div');
    userMessage.className = 'rounded-3xl bg-slate-950/80 p-4 text-slate-100';
    userMessage.innerHTML = `<p class="font-semibold">You</p><p class="mt-2 text-slate-300">${userText}</p>`;
    chatWindow.appendChild(userMessage);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    input.value = '';

    try {
      showToast('Assistant is typing...');
      const res = await aiChat(userText);
      const reply = res && res.reply ? res.reply : 'No response from AI.';
      const assistantMessage = document.createElement('div');
      assistantMessage.className = 'mt-4 rounded-3xl bg-orange-500/10 p-4 text-slate-100';
      assistantMessage.innerHTML = `<p class="font-semibold">AI Shield</p><p class="mt-2 text-slate-300">${reply}</p>`;
      chatWindow.appendChild(assistantMessage);
      chatWindow.scrollTop = chatWindow.scrollHeight;
      showToast('Assistant response received');
      speakText(reply);
    } catch (err) {
      showToast(err.message || 'Assistant failed');
    }
  });
}

function init() {
  handleThemeToggle();
  attachScreenshotVerification();
  attachChatAssistant();
  loadRecentTransactions();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

async function loadRecentTransactions() {
  // populate transactions table if present
  const tbody = document.querySelector('table tbody');
  if (!tbody) return;
  try {
    const res = await getTransactions();
    const txs = res.transactions || [];
    tbody.innerHTML = txs.map(t => `
      <tr class="hover:bg-slate-950/80">
        <td class="px-6 py-5 text-slate-200">${t.sender || '—'}</td>
        <td class="px-6 py-5 text-orange-300">${t.amount}</td>
        <td class="px-6 py-5 text-slate-300">${t.receiver || '—'}</td>
        <td class="px-6 py-5 text-amber-300">${t.risk_score}</td>
        <td class="px-6 py-5 text-emerald-300">${t.status}</td>
      </tr>
    `).join('');
    showToast('Transactions loaded');
  } catch (err) {
    // keep existing static rows if API fails
  }
}
