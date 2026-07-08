import React from 'react';
import { useNavigate } from 'react-router-dom';

import SectionShell from '../components/SectionShell';
import { youvaTheme } from '../components/youvaTokens';
import PageHeading from '../components/PageHeading';
import ProgramCards from '../components/ProgramCards';
import FAQ from '../components/FAQ';

const programs = [
  {
    key: 'YIEP',
    name: 'YIEP',
    duration: '12 Weeks',
    projects: '6+ Industry-ready Projects',
    certificate: 'AI Expertise Certificate',
    overview: 'A structured AI career program focused on practical skills, assignments, live projects, assessments, and industry readiness.',
    pills: [
      { label: 'Industry Projects', kind: 'accent' },
      { label: 'Weekly Reviews', kind: 'teal' },
      { label: 'Portfolio Building', kind: 'brand' },
    ],
    stats: [
      { label: 'Duration', value: '12 Weeks' },
      { label: 'Projects', value: '6+ real deliverables' },
      { label: 'Assignments', value: 'Weekly assessments' },
      { label: 'Mentorship', value: 'Guided feedback' },
    ],
  },
  {
    key: 'YBLP',
    name: 'YBLP',
    duration: '10 Weeks',
    projects: '5+ Capstone Deliverables',
    certificate: 'Placement-Ready Certificate',
    overview: 'A leadership-focused AI learning program that builds communication, leadership, project execution, presentation skills, and AI implementation.',
    pills: [
      { label: 'Leadership', kind: 'accent' },
      { label: 'Management', kind: 'brand' },
      { label: 'Capstone', kind: 'teal' },
    ],
    stats: [
      { label: 'Duration', value: '10 Weeks' },
      { label: 'Projects', value: '5+ capstone deliverables' },
      { label: 'Assignments', value: 'Team tasks + reviews' },
      { label: 'Mentorship', value: 'Lead coaching' },
    ],
  },
];

const faqItems = [
  {
    q: 'What are YIEP and YBLP?',
    a: 'YouVA OS has two AI programs—YIEP (industry experience for builders) and YBLP (branch leadership for execution and presentation). Both connect workshops to projects, assessments, certificates, and placement readiness.',
  },
  {
    q: 'Do programs include projects and assignments?',
    a: 'Yes. Each program includes weekly assignments, real project work, assessments, and a certificate tied to completion and deliverables.',
  },
  {
    q: 'Who can join?',
    a: 'Students, working professionals, and college cohorts. Choose the track that matches your goal—portfolio building (YIEP) or leadership execution (YBLP).',
  },
  {
    q: 'What do I get at the end?',
    a: 'A certificate, portfolio deliverables, and placement support (career roadmap, interview preparation, and progress tracking aligned to your program track).',
  },
];

