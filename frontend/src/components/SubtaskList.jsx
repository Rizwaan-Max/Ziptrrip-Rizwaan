import React from 'react';

export default function SubtaskList({ subtasks = [], onToggleSubtask }) {
  if (subtasks.length === 0) {
    return (
      <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
        No subtasks checklist configured for this task.
      </div>
    );
  }

  return (
    <div className="checklist-list">
      {subtasks.map((subtask) => {
        const isSubCompleted = !!subtask.completed;
        return (
          <div 
            key={subtask.id} 
            className={`checklist-item ${isSubCompleted ? 'completed' : ''}`}
            onClick={() => onToggleSubtask(subtask.id)}
          >
            <div className={`custom-checkbox ${isSubCompleted ? 'completed' : ''}`} style={{ width: '18px', height: '18px' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ width: '10px', height: '10px' }}>
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <span className={`checklist-label ${isSubCompleted ? 'completed' : ''}`}>
              {subtask.title}
            </span>
          </div>
        );
      })}
    </div>
  );
}
