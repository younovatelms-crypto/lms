// Trainee Workshop Feedback Page
// Shows feedback form only after session completion
// One submission only per trainee per workshop
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

const API = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080';

const S = {
  page: { padding: '24px 28px', fontFamily: 'Inter, system-ui, sans-serif', background: '#F8FAFC', minHeight: '100vh' },
  card: { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, boxShadow: '0 1px 3px rgba(15,23,42,.05)' },
  input: { width: '100%', boxSizing: 'border-box', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #E2E8F0', fontSize: 14, fontFamily: 'inherit', color: '#0F172A', background: '#fff', outline: 'none', transition: 'border-color .15s' },
  btnPri: { background: '#1E3A5F', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
  btnSec: { background: '#fff', color: '#475569', border: '1.5px solid #E2E8F0', padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' },
};

function StarInput({ rating, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1, 2, 3, 4, 5].map(s => (
        <button key={s} type="button" onClick={() => onChange(s)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 28, color: s <= rating ? '#F59E0B' : '#D1D5DB', padding: 0, lineHeight: 1, transition: 'color .15s' }}>
          ★
        </button>
      ))}
    </div>
  );
}

export default function TraineeWorkshopFeedback() {
  const token = useSelector(s => s.auth?.token || '');
  const user = useSelector(s => s.auth?.user) || {};
  const [workshops, setWorkshops] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [completedSessions, setCompletedSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    overallRating: 0,
    trainerRating: 0,
    contentRating: 0,
    audioRating: 0,
    videoRating: 0,
    comment: '',
    suggestions: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const wsRes = await axios.get(`${API}/api/trainee/workshop-batches`, { headers });
        const batches = wsRes.data?.batches || [];
        setWorkshops(batches);

        // Fetch completed workshop sessions
        const sessRes = await axios.get(`${API}/api/trainee/workshop-sessions?status=completed`, { headers });
        const allSessions = sessRes.data?.sessions || [];
        setSessions(allSessions);

        // Filter to completed sessions
        const completed = allSessions.filter(s => s.status === 'completed');
        setCompletedSessions(completed);

        // Check if any feedback already exists
        if (completed.length > 0) {
          const fbRes = await axios.get(`${API}/api/trainee/workshop-feedback`, { headers }).catch(() => ({ data: { feedback: [] } }));
          const existing = fbRes.data?.feedback || [];
          if (existing.length > 0) {
            setFeedback(existing[0]);
            setSubmitted(true);
          }
        }
      } catch (err) {
        console.error('Failed to load workshop data:', err);
      }
    };
    if (token) fetchData();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.overallRating === 0) {
      setError('Please provide an overall rating');
      return;
    }
    setSubmitting(true);
    setError('');

    try {
      const headers = { Authorization: `Bearer ${token}` };
      const payload = {
        sessionId: selectedSession || completedSessions[0]?._id,
        workshopId: workshops.find(w => w.workshopId?._id)?.workshopId?._id || '',
        overallRating: form.overallRating,
        trainerRating: form.trainerRating,
        contentRating: form.contentRating,
        audioRating: form.audioRating,
        videoRating: form.videoRating,
        comment: form.comment,
        suggestions: form.suggestions,
      };
      await axios.post(`${API}/api/trainee/workshop-feedback`, payload, { headers });
      setSubmitted(true);
      setFeedback(form);
    } catch (err) {
      if (err.response?.status === 409) {
        setError('You have already submitted feedback for this workshop.');
        setSubmitted(true);
      } else {
        setError(err.response?.data?.message || 'Failed to submit feedback. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (completedSessions.length === 0 && !submitted) {
    return (
      <div style={S.page}>
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📝</div>
          <h2 style={{ color: '#0F172A', fontWeight: 700 }}>No Completed Sessions Yet</h2>
          <p style={{ color: '#64748B', marginTop: 8 }}>
            Feedback will be available here after your workshop sessions are completed.
          </p>
        </div>
      </div>
    );
  }

  if (submitted && feedback) {
    return (
      <div style={S.page}>
        <div style={{ ...S.card, padding: 32, maxWidth: 600, margin: '40px auto', textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
          <h2 style={{ color: '#0F172A', fontWeight: 700, marginBottom: 8 }}>Feedback Submitted</h2>
          <p style={{ color: '#64748B', marginBottom: 20 }}>
            Thank you for your feedback! Your responses help us improve the workshop experience.
          </p>
          <div style={{ background: '#F0FDF4', borderRadius: 12, padding: 16, marginBottom: 16 }}>
            <div style={{ fontWeight: 600, color: '#065F46', marginBottom: 8 }}>Your Ratings</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 14 }}>
              <div>Overall: {'★'.repeat(feedback.overallRating || 0)}{'☆'.repeat(5 - (feedback.overallRating || 0))}</div>
              <div>Trainer: {'★'.repeat(feedback.trainerRating || 0)}{'☆'.repeat(5 - (feedback.trainerRating || 0))}</div>
              <div>Content: {'★'.repeat(feedback.contentRating || 0)}{'☆'.repeat(5 - (feedback.contentRating || 0))}</div>
              <div>Audio: {'★'.repeat(feedback.audioRating || 0)}{'☆'.repeat(5 - (feedback.audioRating || 0))}</div>
              <div>Video: {'★'.repeat(feedback.videoRating || 0)}{'☆'.repeat(5 - (feedback.videoRating || 0))}</div>
            </div>
          </div>
          {feedback.comment && (
            <div style={{ fontStyle: 'italic', color: '#475569', fontSize: 14, padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
              "{feedback.comment}"
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={S.page}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0F172A', margin: 0 }}>Workshop Feedback</h1>
          <p style={{ color: '#64748B', margin: '4px 0 0', fontSize: 14 }}>
            Help us improve by sharing your experience. Your feedback is anonymous.
          </p>
        </div>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#B91C1C', marginBottom: 16 }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ ...S.card, padding: 28 }}>
          {/* Session selector */}
          {completedSessions.length > 1 && (
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#64748B', marginBottom: 6 }}>Session</label>
              <select value={selectedSession} onChange={e => setSelectedSession(e.target.value)} style={{ ...S.input, width: '100%' }}>
                {completedSessions.map(s => (
                  <option key={s._id} value={s._id}>{s.title} - {new Date(s.scheduledAt).toLocaleDateString()}</option>
                ))}
              </select>
            </div>
          )}

          {/* Ratings */}
          <div style={{ display: 'grid', gap: 20, marginBottom: 24 }}>
            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Overall Rating</label>
              <StarInput rating={form.overallRating} onChange={v => setForm(f => ({ ...f, overallRating: v }))} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Trainer Rating</label>
              <StarInput rating={form.trainerRating} onChange={v => setForm(f => ({ ...f, trainerRating: v }))} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Content Rating</label>
              <StarInput rating={form.contentRating} onChange={v => setForm(f => ({ ...f, contentRating: v }))} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Audio Quality</label>
              <StarInput rating={form.audioRating} onChange={v => setForm(f => ({ ...f, audioRating: v }))} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Video Quality</label>
              <StarInput rating={form.videoRating} onChange={v => setForm(f => ({ ...f, videoRating: v }))} />
            </div>
          </div>

          {/* Comments */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Comments (optional)</label>
            <textarea
              value={form.comment}
              onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
              placeholder="Share your thoughts about the workshop..."
              rows={3}
              style={{ ...S.input, resize: 'vertical', minHeight: 80 }}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 8 }}>Suggestions (optional)</label>
            <textarea
              value={form.suggestions}
              onChange={e => setForm(f => ({ ...f, suggestions: e.target.value }))}
              placeholder="What could we improve?"
              rows={2}
              style={{ ...S.input, resize: 'vertical', minHeight: 60 }}
            />
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" disabled={submitting} style={{ ...S.btnPri, opacity: submitting ? 0.6 : 1 }}>
              {submitting ? 'Submitting…' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
