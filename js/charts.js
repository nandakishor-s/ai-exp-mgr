/* === SpendWise – Chart.js Configurations === */

const chartColors = {
  food: '#FF6B6B',
  transport: '#FFA726',
  shopping: '#AB47BC',
  entertainment: '#66BB6A',
  bills: '#EF5350',
  health: '#CE93D8',
  education: '#42A5F5',
  income: '#22C55E',
  salary: '#22C55E',
  other: '#BDBDBD'
};

const chartLabels = {
  food: 'Food & Drinks',
  transport: 'Transport',
  shopping: 'Shopping',
  entertainment: 'Entertainment',
  bills: 'Bills',
  health: 'Health',
  education: 'Education',
  income: 'Income',
  salary: 'Salary',
  other: 'Other'
};

/* ---- Doughnut: Expense breakdown by category ---- */
function buildDoughnut(canvasId) {
  const tx = getTx().filter(t => t.type === 'expense');
  const cats = {};
  tx.forEach(t => { cats[t.category] = (cats[t.category] || 0) + t.amount; });
  const labels = Object.keys(cats).map(k => chartLabels[k] || k);
  const data = Object.values(cats);
  const bg = Object.keys(cats).map(k => chartColors[k] || '#BDBDBD');

  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  return new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: bg,
        borderWidth: 2,
        borderColor: '#fff',
        hoverBorderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '60%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 14,
            usePointStyle: true,
            pointStyleWidth: 10,
            font: { family: 'Inter', size: 11, weight: '500' },
            color: '#5A4A3A'
          }
        },
        tooltip: {
          backgroundColor: '#3D2C1E',
          titleFont: { family: 'Inter', weight: '600' },
          bodyFont: { family: 'Inter' },
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function (ctx) {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const pct = ((ctx.raw / total) * 100).toFixed(1);
              return ` ${ctx.label}: $${ctx.raw.toFixed(2)} (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

/* ---- Bar: Income vs Expenses (last 6 periods) ---- */
function buildBarChart(canvasId) {
  const tx = getTx();
  const now = new Date();
  const labels = [];
  const incData = [];
  const expData = [];

  // Last 6 weeks
  for (let w = 5; w >= 0; w--) {
    const start = new Date(now);
    start.setDate(start.getDate() - (w + 1) * 7);
    const end = new Date(now);
    end.setDate(end.getDate() - w * 7);
    const label = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    labels.push(label);

    let inc = 0, exp = 0;
    tx.forEach(t => {
      const d = new Date(t.date);
      if (d >= start && d < end) {
        if (t.type === 'income') inc += t.amount; else exp += t.amount;
      }
    });
    incData.push(inc);
    expData.push(exp);
  }

  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Income',
          data: incData,
          backgroundColor: 'rgba(34,197,94,.7)',
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.6
        },
        {
          label: 'Expenses',
          data: expData,
          backgroundColor: 'rgba(239,68,68,.7)',
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            usePointStyle: true,
            pointStyleWidth: 10,
            font: { family: 'Inter', size: 11, weight: '500' },
            color: '#5A4A3A'
          }
        },
        tooltip: {
          backgroundColor: '#3D2C1E',
          titleFont: { family: 'Inter', weight: '600' },
          bodyFont: { family: 'Inter' },
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: $${ctx.raw.toFixed(2)}`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Inter', size: 10 }, color: '#A09080' }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(155,118,83,.08)' },
          ticks: {
            font: { family: 'Inter', size: 10 },
            color: '#A09080',
            callback: v => '$' + v
          }
        }
      }
    }
  });
}

/* ---- Line: Daily spending (last 14 days) ---- */
function buildLineChart(canvasId) {
  const tx = getTx().filter(t => t.type === 'expense');
  const now = new Date();
  const labels = [];
  const data = [];

  for (let d = 13; d >= 0; d--) {
    const date = new Date(now);
    date.setDate(date.getDate() - d);
    const key = date.toISOString().split('T')[0];
    labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    let total = 0;
    tx.forEach(t => { if (t.date === key) total += t.amount; });
    data.push(total);
  }

  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  return new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Daily Spending',
        data,
        borderColor: '#9B7653',
        backgroundColor: 'rgba(155,118,83,.12)',
        borderWidth: 2.5,
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#9B7653',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#3D2C1E',
          titleFont: { family: 'Inter', weight: '600' },
          bodyFont: { family: 'Inter' },
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: ctx => ` Spent: $${ctx.raw.toFixed(2)}`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Inter', size: 9 }, color: '#A09080', maxRotation: 45 }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(155,118,83,.08)' },
          ticks: {
            font: { family: 'Inter', size: 10 },
            color: '#A09080',
            callback: v => '$' + v
          }
        }
      }
    }
  });
}
