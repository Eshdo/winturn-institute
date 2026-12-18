'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  CheckSquare, 
  Users, 
  Calendar, 
  DollarSign, 
  Check, 
  UserCheck, 
  BookOpen,
  Info
} from 'lucide-react';

interface Attendance {
  studentId: string;
  studentName: string;
  grade: number;
  subject: string;
  classType?: 'Theory' | 'Revision';
  month: string;
  weeks: boolean[];
}

interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  grades: number[];
  sharePercentage: number;
  teachesOlRevision?: boolean;
}

interface PaidStudentDetail {
  studentName: string;
  amount: number;
  classType?: string;
  share: number;
  paidDate: string | null;
}

interface TeacherPayrollCalculation {
  teacherId: string;
  teacherName: string;
  month: string;
  studentPaymentsCount: number;
  totalAmount: number;
  matchedPayments: PaidStudentDetail[];
}

export default function TeacherDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<number | string | null>(null);
  const [payoutFilter, setPayoutFilter] = useState<'All' | 'Paid' | 'Unpaid'>('All');
  const [adminMessage, setAdminMessage] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [students, setStudents] = useState<any[]>([]);
  const [attendanceList, setAttendanceList] = useState<Attendance[]>([]);
  const [payrollDetails, setPayrollDetails] = useState<TeacherPayrollCalculation | null>(null);
  const [gradeFees, setGradeFees] = useState<{ grade: number, fee: number }[]>([]);
  
  const [currentMonth, setCurrentMonth] = useState('2026-08');

  useEffect(() => {
    // Auth Check
    const auth = localStorage.getItem('winturn_auth');
    const role = localStorage.getItem('winturn_role');
    const teacherId = localStorage.getItem('winturn_teacher_id');

    if (auth !== 'true' || role !== 'teacher' || !teacherId) {
      router.push('/login');
      return;
    }

    const loadTeacherData = async () => {
      try {
        setLoading(true);
        // Get teacher info
        const resTeach = await fetch('/api/teachers');
        const dataTeach = await resTeach.json();
        const curTeach = (dataTeach.teachers || []).find((t: any) => t.id === teacherId);

        if (!curTeach) {
          alert('Teacher profile not found.');
          router.push('/login');
          return;
        }

        setTeacher(curTeach);
        if (curTeach.grades && curTeach.grades.length > 0) {
          setSelectedGrade(curTeach.grades[0]);
        } else if (curTeach.teachesOlRevision) {
          setSelectedGrade('OL Revision');
        }

        // Fetch active month from settings
        let monthToUse = '2026-08';
        const resSettings = await fetch('/api/settings');
        if (resSettings.ok) {
          const dataSettings = await resSettings.json();
          if (dataSettings.activeSystemMonth) {
            monthToUse = dataSettings.activeSystemMonth;
            setCurrentMonth(monthToUse);
          }
          if (dataSettings.gradeFees) {
            setGradeFees(dataSettings.gradeFees);
          }
        }

        // Fetch students to cross-reference
        const resStud = await fetch('/api/students');
        const dataStud = await resStud.json();
        setStudents(dataStud.students || []);

        // Fetch attendance for this teacher's subject & initial classType
        const initialClassType = 'Theory';
        const resAtt = await fetch(`/api/attendance?subject=${encodeURIComponent(curTeach.subject)}&month=${monthToUse}&classType=${initialClassType}`);
        const dataAtt = await resAtt.json();
        setAttendanceList(dataAtt.attendances || []);

        // Fetch dynamic payroll calculations
        const resPay = await fetch(`/api/payroll?teacherId=${teacherId}&month=${monthToUse}`);
        const dataPay = await resPay.json();
        setPayrollDetails(dataPay);

      } catch (err) {
        console.error('Error loading teacher data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadTeacherData();
  }, [router]);

  const fetchAttendanceForGrade = async (gradeVal: number | 'OL Revision', subj: string, monthVal: string) => {
    const classType = gradeVal === 'OL Revision' ? 'Revision' : 'Theory';
    try {
      const res = await fetch(`/api/attendance?subject=${encodeURIComponent(subj)}&month=${monthVal}&classType=${classType}`);
      if (res.ok) {
        const data = await res.json();
        setAttendanceList(data.attendances || []);
      }
    } catch (err) {
      console.error('Error fetching class attendance:', err);
    }
  };

  // Handle checking/unchecking attendance weeks
  const handleAttendanceChange = async (studentId: string, weekIndex: number, currentValue: boolean) => {
    if (!teacher) return;
    const currentClassType = selectedGrade === 'OL Revision' ? 'Revision' : 'Theory';

    // Find current student attendance record
    const attRecord = attendanceList.find(a => a.studentId === studentId && a.subject === teacher.subject && (a.classType || 'Theory') === currentClassType);
    const weeks = attRecord ? attRecord.weeks : [false, false, false, false];

    const newWeeks = [...weeks];
    newWeeks[weekIndex] = !currentValue;

    // Optimistically update UI
    setAttendanceList(prev => {
      const existing = prev.find(a => a.studentId === studentId && a.subject === teacher.subject && (a.classType || 'Theory') === currentClassType);
      if (existing) {
        return prev.map(a => (a.studentId === studentId && a.subject === teacher.subject && (a.classType || 'Theory') === currentClassType) ? { ...a, weeks: newWeeks } : a);
      }
      return [...prev, { studentId, studentName: '', grade: typeof selectedGrade === 'number' ? selectedGrade : 11, subject: teacher.subject, classType: currentClassType, month: currentMonth, weeks: newWeeks }];
    });

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          subject: teacher.subject,
          classType: currentClassType,
          month: currentMonth,
          weeks: newWeeks
        })
      });

      if (!res.ok) {
        if (selectedGrade !== null) {
          fetchAttendanceForGrade(selectedGrade as any, teacher.subject, currentMonth);
        }
        alert('Failed to save attendance change.');
      } else {
        const resPay = await fetch(`/api/payroll?teacherId=${teacher.id}&month=${currentMonth}`);
        const dataPay = await resPay.json();
        setPayrollDetails(dataPay);
      }
    } catch (err) {
      console.error('Save attendance error:', err);
    }
  };

  const handleSendMessage = async () => {
    if (!adminMessage.trim()) return;
    try {
      setSendingMsg(true);
      const res = await fetch('/api/settings/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'teacher_message',
          senderName: teacher ? teacher.name : 'Teacher',
          message: adminMessage.trim()
        })
      });
      if (res.ok) {
        alert('Your message has been sent successfully to the Admin notification panel!');
        setAdminMessage('');
      } else {
        alert('Failed to send message to Admin.');
      }
    } catch (err) {
      console.error(err);
      alert('Error sending message.');
    } finally {
      setSendingMsg(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: '1rem' }}>
        <div style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          border: '3px solid rgba(99, 102, 241, 0.1)',
          borderTopColor: 'var(--color-primary)',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Loading Teacher Portal...</p>
        <style jsx>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!teacher) return null;

  // Filter students by selected grade or OL Revision who attend this teacher's subject
  const isOlRevisionActive = selectedGrade === 'OL Revision';
  const displayedStudents = students.filter(s => {
    if (s.status !== 'Active') return false;
    if (isOlRevisionActive) {
      return s.grade === 11 && s.revisionSubjects && s.revisionSubjects.includes(teacher.subject);
    } else {
      return s.grade === selectedGrade && 
             s.subjects.includes(teacher.subject) &&
             (!s.normalSubjects || s.normalSubjects.includes(teacher.subject));
    }
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Teacher Profile Summary Banner */}
      <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(255,255,255,0.01) 100%)' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Welcome, {teacher.name}</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Subject: <strong style={{ color: 'var(--color-primary-light)' }}>{teacher.subject}</strong> | Grades taught: {teacher.grades.map(g => `Grade ${g}`).join(', ')}
            {teacher.teachesOlRevision && ' | OL Revision'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.03)', padding: '0.5rem 1rem', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
            <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Institute Cut</span>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-secondary)' }}>{100 - (teacher.sharePercentage ?? 80)}%</div>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.03)', padding: '0.5rem 1rem', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
            <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Your Revenue Share</span>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-success)' }}>{teacher.sharePercentage}%</div>
          </div>
        </div>
      </div>

      {/* Main interactive area: Attendance marking & Payroll details */}
      <div className="responsive-grid-1-2-1">
        
        {/* Left Column: Attendance Sheet & Comment Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minWidth: 0, width: '100%' }}>
          
          {/* Weekly logs card */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', minWidth: 0, width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Weekly Student Attendance Logs</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Mark checkmarks to record weekly student attendance. Minimum 2 weeks attendance is required for billing.</p>
              </div>
              
              {/* Grade selector buttons */}
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', background: 'rgba(255,255,255,0.03)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                {[...(teacher.grades || [])].sort((a,b)=>a-b).map(g => (
                  <button
                    key={g}
                    className={`btn ${selectedGrade === g ? 'btn-primary' : 'btn-secondary'}`}
                    style={{
                      padding: '0.35rem 0.75rem',
                      fontSize: '0.75rem',
                      borderRadius: '6px',
                      background: selectedGrade === g ? undefined : 'transparent',
                      border: 'none'
                    }}
                    onClick={() => {
                      setSelectedGrade(g);
                      fetchAttendanceForGrade(g, teacher.subject, currentMonth);
                    }}
                  >
                    G{g}
                  </button>
                ))}
                {teacher.teachesOlRevision && (
                  <button
                    className={`btn ${selectedGrade === 'OL Revision' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{
                      padding: '0.35rem 0.75rem',
                      fontSize: '0.75rem',
                      borderRadius: '6px',
                      background: selectedGrade === 'OL Revision' ? undefined : 'transparent',
                      border: 'none',
                      color: selectedGrade === 'OL Revision' ? undefined : 'var(--color-accent)'
                    }}
                    onClick={() => {
                      setSelectedGrade('OL Revision');
                      fetchAttendanceForGrade('OL Revision', teacher.subject, currentMonth);
                    }}
                  >
                    OL Revision
                  </button>
                )}
              </div>
            </div>

            {/* Student attendance table */}
            <div className="table-container" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <table>
                <thead>
                  <tr>
                    <th>Student Profile</th>
                    <th style={{ textAlign: 'center' }}>Week 1</th>
                    <th style={{ textAlign: 'center' }}>Week 2</th>
                    <th style={{ textAlign: 'center' }}>Week 3</th>
                    <th style={{ textAlign: 'center' }}>Week 4</th>
                    <th style={{ textAlign: 'center' }}>Total Weeks</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '2rem' }}>
                        No active students registered in Grade {selectedGrade} for your subject.
                      </td>
                    </tr>
                  ) : (
                    displayedStudents.map((student) => {
                      const currentClassType = selectedGrade === 'OL Revision' ? 'Revision' : 'Theory';
                      // Find attendance record matching student, subject and current classType
                      const att = attendanceList.find(a => a.studentId === student.id && a.subject === teacher.subject && (a.classType || 'Theory') === currentClassType);
                      const weeks = att ? att.weeks : [false, false, false, false];
                      const attendedCount = weeks.filter(Boolean).length;
                      
                      return (
                        <tr key={student.id}>
                          <td>
                            <div style={{ fontWeight: 700 }}>{student.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{student.email}</div>
                          </td>
                          {[0, 1, 2, 3].map((weekIdx) => (
                            <td key={weekIdx} style={{ textAlign: 'center', padding: '0.5rem' }}>
                              <input
                                type="checkbox"
                                checked={weeks[weekIdx]}
                                onChange={() => handleAttendanceChange(student.id, weekIdx, weeks[weekIdx])}
                                style={{
                                  width: '20px',
                                  height: '20px',
                                  cursor: 'pointer',
                                  accentColor: 'var(--color-primary)'
                                }}
                              />
                            </td>
                          ))}
                          <td style={{ textAlign: 'center' }}>
                            <span className={`badge ${attendedCount >= 2 ? 'badge-paid' : 'badge-overdue'}`}>
                              {attendedCount}/4 Weeks
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Comment to Admin Section */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Message to Administrator</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <textarea
                value={adminMessage}
                onChange={(e) => setAdminMessage(e.target.value)}
                placeholder="Type your message here..."
                style={{
                  width: '100%',
                  height: '80px',
                  padding: '0.75rem',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem',
                  fontFamily: 'inherit',
                  resize: 'none'
                }}
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic', display: 'block', marginTop: '0.1rem' }}>
                (Let admin know, If there any student make payment or about a new student attend)
              </span>
            </div>
            <button
              className="btn btn-primary"
              onClick={handleSendMessage}
              disabled={sendingMsg || !adminMessage.trim()}
              style={{ alignSelf: 'flex-start', padding: '0.5rem 1.25rem', fontSize: '0.8rem', borderRadius: '8px' }}
            >
              {sendingMsg ? 'Sending...' : 'Send Message'}
            </button>
          </div>

        </div>

        {/* Right Column: Live Payroll details */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minWidth: 0, width: '100%' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <DollarSign size={18} style={{ color: 'var(--color-success)' }} />
              Live Income Payout Projection
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Calculated dynamically based on fees paid by your students before month end.</p>
          </div>

          {/* KPI box */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(99, 102, 241, 0.05) 100%)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            padding: '1.5rem',
            borderRadius: '16px',
            textAlign: 'center'
          }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 700 }}>Your Projected Monthly Payroll</span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '0.5rem 0', color: 'var(--color-success)' }}>
              RS. {payrollDetails ? payrollDetails.totalAmount.toLocaleString() : '0'}
            </h2>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <UserCheck size={14} style={{ color: 'var(--color-primary-light)' }} />
              <span>Calculated from <strong style={{ color: 'var(--text-primary)' }}>{payrollDetails ? payrollDetails.studentPaymentsCount : '0'} paid students</strong></span>
            </div>
          </div>

          {/* List of paid/unpaid students with filter */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em', color: 'var(--text-secondary)' }}>
                Student Fees Ledger
              </h4>
              
              {/* Filter tabs */}
              <div style={{ display: 'flex', gap: '0.2rem', background: 'rgba(255,255,255,0.03)', padding: '0.2rem', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
                {(['All', 'Paid', 'Unpaid'] as const).map(f => (
                  <button
                    key={f}
                    className={`btn ${payoutFilter === f ? 'btn-primary' : 'btn-secondary'}`}
                    style={{
                      padding: '0.2rem 0.5rem',
                      fontSize: '0.65rem',
                      borderRadius: '4px',
                      background: payoutFilter === f ? undefined : 'transparent',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                    onClick={() => setPayoutFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '250px', overflowY: 'auto', paddingRight: '0.25rem' }}>
              {(() => {
                const ledgerItems = students.flatMap((s: any) => {
                  if (s.status !== 'Active') return [];
                  const items = [];

                  // 1. Theory Class Enrollment Check
                  const isTheoryEnrolled = s.subjects.includes(teacher.subject) &&
                                           (!s.normalSubjects || s.normalSubjects.includes(teacher.subject)) &&
                                           teacher.grades.includes(s.grade);
                  if (isTheoryEnrolled) {
                    const match = payrollDetails?.matchedPayments?.find(mp => mp.studentName === s.name && mp.classType !== 'Revision');
                    const feeSetting = gradeFees.find(gf => gf.grade === s.grade);
                    const classFee = feeSetting ? feeSetting.fee : (s.grade <= 9 ? 1000 : 1500);
                    items.push({
                      studentName: s.name,
                      gradeName: `Grade ${s.grade}`,
                      classType: 'Theory',
                      amount: match ? match.amount : classFee,
                      share: match ? match.share : classFee * (teacher.sharePercentage / 100),
                      paid: !!match,
                      paidDate: match ? match.paidDate : null
                    });
                  }

                  // 2. OL Revision Class Enrollment Check
                  const isRevisionEnrolled = s.grade === 11 &&
                                             s.revisionSubjects &&
                                             s.revisionSubjects.includes(teacher.subject) &&
                                             teacher.teachesOlRevision;
                  if (isRevisionEnrolled) {
                    const match = payrollDetails?.matchedPayments?.find(mp => mp.studentName === s.name && mp.classType === 'Revision');
                    items.push({
                      studentName: s.name,
                      gradeName: 'OL Revision',
                      classType: 'Revision',
                      amount: 800,
                      share: 800 * (teacher.sharePercentage / 100),
                      paid: !!match,
                      paidDate: match ? match.paidDate : null
                    });
                  }

                  return items;
                });

                const filteredLedger = ledgerItems.filter(item => {
                  if (payoutFilter === 'Paid') return item.paid;
                  if (payoutFilter === 'Unpaid') return !item.paid;
                  return true;
                });

                if (filteredLedger.length === 0) {
                  return (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                      No students found matching the filter "{payoutFilter}".
                    </p>
                  );
                }

                return filteredLedger.map((item, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem 1rem',
                    background: item.paid ? 'rgba(16, 185, 129, 0.02)' : 'rgba(239, 68, 68, 0.02)',
                    border: `1px solid ${item.paid ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)'}`,
                    borderRadius: '10px',
                    fontSize: '0.8rem'
                  }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <strong style={{ color: 'var(--text-primary)' }}>{item.studentName}</strong>
                        <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.35rem', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
                          {item.gradeName} {item.classType === 'Revision' ? 'Revision' : 'Theory'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.65rem', color: item.paid ? 'var(--color-success)' : 'var(--color-overdue)' }}>
                        {item.paid ? `Paid on: ${item.paidDate}` : 'Payment Pending'}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.75rem', color: item.paid ? 'var(--color-success)' : 'var(--text-muted)', fontWeight: 700 }}>
                        {item.paid ? '+' : ''}RS. {Math.round(item.share).toLocaleString()}
                      </span>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Fee: RS. {item.amount.toLocaleString()}</div>
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