export default function Programs() {
  const navigate = useNavigate();

  return (
    <div style={{ background: youvaTheme.colors.bg, paddingBottom: 90 }}>
      <section style={{ paddingTop: 80 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
          <PageHeading
            eyebrow="AI PROGRAMS"
            title="Two premium programs built for career outcomes"
            description="YIEP and YBLP are structured AI learning paths—each combines assignments, real projects, mentorship, assessments, certificates, and placement support."
          />
        </div>
      </section>

      <SectionShell paddingY={26} paddingBottom={18}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 16 }}>
          {programs.map((p) => (
            <ProgramCard key={p.key} p={p} />
          ))}
        </div>
      </SectionShell>

      <SectionShell paddingY={10} paddingBottom={22}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 16, alignItems: 'start' }}>
          <div style={{ borderRadius: 26, background: 'rgba(255,255,255,0.86)', border: `1px solid ${youvaTheme.colors.borderSoft}`, padding: 18, boxShadow: youvaTheme.shadow.soft }}>
            <div style={{ fontSize: 12, fontWeight: 1000, letterSpacing: '0.08em', color: youvaTheme.colors.accent, textTransform: 'uppercase' }}>
              Program curriculum snapshot
            </div>
            <div style={{ marginTop: 10, fontSize: 28, fontWeight: 1000, color: youvaTheme.colors.text }}>From workshops to projects to certification</div>
            <div style={{ marginTop: 10, color: youvaTheme.colors.muted, fontWeight: 850, lineHeight: 1.9 }}>
              Programs are designed to compound your learning. You start with workshop-built skills, then convert them into assignments, assessments, portfolio projects, and finally certificates with placement readiness support.
            </div>

            <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 12 }}>
              {[
                { t: 'Learning Outcomes', d: 'Module-based goals with measurable checkpoints.' },
                { t: 'Projects Included', d: 'Real deliverables tied to your program track.' },
                { t: 'Assessments', d: 'Weekly evaluation to keep you improving.' },
                { t: 'Capstone', d: 'Portfolio-grade final outcomes for each program.' },
                { t: 'Certificate', d: 'Certificate aligned to completion and deliverables.' },
                { t: 'Career Outcomes', d: 'Roadmap + interview preparation integrated into progress.' },
              ].map((x) => (
                <div key={x.t} style={{ borderRadius: 18, background: 'rgba(31,61,99,0.04)', border: '1px solid rgba(31,61,99,0.08)', padding: 14 }}>
                  <div style={{ fontWeight: 1000, color: youvaTheme.colors.text, lineHeight: 1.2 }}>{x.t}</div>
                  <div style={{ marginTop: 8, color: youvaTheme.colors.muted, fontWeight: 850, lineHeight: 1.7, fontSize: 13 }}>{x.d}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ borderRadius: 26, background: 'linear-gradient(135deg, rgba(31,61,99,0.08), rgba(63,125,160,0.05))', border: `1px solid ${youvaTheme.colors.borderSoft}`, padding: 18, boxShadow: youvaTheme.shadow.soft }}>
            <div style={{ fontSize: 12, fontWeight: 1000, letterSpacing: '0.08em', color: youvaTheme.colors.accent, textTransform: 'uppercase' }}>
              Quick compare
            </div>
            <div style={{ marginTop: 10, fontSize: 22, fontWeight: 1000, color: youvaTheme.colors.text }}>YIEP vs YBLP</div>
            <div style={{ marginTop: 10, color: youvaTheme.colors.muted, fontWeight: 850, lineHeight: 1.9 }}>
              <b style={{ color: youvaTheme.colors.text }}>YIEP:</b> industry projects, portfolio building, weekly reviews, mentorship, and technical deliverables.
            </div>
            <div style={{ marginTop: 10, color: youvaTheme.colors.muted, fontWeight: 850, lineHeight: 1.9 }}>
              <b style={{ color: youvaTheme.colors.text }}>YBLP:</b> leadership execution, presentations, team projects, capstone deliverables, and management-oriented AI implementation.
            </div>

            <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
              <button
                onClick={() => navigate('/signup')}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'linear-gradient(135deg, #1f3d63, #3f7da0)',
                  color: '#fff',
                  fontWeight: 950,
                  cursor: 'pointer',
                }}
              >
                Register for a Program
              </button>
              <button
                onClick={() => navigate('/workshops')}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 12,
                  border: '1.5px solid rgba(31,61,99,0.35)',
                  background: 'rgba(255,255,255,0.65)',
                  color: youvaTheme.colors.text,
                  fontWeight: 950,
                  cursor: 'pointer',
                }}
              >
                Explore Workshops first
              </button>
            </div>
          </div>
        </div>
      </SectionShell>

      <SectionShell paddingY={10} paddingBottom={22}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
          <div style={{ borderRadius: 26, background: 'rgba(255,255,255,0.86)', border: `1px solid ${youvaTheme.colors.borderSoft}`, padding: 18, boxShadow: youvaTheme.shadow.soft }}>
            <div style={{ fontSize: 12, fontWeight: 1000, letterSpacing: '0.08em', color: youvaTheme.colors.accent, textTransform: 'uppercase' }}>
              Program FAQ
            </div>
            <div style={{ marginTop: 10, fontSize: 28, fontWeight: 1000, color: youvaTheme.colors.text }}>Everything you need to know</div>
            <div style={{ marginTop: 10 }}>
              <FAQ items={faqItems} />
            </div>
          </div>
        </div>
      </SectionShell>

      <SectionShell paddingY={18} paddingBottom={90}>
        <div style={{ borderRadius: 26, background: 'linear-gradient(135deg, rgba(31,61,99,0.95), rgba(63,125,160,0.95))', color: '#fff', padding: 22, boxShadow: '0 40px 140px rgba(31,61,99,0.25)', border: '1px solid rgba(255,255,255,0.18)' }}>
          <div style={{ fontSize: 12, fontWeight: 1000, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)' }}>
            Ready to choose your track?
          </div>
          <div style={{ marginTop: 10, fontSize: 34, fontWeight: 1000, lineHeight: 1.15 }}>
            Register and start building portfolio-grade AI projects.
          </div>
          <div style={{ marginTop: 10, color: 'rgba(255,255,255,0.85)', fontWeight: 850, lineHeight: 1.9 }}>
            Sign up for YouVA OS and pick YIEP or YBLP. You’ll get workshops, assignments, mentorship, assessments, certificates, and placement support.
          </div>
          <div style={{ marginTop: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/signup')}
              style={{ padding: '12px 18px', borderRadius: 12, border: 'none', background: 'rgba(255,255,255,0.95)', color: '#1f3d63', fontWeight: 1000, cursor: 'pointer' }}
            >
              Sign Up
            </button>
            <button
              onClick={() => navigate('/workshops')}
              style={{ padding: '12px 18px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.35)', background: 'transparent', color: '#fff', fontWeight: 1000, cursor: 'pointer' }}
            >
              Explore Workshops
            </button>
          </div>
        </div>
      </SectionShell>
    </div>
  );
}



