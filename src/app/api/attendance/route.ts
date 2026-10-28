import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const grade = searchParams.get('grade');
    const subject = searchParams.get('subject');
    const classType = searchParams.get('classType');
    const monthParam = searchParams.get('month');
    let list = await db.getAttendances();

    if (monthParam && monthParam !== 'all') {
      list = list.filter(a => a.month === monthParam);
    } else if (!monthParam) {
      const defaultMonth = await db.getActiveSystemMonth();
      list = list.filter(a => a.month === defaultMonth);
    }

    if (grade) {
      list = list.filter(a => a.grade === Number(grade));
    }
    if (subject) {
      list = list.filter(a => a.subject.toLowerCase() === subject.toLowerCase());
    }
    if (classType) {
      list = list.filter(a => (a.classType || 'Theory') === classType);
    }

    return NextResponse.json({ attendances: list }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { studentId, subject, month, weeks, classType } = body;

    if (!studentId || !subject || !month || !weeks) {
      return NextResponse.json({ error: 'Missing required attendance fields' }, { status: 400 });
    }

    const updated = await db.markAttendance(studentId, subject, month, weeks, classType);
    if (!updated) {
      return NextResponse.json({ error: 'Attendance record not found' }, { status: 404 });
    }

    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
