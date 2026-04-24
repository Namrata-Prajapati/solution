import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

const STATUS_COLORS = {
  TODO:        { bg:'#f1f5f9', color:'#475569' },
  IN_PROGRESS: { bg:'#dbeafe', color:'#1d4ed8' },
  DONE:        { bg:'#dcfce7', color:'#16a34a' },
  OVERDUE:     { bg:'#fee2e2', color:'#dc2626' },
};

const PRIORITY_COLORS = {
  LOW:    { bg:'#f0fdf4', color:'#16a34a' },
  MEDIUM: { bg:'#fefce8', color:'#ca8a04' },
  HIGH:   { bg:'#fff7ed', color:'#ea580c' },
};

export default function ProjectDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [project,  setProject]  = useState(null);
  const [tasks,    setTasks]    = useState([]);
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error,    setError]    = useState('');
  const [form, setForm] = useState({
    title: '', description: '', priority: 'MEDIUM',
    due_date: '', assigned_to: '',
  });

  useEffect(() => { fetchAll(); }, [id]);

  const fetchAll = async () => {
    try {
      const [projRes, taskRes] = await Promise.all([
        API.get(`/projects/${id}`),
        API.get(`/projects/${id}/tasks`),
      ]);
      setProject(projRes.data.data);
      setTasks(taskRes.data.data);

      if (isAdmin) {
        const usersRes = await API.get('/users');
        setUsers(usersRes.data.data);
      }
    } catch {}
    finally { setLoading(false); }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post(`/projects/${id}/tasks`, form);
      setForm({ title:'', description:'', priority:'MEDIUM', due_date:'', assigned_to:'' });
      setShowForm(false);
      fetchAll();
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) setError(Object.values(errors).flat().join(' '));
      else setError(err.response?.data?.message || 'Failed to create task.');
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await API.patch(`/projects/${id}/tasks/${taskId}/status`, { status: newStatus });
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Cannot update status.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    await API.delete(`/projects/${id}/tasks/${taskId}`);
    fetchAll();
  };

  const getNextStatuses = (task) => {
    const all = ['TODO', 'IN_PROGRESS', 'DONE'];
    if (task.status === 'OVERDUE') {
      return isAdmin ? ['DONE'] : [];
    }
    return all.filter(s => s !== task.status);
  };

  if (loading) return <div style={styles.loading}>Loading...</div>;

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <button onClick={() => navigate('/projects')} style={styles.backBtn}>← Projects</button>
        <span style={styles.navTitle}>{project?.name}</span>
        <span style={{ color:'#aaa', fontSize:14 }}>{user?.name} ({user?.role})</span>
      </nav>

      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.heading}>{project?.name}</h2>
            <p style={styles.desc}>{project?.description}</p>
          </div>
          {isAdmin && (
            <button onClick={() => setShowForm(!showForm)} style={styles.btnPrimary}>
              {showForm ? '✕ Cancel' : '+ Add Task'}
            </button>
          )}
        </div>

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={{ margin:'0 0 16px' }}>Create New Task</h3>
            {error && <div style={styles.error}>{error}</div>}
            <form onSubmit={handleCreateTask}>
              <div style={styles.formRow}>
                <div style={styles.formField}>
                  <label style={styles.label}>Title *</label>
                  <input style={styles.input} value={form.title}
                    onChange={e => setForm({...form, title: e.target.value})} required />
                </div>
                <div style={styles.formField}>
                  <label style={styles.label}>Assign To *</label>
                  <select style={styles.input} value={form.assigned_to}
                    onChange={e => setForm({...form, assigned_to: e.target.value})} required>
                    <option value="">Select user...</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
              </div>
              <div style={styles.formRow}>
                <div style={styles.formField}>
                  <label style={styles.label}>Priority *</label>
                  <select style={styles.input} value={form.priority}
                    onChange={e => setForm({...form, priority: e.target.value})}>
                    <option>LOW</option><option>MEDIUM</option><option>HIGH</option>
                  </select>
                </div>
                <div style={styles.formField}>
                  <label style={styles.label}>Due Date *</label>
                  <input type="date" style={styles.input} value={form.due_date}
                    onChange={e => setForm({...form, due_date: e.target.value})} required />
                </div>
              </div>
              <div style={styles.formField}>
                <label style={styles.label}>Description</label>
                <textarea style={{...styles.input, minHeight:70, resize:'vertical'}} value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})} />
              </div>
              <button type="submit" style={styles.btnPrimary}>Create Task</button>
            </form>
          </div>
        )}

        <div style={styles.statsRow}>
          {['TODO','IN_PROGRESS','DONE','OVERDUE'].map(s => (
            <div key={s} style={styles.statCard}>
              <div style={{...styles.statDot, background: STATUS_COLORS[s].color}} />
              <div>
                <div style={styles.statCount}>{tasks.filter(t => t.status === s).length}</div>
                <div style={styles.statLabel}>{s.replace('_',' ')}</div>
              </div>
            </div>
          ))}
        </div>

        {tasks.length === 0 ? (
          <div style={styles.empty}>No tasks found. {isAdmin ? 'Add one above!' : ''}</div>
        ) : (
          <div style={styles.taskList}>
            {tasks.map(task => (
              <div key={task.id} style={styles.taskCard}>
                <div style={styles.taskTop}>
                  <div style={styles.taskLeft}>
                    <span style={{...styles.statusBadge, ...STATUS_COLORS[task.status]}}>
                      {task.status.replace('_',' ')}
                    </span>
                    <span style={{...styles.statusBadge, ...PRIORITY_COLORS[task.priority]}}>
                      {task.priority}
                    </span>
                  </div>
                  {isAdmin && (
                    <button onClick={() => handleDeleteTask(task.id)} style={styles.deleteBtn}>✕</button>
                  )}
                </div>

                <h4 style={styles.taskTitle}>{task.title}</h4>
                {task.description && <p style={styles.taskDesc}>{task.description}</p>}

                <div style={styles.taskMeta}>
                  <span>👤 {task.assigned_user?.name || 'Unassigned'}</span>
                  <span>📅 Due: {new Date(task.due_date).toLocaleDateString()}</span>
                </div>

                {/* Status change buttons */}
                {getNextStatuses(task).length > 0 && (
                  <div style={styles.statusActions}>
                    <span style={styles.moveLabel}>Move to:</span>
                    {getNextStatuses(task).map(s => (
                      <button key={s} onClick={() => handleStatusChange(task.id, s)}
                        style={{...styles.statusBtn, ...STATUS_COLORS[s]}}>
                        {s.replace('_',' ')}
                      </button>
                    ))}
                  </div>
                )}

                {task.status === 'OVERDUE' && !isAdmin && (
                  <div style={styles.overdueNote}>⚠️ Overdue — only admin can close this task</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page:         { minHeight:'100vh', background:'#f0f2f5' },
  loading:      { padding:40, textAlign:'center', color:'#666' },
  nav:          { background:'#1a1a2e', padding:'14px 32px', display:'flex', justifyContent:'space-between', alignItems:'center' },
  backBtn:      { background:'transparent', border:'1px solid #555', color:'#ccc', padding:'6px 14px', borderRadius:6, cursor:'pointer', fontSize:13 },
  navTitle:     { color:'#fff', fontSize:18, fontWeight:600 },
  container:    { maxWidth:1100, margin:'0 auto', padding:'32px 24px' },
  header:       { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24 },
  heading:      { margin:'0 0 4px', fontSize:26, color:'#1a1a2e' },
  desc:         { margin:0, color:'#666', fontSize:15 },
  btnPrimary:   { background:'#4f46e5', color:'#fff', border:'none', padding:'10px 20px', borderRadius:8, cursor:'pointer', fontWeight:600, fontSize:14, whiteSpace:'nowrap' },
  formCard:     { background:'#fff', borderRadius:12, padding:24, marginBottom:24, boxShadow:'0 2px 8px rgba(0,0,0,0.08)' },
  error:        { background:'#fee', border:'1px solid #fcc', borderRadius:8, padding:10, color:'#c00', marginBottom:12, fontSize:14 },
  formRow:      { display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 },
  formField:    { marginBottom:14 },
  label:        { display:'block', fontSize:13, fontWeight:600, color:'#444', marginBottom:5 },
  input:        { width:'100%', padding:'9px 12px', border:'1px solid #ddd', borderRadius:8, fontSize:14, boxSizing:'border-box' },
  statsRow:     { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 },
  statCard:     { background:'#fff', borderRadius:10, padding:'16px 20px', display:'flex', alignItems:'center', gap:12, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' },
  statDot:      { width:10, height:10, borderRadius:'50%', flexShrink:0 },
  statCount:    { fontSize:22, fontWeight:700, color:'#1a1a2e', lineHeight:1 },
  statLabel:    { fontSize:11, color:'#888', marginTop:3, fontWeight:500 },
  empty:        { textAlign:'center', padding:60, color:'#888', background:'#fff', borderRadius:12 },
  taskList:     { display:'grid', gap:16 },
  taskCard:     { background:'#fff', borderRadius:12, padding:20, boxShadow:'0 2px 8px rgba(0,0,0,0.07)' },
  taskTop:      { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 },
  taskLeft:     { display:'flex', gap:8 },
  statusBadge:  { padding:'4px 10px', borderRadius:20, fontSize:12, fontWeight:600 },
  deleteBtn:    { background:'#fee2e2', color:'#dc2626', border:'none', width:28, height:28, borderRadius:6, cursor:'pointer', fontSize:13, fontWeight:700 },
  taskTitle:    { margin:'0 0 6px', fontSize:16, color:'#1a1a2e' },
  taskDesc:     { margin:'0 0 10px', fontSize:14, color:'#666', lineHeight:1.5 },
  taskMeta:     { display:'flex', gap:20, fontSize:13, color:'#888', marginBottom:12 },
  statusActions:{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' },
  moveLabel:    { fontSize:12, color:'#888', fontWeight:500 },
  statusBtn:    { padding:'4px 12px', borderRadius:20, fontSize:12, fontWeight:600, border:'none', cursor:'pointer' },
  overdueNote:  { fontSize:12, color:'#dc2626', marginTop:8, fontStyle:'italic' },
};
