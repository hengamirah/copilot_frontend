'use client';

import React, { useEffect } from 'react';
import { useCopilotContext } from '@copilotkit/react-core';

interface CopilotKitInitializerProps {
  children: React.ReactNode;
}

// ⚠️ This component MUST be marked with "use client"
export default function CopilotKitInitializer({ children }: CopilotKitInitializerProps) {
  // 💡 This hook can now be called because the component is a Client Component
  const { threadId, setThreadId } = useCopilotContext();

  useEffect(() => {
    // 💡 Logic to initialize threadId on the client
    
    // 1. Check if a threadId already exists (e.g., from a URL param or localStorage)
    // For now, we'll hardcode the thread ID as you had it.
    const hardcodedThreadId = "thread_123";

    if (!threadId) {
      // 2. Set the threadId if it's the first render or a new session
      setThreadId(hardcodedThreadId);
    }

    // Optional: Log the state for debugging
    console.log(`CopilotKit Initializer: Current threadId is ${threadId || hardcodedThreadId}`);

  }, [threadId, setThreadId]);

  return <>{children}</>;
}