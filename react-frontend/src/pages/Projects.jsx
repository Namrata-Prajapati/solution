import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form,     setForm]     = useState({ name: '', description: '' });
  const [error,    setError]    = useState('');
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { fetchProjects(); }, []);

  const fetchProjects = async () => {
    try {
      const res = await API.get('/projects');
      setProjects(res.data.data);
    } catch {}
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/projects', form);
      setForm({ name: '', description: '' });
      setShowForm(false);
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    await API.delete(`/projects/${id}`);
    fetchProjects();
  };

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <span style={styles.brand}>📋 Task Manager</span>
        <div style={styles.navRight}>
          <span style={styles.welcome}>Hi, {user?.name} ({user?.role})</span>
          <button onClick={logout} style={styles.logoutBtn}>Logout</button>
        </div>
      </nav>

      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.heading}>Projects</h2>
          {isAdmin && (
            <button onClick={() => setShowForm(!showForm)} style={styles.btnPrimary}>
              {showForm ? '✕ Cancel' : '+ New Project'}
            </button>
          )}
        </div>

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={{ margin:'0 0 16px' }}>Create New Project</h3>
            {error && <div style={styles.error}>{error}</div>}
            <form onSubmit={handleCreate}>
              <input
                style={styles.input}
                placeholder="Project Name *"
                value={form.name}
                onChange={(e) => setForm({...form, name: e.target.value})}
                required
              />
              <textarea
                style={{...styles.input, minHeight:80, resize:'vertical'}}
                placeholder="Description (optional)"
                value={form.description}
                onChange={(e) => setForm({...form, description: e.target.value})}
              />
              <button type="submit" style={styles.btnPrimary}>Create Project</button>
            </form>
          </div>
        )}

        {loading ? (
          <p style={{ color:'#666' }}>Loading projects...</p>
        ) : projects.length === 0 ? (
          <div style={styles.empty}>No projects yet. {isAdmin ? 'Create one above!' : 'Ask your admin.'}</div>
        ) : (
          <div style={styles.grid}>
            {projects.map(p => (
              <div key={p.id} style={styles.card}>
                <h3 style={styles.cardTitle}>{p.name}</h3>
                <p style={styles.cardDesc}>{p.description || 'No description'}</p>
                <div style={styles.cardMeta}>
                  <span style={styles.badge}>
                    {p.tasks?.length || 0} tasks
                  </span>
                  <span style={styles.creator}>by {p.creator?.name || 'Admin'}</span>
                </div>
                <div style={styles.cardActions}>
                  <button onClick={() => navigate(`/projects/${p.id}`)} style={styles.btnView}>
                    View Tasks →
                  </button>
                  {isAdmin && (
                    <button onClick={() => handleDelete(p.id)} style={styles.btnDelete}>Delete</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page:        { minHeight:'100vh', background:'#f0f2f5' },
  nav:         { background:'#1a1a2e', padding:'14px 32px', display:'flex', justifyContent:'space-between', alignItems:'center' },
  brand:       { color:'#fff', fontSize:20, fontWeight:700 },
  navRight:    { display:'flex', alignItems:'center', gap:16 },
  welcome:     { color:'#aaa', fontSize:14 },
  logoutBtn:   { background:'transparent', border:'1px solid #555', color:'#ccc', padding:'6px 14px', borderRadius:6, cursor:'pointer', fontSize:13 },
  container:   { maxWidth:1100, margin:'0 auto', padding:'32px 24px' },
  header:      { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 },
  heading:     { margin:0, fontSize:26, color:'#1a1a2e' },
  btnPrimary:  { background:'#4f46e5', color:'#fff', border:'none', padding:'10px 20px', borderRadius:8, cursor:'pointer', fontWeight:600, fontSize:14 },
  formCard:    { background:'#fff', borderRadius:12, padding:24, marginBottom:24, boxShadow:'0 2px 8px rgba(0,0,0,0.08)' },
  error:       { background:'#fee', border:'1px solid #fcc', borderRadius:8, padding:10, color:'#c00', marginBottom:12, fontSize:14 },
  input:       { display:'block', width:'100%', padding:'10px 12px', border:'1px solid #ddd', borderRadius:8, fontSize:14, marginBottom:12, boxSizing:'border-box' },
  empty:       { textAlign:'center', padding:60, color:'#888', background:'#fff', borderRadius:12 },
  grid:        { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px,1fr))', gap:20 },
  card:        { background:'#fff', borderRadius:12, padding:20, boxShadow:'0 2px 8px rgba(0,0,0,0.08)' },
  cardTitle:   { margin:'0 0 8px', fontSize:18, color:'#1a1a2e' },
  cardDesc:    { margin:'0 0 12px', fontSize:14, color:'#666', lineHeight:1.5 },
  cardMeta:    { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 },
  badge:       { background:'#eef2ff', color:'#4f46e5', padding:'4px 10px', borderRadius:20, fontSize:12, fontWeight:600 },
  creator:     { fontSize:12, color:'#999' },
  cardActions: { display:'flex', gap:8 },
  btnView:     { flex:1, background:'#4f46e5', color:'#fff', border:'none', padding:'8px 12px', borderRadius:8, cursor:'pointer', fontWeight:600, fontSize:13 },
  btnDelete:   { background:'#fee2e2', color:'#dc2626', border:'none', padding:'8px 12px', borderRadius:8, cursor:'pointer', fontSize:13 },
};
