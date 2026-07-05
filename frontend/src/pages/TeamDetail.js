import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { teamsAPI, tasksAPI } from '../services/api';

const TeamDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('member');
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    fetchTeamData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchTeamData = async () => {
    try {
      const [teamRes, tasksRes] = await Promise.all([
        teamsAPI.getTeam(id),
        tasksAPI.getTasks({ team: id })
      ]);
      
      setTeam(teamRes.data.team);
      setTasks(tasksRes.data.tasks);
      setFormData({
        name: teamRes.data.team.name,
        description: teamRes.data.team.description || ''
      });
    } catch (error) {
      console.error('Error fetching team:', error);
      navigate('/teams');
    }
    setLoading(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await teamsAPI.updateTeam(id, formData);
      setEditing(false);
      fetchTeamData();
    } catch (error) {
      console.error('Error updating team:', error);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      await teamsAPI.addMember(id, { email: memberEmail, role: memberRole });
      setMemberEmail('');
      setMemberRole('member');
      setShowAddMember(false);
      fetchTeamData();
    } catch (error) {
      console.error('Error adding member:', error);
      alert(error.response?.data?.message || 'Error adding member');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      try {
        await teamsAPI.removeMember(id, userId);
        fetchTeamData();
      } catch (error) {
        console.error('Error removing member:', error);
      }
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this team?')) {
      try {
        await teamsAPI.deleteTeam(id);
        navigate('/teams');
      } catch (error) {
        console.error('Error deleting team:', error);
      }
    }
  };

  const isOwner = team?.owner._id === user.id;
  const isManager = team?.members.some(
    m => m.user._id === user.id && m.role === 'manager'
  );

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!team) {
    return <div className="empty-state">Team not found</div>;
  }

  return (
    <div className="team-detail">
      <div className="team-detail-header">
        <button className="btn btn-secondary" onClick={() => navigate('/teams')}>
          &larr; Back to Teams
        </button>
        <div className="team-actions">
          {(isOwner || isManager) && (
            <>
              <button className="btn btn-secondary" onClick={() => setEditing(!editing)}>
                {editing ? 'Cancel Edit' : 'Edit'}
              </button>
              <button className="btn btn-primary" onClick={() => setShowAddMember(true)}>
                Add Member
              </button>
            </>
          )}
          {isOwner && (
            <button className="btn btn-danger" onClick={handleDelete}>
              Delete Team
            </button>
          )}
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleUpdate} className="edit-form card">
          <div className="form-group">
            <label htmlFor="name">Team Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Update Team
          </button>
        </form>
      ) : (
        <div className="team-content card">
          <h1>{team.name}</h1>
          {team.description && (
            <p className="team-description">{team.description}</p>
          )}
          <div className="team-info">
            <p>Owner: {team.owner.name}</p>
            <p>Created: {new Date(team.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
      )}

      <div className="team-sections">
        <div className="section members-section card">
          <h2>Members ({team.members.length})</h2>
          <div className="members-list">
            {team.members.map(member => (
              <div key={member.user._id} className="member-item">
                <div className="member-info">
                  <div className="avatar">
                    {member.user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="member-details">
                    <span className="member-name">{member.user.name}</span>
                    <span className="member-email">{member.user.email}</span>
                  </div>
                </div>
                <div className="member-actions">
                  <span className={`role-badge ${member.role}`}>{member.role}</span>
                  {(isOwner || (isManager && member.user._id !== user.id)) && (
                    <button
                      className="btn-remove"
                      onClick={() => handleRemoveMember(member.user._id)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="section tasks-section card">
          <div className="section-header">
            <h2>Team Tasks ({tasks.length})</h2>
            <Link to="/tasks" className="btn btn-primary">View All Tasks</Link>
          </div>
          {tasks.length === 0 ? (
            <p className="no-tasks">No tasks assigned to this team yet</p>
          ) : (
            <div className="tasks-list">
              {tasks.slice(0, 5).map(task => (
                <Link to={`/tasks/${task._id}`} key={task._id} className="task-item">
                  <div className="task-info">
                    <h4>{task.title}</h4>
                    <p>{task.description.substring(0, 50)}...</p>
                  </div>
                  <div className="task-meta">
                    <span className={`badge badge-${task.status}`}>{task.status}</span>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {showAddMember && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Add Member</h2>
              <button className="modal-close" onClick={() => setShowAddMember(false)}>&times;</button>
            </div>
            <form onSubmit={handleAddMember}>
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  required
                  placeholder="Enter user's email"
                />
              </div>
              <div className="form-group">
                <label htmlFor="role">Role</label>
                <select
                  id="role"
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                >
                  <option value="member">Member</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddMember(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .team-detail-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .team-actions {
          display: flex;
          gap: 10px;
        }
        .team-content h1 {
          margin-bottom: 15px;
        }
        .team-description {
          color: #666;
          margin-bottom: 15px;
        }
        .team-info {
          font-size: 0.9rem;
          color: #666;
        }
        .team-info p {
          margin-bottom: 5px;
        }
        .team-sections {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-top: 20px;
        }
        .section h2 {
          margin-bottom: 20px;
        }
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .members-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .member-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px;
          background: #f8f9fa;
          border-radius: 5px;
        }
        .member-info {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .member-details {
          display: flex;
          flex-direction: column;
        }
        .member-name {
          font-weight: 500;
        }
        .member-email {
          font-size: 0.85rem;
          color: #666;
        }
        .member-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .role-badge {
          padding: 3px 8px;
          border-radius: 3px;
          font-size: 0.75rem;
          text-transform: capitalize;
        }
        .role-badge.member {
          background: #e9ecef;
          color: #666;
        }
        .role-badge.manager {
          background: #007bff;
          color: white;
        }
        .btn-remove {
          background: none;
          border: none;
          color: #dc3545;
          cursor: pointer;
          font-size: 0.85rem;
        }
        .tasks-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .task-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px;
          background: #f8f9fa;
          border-radius: 5px;
          text-decoration: none;
          color: inherit;
          transition: background-color 0.3s;
        }
        .task-item:hover {
          background: #e9ecef;
        }
        .task-info h4 {
          margin-bottom: 5px;
        }
        .task-info p {
          color: #666;
          font-size: 0.9rem;
        }
        .task-meta {
          display: flex;
          gap: 10px;
        }
        .no-tasks {
          color: #666;
          text-align: center;
          padding: 20px;
        }
        .edit-form {
          max-width: 500px;
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 20px;
        }
        @media (max-width: 768px) {
          .team-sections {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default TeamDetail;
