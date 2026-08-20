import React, { createContext, useContext, useState, ReactNode } from 'react';

type WorkspaceMode = 'LIVE' | 'DEMO';

interface WorkspaceContextType {
  mode: WorkspaceMode;
  setMode: (mode: WorkspaceMode) => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const WorkspaceProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setModeState] = useState<WorkspaceMode>(() => {
    const saved = localStorage.getItem('workspaceMode');
    return (saved === 'LIVE' || saved === 'DEMO') ? saved : 'DEMO';
  });

  const setMode = (mode: WorkspaceMode) => {
    setModeState(mode);
    localStorage.setItem('workspaceMode', mode);
  };

  return (
    <WorkspaceContext.Provider value={{ mode, setMode }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('useWorkspace must be used within WorkspaceProvider');
  
  const fetchWithWorkspace = (url: string, options: RequestInit = {}) => {
    const headers = {
      ...options.headers,
      'X-Workspace-Mode': context.mode,
    };
    return fetch(url, { ...options, headers });
  };
  
  return { ...context, fetchWithWorkspace };
};
