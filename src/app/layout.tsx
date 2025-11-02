import "./globals.css";
import { ReactNode } from "react";
import { CopilotKit } from "@copilotkit/react-core";
import { Inter } from 'next/font/google'
import CopilotKitInitializer from "./component/copilotkit_initializer";
import { SessionProvider } from "./context/SessionContext"; // ADD THIS IMPORT

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({ children }: { children: ReactNode }) {
  const userToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNzYxNDA0MjA0LCJleHAiOjE3NjE0MDYwMDR9.Su7zbzhcPqigZI-BVVJ01oaar4heA6YMoNXeU42Y88s"
  const userId = "john_doe";
  const initialThreadId = 'thread_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 9);

  return (
    <html lang="en" className="dark">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet"/>
      </head>
      <body className={inter.className}>
        {/* WRAP WITH SessionProvider - THIS IS THE KEY CHANGE */}
        <SessionProvider userId={userId} sessionId={initialThreadId}>
          <CopilotKit 
            publicLicenseKey="ck_pub_f9bb1286700938ca71ca9db13b64e88b" 
            showDevConsole={false}
            runtimeUrl="/api/copilotkit" 
            agent="data_agent"
            properties={{
              userId: userId,
            }}
            headers={{
              "Authorization": `Bearer ${userToken}`,
            }}
            threadId={initialThreadId}
          >
            <CopilotKitInitializer> 
              {children}
            </CopilotKitInitializer>
          </CopilotKit>
        </SessionProvider>
      </body>
    </html>
  );
}