import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const { login } = useAuth();
  const navigate   = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/projects');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Task Manager</h1>
        <p style={styles.subtitle}>Sign in to your account</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@taskmanager.com"
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="password123"
              required
            />
          </div>
          <button style={loading ? {...styles.btn, opacity: 0.7} : styles.btn} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={styles.hint}>
          <strong>Test Credentials:</strong><br />
          Admin: admin@taskmanager.com / password123<br />
          Member: member@taskmanager.com / password123
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f0f2f5' },
  card:      { background:'#fff', borderRadius:12, padding:40, width:400, boxShadow:'0 4px 20px rgba(0,0,0,0.1)' },
  title:     { margin:0, fontSize:28, fontWeight:700, color:'#1a1a2e', textAlign:'center' },
  subtitle:  { textAlign:'center', color:'#666', marginTop:8, marginBottom:24 },
  error:     { background:'#fee', border:'1px solid #fcc', borderRadius:8, padding:'10px 14px', color:'#c00', marginBottom:16, fontSize:14 },
  field:     { marginBottom:16 },
  label:     { display:'block', fontSize:14, fontWeight:600, color:'#333', marginBottom:6 },
  input:     { width:'100%', padding:'10px 12px', border:'1px solid #ddd', borderRadius:8, fontSize:14, boxSizing:'border-box', outline:'none' },
  btn:       { width:'100%', padding:'12px', background:'#4f46e5', color:'#fff', border:'none', borderRadius:8, fontSize:15, fontWeight:600, cursor:'pointer', marginTop:8 },
  hint:      { marginTop:20, background:'#f8f9fa', borderRadius:8, padding:12, fontSize:13, color:'#555', lineHeight:1.6 },
};
