import { NextRequest, NextResponse } from 'next/server';
import { GMBService } from '@/lib/gmbService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const accountId = request.nextUrl.searchParams.get('accountId') || 'demo-account';
    const locationId = request.nextUrl.searchParams.get('locationId') || 'demo-location';

    const gmbService = new GMBService(process.env.GMB_API_KEY || 'demo-key');
    const profile = await gmbService.getProfile(accountId, locationId);

    return NextResponse.json(profile);
  } catch (error) {
    console.error('Error fetching GMB profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { accountId, locationId, updates } = await request.json();

    const gmbService = new GMBService(process.env.GMB_API_KEY || 'demo-key');
    const updatedProfile = await gmbService.updateProfile(accountId, locationId, updates);

    return NextResponse.json(updatedProfile);
  } catch (error) {
    console.error('Error updating GMB profile:', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
