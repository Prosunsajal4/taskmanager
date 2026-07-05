import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../services/api';

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: '',
    priority: '',
    dueDate: ''
  });

  useEffect(() => {
    fetchTask();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchTask = async () => {
    try {
      const response = await tasksAPI.getTask(id);
      setTask(response.data.task);
      setFormData({
        title: response.data.task.title,
        description: response.data.task.description,
        status: response.data.task.status,
        priority: response.data.task.priority,
        dueDate: response.data.task.dueDate.split('T')[0]
      });
    } catch (error) {
      console.error('Error fetching task:', error);
      navigate('/tasks');
    }
    setLoading(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await tasksAPI.updateTask(id, formData);
      setEditing(false);
      fetchTask();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await tasksAPI.updateStatus(id, newStatus);
      fetchTask();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    
    try {
      await tasksAPI.addComment(id, { text: comment });
      setComment('');
      fetchTask();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await tasksAPI.deleteComment(id, commentId);
        fetchTask();
      } catch (error) {
        console.error('Error deleting comment:', error);
      }
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksAPI.deleteTask(id);
        navigate('/tasks');
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!task) {
    return <div className="empty-state">Task not found</div>;
  }

  return (
    <div className="task-detail">
      <div className="task-detail-header">
        <button className="btn btn-secondary" onClick={() => navigate('/tasks')}>
          &larr; Back to Tasks
        </button>
        <div className="task-actions">
          <button className="btn btn-secondary" onClick={() => setEditing(!editing)}>
            {editing ? 'Cancel Edit' : 'Edit'}
          </button>
          <button className="btn btn-danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleUpdate} className="edit-form card">
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="review">Review</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="dueDate">Due Date</label>
            <input
              type="date"
              id="dueDate"
              name="dueDate"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Update Task
          </button>
        </form>
      ) : (
        <div className="task-content card">
          <h1>{task.title}</h1>
          <p className="task-description">{task.description}</p>
          
          <div className="task-meta">
            <div className="meta-item">
              <label>Status:</label>
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="review">Review</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="meta-item">
              <label>Priority:</label>
              <span className={`badge badge-${task.priority}`}>{task.priority}</span>
            </div>
            <div className="meta-item">
              <label>Due Date:</label>
              <span>{new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="task-info">
            {task.assignedTo && (
              <div className="info-item">
                <label>Assigned to:</label>
                <span>{task.assignedTo.name}</span>
              </div>
            )}
            {task.team && (
              <div className="info-item">
                <label>Team:</label>
                <span>{task.team.name}</span>
              </div>
            )}
            <div className="info-item">
              <label>Created by:</label>
              <span>{task.createdBy.name}</span>
            </div>
            {task.tags && task.tags.length > 0 && (
              <div className="info-item">
                <label>Tags:</label>
                <div className="tags">
                  {task.tags.map((tag, index) => (
                    <span key={index} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="comments-section card">
        <h2>Comments ({task.comments?.length || 0})</h2>
        
        <form onSubmit={handleAddComment} className="comment-form">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment..."
            required
          />
          <button type="submit" className="btn btn-primary">
            Add Comment
          </button>
        </form>

        <div className="comments-list">
          {task.comments?.length === 0 ? (
            <p className="no-comments">No comments yet</p>
          ) : (
            task.comments?.map((c) => (
              <div key={c._id} className="comment">
                <div className="comment-header">
                  <div className="comment-user">
                    <div className="avatar">
                      {c.user.name.charAt(0).toUpperCase()}
                    </div>
                    <span>{c.user.name}</span>
                  </div>
                  <span className="comment-date">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="comment-text">{c.text}</p>
                {(c.user._id === user.id || user.role === 'admin') && (
                  <button
                    className="btn-delete-comment"
                    onClick={() => handleDeleteComment(c._id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <style>{`
        .task-detail-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .task-actions {
          display: flex;
          gap: 10px;
        }
        .task-content h1 {
          margin-bottom: 15px;
        }
        .task-content .task-description {
          color: #666;
          margin-bottom: 20px;
          line-height: 1.6;
        }
        .task-meta {
          display: flex;
          gap: 30px;
          margin-bottom: 20px;
          padding: 15px;
          background: #f8f9fa;
          border-radius: 5px;
        }
        .meta-item {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .meta-item label {
          font-weight: 500;
          color: #666;
        }
        .meta-item select {
          padding: 5px 10px;
          border: 1px solid #ddd;
          border-radius: 3px;
        }
        .task-info {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
        }
        .info-item {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .info-item label {
          font-weight: 500;
          color: #666;
          font-size: 0.9rem;
        }
        .tags {
          display: flex;
          gap: 5px;
          flex-wrap: wrap;
        }
        .tag {
          background: #e9ecef;
          padding: 3px 8px;
          border-radius: 3px;
          font-size: 0.85rem;
        }
        .comments-section {
          margin-top: 20px;
        }
        .comments-section h2 {
          margin-bottom: 20px;
        }
        .comment-form {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }
        .comment-form textarea {
          flex: 1;
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 5px;
          resize: vertical;
          min-height: 80px;
        }
        .comments-list {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        .comment {
          padding: 15px;
          background: #f8f9fa;
          border-radius: 5px;
        }
        .comment-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }
        .comment-user {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .comment-date {
          color: #666;
          font-size: 0.85rem;
        }
        .comment-text {
          color: #333;
          line-height: 1.5;
        }
        .btn-delete-comment {
          background: none;
          border: none;
          color: #dc3545;
          cursor: pointer;
          font-size: 0.85rem;
          padding: 0;
          margin-top: 10px;
        }
        .no-comments {
          color: #666;
          text-align: center;
          padding: 20px;
        }
        .edit-form {
          max-width: 600px;
        }
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }
      `}</style>
    </div>
  );
};

export default TaskDetail;
