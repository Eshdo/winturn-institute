import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Run self-healing database seeding & reconciliation check for activeSystemMonth
    await db.syncPendingPaymentsWithSettings();

    const gradeFees = await db.getGradeFees();
    const subjects = await db.getSubjects();
    const olRevisionFee = await db.getOLRevisionFee();
    const revisionEnabledSubjects = await db.getRevisionEnabledSubjects();
    const olRevisionSubjectFees = await db.getOLRevisionSubjectFees();
    const activeSystemMonth = await db.getActiveSystemMonth();
    return NextResponse.json({ gradeFees, subjects, olRevisionFee, revisionEnabledSubjects, olRevisionSubjectFees, activeSystemMonth }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, grade, fee, name, id, subjects } = body;

    if (action === 'addGrade') {
      if (grade === undefined || fee === undefined) {
        return NextResponse.json({ error: 'Grade number and default monthly fee are required.' }, { status: 400 });
      }
      const existing = await db.getGradeFees();
      if (existing.some(gf => gf.grade === Number(grade))) {
        return NextResponse.json({ error: `Grade ${grade} already exists.` }, { status: 400 });
      }
      const newGrade = await db.addGradeFee(Number(grade), Number(fee));
      await db.syncPendingPaymentsWithSettings();
      return NextResponse.json(newGrade, { status: 200 });
    }

    if (action === 'deleteGrade') {
      if (grade === undefined) {
        return NextResponse.json({ error: 'Grade value is required.' }, { status: 400 });
      }
      const deleted = await db.deleteGradeFee(Number(grade));
      await db.syncPendingPaymentsWithSettings();
      return NextResponse.json({ success: deleted }, { status: 200 });
    }

    if (action === 'addSubject') {
      if (!name || !name.trim()) {
        return NextResponse.json({ error: 'Subject name is required.' }, { status: 400 });
      }
      const existing = await db.getSubjects();
      if (existing.some(s => s.name.toLowerCase() === name.trim().toLowerCase())) {
        return NextResponse.json({ error: `Subject "${name}" already exists.` }, { status: 400 });
      }
      const newSub = await db.addSubject(name.trim());
      return NextResponse.json(newSub, { status: 200 });
    }

    if (action === 'deleteSubject') {
      if (!id) {
        return NextResponse.json({ error: 'Subject ID is required.' }, { status: 400 });
      }
      const deleted = await db.deleteSubject(id);
      return NextResponse.json({ success: deleted }, { status: 200 });
    }

    if (action === 'updateOLRevisionFee') {
      if (fee === undefined) {
        return NextResponse.json({ error: 'Fee value is required.' }, { status: 400 });
      }
      const updated = await db.updateOLRevisionFee(Number(fee));
      await db.syncPendingPaymentsWithSettings();
      return NextResponse.json({ success: updated }, { status: 200 });
    }

    if (action === 'updateRevisionEnabledSubjects') {
      if (!subjects || !Array.isArray(subjects)) {
        return NextResponse.json({ error: 'Revision enabled subjects array is required.' }, { status: 400 });
      }
      const updated = await db.updateRevisionEnabledSubjects(subjects);
      await db.syncPendingPaymentsWithSettings();
      return NextResponse.json({ success: updated }, { status: 200 });
    }

    if (action === 'updateOLRevisionSubjectFees') {
      const { subjectFees } = body;
      if (!subjectFees) {
        return NextResponse.json({ error: 'subjectFees value is required.' }, { status: 400 });
      }
      const updated = await db.updateOLRevisionSubjectFees(subjectFees);
      await db.syncPendingPaymentsWithSettings();
      return NextResponse.json({ success: updated }, { status: 200 });
    }

    if (action === 'updateActiveSystemMonth') {
      const { month } = body;
      if (!month) {
        return NextResponse.json({ error: 'Month value is required.' }, { status: 400 });
      }
      const updated = await db.updateActiveSystemMonth(month);
      // Reconcile payments for the newly selected active system month
      await db.syncPendingPaymentsWithSettings();
      return NextResponse.json({ success: updated }, { status: 200 });
    }

    // Default: update grade fee (for backward-compatibility)
    if (grade === undefined || fee === undefined) {
      return NextResponse.json({ error: 'Grade and fee values are required' }, { status: 400 });
    }

    const updated = await db.updateGradeFee(Number(grade), Number(fee));
    if (!updated) {
      // If it doesn't exist, create it!
      const newGrade = await db.addGradeFee(Number(grade), Number(fee));
      await db.syncPendingPaymentsWithSettings();
      return NextResponse.json(newGrade, { status: 200 });
    }

    await db.syncPendingPaymentsWithSettings();
    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
