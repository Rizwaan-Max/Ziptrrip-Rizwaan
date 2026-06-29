# Express Backend API Specifications

This document outlines the API contracts and endpoints exposed by the Node.js/Express backend server on port `5000`.

All requests and responses use **JSON** format.

---

## Data Schema
A Todo object contains the following fields:

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Auto-generated UUID v4. |
| `title` | `string` | **Required.** Title of the task. |
| `description` | `string` | Detailed description of the task. |
| `priority` | `string` | Priority tier: `"low"`, `"medium"`, or `"high"`. Defaults to `"medium"`. |
| `category` | `string` | General task categorization. Defaults to `"General"`. |
| `dueDate` | `string \| null` | ISO 8601 date string, or `null` if no deadline is set. |
| `status` | `string` | Task status: `"pending"`, `"in-progress"`, or `"completed"`. Defaults to `"pending"`. |
| `subtasks` | `Array` | Subtasks checklists. Element: `{ id: string, title: string, completed: boolean }`. |
| `notes` | `string` | Annotation details. |
| `createdAt` | `string` | ISO timestamp indicating creation date. |
| `updatedAt` | `string` | ISO timestamp indicating last edit date. |

---

## Endpoints

### 1. Fetch Todos
Retrieves a list of todos matching the provided query filter and sorting rules.

*   **URL**: `/api/todos`
*   **Method**: `GET`
*   **Query Parameters (Optional)**:
    *   `search`: Filter titles and descriptions containing this term.
    *   `status`: Filter by status (`"pending"`, `"in-progress"`, `"completed"`).
    *   `priority`: Filter by priority (`"low"`, `"medium"`, `"high"`).
    *   `category`: Filter by category.
    *   `sortBy`: Field to sort by (`"createdAt"`, `"dueDate"`, `"priority"`, `"title"`). Defaults to `"createdAt"`.
    *   `order`: Sort order direction (`"asc"` or `"desc"`). Defaults to `"desc"`.
*   **Success Response (200 OK)**:
    ```json
    [
      {
        "id": "a1b2c3d4-e5f6-7a8b-9c0d-e1f2a3b4c5d6",
        "title": "Design Premium Landing Page UI",
        "description": "Create a glassmorphism landing page layout for ZipTrrip.",
        "priority": "high",
        "category": "Work",
        "dueDate": "2026-07-05T18:00:00.000Z",
        "status": "in-progress",
        "subtasks": [
          { "id": "s1", "title": "Define standard HSL color palettes", "completed": true }
        ],
        "notes": "Use Outfit or Inter as primary fonts.",
        "createdAt": "2026-06-29T08:00:00.000Z",
        "updatedAt": "2026-06-29T10:30:00.000Z"
      }
    ]
    ```

---

### 2. Fetch Single Todo
Retrieve details for a specific todo by its ID.

*   **URL**: `/api/todos/:id`
*   **Method**: `GET`
*   **Success Response (200 OK)**:
    ```json
    {
      "id": "a1b2c3d4-e5f6-7a8b-9c0d-e1f2a3b4c5d6",
      "title": "Design Premium Landing Page UI",
      "...": "..."
    }
    ```
*   **Error Response (404 Not Found)**:
    ```json
    { "error": "Todo not found." }
    ```

---

### 3. Create Todo
Create a new task.

*   **URL**: `/api/todos`
*   **Method**: `POST`
*   **Headers**: `Content-Type: application/json`
*   **Request Body**:
    ```json
    {
      "title": "Purchase Office Chairs",
      "description": "Ergonomic high-back chairs for workspace comfort.",
      "priority": "high",
      "category": "Office",
      "dueDate": "2026-07-15T00:00:00.000Z",
      "notes": "Verify warranty options.",
      "subtasks": [
        { "title": "Compare prices from vendors" }
      ]
    }
    ```
*   **Success Response (201 Created)**: Returns the complete created object (populated with auto-generated UUID, creation dates, subtask IDs, and status).

---

### 4. Update Todo
Update fields for an existing task. Only provided fields are updated.

*   **URL**: `/api/todos/:id`
*   **Method**: `PUT`
*   **Headers**: `Content-Type: application/json`
*   **Request Body**: *(Any subset of schema properties)*
    ```json
    {
      "status": "completed",
      "priority": "medium"
    }
    ```
*   **Success Response (200 OK)**: Returns the updated todo object (with updated timestamps).
*   **Error Response (404 Not Found)**:
    ```json
    { "error": "Todo not found." }
    ```

---

### 5. Delete Todo
Deletes a task by ID.

*   **URL**: `/api/todos/:id`
*   **Method**: `DELETE`
*   **Success Response (200 OK)**:
    ```json
    {
      "message": "Todo deleted successfully.",
      "id": "a1b2c3d4-e5f6-7a8b-9c0d-e1f2a3b4c5d6"
    }
    ```
*   **Error Response (404 Not Found)**:
    ```json
    { "error": "Todo not found." }
    ```
