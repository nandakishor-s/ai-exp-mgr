/* === SpendWise – AI Analysis Engine === */

function initAnalysis() {
  computeScores();
  buildDoughnut('doughnutChart');
  buildBarChart('barChart');
  buildLineChart('lineChart');
  generateSuggestions();
}

/* ---- Score Cards ---- */
function computeScores() {
  const tx = getTx();
  const inc = tx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const exp = tx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const savingsRate = inc > 0 ? ((inc - exp) / inc * 100) : 0;

  // Financial Health Score (0-100)
  let health = 50;
  if (savingsRate >= 30) health = 90;
  else if (savingsRate >= 20) health = 78;
  else if (savingsRate >= 10) health = 65;
  else if (savingsRate >= 0) health = 50;
  else health = 25;

  const el = document.getElementById('scHealth');
  el.textContent = health + '/100';
  el.className = 'sc-val ' + (health >= 70 ? 'good' : health >= 45 ? 'warn' : 'bad');

  document.getElementById('scSavings').textContent = savingsRate.toFixed(1) + '%';
  document.getElementById('scTxCount').textContent = tx.length;

  // Top spending category
  const cats = {};
  tx.filter(t => t.type === 'expense').forEach(t => { cats[t.category] = (cats[t.category] || 0) + t.amount; });
  const sorted = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const topCat = sorted.length > 0 ? sorted[0][0] : '—';
  const topEl = document.getElementById('scTop');
  topEl.textContent = capitalize(topCat);
  topEl.className = 'sc-val warn';
}

function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

/* ---- AI Suggestions ---- */
function generateSuggestions() {
  const tx = getTx();
  const inc = tx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const exp = tx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const savingsRate = inc > 0 ? ((inc - exp) / inc * 100) : 0;

  const cats = {};
  tx.filter(t => t.type === 'expense').forEach(t => { cats[t.category] = (cats[t.category] || 0) + t.amount; });
  const sorted = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const total = exp || 1;

  const suggestions = [];

  // Category-based analysis
  sorted.forEach(([cat, amt]) => {
    const pct = (amt / total * 100).toFixed(1);
    const monthly = (amt / 30 * 30).toFixed(2); // approximate
    if (cat === 'food' && pct > 25) {
      suggestions.push({
        icon: '🍽️', title: 'High Food Spending',
        body: `Food & Drinks makes up <span class="hl">${pct}%</span> of your expenses ($${amt.toFixed(2)}). Consider meal prepping at home to save up to <span class="ghl">$${(amt * 0.3).toFixed(0)}/month</span>.`,
        priority: 'high'
      });
    }
    if (cat === 'shopping' && pct > 20) {
      suggestions.push({
        icon: '🛍️', title: 'Shopping Alert',
        body: `Shopping takes <span class="hl">${pct}%</span> of expenses ($${amt.toFixed(2)}). Try the 24-hour rule: wait a day before non-essential purchases. Potential savings: <span class="ghl">$${(amt * 0.4).toFixed(0)}/month</span>.`,
        priority: 'high'
      });
    }
    if (cat === 'entertainment' && pct > 12) {
      suggestions.push({
        icon: '🎬', title: 'Entertainment Costs',
        body: `Entertainment at <span class="hl">${pct}%</span> ($${amt.toFixed(2)}) is above recommended levels. Look for free alternatives or share streaming subscriptions to save <span class="ghl">$${(amt * 0.35).toFixed(0)}/month</span>.`,
        priority: 'medium'
      });
    }
    if (cat === 'transport' && pct > 10) {
      suggestions.push({
        icon: '🚗', title: 'Transport Optimization',
        body: `Transport is <span class="hl">${pct}%</span> ($${amt.toFixed(2)}). Consider carpooling, public transit, or biking for short trips. Could save <span class="ghl">$${(amt * 0.25).toFixed(0)}/month</span>.`,
        priority: 'medium'
      });
    }
    if (cat === 'bills' && amt > 100) {
      suggestions.push({
        icon: '📄', title: 'Review Recurring Bills',
        body: `Bills total <span class="hl">$${amt.toFixed(2)}</span>. Audit subscriptions — cancel unused services and negotiate better rates. Average savings: <span class="ghl">$${(amt * 0.15).toFixed(0)}/month</span>.`,
        priority: 'low'
      });
    }
  });

  // General savings advice
  if (savingsRate < 20) {
    suggestions.push({
      icon: '⚠️', title: 'Low Savings Rate',
      body: `Your savings rate is <span class="hl">${savingsRate.toFixed(1)}%</span>. Financial experts recommend saving at least <span class="ghl">20%</span> of income. Try automating savings right after payday.`,
      priority: savingsRate < 10 ? 'high' : 'medium'
    });
  } else {
    suggestions.push({
      icon: '🎉', title: 'Great Savings Rate!',
      body: `You're saving <span class="ghl">${savingsRate.toFixed(1)}%</span> of income — that's above the recommended 20%! Consider investing the surplus for long-term growth.`,
      priority: 'low'
    });
  }

  // 50/30/20 rule check
  const needsCats = ['food', 'bills', 'transport', 'health'];
  const wantsCats = ['shopping', 'entertainment', 'education'];
  const needs = tx.filter(t => t.type === 'expense' && needsCats.includes(t.category)).reduce((s, t) => s + t.amount, 0);
  const wants = tx.filter(t => t.type === 'expense' && wantsCats.includes(t.category)).reduce((s, t) => s + t.amount, 0);
  const needsPct = inc > 0 ? (needs / inc * 100) : 0;
  const wantsPct = inc > 0 ? (wants / inc * 100) : 0;

  suggestions.push({
    icon: '📐', title: '50/30/20 Budget Rule',
    body: `Needs: <span class="hl">${needsPct.toFixed(0)}%</span> (target 50%) | Wants: <span class="hl">${wantsPct.toFixed(0)}%</span> (target 30%) | Savings: <span class="hl">${savingsRate.toFixed(0)}%</span> (target 20%). ${needsPct > 50 ? 'Your necessities exceed 50% — look for ways to reduce fixed costs.' : 'Your necessities are within budget — great job!'}`,
    priority: needsPct > 50 ? 'medium' : 'low'
  });

  // Render
  const el = document.getElementById('sugList');
  el.innerHTML = suggestions.map(s => `
    <div class="sug-card ${s.priority}">
      <div class="sug-head">
        <span class="si">${s.icon}</span>
        <h4>${s.title}</h4>
        <span class="badge ${s.priority}">${s.priority}</span>
      </div>
      <p class="sug-body">${s.body}</p>
    </div>`).join('');
}

