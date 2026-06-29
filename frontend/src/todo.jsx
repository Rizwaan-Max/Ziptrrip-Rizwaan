import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import Header from './components/Header';
import SubtaskList from './components/SubtaskList';
import TodoForm from './components/TodoForm';
import './styles.css';

function TodoDetail() {
  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // Inline notes editing states
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [tempNotes, setTempNotes] = useState('');

  // Extract todo ID from URL query parameters (?id=UUID)
  const getTodoId = () => {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
  };

  const todoId = getTodoId();

  // Fetch the todo item by ID
  const fetchTodo = async () => {
    if (!todoId) {
      setError('No task ID was specified in the URL query.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/todos/${todoId}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('This task could not be found. It may have been deleted.');
        }
        throw new Error('Failed to retrieve task details.');
      }
      const data = await response.json();
      setTodo(data);
      setTempNotes(data.notes || '');
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodo();
  }, [todoId]);

  // Handle checking/unchecking a subtask from the checklist
  const handleToggleSubtask = async (subtaskId) => {
    if (!todo) return;

    try {
      const updatedSubtasks = todo.subtasks.map(sub => 
        sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
      );

      // Check if all subtasks are now completed. If so, offer to change status or automatically update status
      let nextStatus = todo.status;
      const allCompleted = updatedSubtasks.length > 0 && updatedSubtasks.every(s => s.completed);
      if (allCompleted && todo.status !== 'completed') {
        nextStatus = 'completed';
      } else if (!allCompleted && todo.status === 'completed') {
        nextStatus = 'in-progress';
      }

      const response = await fetch(`/api/todos/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          subtasks: updatedSubtasks,
          status: nextStatus 
        })
      });

      if (!response.ok) throw new Error('Failed to update checklist item.');
      
      const data = await response.json();
      setTodo(data);
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle saving the custom notes inline
  const handleSaveNotes = async () => {
    if (!todo) return;

    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: tempNotes })
      });

      if (!response.ok) throw new Error('Failed to save notes.');
      
      const data = await response.json();
      setTodo(data);
      setIsEditingNotes(false);
    } catch (err) {
      alert(err.message);
    }
  };

  // Handle task deletion from detail view
  const handleDeleteTask = async () => {
    if (!todo) return;

    if (confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
      try {
        const response = await fetch(`/api/todos/${todo.id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete task.');
        
        alert('Task deleted successfully.');
        window.location.href = '/index.html'; // redirect back to dashboard
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // Handle form editing submit
  const handleFormSubmit = async (payload) => {
    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update task.');
      }

      setIsFormOpen(false);
      fetchTodo(); // reload updated details
    } catch (err) {
      alert(err.message);
    }
  };

  // Compute countdown/days for the detail page sidebar
  const getDueDetails = () => {
    if (!todo?.dueDate || todo.status === 'completed') return null;
    const now = new Date();
    const due = new Date(todo.dueDate);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
    
    const diffTime = dueDay - today;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: `Overdue by ${Math.abs(diffDays)} ${Math.abs(diffDays) === 1 ? 'day' : 'days'}`, className: 'overdue' };
    } else if (diffDays === 0) {
      return { text: 'Due Today', className: 'due-soon' };
    } else if (diffDays === 1) {
      return { text: 'Due Tomorrow', className: 'due-soon' };
    } else {
      return { text: `Due in ${diffDays} days`, className: '' };
    }
  };

  const dueDetails = getDueDetails();

  return (
    <div className="container">
      {/* Navbar with back button */}
      <Header showBackBtn={true} />

      {loading ? (
        <div className="loader-container">
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading task details...</p>
        </div>
      ) : error ? (
        <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.05)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h3 style={{ marginBottom: '0.75rem', color: '#ef4444' }}>Task Retrieval Error</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error}</p>
          <a href="/index.html" className="btn btn-primary">Return to Dashboard</a>
        </div>
      ) : todo ? (
        <div className="detail-layout">
          {/* Main Content Column */}
          <div className="detail-main">
            <div className="glass-card">
              <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                <h1 style={{ fontSize: '2rem', lineHeight: '1.2', flex: 1 }}>{todo.title}</h1>
                <span className={`status-dot status-dot-${todo.status}`} title={`Status: ${todo.status}`}></span>
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', fontWeight: 600 }}>Description</h3>
                <p style={{ fontSize: '1.05rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                  {todo.description || 'No description provided for this task.'}
                </p>
              </div>

              {/* Subtasks Checklist section */}
              <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.75rem', fontWeight: 600 }}>
                  Subtasks Checklist ({todo.subtasks.filter(s => s.completed).length}/{todo.subtasks.length})
                </h3>
                <SubtaskList subtasks={todo.subtasks} onToggleSubtask={handleToggleSubtask} />
              </div>
            </div>

            {/* Custom Notes Section */}
            <div className="glass-card">
              <div className="flex-between" style={{ marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Private Annotations & Notes</h3>
                
                {!isEditingNotes ? (
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                    onClick={() => {
                      setTempNotes(todo.notes || '');
                      setIsEditingNotes(true);
                    }}
                  >
                    Edit Notes
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                      onClick={() => setIsEditingNotes(false)}
                    >
                      Cancel
                    </button>
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                      onClick={handleSaveNotes}
                    >
                      Save
                    </button>
                  </div>
                )}
              </div>

              {isEditingNotes ? (
                <textarea
                  className="form-input"
                  rows="5"
                  value={tempNotes}
                  onChange={(e) => setTempNotes(e.target.value)}
                  placeholder="Add private annotations, reference links, phone numbers..."
                  style={{ width: '100%', resize: 'vertical' }}
                />
              ) : (
                <div className="notes-container">
                  {todo.notes ? (
                    <div className="notes-display">{todo.notes}</div>
                  ) : (
                    <div className="notes-display notes-placeholder">
                      No custom notes added to this task yet. Click "Edit Notes" to write some.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Metadata Column */}
          <div className="detail-sidebar">
            <div className="glass-card meta-info-card">
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                Task Metadata
              </h3>

              <div className="meta-item">
                <span className="meta-label">Category</span>
                <span className="meta-value" style={{ display: 'inline-flex' }}>
                  <span className="badge badge-category" style={{ fontSize: '0.85rem' }}>{todo.category}</span>
                </span>
              </div>

              <div className="meta-item">
                <span className="meta-label">Priority Level</span>
                <span className="meta-value">
                  <span className={`badge badge-priority-${todo.priority}`} style={{ fontSize: '0.85rem' }}>
                    {todo.priority}
                  </span>
                </span>
              </div>

              <div className="meta-item">
                <span className="meta-label">Task Status</span>
                <span className="meta-value">
                  <span className={`badge badge-status-${todo.status}`} style={{ fontSize: '0.85rem' }}>
                    {todo.status.replace('-', ' ')}
                  </span>
                </span>
              </div>

              <div className="meta-item">
                <span className="meta-label">Due Date</span>
                <span className="meta-value" style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <span>
                    {todo.dueDate ? new Date(todo.dueDate).toLocaleDateString(undefined, {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 'No due date set'}
                  </span>
                  {dueDetails && (
                    <span className={`due-indicator ${dueDetails.className}`} style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      ({dueDetails.text})
                    </span>
                  )}
                </span>
              </div>

              <div className="meta-item">
                <span className="meta-label">Created On</span>
                <span className="meta-value" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {new Date(todo.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="meta-item">
                <span className="meta-label">Last Updated</span>
                <span className="meta-value" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {new Date(todo.updatedAt).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Actions</h3>
              
              <button className="btn btn-primary" onClick={() => setIsFormOpen(true)} style={{ width: '100%' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                Edit Task Details
              </button>

              <button className="btn btn-secondary btn-danger" onClick={handleDeleteTask} style={{ width: '100%' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
                Delete Task
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Editing Modal Overlay */}
      {isFormOpen && todo && (
        <TodoForm 
          todo={todo} 
          onSubmit={handleFormSubmit} 
          onClose={() => setIsFormOpen(false)} 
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
      <TodoDetail />
    </React.StrictMode>
  );
}
