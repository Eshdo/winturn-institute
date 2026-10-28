import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const teachers = await db.getTeachers();
    const payroll = await db.getPayroll();
    return NextResponse.json({ teachers, payroll }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, username, password, subject, grades, sharePercentage, teachesOlRevision, status } = body;

    if (!name || !email || !phone || !username || !password || !subject || !grades || !Array.isArray(grades) || sharePercentage === undefined) {
      return NextResponse.json({ error: 'Missing required teacher fields (name, email, phone, username, password, subject, grades, sharePercentage)' }, { status: 400 });
    }

    const newTeacher = await db.addTeacher({
      name,
      email,
      phone,
      username,
      password,
      subject,
      grades: grades.map(Number),
      sharePercentage: Number(sharePercentage),
      teachesOlRevision: !!teachesOlRevision,
      status: status || 'Active',
      joinedDate: new Date().toISOString().split('T')[0]
    });

    return NextResponse.json(newTeacher, { status: 201 });
  } catch (error: any) {
    const status = error.message.includes('already taken') ? 400 : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Teacher ID is required' }, { status: 400 });
    }

    const body = await request.json();

    // Map list of grades if provided
    if (body.grades !== undefined && Array.isArray(body.grades)) {
      body.grades = body.grades.map(Number);
    }
    if (body.sharePercentage !== undefined) {
      body.sharePercentage = Number(body.sharePercentage);
    }

    const updated = await db.updateTeacher(id, body);

    if (!updated) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
    }

    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    const status = error.message.includes('already taken') ? 400 : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Teacher ID is required' }, { status: 400 });
    }

    const success = await db.deleteTeacher(id);
    if (!success) {
      return NextResponse.json({ error: 'Teacher delete failed' }, { status: 400 });
    }

    return NextResponse.json({ message: 'Teacher deleted successfully' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
