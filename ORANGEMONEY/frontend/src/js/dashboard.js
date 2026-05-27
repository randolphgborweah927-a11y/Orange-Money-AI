import { riskTrend, adminTrend } from './data.js';
import { getMe } from './api.js';

function renderChart(canvasId, labels, data, borderColor, backgroundColor) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Risk score',
          data,
          borderColor,
          backgroundColor,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: borderColor,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#cbd5e1' }
        },
        y: {
          grid: { color: 'rgba(148, 163, 184, 0.14)' },
          ticks: { color: '#cbd5e1', stepSize: 10 },
          beginAtZero: true
        }
      }
    }
  });
}

async function initCharts() {
  renderChart('riskChart', riskTrend.labels, riskTrend.values, 'rgba(249, 115, 22, 0.92)', 'rgba(249, 115, 22, 0.18)');
  renderChart('adminChart', adminTrend.labels, adminTrend.values, 'rgba(251, 146, 60, 0.92)', 'rgba(251, 146, 60, 0.18)');
}

async function checkAuthAndInit() {
  try {
    await getMe();
  } catch (err) {
    // invalid session
    window.location.href = 'login.html';
    return;
  }
  await initCharts();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', checkAuthAndInit);
} else {
  checkAuthAndInit();
}
