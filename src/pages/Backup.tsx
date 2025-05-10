
import React, { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import BackupManager from '@/components/system/BackupManager';
import SyncQueueStatus from '@/components/system/SyncQueueStatus';
import BackupRecoveryGuide from '@/components/system/BackupRecoveryGuide';
import { initBackupSystem } from '@/utils/backup';

const BackupPage = () => {
  const { user } = useAuth();
  
  // Initialize backup system when component mounts
  useEffect(() => {
    const initialize = async () => {
      try {
        await initBackupSystem();
        console.log('Backup system initialized in BackupPage');
      } catch (error) {
        console.error('Failed to initialize backup system in BackupPage:', error);
      }
    };
    
    initialize();
  }, []);
  
  // Check for user authentication
  if (!user) {
    // Changed from /login to /auth
    return <Navigate to="/auth" replace />;
  }
  
  return (
    <Layout>
      <div className="container mx-auto py-6">
        <div className="space-y-6">
          <SyncQueueStatus />
          <BackupManager />
          <BackupRecoveryGuide />
        </div>
      </div>
    </Layout>
  );
};

export default BackupPage;
