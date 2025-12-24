import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function App() {
  const [namesInput, setNamesInput] = useState('');
  const [leads, setLeads] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  const fetchLeads = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/leads`);
      setLeads(res.data);
    } catch (err) {
      console.error('Failed to load leads:', err);
    }
  };

  useEffect(() => {
    fetchLeads();
    const interval = setInterval(fetchLeads, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!namesInput.trim()) return;

    const names = namesInput
      .split(',')
      .map(n => n.trim())
      .filter(n => n.length > 0);

    setLoading(true);
    try {
      await axios.post(`${API_BASE}/api/leads/process`, { names });
      setNamesInput('');
      await fetchLeads();
    } catch (err) {
      console.error('Error processing leads:', err);
      alert('Failed to process leads');
    } finally {
      setLoading(false);
    }
  };

  const filteredLeads = filter === 'all'
    ? leads
    : leads.filter(lead => lead.status === (filter === 'verified' ? 'Verified' : 'To Check'));

  return (
    <div className="container">
      <h1>Smart Lead Enrichment</h1>

      <form onSubmit={handleSubmit} className="input-form">
        <input
          type="text"
          value={namesInput}
          onChange={e => setNamesInput(e.target.value)}
          placeholder="Peter, Aditi, Ravi, Satoshi"
          disabled={loading}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Processing...' : 'Process Leads'}
        </button>
      </form>

      <div className="filter-bar">
        <label>Filter: </label>
        <select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="verified">Verified</option>
          <option value="tocheck">To Check</option>
        </select>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Country</th>
              <th>Confidence</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.map(lead => (
              <tr key={lead._id} className={lead.status === 'Verified' ? 'verified-row' : 'tocheck-row'}>
                <td>{lead.name}</td>
                <td>{lead.country}</td>
                <td>{(lead.probability * 100).toFixed(1)}%</td>
                <td className="status-cell">{lead.status}</td>
              </tr>
            ))}
            {filteredLeads.length === 0 && (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '2rem' }}>
                  No leads yet. Enter names above to start.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;