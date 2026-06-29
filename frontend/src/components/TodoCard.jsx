import React from 'react';

export default function TodoCard({ todo, onToggleComplete, onDelete, onEdit }) {
  const { id, title, description, priority, category, dueDate, status, subtasks } = todo;

  // Calculate subtask progress
  const totalSubtasks = subtasks.length;
  const completedSubtasks = subtasks.filter(s => s.completed).length;
  const subtaskProgress = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  // Compute due date messaging
  const getDueDetails = () => {
    if (!dueDate || status === 'completed') return null;
    const now = new Date();
    const due = new Date(dueDate);
    
    // Set hours to 0 to compare days accurately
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
  const isCompleted = status === 'completed';

  return (
    <div className={`glass-card todo-card ${isCompleted ? 'completed' : ''}`}>
      {/* Upper header row */}
      <div className="todo-card-header">
        <button 
          className={`custom-checkbox ${isCompleted ? 'completed' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete(todo);
          }}
          title={isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </button>

        <a href={`/todo.html?id=${id}`} className={`todo-card-title ${isCompleted ? 'completed' : ''}`} style={{ textDecoration: 'none', marginLeft: '0.75rem' }}>
          {title}
        </a>
      </div>

      {/* Badges row */}
      <div className="badge-row">
        <span className={`badge badge-priority-${priority}`}>
          {priority} priority
        </span>
        <span className="badge badge-category">
          {category}
        </span>
        <span className={`badge badge-status-${status}`}>
          {status.replace('-', ' ')}
        </span>
      </div>

      {/* Description text */}
      <p className={`todo-card-desc ${isCompleted ? 'completed' : ''}`}>
        {description || 'No description provided.'}
      </p>

      {/* Subtasks Progress */}
      {totalSubtasks > 0 && (
        <div className="subtasks-summary">
          <div className="subtasks-summary-header">
            <span>Subtasks Checklist</span>
            <span>{completedSubtasks}/{totalSubtasks} ({subtaskProgress}%)</span>
          </div>
          <div className="progress-track">
            <div 
              className={`progress-fill ${isCompleted || subtaskProgress === 100 ? 'completed' : ''}`} 
              style={{ width: `${subtaskProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Footer metadata & buttons */}
      <div className="todo-card-footer">
        {dueDate ? (
          <div className={`due-indicator ${dueDetails?.className || ''}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>{dueDetails ? dueDetails.text : new Date(dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
          </div>
        ) : (
          <div className="due-indicator">
            <span>No due date</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem' }}
            onClick={(e) => {
              e.preventDefault();
              onEdit(todo);
            }}
            title="Edit Task"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          
          <a 
            href={`/todo.html?id=${id}`} 
            className="btn btn-secondary"
            style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem' }}
            title="View Details"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </a>

          <button 
            className="btn btn-secondary btn-danger" 
            style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}
            onClick={(e) => {
              e.preventDefault();
              if (confirm('Are you sure you want to delete this task?')) {
                onDelete(id);
              }
            }}
            title="Delete Task"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
