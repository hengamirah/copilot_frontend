import { NextRequest, NextResponse } from 'next/server';

// 1. Define the base URL for your Python backend.
// It's best to use an environment variable (process.env.BACKEND_API_URL)
// We provide a fallback for local development.
const BACKEND_URL = process.env.BACKEND_API_URL || 'http://0.0.0.0:8000';

/**
 * GET /api/files
 * Proxies requests to the Python backend to retrieve artifact data
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  
  // Extract query parameters
  const user_id = searchParams.get('user_id');
  const session_id = searchParams.get('session_id');
  const filename = searchParams.get('filename');

  // Build backend URL with query parameters
  const backendApiUrl = new URL(`${BACKEND_URL}/api/files`);
  if (user_id) backendApiUrl.searchParams.append('user_id', user_id);
  if (session_id) backendApiUrl.searchParams.append('session_id', session_id);
  if (filename) backendApiUrl.searchParams.append('filename', filename);

  try {
    console.log(`Proxying request to: ${backendApiUrl.toString()}`);
    
    const backendResponse = await fetch(backendApiUrl.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!backendResponse.ok) {
      const errorData = await backendResponse.json().catch(() => ({
        detail: `Backend error: ${backendResponse.statusText}`
      }));
      
      console.error('Backend error:', errorData);
      
      return NextResponse.json(
        errorData,
        { status: backendResponse.status }
      );
    }

    // Get the data from backend
    const data = await backendResponse.json();
    
    // Validate response structure
    if (!data.mime_type || !data.data) {
      console.error('Invalid backend response structure:', data);
      return NextResponse.json(
        { detail: 'Invalid response from backend: missing mime_type or data' },
        { status: 500 }
      );
    }

    console.log(`Successfully retrieved artifact: ${filename}, mime_type: ${data.mime_type}`);
    
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error proxying request to backend:', error);
    
    const errorMessage = error instanceof Error 
      ? `Failed to connect to backend: ${error.message}`
      : 'Failed to connect to backend service';

    return NextResponse.json(
      { detail: errorMessage },
      { status: 503 }
    );
  }
}