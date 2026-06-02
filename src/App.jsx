import { useState, useEffect } from 'react';

const API = '/api';

export default function App() {
  const [tagConfigs, setTagConfigs] = useState([]);
  const [selectedTag, setSelectedTag] = useState('');
  const [formData, setFormData] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/tag-config`)
      .then((r) => r.json())
      .then(setTagConfigs)
      .catch(() => setError('Failed to load tag config from server'));
  }, []);

  const currentConfig = tagConfigs.find((t) => t.tagType === selectedTag);

  const handleTagChange = (e) => {
    setSelectedTag(e.target.value);
    setFormData({});
    setError('');
  };

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = { tag_type: selectedTag, ...formData };

    try {
      const res = await fetch(`${API}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      console.log('Submitted Payload:', payload);
      console.log('Server Response:', data);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Tag Configuration Form</h2>

      <div style={styles.field}>
        <label style={styles.label}>Tag Type</label>
        <select style={styles.select} value={selectedTag} onChange={handleTagChange}>
          <option value="">-- Select Tag Type --</option>
          {tagConfigs.map((t) => (
            <option key={t.tagType} value={t.tagType}>{t.tagType}</option>
          ))}
        </select>
      </div>

      {currentConfig && (
        <form onSubmit={handleSubmit}>
          <div style={styles.grid}>
            {currentConfig.fields.map((field) => (
              <div key={field.name} style={styles.field}>
                <label style={styles.label}>{field.label}</label>
                <select
                  style={styles.select}
                  value={formData[field.name] || ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  required
                >
                  <option value="">-- Select {field.label} --</option>
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <button type="submit" style={styles.button}>Submit</button>
        </form>
      )}

      {error && <p style={styles.error}>{error}</p>}
    </div>
  );
}

const styles = {
  container: { maxWidth: 800, margin: '40px auto', fontFamily: 'sans-serif', padding: '0 20px' },
  title: { marginBottom: 24, color: '#1a1a2e' },
  grid: { display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 20 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontWeight: 600, fontSize: 14, color: '#333' },
  select: { padding: '8px 12px', borderRadius: 6, border: '1px solid #ccc', fontSize: 14, cursor: 'pointer', width: '100%' },
  button: { padding: '10px 28px', background: '#0073e6', color: '#fff', border: 'none', borderRadius: 6, fontSize: 15, cursor: 'pointer' },
  error: { color: 'red', marginTop: 12 },
};
