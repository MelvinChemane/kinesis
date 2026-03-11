import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();

  const res = await fetch('http://localhost:3001/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  // CHECK TERMINAL OUTPUT FOR THESE
  console.log('Raw status:', res.status);
  console.log('Raw data:', JSON.stringify(data, null, 2));

  const token = data.data?.session?.access_token || data.session?.access_token;
  //const role = data.data?.user?.role || data.user?.role;
  const role = data.user?.user_metadata?.role || data.session?.user?.user_metadata?.role;

  console.log('Token found:', token ? 'YES - ' + token.substring(0, 20) : 'NO');
  console.log('Role found:', role ?? 'NOT FOUND');

  if (!res.ok) {
    return NextResponse.json(data, { status: res.status });
  }

  const response = NextResponse.json(data);

  if (token) {
    response.cookies.set('token', token, {
      httpOnly: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 86400,
    });
  }
  if (role) {
    response.cookies.set('role', role, {
      httpOnly: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 86400,
    });
  }

  return response;
}