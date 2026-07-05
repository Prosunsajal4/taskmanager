import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard">Task Manager</Link>
      </div>
      <div className="navbar-menu">
        <Link to="/dashboard" className="nav-link">Dashboard</Link>
        <Link to="/tasks" className="nav-link">Tasks</Link>
        <Link to="/teams" className="nav-link">Teams</Link>
        <Link to="/profile" className="nav-link">Profile</Link>
      </div>
      <div className="navbar-user">
        <span className="user-name">{user.name}</span>
        <span className="user-role">({user.role})</span>
        <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
      </div>
      <style>{`
        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 30px;
          background-color: #333;
          color: white;
        }
        .navbar-brand a {
          color: white;
          text-decoration: none;
          font-size: 1.5rem;
          font-weight: bold;
        }
        .navbar-menu {
          display: flex;
          gap: 20px;
        }
        .nav-link {
          color: white;
          text-decoration: none;
          padding: 5px 10px;
          border-radius: 5px;
          transition: background-color 0.3s;
        }
        .nav-link:hover {
          background-color: #555;
        }
        .navbar-user {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .user-name {
          font-weight: 500;
        }
        .user-role {
          color: #aaa;
          font-size: 0.9rem;
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
