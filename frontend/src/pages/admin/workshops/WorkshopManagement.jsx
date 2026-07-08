import React from 'react';
import { useNavigate } from 'react-router-dom';
import WorkshopManagementLanding from './WorkshopManagementLanding';

export default function WorkshopManagement() {
  const navigate = useNavigate();
  return (
    <WorkshopManagementLanding
      navigateTo={(key) => {
        switch (key) {
          case 'all':
            navigate('/admin/workshops/all');
            break;
          case 'drafts':
          case 'draft':
            navigate('/admin/workshops/drafts');
            break;
          case 'upcoming':
            navigate('/admin/workshops/upcoming');
            break;
          case 'completed':
            navigate('/admin/workshops/completed');
            break;
          case 'archived':
            navigate('/admin/workshops/completed');
            break;
          default:
            navigate('/admin/workshops/all');
        }
      }}
    />
  );
}

