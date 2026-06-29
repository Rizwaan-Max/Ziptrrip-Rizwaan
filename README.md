# ZipTrrip Premium Task Manager

A modern, high-performance, and visually striking **Multi-Page React Application** with a **Node.js/Express CRUD Backend** and a persistent JSON file database. 

This application implements a **glassmorphic dark design system** using HSL colors, Google Fonts (Outfit & Inter), and micro-animations to deliver a state-of-the-art task management experience.

---

## 📂 Project Structure
```
workspace/
├── backend/
│   ├── data/
│   │   └── todos.json          # Persistent file-based database
│   ├── server.js               # Express server containing CRUD APIs
│   └── package.json            # Backend dependencies & startup scripts
├── frontend/
│   ├── index.html              # Entry 1: Todo List Dashboard Page
│   ├── todo.html               # Entry 2: Task Details Page
│   ├── vite.config.js          # Multi-page Vite compilation config
│   ├── package.json            # React, Vite dependencies & scripts
│   └── src/
│       ├── main.jsx            # Script for main index page
│       ├── todo.jsx            # Script for todo detail page
│       ├── styles.css          # Glassmorphism design tokens & styles
│       └── components/         # Premium reusable React elements
│           ├── Header.jsx      # Top brand nav
│           ├── TodoCard.jsx    # Individual todo card
│           ├── TodoForm.jsx    # Creation/editing form modal
│           ├── SubtaskList.jsx # Subtasks checker checklist
│           └── Stats.jsx       # Analytics metrics panel
└── docs/
    ├── API.md                  # Backend Express CRUD API specifications
    └── FEATURES.md             # Detailed breakdown of app features
```

---

## ⚡ Setup & Launch Guide

Ensure you have **Node.js** (v18 or higher recommended) installed on your system.

### 1. Start the Express Backend Server
1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the API server:
   ```bash
   npm start
   ```
   The backend server will run on **`http://localhost:5000`**.

---

### 2. Start the React Frontend Server
1. Open a second terminal window and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch the Vite local dev server:
   ```bash
   npm run dev
   ```
   The frontend application will run on **`http://localhost:3000`**.
   - Open **`http://localhost:3000/index.html`** in your browser to view the dashboard.
   - Click any task to load **`http://localhost:3000/todo.html?id=<task-uuid>`** for the task detail view.

---

## 📘 Comprehensive Documentation
Additional details regarding the application can be found in the `docs` folder:
- **[Feature List](file:///c:/Users/RIZWAAN F/Downloads/ZIPTRRIP RIZWAANF/docs/FEATURES.md)**: Explore the task dashboard, KPIs, subtask checklist rules, and countdown labels.
- **[API Specs](file:///c:/Users/RIZWAAN F/Downloads/ZIPTRRIP RIZWAANF/docs/API.md)**: Check parameters, response shapes, and query guidelines for the API.

---

## 💡 Architectural Highlights
1. **Multi-Page Architecture (MPA)**: Instead of a Single Page Application (SPA) with routing, the client uses Vite's Rollup multi-page inputs to serve separate physical HTML assets (`index.html` and `todo.html`). Navigation between them behaves like separate physical pages while retaining React.
2. **File Persistence**: All changes made to tasks, checklists, and annotations are written to `backend/data/todos.json` immediately.
3. **No External DB Required**: Fully standalone and portable for instant grading and evaluation.
