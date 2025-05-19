
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import BackupManager from '@/components/system/BackupManager';
import SyncQueueStatus from '@/components/system/SyncQueueStatus';
import BackupRecoveryGuide from '@/components/system/BackupRecoveryGuide';
import { initBackupSystem } from '@/utils/backup';
import { localDB } from '@/utils/indexedDB';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

const BackupPage = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Initialize backup system when component mounts
  useEffect(() => {
    let isMounted = true;
    
    const initialize = async () => {
      try {
        // Check if IndexedDB is already initialized
        if (!(window as any).__DB_INITIALIZED__) {
          console.log('IndexedDB not yet initialized in BackupPage, initializing...');
          await localDB.init([
            { name: 'syncQueue', keyPath: 'id' },
            { name: 'orders', keyPath: 'id' },
            { name: 'customers', keyPath: 'id' },
            { name: 'products', keyPath: 'id' },
            { name: 'accounts', keyPath: 'id' },
            { name: 'backups', keyPath: 'id' },
          ]);
          
          (window as any).__DB_INITIALIZED__ = true;
          console.log('IndexedDB initialized in BackupPage');
        }
        
        if (isMounted) {
          console.log('Initializing backup system in BackupPage...');
          await initBackupSystem();
          console.log('Backup system initialized in BackupPage');
          
          if (isMounted) {
            setIsLoading(false);
          }
        }
      } catch (error) {
        console.error('Failed to initialize backup system in BackupPage:', error);
        if (isMounted) {
          setIsError(true);
          setErrorMessage(error instanceof Error ? error.message : 'Erro desconhecido');
          setIsLoading(false);
        }
      }
    };
    
    initialize();
    
    return () => {
      isMounted = false;
    };
  }, []);
  
  // Check for user authentication
  if (!user) {
    console.log('No user found in BackupPage, redirecting to /auth');
    return <Navigate to="/auth" replace />;
  }

  // Show loading state
  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto py-6 flex items-center justify-center min-h-[60vh]">
          <Card className="w-full max-w-md">
            <CardContent className="py-10 text-center">
              <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
              <p className="text-lg font-medium">Inicializando sistema de backup...</p>
              <p className="text-muted-foreground mt-2">Isso pode levar alguns segundos.</p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }
  
  // Show error state
  if (isError) {
    return (
      <Layout>
        <div className="container mx-auto py-6">
          <Card className="w-full border-red-200 bg-red-50">
            <CardContent className="py-10 text-center">
              <div className="text-red-500 mb-4 text-5xl">⚠️</div>
              <h3 className="text-xl font-bold text-red-700">Erro ao inicializar backup</h3>
              <p className="text-muted-foreground mt-2">{errorMessage || 'Erro desconhecido ao inicializar o sistema de backup.'}</p>
              <p className="mt-4">Tente recarregar a página ou verificar os logs do console.</p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }
  
  // Normal render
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
