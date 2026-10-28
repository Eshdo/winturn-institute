import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const students = await db.getStudents();
    const payments = await db.getPayments();
    return NextResponse.json({ students, payments }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, name, address, phone, parentName, parentPhone, dob, grade, subjects, normalSubjects, revisionSubjects, status } = body;
    
    if (!name || !address || !phone || !parentName || !parentPhone || !dob || grade === undefined || !subjects || !Array.isArray(subjects)) {
      return NextResponse.json({ error: 'Missing required student fields (name, address, phone, parentName, parentPhone, dob, grade, subjects)' }, { status: 400 });
    }

    const newStudent = await db.addStudent({
      id,
      name,
      address,
      phone,
      parentName,
      parentPhone,
      dob,
      grade: Number(grade),
      subjects,
      normalSubjects: normalSubjects || subjects,
      revisionSubjects: revisionSubjects || [],
      status: status || 'Active',
      joinedDate: new Date().toISOString().split('T')[0]
    });

    return NextResponse.json(newStudent, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 });
    }

    const body = await request.json();
    
    if (body.grade !== undefined) {
      body.grade = Number(body.grade);
    }

    const updated = await db.updateStudent(id, body);
    
    if (!updated) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 });
    }

    const success = await db.deleteStudent(id);
    if (!success) {
      return NextResponse.json({ error: 'Student delete failed' }, { status: 400 });
    }

    return NextResponse.json({ message: 'Student deleted successfully' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
