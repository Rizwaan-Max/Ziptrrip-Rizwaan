const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'data', 'todos.json');

// Middleware
app.use(cors());
app.use(express.json());

// Log requests middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Helper functions for reading/writing file database
async function getTodosFromFile() {
  try {
    const fileData = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // File does not exist, initialize it
      await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
      await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2));
      return [];
    }
    console.error('Error reading todos database file:', error);
    return [];
  }
}

async function saveTodosToFile(todos) {
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2));
  } catch (error) {
    console.error('Error writing to todos database file:', error);
    throw new Error('Database write operation failed');
  }
}

// Map priorities to numerical weights for sorting
const priorityWeights = {
  high: 3,
  medium: 2,
  low: 1
};

// API Endpoints

// 1. GET - Fetch todos (with search, filter, and sorting options)
app.get('/api/todos', async (req, res) => {
  try {
    let todos = await getTodosFromFile();
    const { search, status, priority, category, sortBy, order } = req.query;

    // Search query matching (in title or description)
    if (search) {
      const searchLower = search.toLowerCase();
      todos = todos.filter(t => 
        (t.title && t.title.toLowerCase().includes(searchLower)) ||
        (t.description && t.description.toLowerCase().includes(searchLower))
      );
    }

    // Status filter
    if (status) {
      todos = todos.filter(t => t.status === status);
    }

    // Priority filter
    if (priority) {
      todos = todos.filter(t => t.priority === priority);
    }

    // Category filter
    if (category) {
      todos = todos.filter(t => t.category && t.category.toLowerCase() === category.toLowerCase());
    }

    // Sorting
    const sortField = sortBy || 'createdAt';
    const sortOrder = order === 'asc' ? 1 : -1;

    todos.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      // Handle priorities
      if (sortField === 'priority') {
        valA = priorityWeights[a.priority] || 0;
        valB = priorityWeights[b.priority] || 0;
      }

      // Handle due dates (treat undefined/empty as far future in asc, far past in desc)
      if (sortField === 'dueDate') {
        if (!valA && !valB) return 0;
        if (!valA) return sortOrder; // push null to end
        if (!valB) return -sortOrder;
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      }

      // Handle standard timestamps
      if (sortField === 'createdAt' || sortField === 'updatedAt') {
        valA = new Date(valA || 0).getTime();
        valB = new Date(valB || 0).getTime();
      }

      if (typeof valA === 'string' && typeof valB === 'string') {
        return valA.localeCompare(valB) * sortOrder;
      }

      if (valA < valB) return -1 * sortOrder;
      if (valA > valB) return 1 * sortOrder;
      return 0;
    });

    res.json(todos);
  } catch (error) {
    res.status(500).json({ error: 'Server failed to fetch todos.' });
  }
});

// 2. GET - Fetch single todo by ID
app.get('/api/todos/:id', async (req, res) => {
  try {
    const todos = await getTodosFromFile();
    const todo = todos.find(t => t.id === req.params.id);

    if (!todo) {
      return res.status(404).json({ error: 'Todo not found.' });
    }

    res.json(todo);
  } catch (error) {
    res.status(500).json({ error: 'Server failed to fetch todo.' });
  }
});

// 3. POST - Create new todo
app.post('/api/todos', async (req, res) => {
  try {
    const { title, description, priority, category, dueDate, subtasks, notes } = req.body;

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required and must be a non-empty string.' });
    }

    const todos = await getTodosFromFile();

    // Map subtasks to include standard unique IDs if they don't have one
    const parsedSubtasks = (subtasks || []).map((sub, idx) => ({
      id: sub.id || `s-${Date.now()}-${idx}`,
      title: sub.title || 'Untitled Subtask',
      completed: !!sub.completed
    }));

    const newTodo = {
      id: uuidv4(),
      title: title.trim(),
      description: (description || '').trim(),
      priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
      category: (category || 'General').trim(),
      dueDate: dueDate || null,
      status: 'pending',
      subtasks: parsedSubtasks,
      notes: (notes || '').trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    todos.push(newTodo);
    await saveTodosToFile(todos);

    res.status(201).json(newTodo);
  } catch (error) {
    res.status(500).json({ error: 'Server failed to create todo.' });
  }
});

// 4. PUT - Update an existing todo by ID
app.put('/api/todos/:id', async (req, res) => {
  try {
    const { title, description, priority, category, dueDate, status, subtasks, notes } = req.body;
    const todos = await getTodosFromFile();
    const todoIndex = todos.findIndex(t => t.id === req.params.id);

    if (todoIndex === -1) {
      return res.status(404).json({ error: 'Todo not found.' });
    }

    const existingTodo = todos[todoIndex];

    // Build updated subtasks list
    let updatedSubtasks = existingTodo.subtasks;
    if (subtasks) {
      updatedSubtasks = subtasks.map((sub, idx) => ({
        id: sub.id || `s-${Date.now()}-${idx}`,
        title: sub.title || 'Untitled Subtask',
        completed: !!sub.completed
      }));
    }

    const updatedTodo = {
      ...existingTodo,
      title: title !== undefined ? title.trim() : existingTodo.title,
      description: description !== undefined ? description.trim() : existingTodo.description,
      priority: priority !== undefined && ['low', 'medium', 'high'].includes(priority) ? priority : existingTodo.priority,
      category: category !== undefined ? category.trim() : existingTodo.category,
      dueDate: dueDate !== undefined ? dueDate : existingTodo.dueDate,
      status: status !== undefined && ['pending', 'in-progress', 'completed'].includes(status) ? status : existingTodo.status,
      subtasks: updatedSubtasks,
      notes: notes !== undefined ? notes.trim() : existingTodo.notes,
      updatedAt: new Date().toISOString()
    };

    // Validation for title if updated
    if (updatedTodo.title === '') {
      return res.status(400).json({ error: 'Title cannot be empty.' });
    }

    todos[todoIndex] = updatedTodo;
    await saveTodosToFile(todos);

    res.json(updatedTodo);
  } catch (error) {
    res.status(500).json({ error: 'Server failed to update todo.' });
  }
});

// 5. DELETE - Remove todo by ID
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const todos = await getTodosFromFile();
    const todoIndex = todos.findIndex(t => t.id === req.params.id);

    if (todoIndex === -1) {
      return res.status(404).json({ error: 'Todo not found.' });
    }

    const deletedTodo = todos.splice(todoIndex, 1)[0];
    await saveTodosToFile(todos);

    res.json({ message: 'Todo deleted successfully.', id: deletedTodo.id });
  } catch (error) {
    res.status(500).json({ error: 'Server failed to delete todo.' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  Todo API Server running on port ${PORT}          `);
  console.log(`  Local: http://localhost:${PORT}                  `);
  console.log(`==================================================`);
});
