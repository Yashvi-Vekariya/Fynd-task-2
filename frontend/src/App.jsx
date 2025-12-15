import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import './index.css';

function App() {
  return (
    <Router>
      <div className="app">
        <nav className="nav">
          <div className="nav-content">
            <div className="nav-logo">⭐ AI Feedback System</div>
            <div className="nav-links">
              <Link to="/" className="nav-link">User Dashboard</Link>
              <Link to="/admin" className="nav-link">Admin Dashboard</Link>
            </div>
          </div>
        </nav>
        
        <Routes>
          <Route path="/" element={<UserDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
