import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const status = await db.getStorageStatus();
    return NextResponse.json(status, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { simulateFull } = body;

    if (simulateFull === undefined) {
      return NextResponse.json({ error: 'simulateFull is required' }, { status: 400 });
    }

    const success = await db.setSimulatedStorageFull(simulateFull);
    if (!success) {
      return NextResponse.json({ error: 'Failed to update simulation settings' }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    // Verify that storage is indeed full (or simulated full) before allowing purge
    const status = await db.getStorageStatus();
    if (!status.isFull) {
      return NextResponse.json({ error: 'Storage cleanup is only active and authorized when MongoDB storage limit is reached' }, { status: 400 });
    }

    const result = await db.cleanMonthlyData();
    return NextResponse.json({ 
      message: 'Monthly records purged successfully', 
      purged: result 
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
