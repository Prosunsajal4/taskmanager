import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { teamsAPI } from '../services/api';

const Teams = () => {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await teamsAPI.getTeams();
      setTeams(response.data.teams);
    } catch (error) {
      console.error('Error fetching teams:', error);
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTeam) {
        await teamsAPI.updateTeam(editingTeam._id, formData);
      } else {
        await teamsAPI.createTeam(formData);
      }
      
      setShowModal(false);
      setEditingTeam(null);
      resetForm();
      fetchTeams();
    } catch (error) {
      console.error('Error saving team:', error);
    }
  };

  const handleEdit = (team) => {
    setEditingTeam(team);
    setFormData({
      name: team.name,
      description: team.description || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (teamId) => {
    if (window.confirm('Are you sure you want to delete this team?')) {
      try {
        await teamsAPI.deleteTeam(teamId);
        fetchTeams();
      } catch (error) {
        console.error('Error deleting team:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: ''
    });
  };

  const openCreateModal = () => {
    setEditingTeam(null);
    resetForm();
    setShowModal(true);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="teams-page">
      <div className="page-header">
        <h1>Teams</h1>
        <button className="btn btn-primary" onClick={openCreateModal}>
          Create Team
        </button>
      </div>

      {teams.length === 0 ? (
        <div className="empty-state">
          <h3>No teams found</h3>
          <p>Create your first team to start collaborating!</p>
        </div>
      ) : (
        <div className="teams-grid">
          {teams.map(team => (
            <div key={team._id} className="team-card">
              <div className="team-header">
                <Link to={`/teams/${team._id}`} className="team-name">
                  {team.name}
                </Link>
                <div className="team-actions">
                  {team.owner._id === user.id && (
                    <>
                      <button onClick={() => handleEdit(team)} className="btn-icon">Edit</button>
                      <button onClick={() => handleDelete(team._id)} className="btn-icon btn-danger">Delete</button>
                    </>
                  )}
                </div>
              </div>
              {team.description && (
                <p className="team-description">{team.description}</p>
              )}
              <div className="team-info">
                <p>{team.members.length} members</p>
                <p>Owner: {team.owner.name}</p>
              </div>
              <div className="team-members">
                <label>Members:</label>
                <div className="members-list">
                  {team.members.slice(0, 5).map(member => (
                    <div key={member.user._id} className="member-avatar" title={member.user.name}>
                      {member.user.name.charAt(0).toUpperCase()}
                    </div>
                  ))}
                  {team.members.length > 5 && (
                    <div className="member-avatar more">+{team.members.length - 5}</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingTeam ? 'Edit Team' : 'Create Team'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Team Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="description">Description (Optional)</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTeam ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }
        .teams-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 20px;
        }
        .team-card {
          background: white;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .team-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 10px;
        }
        .team-name {
          font-size: 1.2rem;
          font-weight: 600;
          color: #333;
          text-decoration: none;
        }
        .team-name:hover {
          color: #007bff;
        }
        .team-actions {
          display: flex;
          gap: 5px;
        }
        .btn-icon {
          background: none;
          border: none;
          padding: 5px 10px;
          cursor: pointer;
          font-size: 0.85rem;
          border-radius: 3px;
        }
        .btn-icon:hover {
          background: #f0f0f0;
        }
        .btn-icon.btn-danger {
          color: #dc3545;
        }
        .team-description {
          color: #666;
          margin-bottom: 15px;
          font-size: 0.9rem;
        }
        .team-info {
          font-size: 0.9rem;
          color: #666;
          margin-bottom: 15px;
        }
        .team-info p {
          margin-bottom: 5px;
        }
        .team-members {
          padding-top: 15px;
          border-top: 1px solid #eee;
        }
        .team-members label {
          font-size: 0.85rem;
          color: #666;
          display: block;
          margin-bottom: 10px;
        }
        .members-list {
          display: flex;
          gap: 5px;
        }
        .member-avatar {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          background: #007bff;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;
          font-weight: 500;
        }
        .member-avatar.more {
          background: #6c757d;
          font-size: 0.75rem;
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 20px;
        }
      `}</style>
    </div>
  );
};

export default Teams;