/* ---- AI Chat ---- */
function sendChat() {
  const input = document.getElementById('chatInput');
  const q = input.value.trim();
  if (!q) return;
  input.value = '';

  const msgs = document.getElementById('aiMsgs');

  // User bubble
  msgs.innerHTML += `<div class="msg user"><div class="mav">👤</div><div class="bub">${escapeHtml(q)}</div></div>`;

  // Typing indicator
  const typingId = 'typing-' + Date.now();
  msgs.innerHTML += `<div class="msg ai" id="${typingId}"><div class="mav">🤖</div><div class="bub" style="animation:pulse 1s infinite">Analyzing...</div></div>`;
  msgs.scrollTop = msgs.scrollHeight;

  setTimeout(() => {
    const answer = getAiResponse(q);
    const typingEl = document.getElementById(typingId);
    if (typingEl) typingEl.remove();
    msgs.innerHTML += `<div class="msg ai"><div class="mav">🤖</div><div class="bub">${answer}</div></div>`;
    msgs.scrollTop = msgs.scrollHeight;
  }, 800 + Math.random() * 700);
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function getAiResponse(q) {
  const tx = getTx();
  const inc = tx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const exp = tx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const bal = inc - exp;
  const savRate = inc > 0 ? ((inc - exp) / inc * 100).toFixed(1) : '0.0';

  const cats = {};
  tx.filter(t => t.type === 'expense').forEach(t => { cats[t.category] = (cats[t.category] || 0) + t.amount; });
  const sorted = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const topCat = sorted[0] ? sorted[0][0] : 'none';
  const topAmt = sorted[0] ? sorted[0][1] : 0;

  const ql = q.toLowerCase();

  if (ql.includes('sav') || ql.includes('how much') && ql.includes('sav')) {
    return `Your current savings rate is <strong>${savRate}%</strong>. You've saved <strong>$${bal.toFixed(2)}</strong> so far. ${parseFloat(savRate) >= 20 ? 'Great work — keep it up!' : 'Try to aim for at least 20% savings rate by cutting discretionary spending.'}`;
  }
  if (ql.includes('spend') || ql.includes('expense') || ql.includes('where')) {
    const breakdown = sorted.slice(0, 4).map(([c, a]) => `${capitalize(c)}: $${a.toFixed(2)}`).join(', ');
    return `Your total expenses are <strong>$${exp.toFixed(2)}</strong>. Top categories: ${breakdown}. Your biggest spending area is <strong>${capitalize(topCat)}</strong> at $${topAmt.toFixed(2)}.`;
  }
  if (ql.includes('budget') || ql.includes('50/30/20') || ql.includes('rule')) {
    const needsCats = ['food', 'bills', 'transport', 'health'];
    const needs = tx.filter(t => t.type === 'expense' && needsCats.includes(t.category)).reduce((s, t) => s + t.amount, 0);
    const needsPct = inc > 0 ? (needs / inc * 100).toFixed(0) : 0;
    return `Using the 50/30/20 rule: Your needs are at <strong>${needsPct}%</strong> of income (target: 50%), and savings at <strong>${savRate}%</strong> (target: 20%). ${needsPct > 50 ? 'Consider reducing fixed costs.' : 'You\'re within the recommended budget split!'}`;
  }
  if (ql.includes('food') || ql.includes('eat') || ql.includes('restaurant') || ql.includes('grocer')) {
    const food = cats['food'] || 0;
    const pct = exp > 0 ? (food / exp * 100).toFixed(1) : 0;
    return `You've spent <strong>$${food.toFixed(2)}</strong> on food & drinks (${pct}% of expenses). ${pct > 25 ? 'That\'s above 25% — try cooking more at home and meal prepping to save $' + (food * 0.3).toFixed(0) + '/month.' : 'That\'s a reasonable proportion. Keep it up!'}`;
  }
  if (ql.includes('income') || ql.includes('earn')) {
    return `Your total income is <strong>$${inc.toFixed(2)}</strong>. Consider diversifying income sources — freelancing, investments, or passive income can boost your financial security.`;
  }
  if (ql.includes('tip') || ql.includes('advice') || ql.includes('suggest') || ql.includes('help')) {
    return `Here are my top 3 tips: 1️⃣ <strong>Automate savings</strong> — transfer 20% to savings right after payday. 2️⃣ <strong>Track daily</strong> — logging every expense builds awareness. 3️⃣ <strong>Review subscriptions</strong> — cancel what you don't use regularly. Your biggest opportunity is reducing <strong>${capitalize(topCat)}</strong> spending.`;
  }
  if (ql.includes('balance') || ql.includes('total') || ql.includes('net')) {
    return `Your net balance is <strong>$${bal.toFixed(2)}</strong> (Income: $${inc.toFixed(2)} − Expenses: $${exp.toFixed(2)}). Savings rate: ${savRate}%.`;
  }
  if (ql.includes('hello') || ql.includes('hi') || ql.includes('hey')) {
    return `Hey there! 👋 I'm your SpendWise AI assistant. Ask me about your spending, savings, budget tips, or any financial question. I'm here to help!`;
  }
  if (ql.includes('transport') || ql.includes('uber') || ql.includes('ride') || ql.includes('car')) {
    const t = cats['transport'] || 0;
    return `Transport spending: <strong>$${t.toFixed(2)}</strong>. ${t > 50 ? 'Consider carpooling or using public transit to cut costs. Biking for short trips can save both money and improve health!' : 'Your transport costs look reasonable.'}`;
  }
  if (ql.includes('shop') || ql.includes('amazon') || ql.includes('buy')) {
    const s = cats['shopping'] || 0;
    return `Shopping expenses: <strong>$${s.toFixed(2)}</strong>. Try the 24-hour rule — wait before making non-essential purchases. Unsubscribe from marketing emails to reduce impulse buying.`;
  }

  // Default
  return `Based on your data: Balance <strong>$${bal.toFixed(2)}</strong>, Savings rate <strong>${savRate}%</strong>, Top category <strong>${capitalize(topCat)}</strong> ($${topAmt.toFixed(2)}). Ask me about specific categories, saving tips, or budget rules for detailed advice!`;
}
