import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI, teamsAPI } from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    overdueTasks: 0
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tasksRes, teamsRes] = await Promise.all([
          tasksAPI.getTasks(),
          teamsAPI.getTeams()
        ]);
        
        const tasks = tasksRes.data.tasks;
        const now = new Date();
        
        setStats({
          totalTasks: tasks.length,
          completedTasks: tasks.filter(t => t.status === 'completed').length,
          inProgressTasks: tasks.filter(t => t.status === 'in-progress').length,
          overdueTasks: tasks.filter(t => new Date(t.dueDate) < now && t.status !== 'completed').length
        });
        
        setRecentTasks(tasks.slice(0, 5));
        setTeams(teamsRes.data.teams.slice(0, 3));
      } catch (error) {
        console.error('Error fetching data:', error);
      }
      setLoading(false);
    };
    
    fetchData();
  }, []);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Welcome back, {user.name}!</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.totalTasks}</h3>
          <p>Total Tasks</p>
        </div>
        <div className="stat-card">
          <h3>{stats.completedTasks}</h3>
          <p>Completed</p>
        </div>
        <div className="stat-card">
          <h3>{stats.inProgressTasks}</h3>
          <p>In Progress</p>
        </div>
        <div className="stat-card">
          <h3>{stats.overdueTasks}</h3>
          <p>Overdue</p>
        </div>
      </div>
      
      <div className="dashboard-sections">
        <div className="section">
          <div className="section-header">
            <h2>Recent Tasks</h2>
            <Link to="/tasks" className="btn btn-secondary">View All</Link>
          </div>
          {recentTasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks yet. Create your first task!</p>
            </div>
          ) : (
            <div className="task-list">
              {recentTasks.map(task => (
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
        
        <div className="section">
          <div className="section-header">
            <h2>Your Teams</h2>
            <Link to="/teams" className="btn btn-secondary">View All</Link>
          </div>
          {teams.length === 0 ? (
            <div className="empty-state">
              <p>No teams yet. Create or join a team!</p>
            </div>
          ) : (
            <div className="team-list">
              {teams.map(team => (
                <Link to={`/teams/${team._id}`} key={team._id} className="team-item">
                  <h4>{team.name}</h4>
                  <p>{team.members.length} members</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        .dashboard h1 {
          margin-bottom: 30px;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 40px;
        }
        .stat-card {
          background: white;
          padding: 20px;
          border-radius: 8px;
          text-align: center;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .stat-card h3 {
          font-size: 2rem;
          color: #007bff;
          margin-bottom: 5px;
        }
        .stat-card p {
          color: #666;
        }
        .dashboard-sections {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 30px;
        }
        .section {
          background: white;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .task-list, .team-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .task-item, .team-item {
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
        .task-item:hover, .team-item:hover {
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
        .team-item h4 {
          margin-bottom: 5px;
        }
        .team-item p {
          color: #666;
          font-size: 0.9rem;
        }
        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .dashboard-sections {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
