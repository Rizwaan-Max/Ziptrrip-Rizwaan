# ZipTrrip Tasks - Features & Functionality

This document details the functional capabilities and features built into the ZipTrrip Tasks manager.

---

## 1. Dashboard View (`index.html`)
The Dashboard serves as the central hub for managing your tasks, displaying global progress, and organizing activities.

### 📊 Real-Time Metrics & Statistics Widget
At the top of the dashboard, a premium metrics panel processes loaded tasks in real-time to compute key metrics:
- **Total Tasks**: Overall number of created tasks.
- **In Progress**: Count of tasks currently actively worked on.
- **Pending**: Count of tasks awaiting action.
- **Completed**: Count of checked tasks.
- **Completion Rate**: A visual percentage progress bar reflecting completion ratios using HSL gradients.

### 🔍 Advanced Search & Filter Controls
To quickly locate tasks, the controls panel implements server-side filtering:
- **Instant Search**: Finds matches in the title or description (case-insensitive) as you type.
- **Status Filter**: Group tasks by `Pending`, `In Progress`, or `Completed`.
- **Priority Filter**: View items marked `High`, `Medium`, or `Low` priority.
- **Category Filter**: Isolates tasks by tags (e.g., `Work`, `Personal`, `Health`, etc.). The dropdown automatically gathers and lists unique category tags found in the database.
- **Sort Dropdown**: Rearrange list order dynamically by:
  - **Date Created**: Focus on oldest/newest creations.
  - **Due Date**: Prioritize upcoming deadlines (empty deadlines are sorted appropriately).
  - **Priority**: Bubble up high-priority tasks.
  - **Alphabetical**: Sort titles from A-Z or Z-A.
- **Direction Toggle**: Flip between Ascending and Descending orders.

### 📋 Interactive Task Cards
Task cards display essential information at a glance with micro-animations:
- **Instant Toggle**: Complete a task directly from the dashboard card using the circular checkbox.
- **Subtask Progress Slider**: Visualizes checklist progress (e.g., `2/4 subtasks (50%)`) with a miniature progress bar.
- **Dynamic Due-Date Warnings**: Highlight status indicators relative to today's date:
  - 🛑 **Overdue by X days** (Red glowing warning label).
  - ⚠️ **Due Today** or **Due Tomorrow** (Orange caution label).
  - 🟢 Standard countdown for future due dates.
- **Quick Action Actions**: Edit or delete tasks directly from the card.

---

## 2. Task Details View (`todo.html`)
Unlike single-page router systems, the details view loads as a **separate physical document** (`todo.html?id=<UUID>`), ensuring a true multi-page layout.

### 🛠️ Subtasks Checklist Manager
- Displays checklist items with responsive states.
- Checking off subtasks updates the database immediately.
- **Auto-Status Management**: If you complete all subtasks, the application automatically prompts/moves the parent task's status to `Completed`. Unchecking any subtask changes it back to `In Progress`.

### 📝 Private Annotations & Quick Notes
- Displays extensive notes associated with the task (e.g. documentation links, instructions, details).
- **Inline Editing**: Double-click or click "Edit Notes" to instantly reveal an inline editor. Saving persists notes straight to the file-based database.

### 🏷️ Detailed Metadata Panel
The right sidebar displays all metadata:
- Category tag and priority badges.
- Detailed due date calendars and current status markers.
- Datetime timestamps for both task creation and the last time it was modified.

---

## 3. Creating & Editing Tasks Modal
- **Smart Fields**: Supports custom descriptions, category suggestions (via HTML5 datalists like `Work`, `Personal`, `Shopping`, `Health`), and priority adjustments.
- **Subtask Builder**: Add checklist items on-the-fly inside the creation form. Items can be discarded before committing creation.
