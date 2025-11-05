import { NextRequest, NextResponse } from 'next/server';
import { GMBService, analyzeTasks } from '@/lib/gmbService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const accountId = request.nextUrl.searchParams.get('accountId') || 'demo-account';
    const locationId = request.nextUrl.searchParams.get('locationId') || 'demo-location';

    const gmbService = new GMBService(process.env.GMB_API_KEY || 'demo-key');
    const profile = await gmbService.getProfile(accountId, locationId);
    const tasks = analyzeTasks(profile);

    return NextResponse.json({ tasks, profile });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}
