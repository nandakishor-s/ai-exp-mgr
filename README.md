# SpendWise 💰 — Smart Expense Tracker

A fully client-side expense tracker with AI-powered spending analysis, built with vanilla HTML, CSS & JavaScript.

![SpendWise](images/welcome.png)

## Features

- **Auth Flow** — Sign In / Sign Up / Forgot Password / OTP Verification
- **Dashboard** — Balance overview, recent transactions, quick stats
- **Transactions** — Add, view & delete income and expense entries
- **AI Analysis** — Spending breakdown charts (doughnut, bar, line) with smart money-saving suggestions
- **Profile & Settings** — View profile, change password, log out
- **100% Client-Side** — All data stored in `localStorage`, zero backend required

## Demo Login

| Email | Password |
|-------|----------|
| `demo@spend.com` | `demo123` |

## Screenshots

| Dashboard | AI Analysis |
|-----------|------------|
| ![Dashboard](design/Android%20Compact%20-%204.png) | ![AI Analysis](design/Android%20Compact%20-%205.png) |

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| HTML5 / CSS3 | Structure & styling |
| Vanilla JavaScript | Core logic & interactivity |
| [Chart.js](https://www.chartjs.org/) (CDN) | Data visualisation |
| localStorage | Client-side data persistence |

## Project Structure

```
├── index.html              # Login page
├── signup.html              # Registration
├── forgot-password.html     # Password reset
├── verify-otp.html          # OTP verification
├── new-password.html        # New password form
├── verify-email.html        # Email verification
├── dashboard.html           # Main dashboard
├── add-transaction.html     # Add transaction
├── ai-analysis.html         # AI spending analysis
├── profile.html             # User profile
├── css/style.css            # Stylesheet
├── js/
│   ├── app.js               # Core logic & CRUD
│   ├── charts.js            # Chart.js configs
│   └── ai-analysis.js       # AI analysis engine
├── images/                  # App images
├── design/                  # UI mockups
└── netlify.toml             # Netlify deploy config
```

## Getting Started

### Local Development
Simply open `index.html` in a browser — no build step or server needed.

### Deploy to Netlify (Free)

**Option 1 — Drag & Drop:**
1. Go to [app.netlify.com](https://app.netlify.com)
2. Drag this folder onto the deploy area

**Option 2 — GitHub + Netlify:**
1. Push this repo to GitHub
2. Netlify → *Add new site* → *Import from Git*
3. Set publish directory to `/`
4. Click Deploy

## License

This project is licensed under the [MIT License](LICENSE).
