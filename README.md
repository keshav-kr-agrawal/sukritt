# 🌱 Sukrit

**Where emotion meets understanding**

Sukrit is a **privacy-first digital mental wellness platform** designed for academic communities.  
It provides **early, stigma-free, and personalized mental health support** for students, teachers, and counsellors, while enabling institutions to understand overall well-being trends through **anonymous insights** — without exposing individual identities.

---

## 🎯 Purpose

Mental health challenges among students, teachers, and counsellors in academic institutions are increasing rapidly due to **academic pressure, workload, burnout, and lack of emotional support**.

Although counselling centers exist, they are often **underutilized** because of:

- Stigma and fear of judgment
- Lack of awareness
- Limited accessibility

Additionally, **teachers and counsellors**, who are caregivers themselves, rarely receive mental wellness support. This leads to burnout and reduced effectiveness, affecting the entire academic ecosystem.

**Sukrit exists to solve this gap.**

Sukrit focuses on:

- **Prevention over crisis**
- **Support over surveillance**
- **Empathy over judgment**

---

## ✨ Features

- 🔐 **Multi-role Authentication** - Separate secure login and registration systems tailored for institutes, students, teachers, and psychologists/counsellors.
- 💬 **Confidential Chat System** - Secure, encrypted, and private messaging channel between students and qualified counselors, ensuring absolute privacy.
- 🏫 **Institute Management** - Dynamic dashboards with CRUD operations for managing staff, students, and institutional parameters.
- 📊 **Wellness Tracking** - Interactive, responsive data visualization and tracking of student wellness metrics over time.
- 📋 **Session Management** - Powerful tools for psychologists to tag, log, track, and update active counseling sessions.
- 📝 **Risk Assessment & Profiling** - Self-paced questionnaires that identify risk indicators, assisting in proactive wellness support before crisis.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Stateless JWT with bcryptjs for secure password hashing
- **Styling**: Tailwind CSS
- **Data Visualization**: Recharts

---

## 📋 Prerequisites

