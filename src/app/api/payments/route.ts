import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { paymentId, paidDate, amount } = body;

    if (!paymentId) {
      return NextResponse.json({ error: 'Payment ID is required' }, { status: 400 });
    }

    const dateToRecord = paidDate || new Date().toISOString().split('T')[0];
    const updatedPayment = await db.recordPayment(paymentId, dateToRecord, amount !== undefined ? Number(amount) : undefined);

    if (!updatedPayment) {
      return NextResponse.json({ error: 'Payment record not found' }, { status: 404 });
    }

    return NextResponse.json(updatedPayment, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
