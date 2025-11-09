import {
  CopilotRuntime,
  GoogleGenerativeAIAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";
import { HttpAgent } from "@ag-ui/client";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const userId = req.headers.get("authorization")?.replace("Bearer ", "");

  if (!userId) {
    return new Response("Unauthorized: userId is missing", { status: 401 });
  }

  const serviceAdapter = new GoogleGenerativeAIAdapter({
    model: "gemini-2.5-flash",
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || "AIzaSyAwirkRjI6FMtrnGgu8t1Fgyq5zb0CfSWI",
  });

  const dataAgent = new HttpAgent({
    url: "http://localhost:8000/api/agent",
    headers: {
      "X-User-Id": userId,
    },
  });

  const runtime = new CopilotRuntime({
    agents: {
      data_agent: dataAgent,
    },
  });

  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter,
    endpoint: "/api/copilotkit",
  });

  return handleRequest(req);
}