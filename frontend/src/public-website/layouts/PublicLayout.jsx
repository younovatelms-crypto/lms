import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function PublicLayout() {
  return (
    <div style={{ minHeight: '100vh', background: '#f5f8fc' }}>
      <Navbar />
      <main style={{ paddingTop: 68 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
