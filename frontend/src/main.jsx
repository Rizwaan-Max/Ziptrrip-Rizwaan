import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import Header from './components/Header';
import Stats from './components/Stats';
import TodoCard from './components/TodoCard';
import TodoForm from './components/TodoForm';
import './styles.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filter & search states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Modal form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState(null);

  // Dynamic category list extracted from current loaded items
  const [categories, setCategories] = useState([]);

  // Fetch all tasks from backend with filters and sorting applied
  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const queryParams = new URLSearchParams();
      if (search.trim()) queryParams.append('search', search);
      if (statusFilter) queryParams.append('status', statusFilter);
      if (priorityFilter) queryParams.append('priority', priorityFilter);
      if (categoryFilter) queryParams.append('category', categoryFilter);
      queryParams.append('sortBy', sortBy);
      queryParams.append('order', sortOrder);

      const response = await fetch(`/api/todos?${queryParams.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch tasks from server.');
      }
      const data = await response.json();
      setTodos(data);

      // Dynamically extract categories from all todos (not just filtered ones)
      // To do this, let's fetch all categories once or query backend without filters
      // We can also extract from the filtered list for simplicity, or query all.
      // Let's do a quick separate fetch to get all categories if needed, or extract from response.
      // Easiest is extracting from full list, or just accumulating from this response.
      if (data && data.length > 0) {
        const uniqueCats = Array.from(new Set(data.map(t => t.category).filter(Boolean)));
        // Add to our category choices if they aren't already there
        setCategories(prev => {
          const combined = Array.from(new Set([...prev, ...uniqueCats]));
          return combined.sort();
        });
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to the backend server. Please make sure the server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch initial list of todos and refetch when filters change
  useEffect(() => {
    // Debounce search slightly to avoid excessive calls
    const handler = setTimeout(() => {
      fetchTodos();
    }, 300);

    return () => clearTimeout(handler);
  }, [search, statusFilter, priorityFilter, categoryFilter, sortBy, sortOrder]);

  // Initial load to grab categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch('/api/todos');
        if (res.ok) {
          const allTodos = await res.json();
          const uniqueCats = Array.from(new Set(allTodos.map(t => t.category).filter(Boolean)));
          setCategories(uniqueCats.sort());
        }
      } catch (e) {
        console.error('Failed to load initial categories:', e);
      }
    };
    loadCategories();
  }, []);

  // Handle task checkbox state toggling
  const handleToggleComplete = async (todo) => {
    try {
      const nextStatus = todo.status === 'completed' ? 'pending' : 'completed';
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      
      if (!response.ok) throw new Error('Failed to update task status.');
      
      // Update local state directly for responsive feedback
      setTodos(prev => prev.map(t => t.id === todo.id ? { ...t, status: nextStatus } : t));
    } catch (err) {
      alert(err.message);
      fetchTodos(); // rollback changes
    }
  };

  // Handle task deletion
  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete task.');
      
      // Update local state directly for responsive feedback
      setTodos(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      alert(err.message);
      fetchTodos();
    }
  };

  // Handle open modal for creation
  const handleOpenCreateForm = () => {
    setSelectedTodo(null);
    setIsFormOpen(true);
  };

  // Handle open modal for editing
  const handleOpenEditForm = (todo) => {
    setSelectedTodo(todo);
    setIsFormOpen(true);
  };

  // Handle submit from creation/edit form
  const handleFormSubmit = async (payload) => {
    try {
      let url = '/api/todos';
      let method = 'POST';

      if (selectedTodo) {
        url = `/api/todos/${selectedTodo.id}`;
        method = 'PUT';
      }

      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save task.');
      }

      setIsFormOpen(false);
      setSelectedTodo(null);
      fetchTodos(); // refetch database state
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="container">
      {/* Branded Header */}
      <Header />

      {/* Stats Widgets */}
      <Stats todos={todos} />

      {/* Control Panel (Search, Filters, Sort, Create) */}
      <div className="controls-panel">
        <div className="search-wrapper">
          <svg className="search-icon-svg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input 
            type="text" 
            className="search-input" 
            placeholder="Search tasks..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          {/* Status filter */}
          <select 
            className="select-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          {/* Priority filter */}
          <select 
            className="select-filter"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>

          {/* Category filter */}
          <select 
            className="select-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Sort selection */}
          <select 
            className="select-filter"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="createdAt">Date Created</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
            <option value="title">Alphabetical</option>
          </select>

          {/* Sort order toggler */}
          <button 
            className="btn btn-secondary"
            style={{ padding: '0.75rem 1rem' }}
            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            title={`Sort in ${sortOrder === 'asc' ? 'Descending' : 'Ascending'} order`}
          >
            {sortOrder === 'asc' ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <polyline points="19 12 12 19 5 12"></polyline>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="19" x2="12" y2="5"></line>
                <polyline points="5 12 12 5 19 12"></polyline>
              </svg>
            )}
          </button>

          {/* Create Task Action */}
          <button className="btn btn-primary" onClick={handleOpenCreateForm}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Create Task
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      {error ? (
        <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.05)' }}>
          <p style={{ color: '#ef4444', fontWeight: 600, fontSize: '1.1rem', marginBottom: '1rem' }}>{error}</p>
          <button className="btn btn-secondary" onClick={fetchTodos}>Retry Connection</button>
        </div>
      ) : loading && todos.length === 0 ? (
        <div className="loader-container">
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading your dashboard...</p>
        </div>
      ) : todos.length > 0 ? (
        <div className="todo-grid">
          {todos.map(todo => (
            <TodoCard 
              key={todo.id} 
              todo={todo} 
              onToggleComplete={handleToggleComplete} 
              onDelete={handleDelete} 
              onEdit={handleOpenEditForm}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <h3>No tasks found</h3>
          <p>Create a task or modify your filters to see your work checklist.</p>
          <button className="btn btn-primary" onClick={handleOpenCreateForm}>Get Started</button>
        </div>
      )}

      {/* Task Creation & Editing Modal Overlay */}
      {isFormOpen && (
        <TodoForm 
          todo={selectedTodo} 
          onSubmit={handleFormSubmit} 
          onClose={() => {
            setIsFormOpen(false);
            setSelectedTodo(null);
          }} 
        />
      )}
    </div>
  );
}

// Inject app into DOM root
const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
