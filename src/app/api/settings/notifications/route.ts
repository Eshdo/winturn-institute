import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const notifications = await db.getNotifications();
    return NextResponse.json({ notifications }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, senderName, message } = body;

    if (!senderName || !message) {
      return NextResponse.json({ error: 'senderName and message are required' }, { status: 400 });
    }

    const notification = await db.addNotification(type || 'teacher_message', senderName, message);
    return NextResponse.json(notification, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT() {
  try {
    const acknowledged = await db.markNotificationsRead();
    return NextResponse.json({ acknowledged }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
