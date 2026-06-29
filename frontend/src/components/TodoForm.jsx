import React, { useState, useEffect } from 'react';

export default function TodoForm({ todo = null, onSubmit, onClose }) {
  const isEditing = !!todo;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('pending');
  const [category, setCategory] = useState('Work');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  
  // Subtasks building state
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Pre-populate fields if editing an existing todo
  useEffect(() => {
    if (todo) {
      setTitle(todo.title || '');
      setDescription(todo.description || '');
      setPriority(todo.priority || 'medium');
      setStatus(todo.status || 'pending');
      setCategory(todo.category || 'General');
      
      // Parse ISO dueDate to YYYY-MM-DD for date input
      if (todo.dueDate) {
        setDueDate(todo.dueDate.split('T')[0]);
      } else {
        setDueDate('');
      }

      setNotes(todo.notes || '');
      setSubtasks(todo.subtasks || []);
    } else {
      // Clear fields for fresh creation
      setTitle('');
      setDescription('');
      setPriority('medium');
      setStatus('pending');
      setCategory('Work');
      setDueDate('');
      setNotes('');
      setSubtasks([]);
    }
  }, [todo]);

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    
    const newSub = {
      id: `s-temp-${Date.now()}-${subtasks.length}`,
      title: newSubtaskTitle.trim(),
      completed: false
    };

    setSubtasks([...subtasks, newSub]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (idToRemove) => {
    setSubtasks(subtasks.filter(s => s.id !== idToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Title is required!');
      return;
    }

    const payload = {
      title,
      description,
      priority,
      category,
      // If dueDate is set, format to ISO string, else null
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      notes,
      subtasks
    };

    if (isEditing) {
      payload.status = status;
    }

    onSubmit(payload);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{isEditing ? 'Edit Task' : 'Create New Task'}</h3>
          <button className="modal-close-btn" onClick={onClose}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            
            {/* Title field */}
            <div className="form-group">
              <label className="form-label">Task Title *</label>
              <input 
                type="text" 
                className="form-input" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="e.g. Complete financial audit"
                required 
                maxLength={80}
              />
            </div>

            {/* Description field */}
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea 
                className="form-input" 
                rows="3" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Provide a brief summary of the task objectives..."
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Grid for priority & status */}
            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select 
                  className="select-filter" 
                  style={{ width: '100%' }}
                  value={priority} 
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>

              {isEditing ? (
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select 
                    className="select-filter" 
                    style={{ width: '100%' }}
                    value={status} 
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={category} 
                    onChange={(e) => setCategory(e.target.value)} 
                    placeholder="Work, Personal, etc." 
                    list="category-suggestions"
                  />
                  <datalist id="category-suggestions">
                    <option value="Work" />
                    <option value="Personal" />
                    <option value="Shopping" />
                    <option value="Health" />
                    <option value="Finance" />
                  </datalist>
                </div>
              )}
            </div>

            {/* Category / Due Date grid (only for editing since category is already shown above) */}
            <div className="form-row-2">
              {isEditing && (
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={category} 
                    onChange={(e) => setCategory(e.target.value)} 
                    placeholder="Work, Personal, etc." 
                    list="category-suggestions"
                  />
                </div>
              )}

              <div className="form-group" style={{ gridColumn: !isEditing ? 'span 2' : 'span 1' }}>
                <label className="form-label">Due Date</label>
                <input 
                  type="date" 
                  className="form-input" 
                  value={dueDate} 
                  onChange={(e) => setDueDate(e.target.value)} 
                />
              </div>
            </div>

            {/* Subtasks checklist builder */}
            <div className="form-group">
              <label className="form-label">Subtasks Checklist ({subtasks.length})</label>
              <div className="subtasks-editor-section">
                <div className="subtasks-editor-input-row">
                  <input 
                    type="text" 
                    className="form-input" 
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    placeholder="Add a checklist item..."
                    onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask(e)}
                  />
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    style={{ padding: '0 1rem' }}
                    onClick={handleAddSubtask}
                  >
                    Add
                  </button>
                </div>

                {subtasks.length > 0 ? (
                  <div className="subtasks-editor-list">
                    {subtasks.map((sub, index) => (
                      <div key={sub.id || index} className="subtask-editor-item">
                        <span>{sub.title}</span>
                        <button 
                          type="button" 
                          className="btn btn-secondary btn-danger" 
                          style={{ padding: '0.2rem 0.4rem', border: 'none', background: 'transparent' }}
                          onClick={() => handleRemoveSubtask(sub.id)}
                          title="Remove item"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0.5rem 0' }}>
                    No checklist items yet.
                  </div>
                )}
              </div>
            </div>

            {/* Notes field */}
            <div className="form-group">
              <label className="form-label">Custom Notes</label>
              <textarea 
                className="form-input" 
                rows="3" 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)} 
                placeholder="Add private annotations, URLs, or notes..."
                style={{ resize: 'vertical' }}
              />
            </div>

          </div>

          <div className="form-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
