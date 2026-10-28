import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

function jsonToCsv(data: any): string {
  let csv = '';

  const escape = (val: any) => {
    if (val === undefined || val === null) return '';
    const str = String(val);
    return str.replace(/"/g, '""');
  };

  // 1. Students
  csv += '=== STUDENTS DIRECTORY ===\n';
  csv += 'ID,Name,Address,Phone,Parent Name,Parent Phone,DOB,Grade,Status,Subjects Enrolled\n';
  if (data.students && Array.isArray(data.students)) {
    data.students.forEach((s: any) => {
      const subjects = (s.subjects || []).map((subj: string) => {
        const isRevision = s.revisionSubjects && s.revisionSubjects.includes(subj);
        return isRevision ? `${subj} (Revision)` : subj;
      }).join('; ');
      const address = s.address || s.email || '';
      const parentName = s.parentName || 'N/A';
      const parentPhone = s.parentPhone || 'N/A';
      const dob = s.dob || 'N/A';
      csv += `"${escape(s.id)}","${escape(s.name)}","${escape(address)}","${escape(s.phone)}","${escape(parentName)}","${escape(parentPhone)}","${escape(dob)}","Grade ${escape(s.grade)}","${escape(s.status)}","${escape(subjects)}"\n`;
    });
  }
  csv += '\n';

  // 2. Teachers
  csv += '=== TEACHERS DIRECTORY ===\n';
  csv += 'ID,Name,Email,Subject,Grades,Status,Username\n';
  if (data.teachers && Array.isArray(data.teachers)) {
    data.teachers.forEach((t: any) => {
      const grades = (t.grades || []).join('; ');
      csv += `"${escape(t.id)}","${escape(t.name)}","${escape(t.email)}","${escape(t.subject)}","${escape(grades)}","${escape(t.status)}","${escape(t.username)}"\n`;
    });
  }
  csv += '\n';

  // 3. Payments
  csv += '=== PAYMENTS LEDGER ===\n';
  csv += 'ID,Student Name,Grade,Month,Amount,Payment Method,Status,Paid Date\n';
  if (data.payments && Array.isArray(data.payments)) {
    data.payments.forEach((p: any) => {
      csv += `"${escape(p.id)}","${escape(p.studentName)}","Grade ${escape(p.grade)}","${escape(p.month)}","${escape(p.amount)}","${escape(p.method)}","${escape(p.status)}","${escape(p.paidDate)}"\n`;
    });
  }
  csv += '\n';

  // 4. Payroll
  csv += '=== PAYROLL LEDGER ===\n';
  csv += 'ID,Teacher Name,Month,Gross Earnings,Deductions,Print Cost,Net Payout,Status,Paid Date\n';
  if (data.payroll && Array.isArray(data.payroll)) {
    data.payroll.forEach((pr: any) => {
      csv += `"${escape(pr.id)}","${escape(pr.teacher?.name)}","${escape(pr.month)}","${escape(pr.grossEarnings)}","${escape(pr.advancedMoney)}","${escape(pr.paperPrintCost)}","${escape(pr.totalAmount)}","${escape(pr.status)}","${escape(pr.paidDate)}"\n`;
    });
  }
  csv += '\n';

  // 5. Attendance
  csv += '=== ATTENDANCE RECORDS ===\n';
  csv += 'Date,Grade,Subject,Student Name,Status\n';
  if (data.attendances && Array.isArray(data.attendances)) {
    data.attendances.forEach((a: any) => {
      csv += `"${escape(a.date)}","Grade ${escape(a.grade)}","${escape(a.subject)}","${escape(a.studentName)}","${escape(a.status)}"\n`;
    });
  }

  return csv;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format');

    const backup = await db.getBackupData();

    if (format === 'csv') {
      const csvContent = jsonToCsv(backup);
      return new Response(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename=winturn_backup.csv',
        },
      });
    }

    return NextResponse.json(backup, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
