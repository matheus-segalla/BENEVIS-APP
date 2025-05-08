
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import BackupManager from '@/components/system/BackupManager';
import SyncQueueStatus from '@/components/system/SyncQueueStatus';
import BackupRecoveryGuide from '@/components/system/BackupRecoveryGuide';

const BackupPage = () => {
  const { user } = useAuth();
  
  // Check for user authentication
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return (
    <div className="container mx-auto py-6">
      <div className="space-y-6">
        <SyncQueueStatus />
        <BackupManager />
        <BackupRecoveryGuide />
      </div>
    </div>
  );
};

export default BackupPage;
