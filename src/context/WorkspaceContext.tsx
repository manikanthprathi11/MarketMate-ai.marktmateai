import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { OverviewResponse } from '../types';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

interface WorkspaceContextValue {
  overview: OverviewResponse | null;
  loadingOverview: boolean;
  demoLoading: boolean;
  workspaceVersion: number;
  refreshOverview: () => Promise<void>;
  loadSampleDemo: () => Promise<void>;
  resetWorkspace: () => Promise<void>;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [demoLoading, setDemoLoading] = useState(false);
  const [workspaceVersion, setWorkspaceVersion] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const refreshOverview = useCallback(async () => {
    try {
      const data = await api.getOverview();
      setOverview(data);
    } catch (err) {
      console.error('Failed to load overview:', err);
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    void refreshOverview();
  }, [refreshOverview]);

  const loadSampleDemo = useCallback(async () => {
    setDemoLoading(true);
    try {
      await api.loadDemo();
      await refreshOverview();
      setWorkspaceVersion((v) => v + 1);
      pushToast({
        type: 'success',
        title: 'Sample Café Demo Loaded',
        description: 'Brew & Crumb Neighbourhood Café workspace is ready across all 8 steps.',
      });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Could not load demo',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setDemoLoading(false);
    }
  }, [pushToast, refreshOverview]);

  const resetWorkspace = useCallback(async () => {
    setDemoLoading(true);
    try {
      await api.resetDemo();
      await refreshOverview();
      setWorkspaceVersion((v) => v + 1);
      pushToast({
        type: 'info',
        title: 'Workspace Reset',
        description: 'Cleared back to an empty workspace ready for your business.',
      });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Reset failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setDemoLoading(false);
    }
  }, [pushToast, refreshOverview]);

  return (
    <WorkspaceContext.Provider
      value={{
        overview,
        loadingOverview,
        demoLoading,
        workspaceVersion,
        refreshOverview,
        loadSampleDemo,
        resetWorkspace,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider');
  }
  return ctx;
}