Before setting up the project, make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- npm, yarn, or pnpm
- [MongoDB](https://www.mongodb.com/) (either running locally or a MongoDB Atlas cloud instance)

---

## 🚀 Quick Start

### 1. Clone the repository

```bash
git clone <repository-url>
cd sukrit
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env.local` file in the root directory of the project and define your configuration:

```env
MONGODB_URI=mongodb://localhost:27017/sukrit
# or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/sukrit
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## ⚙️ Available Scripts

In the project directory, you can run the following npm scripts:

| Command | Description |
| :--- | :--- |
| `npm run dev` | Runs the app in development mode with hot-reloading at `localhost:3000`. |
| `npm run build` | Builds the production-ready application inside the `.next` folder. |
| `npm start` | Starts the Next.js production server (requires running `npm run build` first). |
| `npm run lint` | Runs ESLint to inspect static code quality and formatting. |

---

## 📁 Project Structure

Below is the directory layout of the application showing how frontend, backend, components, and models are organized:

```text
src/
├── app/                  # Next.js App Router Pages & API Routes
│   ├── api/              # API Route Handlers
│   │   ├── ai-chat/      # AI interactive assistant endpoints
│   │   ├── auth/         # JWT registration and login endpoints
│   │   ├── chat/         # Counselor-student messaging endpoints
│   │   ├── institute/    # Institute data & settings management
│   │   └── student/      # Student wellness, profiling, & metrics
│   ├── dashboard/        # Multi-role dashboard logic & layouts
│   ├── login/            # Authentication login portal
│   ├── register/         # Signup and registration forms
│   ├── student/          # Student-specific dashboard page
│   ├── teacher/          # Teacher-specific dashboard page
│   ├── psychologist/     # Psychologist/Counselor dashboard page
│   ├── globals.css       # Global styling & Tailwind directives
│   ├── layout.js         # Root HTML/React layout wrapper
│   └── page.js           # Public landing and intro page
├── components/           # Reusable UI & Layout Components
│   ├── AcademicsTab.js   # Panel for student academic records & overview
│   ├── ChatLayout.js     # Shared communication panel frame
│   ├── ConfidentialChat.js # Secured chat component
│   ├── CounselorLayout.js # Sidebar and navigation framework for counselors
│   ├── InstituteSearch.js # Autocomplete/search for registered institutes
│   ├── PasswordInput.js  # Toggleable password entry field
│   ├── RiskAnalyticsGraph.js # Interactive analytics charts for psychologist overview
│   ├── RiskQuestionnaire.js  # Question flow for student wellness risk profiling
│   ├── StudentProfileTab.js  # Student file/profile manager
│   └── WellnessGraph.js      # Individual wellness trend tracker
├── lib/                  # Utilities & Database Connections
│   └── db.js             # Mongoose connection configuration
└── models/               # MongoDB / Mongoose Database Models
    ├── AcademicRecord.js # Schema for academic progress & reports
    ├── ChatSession.js    # Schema for messaging threads
    ├── Message.js        # Schema for individual chat message logs
    ├── RiskProfile.js    # Schema for student mental wellness risks
    ├── Session.js        # Schema for counselor session logs
    └── User.js           # Unified user model supporting multi-role configuration
```

### Key Files Shortcuts
- 📁 **Database Connection**: [db.js](file:///Users/keshav/sukrit1%20copy%204/src/lib/db.js)
- 📁 **Main Stylesheet**: [globals.css](file:///Users/keshav/sukrit1%20copy%204/src/app/globals.css)
- 📁 **Landing Page**: [page.js](file:///Users/keshav/sukrit1%20copy%204/src/app/page.js)
- 📁 **Risk Questionnaire**: [RiskQuestionnaire.js](file:///Users/keshav/sukrit1%20copy%204/src/components/RiskQuestionnaire.js)
- 📁 **Confidential Chat**: [ConfidentialChat.js](file:///Users/keshav/sukrit1%20copy%204/src/components/ConfidentialChat.js)
- 📁 **Risk Analytics Graph**: [RiskAnalyticsGraph.js](file:///Users/keshav/sukrit1%20copy%204/src/components/RiskAnalyticsGraph.js)

---

## 📦 Key Dependencies

Below is an overview of the primary libraries powering Sukrit. For a complete list of dependencies, see [package.json](file:///Users/keshav/sukrit1%20copy%204/package.json).

| Dependency | Version | Purpose |
| :--- | :--- | :--- |
| **Next.js** | `^14.2.16` | React framework for server-rendered page layout & API routes |
| **React** | `^18.3.1` | Core UI engine |
| **Mongoose** | `^9.0.1` | MongoDB object modeling tool |
| **jsonwebtoken** | `^9.0.3` | User session token generation & verification |
| **bcryptjs** | `^3.0.3` | Strong password salting & hashing |
| **tailwindcss** | `^3.4.1` | Utility-first CSS styling framework |
| **recharts** | `^3.5.1` | Declarative visualization charts for dashboard statistics |
| **lucide-react** | `^0.561.0` | Sleek icon toolkit |

---

## 🌍 Impact

Sukrit creates a **safe digital ecosystem** where:

- Students feel heard before reaching a breaking point
- Teachers and counsellors receive the care they provide to others
- Institutions gain awareness **without surveillance**
- Mental health support becomes **accessible, ethical, and stigma-free**

---

## 🧭 Vision

Sukrit aims to redefine how mental wellness is approached in academic environments —  
by building systems that **listen first**, **protect privacy**, and **support everyone in the ecosystem**, not just those in crisis.

---

## 🤝 Contributing

This project is being built with a strong focus on **ethics, privacy, and social impact**.  
Contributions, feedback, and collaborations are welcome.

---

## 📄 License

This project is intended for **social good and responsible use**.

---

> **Sukrit — Where emotion meets understanding.**
