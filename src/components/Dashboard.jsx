import React, { useState, useEffect } from 'react';
import { getAllData, filterIncidentsByRole } from '../utils/sheetsAPI';
import IncidentTable from './IncidentTable';
import StatsCard from './StatsCard';
import '../styles/Dashboard.css';

const Dashboard = ({ userData, onLogout }) => {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const { incidents: allIncidents } = await getAllData();
      const filtered = filterIncidentsByRole(allIncidents, userData);
      setIncidents(filtered);
      setLastUpdated(new Date().toLocaleTimeString());
      setError('');
    } catch (err) {
      setError('Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const stats = {
    total: incidents.length,
    pending: incidents.filter(i => i.Status === 'Pending').length,
    critical: incidents.filter(i => i.Priority === 'Critical').length,
    resolved: incidents.filter(i => i.Status === 'Resolved').length,
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>🛡 Incident Management</h1>
          <span className="header-sub">Security Operations Dashboard</span>
        </div>
        <div className="header-right">
          <div className="user-info">
            <span className="user-name">{userData.username}</span>
            <span className="user-role">{userData.role}</span>
          </div>
          {lastUpdated && <span className="last-updated">Updated: {lastUpdated}</span>}
          <button onClick={loadData} className="btn-refresh" disabled={loading}>
            {loading ? '...' : '↻ Refresh'}
          </button>
          <button onClick={onLogout} className="btn-logout">Logout</button>
        </div>
      </header>
      {error && <div className="error-banner">{error}</div>}
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading incidents from Google Sheets...</p>
        </div>
      ) : (
        <main className="dashboard-main">
          <div className="stats-grid">
            <StatsCard title="Total Incidents" value={stats.total} icon="📋" color="#1e3a5f" />
            <StatsCard title="Pending" value={stats.pending} icon="🔴" color="#dc2626" />
            <StatsCard title="Critical Priority" value={stats.critical} icon="⚠️" color="#ea580c" />
            <StatsCard title="Resolved" value={stats.resolved} icon="✅" color="#16a34a" />
          </div>
          <div className="table-section">
            <h2>Incidents {userData.role !== 'Admin' && `— ${userData.region} Region`}</h2>
            <IncidentTable incidents={incidents} />
          </div>
        </main>
      )}
    </div>
  );
};

export default Dashboard;
