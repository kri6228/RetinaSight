import React from 'react';
import { DashboardProvider } from '../components/dashboard/dashboardState';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';

export const Dashboard: React.FC = () => {
  return (
    <DashboardProvider>
      <DashboardLayout />
    </DashboardProvider>
  );
};
