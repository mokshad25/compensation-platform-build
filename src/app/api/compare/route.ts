import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const ids = req.nextUrl.searchParams.getAll('ids');
  void ids;
  return NextResponse.json({ data: [] });
}
