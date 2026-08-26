# LINKORA – LinkedIn Personal Branding & Lead Management Platform

> **Build Your Brand. Grow Your Influence.**  
> A premium, modern, and high-converting personal branding platform engineered for Founders, Executives, B2B Consultants, and Freelancers.

---

## 📌 Project Overview

**LINKORA** is a multi-page web platform designed to help subject-matter experts transform their professional expertise into a high-authority personal brand on LinkedIn. 

Built completely with **pure HTML5, modern CSS3, and Vanilla JavaScript (zero framework overhead)**, LINKORA provides an end-to-end client journey—from interactive profile scorecards and ghostwriting retainers to real-time lead capture connected seamlessly with a **Google Sheets & Google Apps Script** backend.

---

## ✨ Key Features

- **🎨 Premium SaaS Aesthetic**: Deep Blue & Dark Navy color palette, glassmorphic cards, subtle glowing accents, and high-legibility typography.
- **📱 100% Mobile-First Responsive**: Custom breakpoints and responsive grid architecture optimized for desktop (1240px+), tablet (992px), and mobile (320px–768px).
- **⚡ Vanilla JavaScript Engine**: Lightweight client-side scripts for navbar sticky behavior, active section scroll-spy, mobile drawer navigation, animated statistics counters (`IntersectionObserver`), modal popups, interactive billing switches, and FAQ accordions.
- **📊 Live Interactive Dashboard Mockup**: Hero showcase featuring live reach metrics, growth indicators, and animated incoming lead notifications.
- **💳 Dynamic Pricing Toggle**: Real-time switch between monthly and annual billing rates with automatic 20% discount calculations.
- **📬 Real-Time Google Sheets Webhook**: Direct integration with Google Apps Script Web App for capturing Contact Enquiries and ₹1 Profile Audit bookings directly into Google Sheets (`Leads` tab).
- **🛡️ Resilient Form Handling**: Client-side validation, disabled loading states during submission, automatic form clearing, and dedicated success/error alert banners.
- **🚀 Zero Dependencies / Zero Frameworks**: 100% pure native web standards ensuring near-instant loading speeds and friction-free hosting.

---

## 🛠️ Technologies Used

| Technology | Purpose |
| :--- | :--- |
| **HTML5** | Semantic, accessible markup across all 8 pages |
| **CSS3** | Custom properties (variables), Flexbox, CSS Grid, animations, and media queries |
| **Vanilla JavaScript (ES6+)** | DOM manipulation, `IntersectionObserver`, `fetch()` API, animations, and modal managers |
| **Google Apps Script** | Serverless webhook receiving JSON payloads and updating Google Sheets |
| **Google Sheets** | Cloud spreadsheet CRM database storing incoming leads and audit requests |
| **Font Awesome 6** | Modern vector icons for UI enhancements |
| **Google Fonts** | *Plus Jakarta Sans* (Headings) & *Inter* (Body text) |

---

## 📄 Pages Included

The platform contains 8 fully developed and linked pages:

1. **[Home (`index.html`)](index.html)**:
   - Live analytics dashboard mockup with verified founder badge.
   - Animated metrics (`10M+` Impressions, `500+` Profiles, `3.8x` Multiplier, `98.4%` Retention).
   - Core services suite preview, comparison table (*Traditional Agency vs LINKORA*), case study snippets, testimonials preview, pricing overview, ₹1 audit hook, and contact form.

2. **[About Studio (`about.html`)](about.html)**:
   - Brand manifesto (*"We Help Experts Become Known For What They Know"*).
   - Our Story (*"From Expertise To Influence"*).
   - Mission & Vision cards.
   - 4 Core Values: *Strategy First*, *Authenticity*, *Consistency*, *Results*.
   - Founder spotlight for Arjun Kumar (Bio, experience, and advisory booking).

3. **[Services (`services.html`)](services.html)**:
   - 4 Tiered Service Offerings:
     - *LinkedIn Profile Optimization* (₹999 one-time)
     - *Content Strategy* (₹2,999 / month)
     - *LinkedIn Ghostwriting* (₹6,999 / month)
     - *Complete LinkedIn Management* (₹12,999 / month) — *Complete Solution*
   - 4-Step Process (*Discover &rarr; Strategize &rarr; Execute &rarr; Grow*).
   - Why Our Services Work & 5-question interactive FAQ accordion.

4. **[Case Studies (`case-studies.html`)](case-studies.html)**:
   - 3 in-depth client growth transformations with before/after metric breakdowns:
     - **Rahul Menon** (*Startup Founder*): 850 &rarr; 5,400 Followers | 42 Inbound Leads
     - **Priya Sharma** (*Freelance UI/UX Designer*): 600 &rarr; 3,800 Followers | 18 Inbound Leads
     - **Vikram Raj** (*Business Consultant*): 1,200 &rarr; 6,700 Followers | 31 Qualified Leads
   - 4-Stage Methodology: *Position, Build, Publish, Optimize*.

5. **[Client Testimonials (`testimonials.html`)](testimonials.html)**:
   - Featured client review spotlight.
   - 6 Verified client testimonial cards across founders, consultants, and creators.
   - Side-by-side Before/After strategic shift comparison grid.
   - 5-item FAQ accordion and trust statistics.

