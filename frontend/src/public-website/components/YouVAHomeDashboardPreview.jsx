import React from 'react';
import { youvaTheme } from './youvaTokens';

export default function YouVAHomeDashboardPreview() {
  const Card = ({ label }) => (
    <div style={{
      borderRadius: 16,
      background: 'rgba(255,255,255,0.74)',
      border: '1px solid rgba(219,227,237,0.9)',
      padding: 12,
      display: 'flex',
      alignItems: 'center',
      gap: 10,
    }}>
      <span style={{
        width: 10,
        height: 10,
        borderRadius: 999,
        background: 'linear-gradient(135deg, #1f3d63, #3f7da0)',
        display: 'inline-block',
      }} />
      <span style={{ fontWeight: 1000, color: youvaTheme.colors.text, fontSize: 13 }}>{label}</span>
    </div>
  );

  return (
    <div style={{
      flex: '1 1 380px',
      borderRadius: 22,
      background: 'rgba(255,255,255,0.75)',
      border: '1px solid rgba(219,227,237,0.8)',
      boxShadow: '0 20px 60px rgba(31,61,99,0.10)',
      padding: 18,
      position: 'relative',
      overflow: 'hidden',
      minHeight: 420,
    }}>
      <div style={{
        position: 'absolute',
        inset: -80,
        background:
          'radial-gradient(circle at 20% 20%, rgba(63,125,160,0.35), transparent 35%), radial-gradient(circle at 80% 10%, rgba(124,58,237,0.22), transparent 40%), linear-gradient(135deg, rgba(31,61,99,0.10), rgba(63,125,160,0.12))',
        filter: 'blur(0px)',
      }} />

      <div style={{ position: 'relative' }}>
        <div style={{
          borderRadius: 18,
          background: 'rgba(255,255,255,0.60)',
          border: '1px dashed rgba(31,61,99,0.25)',
          height: 220,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          padding: 16,
        }}>
          <div style={{
            padding: '10px 12px',
            borderRadius: 12,
            background: 'rgba(255,255,255,0.72)',
            border: '1px solid rgba(219,227,237,0.8)',
            fontWeight: 1000,
            color: youvaTheme.colors.text,
          }}>
            YouVA OS Admin / Trainer / Student
          </div>
          <div style={{
            width: 150,
            borderRadius: 16,
            background: 'rgba(255,255,255,0.72)',
            border: '1px solid rgba(219,227,237,0.8)',
            padding: 14,
          }}>
            <div style={{ fontWeight: 1000, color: youvaTheme.colors.text }}>Live Workshop</div>
            <div style={{ marginTop: 10, height: 10, borderRadius: 999, background: 'rgba(31,61,99,0.12)' }} />
            <div style={{ marginTop: 8, height: 10, borderRadius: 999, background: 'rgba(31,61,99,0.08)' }} />
            <div style={{ marginTop: 8, height: 10, borderRadius: 999, background: 'rgba(31,61,99,0.06)' }} />
          </div>
        </div>

        <div style={{ position: 'absolute', left: 22, bottom: 22, right: 22, display: 'grid', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10 }}>
            <Card label="Admin Dashboard" />
            <Card label="Trainer Dashboard" />
            <Card label="Student Dashboard" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 10 }}>
            <Card label="Workshop Dashboard" />
            <Card label="AI Certificate" />
            <Card label="Project Completed" />
            <Card label="Placement Ready" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10 }}>
            <Card label="Student Progress" />
            <Card label="Attendance Tracking" />
            <Card label="Interview Preparation" />
          </div>
        </div>
      </div>
    </div>
  );
}

