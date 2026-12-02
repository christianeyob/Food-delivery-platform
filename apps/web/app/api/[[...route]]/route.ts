// apps/web/app/api/[[...route]]/route.ts
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ route?: string[] }> }
) {
  return proxyRequest(request, await params, 'GET');
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ route?: string[] }> }
) {
  return proxyRequest(request, await params, 'POST');
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ route?: string[] }> }
) {
  return proxyRequest(request, await params, 'PUT');
}
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ route?: string[] }> }
) {
  return proxyRequest(request, await params, 'PATCH');
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ route?: string[] }> }
) {
  return proxyRequest(request, await params, 'DELETE');
}

async function proxyRequest(
  request: NextRequest,
  params: { route?: string[] },
  method: string
) {
  try {
    // Build the backend URL - include /api prefix
    const path = params.route?.join('/') || '';
    // Make sure we include /api in the path
    const url = new URL(`${BACKEND_URL}/api/${path}`);
    
    console.log('🔍 Proxy Debug:');
    console.log('  - Original path:', path);
    console.log('  - Backend URL:', url.toString());
    console.log('  - Method:', method);
    console.log('  - Origin header:', request.headers.get('origin'));
    console.log('  - Cookies from request:', request.headers.get('cookie'));

    // Copy query parameters
    request.nextUrl.searchParams.forEach((value, key) => {
      url.searchParams.append(key, value);
    });

    // Get request body for non-GET requests
    let body = null;
    if (method !== 'GET' && method !== 'HEAD') {
      body = await request.text();
      console.log('  - Request body:', body);
    }

    // Prepare headers - IMPORTANT: Forward the Origin header
    const headers: HeadersInit = {
      'Content-Type': request.headers.get('content-type') || 'application/json',
      'Cookie': request.headers.get('cookie') || '',
    };

    // Forward Origin header if it exists (this fixes the MISSING_OR_NULL_ORIGIN error)
    const origin = request.headers.get('origin');
    if (origin) {
      headers['Origin'] = origin;
    }

    // Forward Host header
    const host = request.headers.get('host');
    if (host) {
      headers['Host'] = host;
    }

    // Forward request to backend
    const response = await fetch(url.toString(), {
      method,
      headers,
      body,
    });

    console.log('  - Backend response status:', response.status);
    
    // Get response data
    const responseData = await response.text();
    
    // Create response
    const proxyResponse = new NextResponse(responseData, {
      status: response.status,
      statusText: response.statusText,
    });

    // Forward cookies from backend to browser
    const cookies = response.headers.getSetCookie();
    console.log('  - Cookies from backend:', cookies);
    
    cookies.forEach(cookie => {
      proxyResponse.headers.append('Set-Cookie', cookie);
    });

    // Forward other headers
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() !== 'set-cookie') {
        proxyResponse.headers.set(key, value);
      }
    });

    console.log('✅ Proxy request completed');
    return proxyResponse;
  } catch (error) {
    console.error('❌ Proxy Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}