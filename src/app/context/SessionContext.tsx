// Create a new file: app/context/SessionContext.tsx
'use client';

import React, { createContext, useContext, ReactNode } from 'react';

interface SessionContextType {
  userId: string;
  sessionId: string;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ 
  children, 
  userId, 
  sessionId 
}: { 
  children: ReactNode;
  userId: string;
  sessionId: string;
}) {
  return (
    <SessionContext.Provider value={{ userId, sessionId }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}