6. **[Pricing Plans (`pricing.html`)](pricing.html)**:
   - Interactive Monthly / Yearly billing cycle toggle with 20% discount calculation.
   - 3 Plan tiers: **Starter**, **Growth** (*Most Popular*), and **Authority**.
   - Custom Enterprise Plan banner (*"Need Something More Custom?"*).
   - 4 Core Deliverables breakdown: *Strategy, Content, Optimization, Support*.
   - Pricing FAQ accordion & ₹1 Audit CTA.

7. **[Contact Us (`contact.html`)](contact.html)**:
   - Direct contact info card: `hello@linkora.in`, `+91 98765 43210`.
   - Registered Studio HQ details in Peelamedu, Coimbatore, Tamil Nadu.
   - Studio business operating hours & styled map location card.
   - Interactive Google Apps Script connected Contact Form with client-side validation.
   - 3 collaboration pillars & communication FAQ accordion.

8. **[Book Profile Audit (`book-audit.html`)](book-audit.html)**:
   - High-converting ₹1 Diagnostic Landing Page.
   - 4 Diagnostic deliverables: *Profile Review, Content Analysis, Growth Opportunities, 30-Day Action Plan*.
   - 4-Step Audit Process (*Submit &rarr; Review &rarr; Insights &rarr; Improve*).
   - Full Intake Form connected directly to the Google Sheets backend.
   - 6-Question Audit FAQ Accordion.

---

## 📊 Google Sheets + Apps Script Backend Integration

LINKORA forms connect directly to a Google Apps Script Web App webhook, automatically appending submissions to the **`LINKORA Lead Management`** spreadsheet (**`Leads`** tab).

### Webhook Endpoint
```
https://script.google.com/macros/s/AKfycbzL6ASjcq5ESAji2548MyZR1PtI_2bnye-ZW2DO2J-q6bD1OCfvYcNvcCg-IDy5Lsn5zg/exec
```

### 1. Contact Form Payload Schema
```json
{
  "type": "Contact",
  "name": "Full Name",
  "email": "user@example.com",
  "phone": "+91 98765 43210",
  "linkedin": "https://linkedin.com/in/username",
  "service": "Complete LinkedIn Management",
  "budget": "₹10,000+",
  "goal": "",
  "message": "Enquiry message details..."
}
```

### 2. Book Audit Form Payload Schema
```json
{
  "type": "Audit",
  "name": "Full Name",
  "email": "user@example.com",
  "phone": "+91 98765 43210",
  "linkedin": "https://linkedin.com/in/username",
  "service": "",
  "budget": "",
  "goal": "Build Personal Brand",
  "message": "Role: Founder | Biggest Challenge: Low Engagement | Notes: Audit notes..."
}
```

---

## 📂 Project Directory Structure

```
LINKORA/
├── .gitignore              # Ignored system and temporary files
├── README.md               # Project documentation
├── index.html              # 1. Home Page
├── about.html              # 2. About Page
├── services.html           # 3. Services Page
├── case-studies.html       # 4. Case Studies Page
├── testimonials.html       # 5. Testimonials Page
├── pricing.html            # 6. Pricing Page
├── contact.html            # 7. Contact Page
├── book-audit.html         # 8. Book Audit Page
├── css/
│   └── style.css           # Unified stylesheet (theme, typography, animations, responsive queries)
├── js/
│   └── script.js           # Main Vanilla JS (navbar, drawer, counters, billing toggle, forms, fetch)
└── images/
    └── logo.svg            # Vector brand logo asset
```

---

## 🚀 How To Run Locally

### Option 1: Direct File Open
Simply double-click `index.html` to open the website directly in any modern browser (Chrome, Edge, Firefox, Safari).

### Option 2: VS Code Live Server Extension
1. Open the `LINKORA` folder in Visual Studio Code.
2. Install the **Live Server** extension by *Ritwick Dey*.
3. Right-click `index.html` and select **"Open with Live Server"**.
4. The website will launch at `http://127.0.0.1:5500`.

### Option 3: Node.js Local HTTP Server
Run from the `LINKORA` root directory:
```bash
# Using npx serve
npx serve .

# Or using http-server
npx http-server . -p 8080
```

### Option 4: Python Built-In HTTP Server
```bash
# Python 3
python -m http.server 8000
```
Then visit `http://localhost:8000` in your web browser.

---

## 🔮 Future Roadmap & Improvements

- [ ] **Automated PDF Diagnostic Report Generator**: Instant scoring engine generating branded PDF reports upon form submission.
- [ ] **Client Portal & Dashboard**: Member area for clients to review weekly ghostwritten post drafts and scheduled slots.
- [ ] **Integrated Payment Gateway**: Razorpay / Stripe integration for instant checkout on profile optimization and retainer packages.
- [ ] **Live LinkedIn Analytics Sync**: Official LinkedIn API integration to track follower momentum and post engagement graphs in real time.

---

## 👤 Author & Project Credits

- **Project**: LINKORA – LinkedIn Personal Branding & Lead Management Platform
- **Founder & Strategist**: Arjun Kumar
- **Studio HQ**: LINKORA Digital Studio, 2nd Floor, Lakshmi Complex, Avinashi Road, Peelamedu, Coimbatore – 641004, Tamil Nadu, India.
- **Contact**: `hello@linkora.in` | `+91 98765 43210`
- **Context**: College Mini Project Demonstration (Fictional Demo Brand & Data).

---

&copy; 2026 LINKORA Digital Studio. All rights reserved.
