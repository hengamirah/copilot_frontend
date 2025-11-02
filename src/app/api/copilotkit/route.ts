import {
  CopilotRuntime,
  ExperimentalEmptyAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";
import { HttpAgent } from "@ag-ui/client";
import { NextRequest } from "next/server";

const serviceAdapter = new ExperimentalEmptyAdapter();

export const POST = async (req: NextRequest) => {
  // Extract userId from the incoming request
  // You can get it from headers, auth token, or query params
  let userId = req.headers.get("authorization")?.replace("Bearer ", "") 

  console.log("userId: ", userId)

  if (!userId) {
    return new Response("Unauthorized: userId is missing", { status: 401 });
  }
  
  // Create a new HttpAgent instance with the dynamic userId in headers
  const dataAgent = new HttpAgent({
    url: "http://localhost:8000/api/agent",
    headers: {
      "X-User-Id": userId
    }
  });

  // Create runtime with the agent that has the userId header
  const runtime = new CopilotRuntime({
    agents: {
      "data_agent": dataAgent,
    }
  });

  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter,
    endpoint: "/api/copilotkit",
  });

  return handleRequest(req);
};