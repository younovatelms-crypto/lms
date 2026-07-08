import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import SectionShell from '../components/SectionShell';
import { youvaTheme } from '../components/youvaTokens';
import PageHeading from '../components/PageHeading';
import WorkshopCards from '../components/WorkshopCards';
import { pageCommonStyles } from '../components/NeedsProgramsWorkshopPageStyles';

const workshopsSeed = [
  {
    id: '1',
    name: 'Practical GenAI for Workflows',
    trainer: 'YouVA OS Workshop Team',
    duration: '90 Minutes',
    date: '2026-07-20',
    time: '10:00 AM',
    seats: 45,
    isPaid: false,
    certificate: true,
    level: 'Beginner',
    status: 'upcoming',
    description: 'Live demo on building AI workflows that reduce repetitive work and improve turnaround time.',
    category: 'GenAI',
  },
  {
    id: '2',
    name: 'AI Automation with Agents (No-Code + Code)',
    trainer: 'Industry Practitioner',
    duration: '90 Minutes',
    date: '2026-07-27',
    time: '02:00 PM',
    seats: 30,
    isPaid: true,
    certificate: true,
    level: 'Intermediate',
    status: 'upcoming',
    description: 'Build an agent-driven automation flow and learn how to evaluate results confidently.',
    category: 'Automation',
  },
  {
    id: '3',
    name: 'Prompting for Structured Outputs (JSON, Forms, Pipelines)',
    trainer: 'M. Kumar',
    duration: '90 Minutes',
    date: '2026-07-13',
    time: '04:00 PM',
    seats: 18,
    isPaid: false,
    certificate: true,
    level: 'Beginner',
    status: 'completed',
    description: 'Turn prompts into reliable production pipelines with templates, evaluation, and guardrails.',
    category: 'Prompting',
  },
  {
    id: '4',
    name: 'Advanced RAG for Enterprise Knowledge Work',
    trainer: 'Dr. A. Rahman',
    duration: '90 Minutes',
    date: '2026-06-28',
    time: '11:00 AM',
    seats: 12,
    isPaid: true,
    certificate: true,
    level: 'Advanced',
    status: 'completed',
    description: 'Design retrieval pipelines and learn practical evaluation strategies for enterprise-ready AI search.',
    category: 'RAG',
  },
];

export default function Workshops() {
  const navigate = useNavigate();

  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('upcoming'); // upcoming | free | paid | completed | all

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();

    return workshopsSeed.filter((w) => {
      const matchesQ = !qq || w.name.toLowerCase().includes(qq) || w.trainer.toLowerCase().includes(qq) || w.category.toLowerCase().includes(qq);

      const matchesFilter = (() => {
        if (filter === 'all') return true;
        if (filter === 'upcoming') return w.status === 'upcoming';
        if (filter === 'completed') return w.status === 'completed';
        if (filter === 'free') return !w.isPaid && w.status === 'upcoming';
        if (filter === 'paid') return w.isPaid && w.status === 'upcoming';
        return true;
      })();

      return matchesQ && matchesFilter;
    });
  }, [q, filter]);

  const onDetails = (w) => navigate(`/workshops/${w.id}`);
  const onRegister = (w) => navigate(`/workshop/register?workshopId=${w.id}`);

  return (
    <div style={{ background: youvaTheme.colors.bg, paddingBottom: 90 }}>
      <section style={{ paddingTop: 80 }}>
        <div style={pageCommonStyles.container}>
          <PageHeading
            eyebrow="AI WORKSHOPS"
            title="Live, practical sessions to power your next AI step"
            description="Join 90-minute workshops with instructor-led demos, practical exercises, and certificate options—then convert your learnings into program projects through YouVA OS." 
          />
        </div>
      </section>

      <SectionShell paddingY={18} paddingBottom={20}>
        <div
          style={{
            borderRadius: 18,
            background: 'rgba(255,255,255,0.82)',
            border: `1px solid ${youvaTheme.colors.borderSoft}`,
            boxShadow: youvaTheme.shadow.deep,
            padding: 18,
            display: 'flex',
            gap: 12,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <div style={{ flex: '1 1 320px' }}>
            <label style={pageCommonStyles.hSectionEyebrow}>Search</label>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Workshop name, trainer, or category"
              style={{
                marginTop: 8,
                width: '100%',
                borderRadius: 12,
                border: `1.5px solid ${youvaTheme.colors.borderSoft}`,
                padding: '12px 14px',
                outline: 'none',
                background: '#fff',
                color: youvaTheme.colors.text,
                fontWeight: 750,
              }}
            />
          </div>

          <div style={{ flex: '0 0 220px' }}>
            <label style={pageCommonStyles.hSectionEyebrow}>Workshop Status</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{
                marginTop: 8,
                width: '100%',
                borderRadius: 12,
                border: `1.5px solid ${youvaTheme.colors.borderSoft}`,
                padding: '12px 14px',
                outline: 'none',
                background: '#fff',
                color: youvaTheme.colors.text,
                fontWeight: 850,
              }}
            >
              <option value="upcoming">Upcoming</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
              <option value="completed">Completed</option>
              <option value="all">All</option>
            </select>
          </div>
        </div>
      </SectionShell>

      <div style={{ ...pageCommonStyles.container, marginTop: 18 }}>
        <div style={{ fontWeight: 950, color: youvaTheme.colors.muted, marginBottom: 12 }}>
          Showing {filtered.length} workshop{filtered.length === 1 ? '' : 's'}
        </div>

        <WorkshopCards workshops={filtered.map((w) => ({
          ...w,
          description: w.description,
          date: w.date,
          time: w.time,
          duration: w.duration,
          seats: w.seats,
          certificate: w.certificate,
          isPaid: w.isPaid,
        }))}
          onDetails={(w) => onDetails(w)}
          onRegister={(w) => (w.status === 'upcoming' ? onRegister(w) : null)}
        />

        <div style={{ marginTop: 16, color: youvaTheme.colors.muted, fontWeight: 800, lineHeight: 1.8 }}>
          Tip: Completed workshops help you revisit the core concepts—upcoming workshops let you register and reserve your seat.
        </div>
      </div>
    </div>
  );
}


