import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

function Layout({ children, darkMode, toggleDarkMode }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isNavCollapsed, setIsNavCollapsed] = useState(true);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
      toast.success('Logged out successfully!');
    } catch (error) {
      toast.error('Failed to log out');
    }
  };

  const toggleNavbar = () => {
    setIsNavCollapsed(!isNavCollapsed);
  };

  const navigationItems = [
    { path: '/', label: 'Home', icon: 'bi-house' },
    { path: '/create', label: 'Write', icon: 'bi-pencil-square', authRequired: true },
    { path: '/profile', label: 'Profile', icon: 'bi-person', authRequired: true }
  ];

  const filteredNavItems = navigationItems.filter(item => 
    !item.authRequired || currentUser
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Navigation */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary sticky-top shadow-sm">
        <div className="container">
          <Link className="navbar-brand fw-bold fs-4" to="/">
            <i className="bi bi-journal-text me-2"></i>
            BlogHub
          </Link>
          
          <button
            className="navbar-toggler"
            type="button"
            onClick={toggleNavbar}
            aria-expanded={!isNavCollapsed}
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className={`collapse navbar-collapse ${!isNavCollapsed ? 'show' : ''}`}>
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              {filteredNavItems.map((item) => (
                <li key={item.path} className="nav-item">
                  <Link
                    className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
                    to={item.path}
                    onClick={() => setIsNavCollapsed(true)}
                  >
                    <i className={`${item.icon} me-1`}></i>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            
            <div className="d-flex align-items-center">
              {/* Dark Mode Toggle */}
              <button
                className="btn btn-outline-light me-3"
                onClick={toggleDarkMode}
                title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                <i className={`bi ${darkMode ? 'bi-sun' : 'bi-moon'}`}></i>
              </button>
              
              {currentUser ? (
                <div className="dropdown">
                  <button
                    className="btn btn-outline-light dropdown-toggle d-flex align-items-center"
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    {currentUser.photoURL ? (
                      <img
                        src={currentUser.photoURL}
                        alt={currentUser.displayName}
                        className="avatar avatar-sm me-2"
                      />
                    ) : (
                      <div className="avatar avatar-sm me-2">
                        {currentUser.displayName?.charAt(0) || currentUser.email?.charAt(0)}
                      </div>
                    )}
                    <span className="d-none d-md-inline">
                      {currentUser.displayName || 'User'}
                    </span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <h6 className="dropdown-header">
                        {currentUser.displayName || currentUser.email}
                      </h6>
                    </li>
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <Link className="dropdown-item" to="/profile">
                        <i className="bi bi-person me-2"></i>
                        Profile
                      </Link>
                    </li>
                    <li>
                      <button className="dropdown-item" onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right me-2"></i>
                        Logout
                      </button>
                    </li>
                  </ul>
                </div>
              ) : (
                <div className="d-flex gap-2">
                  <Link className="btn btn-outline-light" to="/login">
                    Login
                  </Link>
                  <Link className="btn btn-light text-primary fw-semibold" to="/signup">
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow-1">
        <div className="container py-4">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-light text-center py-4 mt-auto">
        <div className="container">
          <p className="mb-0 text-muted">
            © 2025 BlogHub. Made with <i className="bi bi-heart-fill text-danger"></i> using React & Firebase.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
