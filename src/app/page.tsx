"use client";

import "@copilotkit/react-ui/styles.css";
import {
  CopilotSidebar,
  AssistantMessageProps,
  Markdown,
  useChatContext,
  UserMessageProps,
  CopilotKitCSSProperties, 
  useCopilotChatSuggestions
} from "@copilotkit/react-ui";
import { useCoAgent, useCoAgentStateRender } from "@copilotkit/react-core";
import Dashboard from "./component/dashboard";
import React, {useEffect} from 'react';
// import { useCopilotChatHeadless_components } from "@copilotkit/react-core";

import { useState } from 'react';
import { Components } from 'react-markdown'; 
import { useSession } from "./context/SessionContext";

// Define the agent state type based on your actual state structure
type VannaConversationStep = {
  df?: string;
  sql?: string;
  columns?: string[];
  row_count?: number;
  timestamp?: string;
};

// type VannaArtifact = {
//   mime_type: string;
//   data: bytes;
// };

type VannaConversation = {
  id: string;
  steps: {
    "1_sql_generated"?: VannaConversationStep;
    "2_sql_executed"?: VannaConversationStep;
    "3_plot_code_generated"?: any;
    "4_figure_created"?: any;
  };
  artifact?: any;
  question?: string;
  timestamp?: string;
};

type AgentState = {
  vanna_conversations?: {
    current_id?: string;
    conversations?: {
      [key: string]: VannaConversation;
    };
  };
};


// Custom Assistant Message Component
// Custom Assistant Message Component
const CustomAssistantMessage = (props: AssistantMessageProps) => {
  const { icons } = useChatContext();
  const { message, isLoading, rawData } = props;
  const messageStyles = "px-4 rounded-xl pt-2 mb-5";
  const [isStateOpen, setIsStateOpen] = useState(false);


  // Custom markdown components with overflow handling
  const markdownComponents = {
    pre: (props: any) => (
      <pre
        {...props}
        style={{ overflow: 'auto', maxWidth: '100%' }}
        className="overflow-auto max-w-full"
      />
    ),
    code: (props: any) => (
      <code
        {...props}
        style={{ overflow: 'auto', maxWidth: '100%' }}
        className="overflow-auto max-w-full"
      />
    ),
    table: (props: any) => (
      <div style={{ overflow: 'auto', maxWidth: '100%' }} className="overflow-auto max-w-full">
        <table {...props} />
      </div>
    ),
  };

  return (
    <div className="flex flex-col gap-2">
      <div className={messageStyles}>
        <div 
          className="flex items-start gap-2 max-w-full overflow-auto break-words" 
          style={{ minWidth: 0, overflow: 'auto' }}
        >
          {message && (
            <Markdown 
              content={message.content || ""} 
              components={markdownComponents}
            />
          )}
        </div>

        {/*
        {rawData?.toolCalls && rawData.toolCalls.length > 0 && (
          <div className="mt-2 p-3 bg-gray-100 rounded-lg border border-gray-300 cursor-pointer">
            <div
              className="flex justify-between items-center"
              onClick={() => setIsStateOpen(!isStateOpen)}
            >
              <p className="font-semibold text-gray-800">
                Tool Calls:
              </p>
              <span className="text-gray-600 text-sm transform transition-transform duration-300">
                {isStateOpen ? '▲' : '▼'}
              </span>
            </div>

            {isStateOpen && (
              <pre className="text-xs overflow-auto bg-white p-2 mt-1 rounded text-gray-700 max-h-60">
                {JSON.stringify(
                  rawData.toolCalls.map((x: any) => x.function),
                  null,
                  2
                )}
              </pre>
            )}
          </div>
        )}
        */}

        {/*
        {rawData?.state && (
          <div className="mt-2 p-3 bg-gray-100 rounded-lg border border-gray-300 cursor-pointer">
            <div
              className="flex justify-between items-center"
              onClick={() => setIsStateOpen(!isStateOpen)}
            >
              <p className="font-semibold text-gray-800">
                Agent State
              </p>
              <span className="text-gray-600 text-sm transform transition-transform duration-300">
                {isStateOpen ? '▲' : '▼'}
              </span>
            </div>

            {isStateOpen && (
              <pre className="text-xs overflow-auto bg-white p-2 mt-2 rounded text-gray-800 max-h-60">
                {JSON.stringify(rawData.state, null, 2)}
              </pre>
            )}
          </div>
        )}
        */}
        {isLoading && icons.spinnerIcon}
      </div>
    </div>
  ); 
};

