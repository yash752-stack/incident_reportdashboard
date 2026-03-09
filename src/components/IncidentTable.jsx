import React, { useState } from 'react';
import '../styles/IncidentTable.css';

const IncidentTable = ({ incidents }) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');

  const filtered = incidents.filter(inc => {
    const matchSearch = Object.values(inc).some(v =>
      String(v).toLowerCase().includes(search.toLowerCase())
    );
    const matchStatus = filterStatus === 'All' || inc.Status === filterStatus;
    const matchPriority = filterPriority === 'All' || inc.Priority === filterPriority;
    return matchSearch && matchStatus && matchPriority;
  });

  const getPriorityClass = (priority) => {
    switch(priority) {
      case 'Critical': return 'badge-critical';
      case 'High': return 'badge-high';
      case 'Medium': return 'badge-medium';
      case 'Low': return 'badge-low';
      default: return 'badge-default';
    }
  };

  const getStatusClass = (status) => {
    switch(status) {
      case 'Pending': return 'status-open';
      case 'Reviewed': return 'status-progress';
      case 'Resolved': return 'status-resolved';
      default: return '';
    }
  };

  return (
    <div className="table-container">
      <div className="table-filters">
        <input type="text" placeholder="Search incidents..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="search-input" />
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="filter-select">
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Resolved">Resolved</option>
        </select>
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="filter-select">
          <option value="All">All Priority</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Date</th>
              <th>Reporter</th>
              <th>Region</th>
              <th>Type</th>
              <th>Description</th>
              <th>Status</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan="8" className="no-data">No incidents found</td></tr>
            ) : (
              filtered.map((inc, idx) => (
                <tr key={idx}>
                  <td><code>{inc.ID || idx+1}</code></td>
                  <td>{inc.Date || '-'}</td>
                  <td>{inc.Reporter || '-'}</td>
                  <td>{inc.Region || '-'}</td>
                  <td>{inc.Type || '-'}</td>
                  <td style={{maxWidth:'300px'}}>{inc.Description || '-'}</td>
                  <td><span className={`status-badge ${getStatusClass(inc.Status)}`}>{inc.Status}</span></td>
                  <td><span className={`badge ${getPriorityClass(inc.Priority)}`}>{inc.Priority}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="table-footer">Showing {filtered.length} of {incidents.length} incidents</div>
    </div>
  );
};

export default IncidentTable;
