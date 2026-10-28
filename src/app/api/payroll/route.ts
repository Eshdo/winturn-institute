import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get('teacherId');
    const month = searchParams.get('month') || await db.getActiveSystemMonth();

    if (teacherId) {
      const calc = await db.calculateTeacherPayroll(teacherId, month);
      if (!calc) return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
      return NextResponse.json(calc, { status: 200 });
    }

    // Otherwise, return consolidated payroll list
    const payroll = await db.getPayroll();
    return NextResponse.json({ payroll }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { teacherId, month, advancedMoney, paperPrintCost, customConditions, additionMoney } = body;

    if (!teacherId || !month) {
      return NextResponse.json({ error: 'Teacher ID and month are required' }, { status: 400 });
    }

    const recorded = await db.recordPayrollPayout(
      teacherId,
      month,
      advancedMoney !== undefined ? Number(advancedMoney) : 0,
      paperPrintCost !== undefined ? Number(paperPrintCost) : 0,
      customConditions || "",
      additionMoney !== undefined ? Number(additionMoney) : 0
    );
    if (!recorded) {
      return NextResponse.json({ error: 'Failed to record payout' }, { status: 404 });
    }

    return NextResponse.json(recorded, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