const CustomUserMessage = (props: UserMessageProps) => {
  const wrapperStyles = "flex items-center gap-2 justify-end mb-4";
  const messageStyles = "bg-blue-500 text-white py-2 px-4 rounded-xl break-words flex-shrink-0 max-w-[80%]";

  return (
    <div className={wrapperStyles}>
      <div className={messageStyles}>{props.message?.content}</div>
    </div>
  );
};


// Replace your VannaStateDisplay function with this optimized version:


function VannaStateDisplay() {
  const { state } = useCoAgent<AgentState>({
    name: "data_agent",
    initialState: {
      vanna_conversations: {
        current_id: "",
        conversations: {}
      }
    }
  });

  useCopilotChatSuggestions(
    {
      instructions: `Select 7 relevant questions from the lsit below for user based on the conversation context. 
      Selection:
      1. Energy Consumption Analysis
        - "What was the total energy consumption for site-1 last month?"
        - "Which site had the highest energy usage in July 2025?"
        - "Show me the daily energy consumption trend for pminc1 over the past week"
        - "Compare energy consumption between site-1 and site-2 for Q2 2025"
      2. Power Demand & Load Analysis
        - "What was the peak power demand at site-1 last month?"
        - "Show me the hourly power consumption pattern for the last 7 days"
        - "When does site-2 typically experience peak electrical load?"
        - "What is the load factor for pminc2 over the past month?"
      3. Chiller Performance
        - "What is the average temperature differential (ΔT) for chiller ch2 this week?"
        - "Which chiller is operating most efficiently based on supply/return temperatures?"
        - "Show me the chiller water flow rate trends over the past 24 hours"
        - "Has the chiller supply temperature been within the 6-8°C setpoint range?"
      4. Electrical Quality
        - "Is there any phase imbalance in pminc1?"
        - "Show me the power factor trends for all power meters"
        - "Are there any voltage stability issues at site-1?"
        - "What is the current load on each phase of pminc2?"
      5. Anomaly Detection & Diagnostics
        - "Why did power consumption spike at 3am last month?"
        - "Are there any unusual patterns in the chiller flow rates?"
        - "Which equipment had the most downtime last week?"
        - "Did any meter readings fall outside normal ranges?"
      6. Efficiency & Optimization
        - "What is the energy efficiency of our chiller system?"
        - "How much energy could we save by improving power factor to 0.95?"
        - "What are the operating hours for each chiller?"
        - "Which time periods have the lowest power costs based on consumption patterns?"
      7. Comparative Analysis
        - "Compare the energy efficiency across all sites"
        - "How does current week's consumption compare to the same week last year?"
        - "Which site has the most stable voltage supply?"
        - "What is the performance difference between ch2 and ch3 chillers?"`,
      minSuggestions: 5,
      maxSuggestions: 10,
    },
    [state?.vanna_conversations?.current_id], 
  );

  const [isOpen, setIsOpen] = useState(true);
  const [position, setPosition] = useState({ x: 100, y: 20 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // ✅ Remove all console.logs to prevent render loop
  // Only add them temporarily for debugging if needed

  // Get current conversation - use useMemo to prevent recalculation
  const currentConversation = React.useMemo(() => {
    const currentId = state?.vanna_conversations?.current_id;
    return currentId
      ? state?.vanna_conversations?.conversations?.[currentId]
      : null;
  }, [state]);

  // Mouse handlers for dragging
  const handleMouseDown = React.useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.drag-handle')) {
      setIsDragging(true);
      setDragOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      });
    }
  }, [position]);

  const handleMouseUp = React.useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseMove = React.useCallback((e: MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    }
  }, [isDragging, dragOffset]);

  // Add/remove event listeners
  React.useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  React.useEffect(() => {
    console.log('🎯 Chat suggestions state:', {
      currentId: state?.vanna_conversations?.current_id,
      hasConversations: !!state?.vanna_conversations?.conversations,
    });
  }, [state?.vanna_conversations?.current_id]);
  
  if (!currentConversation) {
    return null;
  }

  const sqlGenerated = currentConversation.steps?.["1_sql_generated"];
  const sqlExecuted = currentConversation.steps?.["2_sql_executed"];

  // Minimized button
  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 left-4 z-50 bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all duration-200 hover:scale-105"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
        <span className="font-semibold">Query Results</span>
        {sqlExecuted?.row_count !== undefined && (
          <span className="bg-purple-800 px-2 py-0.5 rounded text-xs">
            {sqlExecuted.row_count} rows
          </span>
        )}
      </button>
    );
  }

  // Full draggable overlay
  return (
    <div
      className="fixed z-50 w-full max-w-2xl"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        cursor: isDragging ? 'grabbing' : 'default'
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Rest of the component JSX remains the same */}
      <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden">
        <div className="drag-handle bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 flex items-center justify-between cursor-grab active:cursor-grabbing">
          <h2 className="text-white font-semibold flex items-center gap-2 select-none">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            Query Results
            <span className="text-xs text-purple-200 font-normal ml-2">(drag to move)</span>
          </h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white hover:bg-white/20 rounded-full p-1 transition-colors duration-200"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-3">
          {currentConversation.question && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
              <h3 className="font-semibold text-purple-900 text-sm mb-1">
                Question:
              </h3>
              <p className="text-sm text-purple-800">
                {currentConversation.question}
              </p>
            </div>
          )}

          {sqlGenerated?.sql && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <h3 className="font-semibold text-blue-900 text-sm mb-2">
                Generated SQL:
              </h3>
              <pre className="text-xs bg-white p-2 text-blue-900 rounded overflow-auto border border-blue-100">
                {sqlGenerated.sql}
              </pre>
              {sqlGenerated.timestamp && (
                <p className="text-xs text-blue-600 mt-1">
                  {new Date(sqlGenerated.timestamp).toLocaleString()}
                </p>
              )}
            </div>
          )}

          {sqlExecuted && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <h3 className="font-semibold text-green-900 text-sm mb-2">
                Query Results:
              </h3>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-green-700">Rows:</span>
                  <span className="text-green-900">{sqlExecuted.row_count ?? 0}</span>
                </div>

                {sqlExecuted.columns && sqlExecuted.columns.length > 0 && (
                  <div>
                    <p className="font-medium text-green-700 text-sm mb-1">
                      Columns:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {sqlExecuted.columns.map((col) => (
                        <span
                          key={col}
                          className="px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded"
                        >
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {sqlExecuted.df && (
                  <div>
                    <p className="font-medium text-green-700 text-sm mb-1">
                      Data:
                    </p>
                    <pre className="text-xs bg-white text-green-700 p-2 rounded overflow-auto max-h-40 border border-green-100">
                      {JSON.stringify(JSON.parse(sqlExecuted.df), null, 2)}
                    </pre>
                  </div>
                )}

                {sqlExecuted.row_count === 0 && (
                  <div className="text-sm text-green-600 italic">
                    No records found matching the criteria.
                  </div>
                )}

                {sqlExecuted.timestamp && (
                  <p className="text-xs text-green-600 mt-1">
                    Executed: {new Date(sqlExecuted.timestamp).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="text-xs text-gray-500 text-center">
            Conversation ID: {currentConversation.id}
          </div>
        </div>
      </div>
    </div>
  );
}

// Replace the entire VannaArtifactDisplay function with this fixed version:
function VannaArtifactDisplay() {
  // Get session data from context
  const { userId, sessionId } = useSession();
  
  const { state } = useCoAgent<AgentState>({
    name: "data_agent",
    initialState: {
      vanna_conversations: {
        current_id: "",
        conversations: {}
      }
    }
  });

  // Local state for the fetched image
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Drag and Toggle State
  const [isOpen, setIsOpen] = useState(true);
  const [position, setPosition] = useState({ x: 100, y: 450 }); 
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Get current conversation and artifact filename - use useMemo to prevent recalculation
  const currentConversation = React.useMemo(() => {
    const currentId = state?.vanna_conversations?.current_id;
    return currentId
      ? state?.vanna_conversations?.conversations?.[currentId]
      : null;
  }, [state]);

const filename = React.useMemo(() => {
    const artifact = currentConversation?.artifact;

    if (typeof artifact === 'string') {
        // If the agent sends the filename directly as a string
        return artifact; 
    }
    if (typeof artifact === 'object' && artifact !== null && artifact.filename) {
        // If the agent sends the filename inside a nested object (as your type definition suggests)
        return artifact.filename;
    }
    // Fallback to check the steps, as a safety (though your state shows 'artifact' is set directly)
    if (currentConversation?.steps?.["4_figure_created"]?.filename) {
        return currentConversation.steps["4_figure_created"].filename;
    }
    
    return null; // Return null if not found
}, [currentConversation]);

  // Mouse handlers for dragging
  const handleMouseDown = React.useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.drag-handle')) {
      setIsDragging(true);
      setDragOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      });
    }
  }, [position]);

  const handleMouseUp = React.useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseMove = React.useCallback((e: MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    }
  }, [isDragging, dragOffset]);

  React.useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // ✅ FIXED: Fetch artifact - ensure all dependencies are always defined
  useEffect(() => {
    // Guard clause: don't run if we don't have the required data
    console.log('🎯 VannaArtifactDisplay useEffect - filename:', filename);
    
    if (!filename || !userId || !sessionId) {
      setImageUrl(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    console.log('🎬 useEffect triggered with:', { filename, userId, sessionId });

    const fetchImage = async () => {
      console.log('🚀 Starting fetchImage...');
      setIsLoading(true);
      setError(null);
      
      try {
        const params = new URLSearchParams();
        params.append('filename', filename);
        params.append('user_id', userId);
        params.append('session_id', sessionId);

        const fullUrl = `/api/files?${params.toString()}`;
        console.log('🌐 Fetching from:', fullUrl);

        const response = await fetch(fullUrl);
        console.log('📊 Response status:', response.status);
        
        if (!response.ok) {
          let errData;
          try {
            errData = await response.json();
            console.error('❌ Error data:', errData);
          } catch (parseError) {
            errData = { detail: `Error: ${response.statusText}` };
          }
          throw new Error(errData.detail || `Error fetching artifact: ${response.statusText}`);
        }

        const responseData = await response.json();
        console.log('📦 Response data:', {
          mime_type: responseData.mime_type,
          data_length: responseData.data?.length || 0
        });

        const { mime_type, data } = responseData;

        if (!mime_type || !data) {
          throw new Error("Invalid artifact response from API");
        }

        // Handle different file types
        if (mime_type.startsWith('image/')) {
          console.log('🖼️ Processing image artifact...');
          let base64Data = data;
          if (typeof data === 'object' && data.type === 'Buffer') {
            base64Data = btoa(String.fromCharCode(...new Uint8Array(data.data)));
          }
          const dataUrl = `data:${mime_type};base64,${base64Data}`;
          setImageUrl(dataUrl);
          console.log('✅ Image loaded successfully');
        } else if (mime_type === 'text/html') {
          console.log('📄 Processing HTML artifact...');
          const htmlContent = atob(data);
          const blob = new Blob([htmlContent], { type: 'text/html' });
          const blobUrl = URL.createObjectURL(blob);
          setImageUrl(blobUrl);
          console.log('✅ HTML loaded successfully');
        } else {
          throw new Error(`Unsupported file type: ${mime_type}`);
        }

      } catch (err) {
        console.error("❌ Error in fetchImage:", err);
        setError(err instanceof Error ? err.message : "An unknown error occurred");
        setImageUrl(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchImage();
    
    // Cleanup
    return () => {
      if (imageUrl && imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [filename, userId, sessionId]); // ✅ All dependencies are always defined (strings)

  // Minimized button
  if (!isOpen) {
    if (!isLoading && !imageUrl && !error) return null;

    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 left-44 z-50 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all duration-200 hover:scale-105"
      >
        <svg 
          className="w-5 h-5"
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24" 
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" 
          />
        </svg>
        <span className="font-semibold">Generated Chart</span>
        {isLoading && (
          <span className="bg-blue-800 px-2 py-0.5 rounded text-xs">
            Loading...
          </span>
        )}
        {error && (
          <span className="bg-red-800 px-2 py-0.5 rounded text-xs">
            Error
          </span>
        )}
      </button>
    );
  }

  // Don't render if nothing to show
  if (!filename && !isLoading && !error) {
    return null;
  }

  // Full draggable overlay
  return (
    <div
      className="fixed z-50 w-full max-w-lg"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        cursor: isDragging ? 'grabbing' : 'default'
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden">
        <div className="drag-handle bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 flex items-center justify-between cursor-grab active:cursor-grabbing">
          <h2 className="text-white font-semibold flex items-center gap-2 select-none">
            <svg 
              className="w-5 h-5"
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24" 
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" 
              />
            </svg>
            Generated Chart
            <span className="text-xs text-blue-200 font-normal ml-2">(drag to move)</span>
          </h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white hover:bg-white/20 rounded-full p-1 transition-colors duration-200"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-3">
          {isLoading && (
            <div className="flex justify-center items-center h-48">
              <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="ml-3 text-gray-700">Loading chart...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
              <h3 className="font-semibold text-red-800 text-sm mb-1">
                Failed to load chart
              </h3>
              <p className="text-xs text-red-700">{error}</p>
            </div>
          )}

          {imageUrl && !isLoading && (
            <>
              {(filename?.endsWith('.html') || imageUrl.startsWith('blob:')) ? (
                <iframe
                  src={imageUrl}
                  title="Generated Chart"
                  className="w-full h-96 rounded-lg border border-gray-200 shadow-sm"
                  sandbox="allow-scripts allow-same-origin"
                />
              ) : (
                <img 
                  src={imageUrl} 
                  alt="Generated Chart Artifact"
                  className="w-full h-auto rounded-lg border border-gray-200 shadow-sm"
                />
              )}
            </>
          )}

          <div className="text-xs text-gray-500 text-center">
            Artifact: {filename || "None"}
          </div>
        </div>
      </div>
    </div>
  );
}
// Agent State Renderer (for sidebar display)
function AgentStateRenderer() {
  useCoAgentStateRender<AgentState>({
    name: "data_agent",
    render: ({ state }) => {
      const currentId = state?.vanna_conversations?.current_id;
      const currentConversation = currentId
        ? state?.vanna_conversations?.conversations?.[currentId]
        : null;

      if (!currentConversation) {
        return <div>Conversation is empty</div>;
      }

      return (
        <div className="p-3 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg border border-purple-200 mb-2">
          <div className="font-semibold text-purple-900 text-sm mb-1">
            🤖 Agent Processing
          </div>

          {currentConversation.question && (
            <div className="text-xs text-gray-700 mb-2">
              <strong>Q:</strong> {currentConversation.question}
            </div>
          )}

          {/* Show processing steps */}
          <div className="space-y-1">
            {currentConversation.steps?.["1_sql_generated"] && (
              <div className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span>SQL Generated</span>
              </div>
            )}
            {currentConversation.steps?.["2_sql_executed"] && (
              <div className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span>
                  Query Executed ({currentConversation.steps["2_sql_executed"].row_count ?? 0} rows)
                </span>
              </div>
            )}
          </div>
        </div>
      );
    },
  });

  return null;
}

export default function YourApp() {
  return (
    <div className="h-screen w-full flex relative">
      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-auto">
        <AgentStateRenderer />
        
        <div className="flex-1">
          <Dashboard />
        </div>
      </div>

      {/* Draggable overlay display */}
      <VannaStateDisplay />
      <VannaArtifactDisplay />
      {/* Sidebar */}
      <div style={
        {
          "--copilot-kit-primary-color": "#ffffffff",
          "--copilot-kit-background-color": "#222222",
          "--copilot-kit-contrast-color": "#000000ff",
          "--copilot-kit-secondary-color": "#c9c9c9ff",
          "--copilot-kit-secondary-contrast-color": "#ffffffff",
          "--copilot-kit-separator-color": "#878787ff",
          "--copilot-kit-muted-color": "#ffffffff",
          "--copilot-kit-error-background": "#222222",
        } as CopilotKitCSSProperties
      }>
        <CopilotSidebar
          labels={{
            title: "Manufacturing Data Agent",
            initial: "You are now connected to a manufacturing data agent.",
          }}
          AssistantMessage={CustomAssistantMessage}
          UserMessage={CustomUserMessage}
        />
      </div>
    </div>
  );
}