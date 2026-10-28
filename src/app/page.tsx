'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Coins,
  Clock,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  Users,
  Briefcase,
  Bot,
  Settings,
  Save,
  Check,
  Bell,
  Search,
  X,
  Filter,
  CheckCircle2,
  Calendar,
  MessageCircle,
  Eye
} from 'lucide-react';

interface RevenueSummary {
  totalActiveFees: number;
  currentMonthCollected: number;
  currentMonthPending: number;
  currentMonthOverdue: number;
  highRiskCount: number;
}

interface HistoricalRecord {
  month: string;
  collected: number;
  payroll: number;
  net: number;
  isForecast?: boolean;
}

interface StudentRiskProfile {
  studentId: string;
  name: string;
  email: string;
  phone: string;
  avgDelayDays: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  hasCurrentOverdue: boolean;
  recommendation: string;
}

interface GradeFeeSetting {
  grade: number;
  fee: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<RevenueSummary | null>(null);
  const [revenueHistory, setRevenueHistory] = useState<HistoricalRecord[]>([]);
  const [studentRisk, setStudentRisk] = useState<StudentRiskProfile[]>([]);
  const [studentCount, setStudentCount] = useState(0);
  const [teacherCount, setTeacherCount] = useState(0);

  // Grade fee settings state
  const [gradeFees, setGradeFees] = useState<GradeFeeSetting[]>([]);
  const [updatingGrade, setUpdatingGrade] = useState<number | null>(null);
  const [tempFees, setTempFees] = useState<{ [grade: number]: number }>({});
  const [startMonth, setStartMonth] = useState('2026-01');
  const [endMonth, setEndMonth] = useState('2026-10');
  const [activeSystemMonth, setActiveSystemMonth] = useState<string>('2026-08');

  // Notifications states
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  // Students, payments, and attendances lists states
  const [students, setStudents] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [attendances, setAttendances] = useState<any[]>([]);

  // Overview Cards Drilldown Modal state
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    tab: 'collected' | 'pending' | 'overdue';
  }>({
    isOpen: false,
    tab: 'collected'
  });
  const [modalSearch, setModalSearch] = useState('');
  const [modalGradeFilter, setModalGradeFilter] = useState<string>('all');
  const [modalSubjectFilter, setModalSubjectFilter] = useState<string>('all');

  const fetchDashboardData = async (start = startMonth, end = endMonth) => {
    try {
      // Fetch AI analysis & summaries
      const aiRes = await fetch(`/api/ai?startMonth=${start}&endMonth=${end}`);
      const aiData = await aiRes.json();

      // Fetch students
      const studRes = await fetch('/api/students');
      const studData = await studRes.json();
      setStudents(studData.students || []);
      setPayments(studData.payments || []);

      // Fetch attendances (all months for attendance reconciliation)
      const attRes = await fetch('/api/attendance?month=all');
      if (attRes.ok) {
        const attData = await attRes.json();
        setAttendances(attData.attendances || []);
      }

      // Fetch teachers
      const teachRes = await fetch('/api/teachers');
      const teachData = await teachRes.json();

      // Fetch grade fees settings
      const settingsRes = await fetch('/api/settings');
      const settingsData = await settingsRes.json();
      if (settingsData.activeSystemMonth) {
        setActiveSystemMonth(settingsData.activeSystemMonth);
      }

      // Fetch notifications
      const notifRes = await fetch('/api/settings/notifications');
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        setNotifications(notifData.notifications || []);
      }

      setSummary(aiData.summary);

      const history: HistoricalRecord[] = aiData.historicalRevenue || [];
      const forecast: HistoricalRecord[] = aiData.forecastedRevenue || [];
      setRevenueHistory([...history, ...forecast]);

      setStudentRisk(aiData.studentRiskProfiles || []);
      setStudentCount(studData.students?.length || 0);
      setTeacherCount(teachData.teachers?.length || 0);

      const fees: GradeFeeSetting[] = settingsData.gradeFees || [];
      setGradeFees(fees);

      const initialTempFees: { [grade: number]: number } = {};
      fees.forEach(f => {
        initialTempFees[f.grade] = f.fee;
      });
      setTempFees(initialTempFees);

    } catch (error) {
      console.error("Error loading dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (newStart: string, newEnd: string) => {
    setStartMonth(newStart);
    setEndMonth(newEnd);
    fetchDashboardData(newStart, newEnd);
  };

  const handleMarkNotificationsRead = async () => {
    try {
      const res = await fetch('/api/settings/notifications', { method: 'PUT' });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, status: 'read' })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    // Auth guard check
    const auth = localStorage.getItem('winturn_auth');
    const role = localStorage.getItem('winturn_role');
    if (auth !== 'true' || role !== 'admin') {
      router.push('/login');
      return;
    }

    fetchDashboardData();
  }, [router]);

  // Date and attendance helpers
  const getPrevMonthKey = (monthKey: string) => {
    const [yearStr, monthStr] = monthKey.split('-');
    let prevYear = parseInt(yearStr, 10);
    let prevMonth = parseInt(monthStr, 10) - 1;
    if (prevMonth === 0) {
      prevMonth = 12;
      prevYear -= 1;
    }
    return `${prevYear}-${String(prevMonth).padStart(2, '0')}`;
  };

  const getPrettyMonthName = (monthKey: string) => {
    if (!monthKey) return '';
    const [y, m] = monthKey.split('-').map(Number);
    const date = new Date(y, m - 1, 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const getAttendanceForPayment = (studentId: string, month: string, subject: string, classType?: 'Theory' | 'Revision') => {
    const targetType = classType || 'Theory';
    return attendances.find(a =>
      a.studentId === studentId &&
      a.month === month &&
      a.subject.toLowerCase() === subject.toLowerCase() &&
      (a.classType || 'Theory') === targetType
    );
  };

  const prevMonthKey = getPrevMonthKey(activeSystemMonth);
  const activeStudentMap = new Map(students.filter(s => s.status !== 'Inactive').map(s => [s.id, s]));

  // 1. Collected Fees List (Paid students in active system month)
  const collectedList = payments
    .filter(p => p.month === activeSystemMonth && (p.status === 'Paid' || p.paidDate) && activeStudentMap.has(p.studentId))
    .map(p => {
      const student = activeStudentMap.get(p.studentId)!;
      return {
        id: p.id,
        studentId: student.id,
        studentName: student.name,
        grade: student.grade,
        subject: p.subject,
        classType: (p.classType || 'Theory') as 'Theory' | 'Revision',
        amount: p.amount,
        paidDate: p.paidDate || 'Paid',
        dueDate: p.dueDate,
        parentName: student.parentName,
        phone: student.parentPhone || student.phone,
        status: 'Paid' as const,
        attendedWeeks: 4
      };
    })
    .sort((a, b) => a.studentName.localeCompare(b.studentName));

  // 2. Pending Fees List (Unpaid students in active system month)
  const pendingList = payments
    .filter(p => p.month === activeSystemMonth && p.status !== 'Paid' && !p.paidDate && p.status !== 'Waived' && activeStudentMap.has(p.studentId))
    .map(p => {
      const student = activeStudentMap.get(p.studentId)!;
      const att = getAttendanceForPayment(p.studentId, p.month, p.subject, p.classType);
      const attendedWeeks = att && att.weeks ? att.weeks.filter(Boolean).length : 0;
      return {
        id: p.id,
        studentId: student.id,
        studentName: student.name,
        grade: student.grade,
        subject: p.subject,
        classType: (p.classType || 'Theory') as 'Theory' | 'Revision',
        amount: p.amount,
        paidDate: null,
        dueDate: p.dueDate || `${activeSystemMonth}-10`,
        parentName: student.parentName,
        phone: student.parentPhone || student.phone,
        status: 'Pending' as const,
        attendedWeeks
      };
    })
    .sort((a, b) => a.studentName.localeCompare(b.studentName));

  // 3. Overdue Invoices List (Unpaid students for LAST MONTH ONLY who attended >= 2 weeks / 2/4 attendance rule)
  const overdueList = payments
    .filter(p => {
      if (!activeStudentMap.has(p.studentId)) return false;
      if (p.month !== prevMonthKey) return false;
      if (p.status === 'Paid' || p.paidDate || p.status === 'Waived') return false;

      const att = getAttendanceForPayment(p.studentId, p.month, p.subject, p.classType);
      const attendedWeeks = att && att.weeks ? att.weeks.filter(Boolean).length : 0;
      return attendedWeeks >= 2;
    })
    .map(p => {
      const student = activeStudentMap.get(p.studentId)!;
      const att = getAttendanceForPayment(p.studentId, p.month, p.subject, p.classType);
      const attendedWeeks = att && att.weeks ? att.weeks.filter(Boolean).length : 0;
      return {
        id: p.id,
        studentId: student.id,
        studentName: student.name,
        grade: student.grade,
        subject: p.subject,
        classType: (p.classType || 'Theory') as 'Theory' | 'Revision',
        amount: p.amount,
        paidDate: null,
        dueDate: p.dueDate || `${prevMonthKey}-10`,
        parentName: student.parentName,
        phone: student.parentPhone || student.phone,
        status: 'Overdue' as const,
        attendedWeeks
      };
    })
    .sort((a, b) => a.studentName.localeCompare(b.studentName));

  const collectedTotal = collectedList.reduce((sum, item) => sum + item.amount, 0);
  const pendingTotal = pendingList.reduce((sum, item) => sum + item.amount, 0);
  const overdueTotal = overdueList.reduce((sum, item) => sum + item.amount, 0);
  const overdueStudentCount = new Set(overdueList.map(item => item.studentId)).size;

  // Filter urgent accounts: active students who have overdue payments for LAST MONTH ONLY under the 2/4 week attendance rule
  const urgentStudentIds = Array.from(new Set(overdueList.map(item => item.studentId)));
  const urgentAccounts = urgentStudentIds.map(studentId => {
    const studentObj = activeStudentMap.get(studentId)!;
    const unpaidPayments = overdueList.filter(item => item.studentId === studentId);
    const totalUnpaidAmount = unpaidPayments.reduce((sum, item) => sum + item.amount, 0);
    const riskProfile = studentRisk.find(r => r.studentId === studentId);
    const maxAttendance = Math.max(...unpaidPayments.map(item => item.attendedWeeks));
    return {
      studentId,
      name: studentObj.name,
      studentObj,
      unpaidPayments,
      totalUnpaidAmount,
      maxAttendance,
      recommendation: riskProfile?.recommendation || `OVERDUE NOTICE: Attended ${maxAttendance}/4 weeks in ${getPrettyMonthName(prevMonthKey)}. Send immediate WhatsApp recovery reminder for RS. ${totalUnpaidAmount.toLocaleString()}.`
    };
  });

  const sendOverdueWhatsAppWarning = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) {
      alert('Student record not found in system.');
      return;
    }

    const studentOverdueItems = overdueList.filter(item => item.studentId === studentId);

    if (studentOverdueItems.length === 0) {
      alert(`No overdue payments found for this student for ${getPrettyMonthName(prevMonthKey)} matching the 2/4 week attendance rule.`);
      return;
    }

    // Translators
    const getSinhalaName = (engName: string) => {
      const nameMap: { [key: string]: string } = {
        'aruni': 'අරුණි',
        'silva': 'සිල්වා',
        'malith': 'මලිත්',
        'perera': 'පෙරේරා',
        'kamal': 'කමල්',
        'saman': 'සමන්',
        'nimal': 'නිමල්',
        'sunil': 'සුනිල්',
        'ruwan': 'රුවන්',
        'fernando': 'ප්‍රනාන්දු',
        'chamara': 'චාමර',
        'bandara': 'බණ්ඩාර',
        'kasun': 'කසුන්',
        'hasitha': 'හසිත',
        'nuwan': 'නුවන්',
        'dilshan': 'දිල්ෂාන්',
        'sajeewa': 'සජීව',
        'anura': 'අනුර'
      };
      return engName.split(/\s+/).map(part => {
        const lower = part.toLowerCase();
        return nameMap[lower] || part;
      }).join(' ');
    };

    const getSinhalaMonth = (monthStr: string) => {
      const lower = monthStr.toLowerCase();
      if (lower.includes('jan') || lower.includes('-01')) return 'ජනවාරි';
      if (lower.includes('feb') || lower.includes('-02')) return 'පෙබරවාරි';
      if (lower.includes('mar') || lower.includes('-03')) return 'මාර්තු';
      if (lower.includes('apr') || lower.includes('-04')) return 'අප්‍රේල්';
      if (lower.includes('may') || lower.includes('-05')) return 'මැයි';
      if (lower.includes('jun') || lower.includes('-06')) return 'ජූනි';
      if (lower.includes('jul') || lower.includes('-07')) return 'ජූලි';
      if (lower.includes('aug') || lower.includes('-08')) return 'අගෝස්තු';
      if (lower.includes('sep') || lower.includes('-09')) return 'සැප්තැම්බර්';
      if (lower.includes('oct') || lower.includes('-10')) return 'ඔක්තෝබර්';
      if (lower.includes('nov') || lower.includes('-11')) return 'නොවැම්බර්';
      if (lower.includes('dec') || lower.includes('-12')) return 'දෙසැම්බර්';
      return monthStr;
    };

    const getSinhalaSubject = (subject: string) => {
      const lower = subject.toLowerCase();
      if (lower.includes('math')) return 'ගණිතය';
      if (lower.includes('science')) return 'විද්‍යාව';
      if (lower.includes('english')) return 'ඉංග්‍රීසි';
      if (lower.includes('sinhala')) return 'සිංහල';
      if (lower.includes('history')) return 'ඉතිහාසය';
      if (lower.includes('ict')) return 'තොරතුරු තාක්ෂණය';
      if (lower.includes('com')) return 'වාණිජ්‍යය';
      return subject;
    };

    const sinhalaName = getSinhalaName(student.name);
    const prettyPrevMonthSinhala = getSinhalaMonth(prevMonthKey);
    const totalAmount = studentOverdueItems.reduce((sum, item) => sum + item.amount, 0);

    const subjectsDetailStr = studentOverdueItems.map(item => {
      const sinhalaSub = getSinhalaSubject(item.subject);
      const classTypeStr = item.classType === 'Revision' ? ' (Revision)' : '';
      return `*${sinhalaSub}${classTypeStr} (${prettyPrevMonthSinhala}) [සති ${item.attendedWeeks}/4 සහභාගී වූ] - රු. ${item.amount}*`;
    }).join('\n');

    // Message template in Sinhala
    const messageText = `🛑 *කාරුණික දැනුම් දීමයි! (හිඟ පන්ති ගාස්තු)*

- *ඇතුළත් වීමේ අංකය: ${student.id.toUpperCase()}*
- *නම: ${sinhalaName}*

*${prettyPrevMonthSinhala} මස සඳහා හිඟ පන්ති ගාස්තු:*
${subjectsDetailStr}

*ගෙවීමට ඇති මුළු මුදල = රුපියල් ${totalAmount}*

*(පසුගිය මස සති 2කට වඩා පන්තියට සහභාගී වී ඇති බැවින් මෙම ගාස්තුව ගෙවීමට අදාළ වේ)*

*මෙම සතිය තුළදී අනිවාර්යෙන් ගෙවා නිම කරන මෙන් කාරුණිකව ඉල්ලා සිටිමු.*

වින්ටර්න් අධ්යාපන ආයතනය - ගණේමුල්ල`;

    // Phone format lookup: prefer parentPhone first, fallback to student phone
    const rawPhone = student.parentPhone || student.phone;
    const formattedPhone = rawPhone.replace(/\D/g, ''); // strip non-digits

    const whatsappUrl = `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(messageText)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Update grade fee
  const handleUpdateFee = async (grade: number) => {
    const feeVal = tempFees[grade];
    if (feeVal === undefined || feeVal < 0) return;

    setUpdatingGrade(grade);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade, fee: feeVal })
      });

      if (res.ok) {
        // Refresh dashboard data to reflect updated fees
        await fetchDashboardData();
        alert(`Grade ${grade} class fee successfully updated to RS. ${feeVal.toLocaleString()}`);
      } else {
        alert('Failed to update class fee.');
      }
    } catch (err) {
      console.error('Update fee error:', err);
    } finally {
      setUpdatingGrade(null);
    }
  };

  // Determine list for active modal tab
  const rawModalList = modalConfig.tab === 'collected'
    ? collectedList
    : modalConfig.tab === 'pending'
      ? pendingList
      : overdueList;

  const filteredModalList = rawModalList.filter(item => {
    if (modalGradeFilter !== 'all' && item.grade !== Number(modalGradeFilter)) {
      return false;
    }
    if (modalSubjectFilter !== 'all' && item.subject.toLowerCase() !== modalSubjectFilter.toLowerCase()) {
      return false;
    }
    if (modalSearch.trim()) {
      const query = modalSearch.toLowerCase().trim();
      const matchName = item.studentName.toLowerCase().includes(query);
      const matchId = item.studentId.toLowerCase().includes(query);
      const matchSubject = item.subject.toLowerCase().includes(query);
      const matchParent = item.parentName ? item.parentName.toLowerCase().includes(query) : false;
      const matchPhone = item.phone ? item.phone.includes(query) : false;
      return matchName || matchId || matchSubject || matchParent || matchPhone;
    }
    return true;
  });

  const filteredTotalAmount = filteredModalList.reduce((sum, item) => sum + item.amount, 0);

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
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Loading Admin Dashboard...</p>
        <style jsx>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Calculate percentages
  const collectedPct = summary ? Math.round((summary.currentMonthCollected / (summary.totalActiveFees || 1)) * 100) : 0;
  const pendingPct = summary ? Math.round((summary.currentMonthPending / (summary.totalActiveFees || 1)) * 100) : 0;
  const overduePct = summary ? Math.round((overdueTotal / (summary.totalActiveFees || 1)) * 100) : 0;

  // SVG Chart Dimensions
  const chartWidth = 700;
  const chartHeight = 220;
  const chartPadding = 40;

  const maxVal = Math.max(...revenueHistory.map(r => Math.max(r.collected, r.payroll))) || 5000;
  const yMax = Math.ceil(maxVal / 500) * 500;

  const getPointsStr = (key: 'collected' | 'payroll') => {
    if (revenueHistory.length === 0) return '';
    const stepX = (chartWidth - chartPadding * 2) / (revenueHistory.length - 1);
    return revenueHistory.map((d, i) => {
      const x = chartPadding + i * stepX;
      const y = chartHeight - chartPadding - ((d[key] / yMax) * (chartHeight - chartPadding * 2));
      return `${x},${y}`;
    }).join(' ');
  };

  const unreadCount = notifications.filter(n => n.status === 'unread').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

      {/* Welcome Banner */}
      <div className="glass-card welcome-banner" style={{ border: '1px solid rgba(99, 102, 241, 0.2)' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.25rem' }}>Welcome Back, Admin</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Consolidated overview and financial metrics for Winturn Institute (Sri Lanka).
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.5rem 1rem', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
            <Users size={16} style={{ color: 'var(--color-primary-light)' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{studentCount} Students</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.5rem 1rem', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
            <Briefcase size={16} style={{ color: 'var(--color-accent)' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{teacherCount} Teachers</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: showNotifPanel ? 'rgba(168, 85, 247, 0.15)' : 'rgba(255,255,255,0.03)',
              padding: '0.5rem 1rem',
              borderRadius: '10px',
              border: `1px solid ${showNotifPanel ? 'rgba(168, 85, 247, 0.4)' : 'var(--glass-border)'}`,
              cursor: 'pointer',
              position: 'relative'
            }}
            onClick={() => {
              setShowNotifPanel(!showNotifPanel);
              if (!showNotifPanel) {
                handleMarkNotificationsRead();
              }
            }}
          >
            <Bell size={16} style={{ color: unreadCount > 0 ? 'var(--color-accent)' : 'var(--text-muted)' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>
              Notifications
              {unreadCount > 0 && (
                <span style={{
                  marginLeft: '0.4rem',
                  background: 'var(--color-accent)',
                  color: 'white',
                  fontSize: '0.65rem',
                  padding: '0.15rem 0.4rem',
                  borderRadius: '10px',
                  fontWeight: 900
                }}>
                  {unreadCount}
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Notifications Panel Card */}
      {showNotifPanel && (
        <div className="glass-card" style={{ border: '1px solid rgba(168, 85, 247, 0.25)', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.08) 0%, rgba(255,255,255,0.01) 100%)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bell size={18} style={{ color: 'var(--color-accent)' }} />
              Teacher Notification Board
            </h3>
            <button
              className="btn btn-secondary"
              style={{ padding: '0.25rem 0.65rem', fontSize: '0.72rem', border: '1px solid var(--glass-border)', background: 'transparent' }}
              onClick={() => setShowNotifPanel(false)}
            >
              Dismiss
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '240px', overflowY: 'auto', paddingRight: '0.25rem' }}>
            {notifications.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem' }}>
                No notifications received from teachers yet.
              </p>
            ) : (
              notifications.map((notif) => (
                <div key={notif.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  padding: '0.75rem 1rem',
                  background: notif.status === 'unread' ? 'rgba(168, 85, 247, 0.03)' : 'rgba(255,255,255,0.01)',
                  border: `1px solid ${notif.status === 'unread' ? 'rgba(168, 85, 247, 0.2)' : 'var(--glass-border)'}`,
                  borderRadius: '10px',
                  fontSize: '0.8rem',
                  gap: '1rem'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{notif.senderName}</span>
                    <span style={{ color: 'var(--text-secondary)', lineHeight: 1.4 }}>{notif.message}</span>
                  </div>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                    {new Date(notif.timestamp).toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1.5rem' }}>

        {/* KPI 1 - Collected Fees */}
        <div
          className="glass-card clickable-kpi"
          onClick={() => { setModalConfig({ isOpen: true, tab: 'collected' }); setModalSearch(''); }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            cursor: 'pointer',
            border: modalConfig.isOpen && modalConfig.tab === 'collected' ? '1px solid var(--color-success)' : undefined
          }}
          title="Click to view paid students table"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Collected Fees</span>
              <h3 style={{ fontSize: '1.7rem', fontWeight: 800, margin: '0.5rem 0 0.25rem 0' }}>
                RS. {collectedTotal.toLocaleString()}
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--color-success)', fontWeight: 600 }}>
                {collectedPct}% of expected (RS. {summary?.totalActiveFees.toLocaleString()})
              </span>
            </div>
            <div style={{ padding: '0.6rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' }}>
              <Coins size={20} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.04)', fontSize: '0.72rem', color: 'var(--color-success)', fontWeight: 700 }}>
            <span>{collectedList.length} Paid Students</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
              View Table <ArrowUpRight size={13} />
            </span>
          </div>
        </div>

        {/* KPI 2 - Pending Fees */}
        <div
          className="glass-card clickable-kpi"
          onClick={() => { setModalConfig({ isOpen: true, tab: 'pending' }); setModalSearch(''); }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            cursor: 'pointer',
            border: modalConfig.isOpen && modalConfig.tab === 'pending' ? '1px solid var(--color-warning)' : undefined
          }}
          title="Click to view pending students table"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Pending Fees</span>
              <h3 style={{ fontSize: '1.7rem', fontWeight: 800, margin: '0.5rem 0 0.25rem 0' }}>
                RS. {pendingTotal.toLocaleString()}
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--color-warning)', fontWeight: 600 }}>
                {pendingPct}% of monthly pipeline
              </span>
            </div>
            <div style={{ padding: '0.6rem', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)' }}>
              <Clock size={20} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.04)', fontSize: '0.72rem', color: 'var(--color-warning)', fontWeight: 700 }}>
            <span>{pendingList.length} Unpaid Students</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
              View Table <ArrowUpRight size={13} />
            </span>
          </div>
        </div>

        {/* KPI 3 - Overdue Invoices (Last month only & 2/4 attendance rule) */}
        <div
          className="glass-card clickable-kpi"
          onClick={() => { setModalConfig({ isOpen: true, tab: 'overdue' }); setModalSearch(''); }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            cursor: 'pointer',
            border: modalConfig.isOpen && modalConfig.tab === 'overdue' ? '1px solid var(--color-danger)' : undefined
          }}
          title="Click to view overdue students table (Last month 2/4 attendance rule)"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Overdue Invoices</span>
              <h3 style={{ fontSize: '1.7rem', fontWeight: 800, margin: '0.5rem 0 0.25rem 0', color: overdueTotal > 0 ? 'var(--color-danger)' : 'var(--text-primary)' }}>
                RS. {overdueTotal.toLocaleString()}
              </h3>
              <span style={{ fontSize: '0.72rem', color: overdueStudentCount > 0 ? 'var(--color-danger)' : 'var(--text-muted)', fontWeight: 600 }}>
                {overdueStudentCount} Late Payers ({getPrettyMonthName(prevMonthKey)})
              </span>
            </div>
            <div style={{
              padding: '0.6rem',
              borderRadius: '10px',
              background: overdueTotal > 0 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255,255,255,0.03)',
              color: overdueTotal > 0 ? 'var(--color-danger)' : 'var(--text-muted)'
            }}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.04)', fontSize: '0.72rem', color: 'var(--color-danger)', fontWeight: 700 }}>
            <span>2/4 Attendance Rule</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
              View Table <ArrowUpRight size={13} />
            </span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
                AI Forecast ({new Date(activeSystemMonth + '-01').toLocaleDateString('en-US', { month: 'short' })})
              </span>
              <h3 style={{ fontSize: '1.7rem', fontWeight: 800, margin: '0.5rem 0 0.25rem 0', color: 'var(--color-primary-light)' }}>
                RS. {(revenueHistory.find(r => r.month === activeSystemMonth)?.collected || summary?.totalActiveFees || 0).toLocaleString()}
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--color-primary-light)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                <TrendingUp size={12} /> Projected income growth
              </span>
            </div>
            <div style={{ padding: '0.6rem', borderRadius: '10px', background: 'rgba(99, 102, 241, 0.15)', color: 'var(--color-primary-light)' }}>
              <Bot size={20} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.04)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Institute financial projection
          </div>
        </div>

      </div>

      {/* SVG Income Trend & Forecast Chart */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Income & Teacher Payroll Forecast</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Sri Lankan Rupees (RS.) 6 Months Historical data & 3 Months AI predicted forecast</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.75rem' }}>
            {/* Date pickers */}
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>From:</span>
                <input
                  type="month"
                  value={startMonth}
                  onChange={(e) => handleDateChange(e.target.value, endMonth)}
                  style={{
                    padding: '0.2rem 0.4rem',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>To:</span>
                <input
                  type="month"
                  value={endMonth}
                  onChange={(e) => handleDateChange(startMonth, e.target.value)}
                  style={{
                    padding: '0.2rem 0.4rem',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>
            </div>

            {/* Legends */}
            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-primary)' }} /> Revenue
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-secondary)' }} /> Payroll payouts
              </span>
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Grids */}
            {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
              const y = chartPadding + p * (chartHeight - chartPadding * 2);
              return (
                <line
                  key={i}
                  x1={chartPadding}
                  y1={y}
                  x2={chartWidth - chartPadding}
                  y2={y}
                  stroke="rgba(255,255,255,0.03)"
                  strokeWidth={1}
                />
              );
            })}

            {/* Forecast separator line */}
            {(() => {
              const firstForecastIndex = revenueHistory.findIndex(r => r.isForecast);
              if (firstForecastIndex <= 0) return null;
              const stepX = (chartWidth - chartPadding * 2) / (revenueHistory.length - 1);
              const x = chartPadding + (firstForecastIndex - 0.5) * stepX;
              return (
                <g>
                  <line
                    x1={x}
                    y1={chartPadding - 10}
                    x2={x}
                    y2={chartHeight - chartPadding + 10}
                    stroke="var(--color-primary-light)"
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    opacity={0.4}
                  />
                  <text x={x + 5} y={chartPadding} fill="var(--color-primary-light)" fontSize="9" fontWeight="bold" opacity={0.7}>
                    AI FORECAST
                  </text>
                </g>
              );
            })()}

            {/* Data Lines */}
            <polyline
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth={3}
              points={getPointsStr('collected')}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'drop-shadow(0 0 5px rgba(99, 102, 241, 0.4))' }}
            />

            <polyline
              fill="none"
              stroke="var(--color-secondary)"
              strokeWidth={2}
              points={getPointsStr('payroll')}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="2 2"
              opacity={0.7}
            />

            {/* Data Points */}
            {revenueHistory.map((d, i) => {
              const stepX = (chartWidth - chartPadding * 2) / (revenueHistory.length - 1);
              const x = chartPadding + i * stepX;

              const yRev = chartHeight - chartPadding - ((d.collected / yMax) * (chartHeight - chartPadding * 2));

              return (
                <g key={i}>
                  <circle
                    cx={x}
                    cy={yRev}
                    r={d.isForecast ? 5 : 4}
                    fill={d.isForecast ? 'var(--bg-base)' : 'var(--color-primary)'}
                    stroke="var(--color-primary-light)"
                    strokeWidth={2}
                  />
                  <text x={x} y={chartHeight - 15} fill="var(--text-secondary)" fontSize="9" textAnchor="middle">
                    {d.month.split('-')[1]}/{d.month.split('-')[0].substring(2)}
                  </text>
                  <text x={x} y={yRev - 10} fill="var(--text-primary)" fontSize="8.5" textAnchor="middle" fontWeight="bold">
                    RS. {Math.round(d.collected / 1000)}k
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Urgent Payments Attention Table */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
              <AlertTriangle size={19} style={{ color: 'var(--color-danger)' }} />
              Urgent Attention: Overdue Accounts & AI Recovery Actions
            </h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0 0' }}>
              Unpaid invoices for {getPrettyMonthName(prevMonthKey)} (Last Month) • Strictly filtered by 2/4 week class attendance rule
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{
              fontSize: '0.72rem',
              padding: '0.25rem 0.65rem',
              borderRadius: '6px',
              background: overdueStudentCount > 0 ? 'rgba(239, 68, 68, 0.12)' : 'rgba(16, 185, 129, 0.12)',
              color: overdueStudentCount > 0 ? 'var(--color-danger)' : 'var(--color-success)',
              border: `1px solid ${overdueStudentCount > 0 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(16, 185, 129, 0.25)'}`,
              fontWeight: 700
            }}>
              {overdueStudentCount} Late Payers Flagged (RS. {overdueTotal.toLocaleString()})
            </span>
            <button
              className="btn btn-secondary"
              onClick={() => { setModalConfig({ isOpen: true, tab: 'overdue' }); setModalSearch(''); }}
              style={{ padding: '0.25rem 0.65rem', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
            >
              <Eye size={13} /> View Full Breakdown
            </button>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Student Profile</th>
                <th>Contact & Guardian</th>
                <th>Unpaid Fee Details ({getPrettyMonthName(prevMonthKey)})</th>
                <th>Attendance & Status</th>
                <th>AI Collection Action Recommendation</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {urgentAccounts.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', padding: '2.5rem 1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle2 size={32} style={{ color: 'var(--color-success)' }} />
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                        All Eligible Accounts Settled!
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        No active students have overdue fees for {getPrettyMonthName(prevMonthKey)} under the 2/4 week attendance rule.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                urgentAccounts.map((student) => {
                  const phoneNum = student.studentObj?.parentPhone || student.studentObj?.phone;
                  const parentName = student.studentObj?.parentName;

                  return (
                    <tr key={student.studentId}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{student.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-primary-light)', fontWeight: 600 }}>
                          ID: {student.studentId.toUpperCase()} (Grade {student.studentObj?.grade || 6})
                        </div>
                      </td>
                      <td>
                        {parentName && <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>Parent: {parentName}</div>}
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>📞 {phoneNum || 'No contact'}</div>
                      </td>
                      <td>
                        <div style={{ color: 'var(--color-danger)', fontWeight: 800, fontSize: '0.95rem' }}>
                          RS. {student.totalUnpaidAmount.toLocaleString()}.00
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.35rem' }}>
                          {student.unpaidPayments.map((p, idx) => (
                            <span
                              key={idx}
                              style={{
                                fontSize: '0.68rem',
                                padding: '0.15rem 0.45rem',
                                borderRadius: '4px',
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid var(--glass-border)',
                                color: 'var(--text-secondary)',
                                fontWeight: 600
                              }}
                            >
                              {p.subject}{p.classType === 'Revision' ? ' (Rev)' : ''}: RS. {p.amount}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-overdue">Overdue</span>
                        <div style={{
                          fontSize: '0.68rem',
                          color: 'var(--color-success)',
                          fontWeight: 700,
                          marginTop: '0.3rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.2rem'
                        }}>
                          <Check size={11} /> Eligible ({student.maxAttendance}/4 Wks Attended)
                        </div>
                      </td>
                      <td>
                        <div style={{
                          background: 'rgba(239, 68, 68, 0.08)',
                          border: '1px solid rgba(239, 68, 68, 0.2)',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '8px',
                          fontSize: '0.75rem',
                          color: '#fca5a5',
                          maxWidth: '420px',
                          lineHeight: 1.4
                        }}>
                          <strong>OVERDUE ({getPrettyMonthName(prevMonthKey)}):</strong> Student attended {student.maxAttendance}/4 weeks and is required to settle RS. {student.totalUnpaidAmount.toLocaleString()}. Send official WhatsApp warning.
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="btn"
                          style={{
                            background: '#25D366',
                            borderColor: '#25D366',
                            color: '#ffffff',
                            fontSize: '0.72rem',
                            padding: '0.4rem 0.75rem',
                            borderRadius: '6px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            fontWeight: 700,
                            boxShadow: '0 2px 6px rgba(37, 211, 102, 0.25)'
                          }}
                          onClick={() => sendOverdueWhatsAppWarning(student.studentId)}
                          title="Open WhatsApp with customized Sinhala overdue reminder"
                        >
                          <MessageCircle size={13} />
                          Send Warning Message
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- OVERVIEW CARDS DRILLDOWN MODAL DIALOG --- */}
      {modalConfig.isOpen && (
        <div
          className="modal-overlay"
          style={{ zIndex: 1200 }}
          onClick={() => setModalConfig({ ...modalConfig, isOpen: false })}
        >
          <div
            className="modal-content"
            style={{
              maxWidth: '1050px',
              width: '95%',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              padding: 0,
              overflow: 'hidden',
              background: '#0c0d14',
              border: '1px solid var(--glass-border)',
              boxShadow: '0 25px 60px -15px rgba(0,0,0,0.85)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--glass-border)',
              background: 'rgba(255, 255, 255, 0.02)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  padding: '0.6rem',
                  borderRadius: '12px',
                  background: modalConfig.tab === 'collected'
                    ? 'rgba(16, 185, 129, 0.15)'
                    : modalConfig.tab === 'pending'
                      ? 'rgba(245, 158, 11, 0.15)'
                      : 'rgba(239, 68, 68, 0.15)',
                  color: modalConfig.tab === 'collected'
                    ? 'var(--color-success)'
                    : modalConfig.tab === 'pending'
                      ? 'var(--color-warning)'
                      : 'var(--color-danger)'
                }}>
                  {modalConfig.tab === 'collected' && <Coins size={22} />}
                  {modalConfig.tab === 'pending' && <Clock size={22} />}
                  {modalConfig.tab === 'overdue' && <AlertTriangle size={22} />}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {modalConfig.tab === 'collected' && 'Collected Fees: Paid Students'}
                    {modalConfig.tab === 'pending' && 'Pending Fees: Unpaid Students'}
                    {modalConfig.tab === 'overdue' && `Overdue Invoices: Last Month (${getPrettyMonthName(prevMonthKey)})`}
                  </h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0 0' }}>
                    {modalConfig.tab === 'collected' && `${getPrettyMonthName(activeSystemMonth)} • Students who have completed fee payments with subjects and grades`}
                    {modalConfig.tab === 'pending' && `${getPrettyMonthName(activeSystemMonth)} • Students unpaid but pending to pay with subjects and grades`}
                    {modalConfig.tab === 'overdue' && `Last Month Only (${getPrettyMonthName(prevMonthKey)}) • Unpaid students eligible under the 2/4 week attendance rule`}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setModalConfig({ ...modalConfig, isOpen: false })}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '0.4rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.2s'
                }}
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Quick Navigation Tabs */}
            <div style={{
              display: 'flex',
              gap: '0.75rem',
              padding: '0.75rem 1.5rem',
              background: 'rgba(0, 0, 0, 0.3)',
              borderBottom: '1px solid var(--glass-border)',
              overflowX: 'auto'
            }}>
              <button
                onClick={() => { setModalConfig({ ...modalConfig, tab: 'collected' }); setModalSearch(''); }}
                style={{
                  padding: '0.45rem 1rem',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  cursor: 'pointer',
                  background: modalConfig.tab === 'collected' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${modalConfig.tab === 'collected' ? 'var(--color-success)' : 'var(--glass-border)'}`,
                  color: modalConfig.tab === 'collected' ? 'var(--color-success)' : 'var(--text-secondary)'
                }}
              >
                <Coins size={15} />
                Collected Fees ({collectedList.length}) • RS. {collectedTotal.toLocaleString()}
              </button>

              <button
                onClick={() => { setModalConfig({ ...modalConfig, tab: 'pending' }); setModalSearch(''); }}
                style={{
                  padding: '0.45rem 1rem',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  cursor: 'pointer',
                  background: modalConfig.tab === 'pending' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${modalConfig.tab === 'pending' ? 'var(--color-warning)' : 'var(--glass-border)'}`,
                  color: modalConfig.tab === 'pending' ? 'var(--color-warning)' : 'var(--text-secondary)'
                }}
              >
                <Clock size={15} />
                Pending Fees ({pendingList.length}) • RS. {pendingTotal.toLocaleString()}
              </button>

              <button
                onClick={() => { setModalConfig({ ...modalConfig, tab: 'overdue' }); setModalSearch(''); }}
                style={{
                  padding: '0.45rem 1rem',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  cursor: 'pointer',
                  background: modalConfig.tab === 'overdue' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${modalConfig.tab === 'overdue' ? 'var(--color-danger)' : 'var(--glass-border)'}`,
                  color: modalConfig.tab === 'overdue' ? 'var(--color-danger)' : 'var(--text-secondary)'
                }}
              >
                <AlertTriangle size={15} />
                Overdue Invoices ({overdueList.length}) • RS. {overdueTotal.toLocaleString()}
              </button>
            </div>

            {/* Filter and Search Controls Bar */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              padding: '0.75rem 1.5rem',
              borderBottom: '1px solid var(--glass-border)',
              background: 'rgba(255,255,255,0.01)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: '260px', flexWrap: 'wrap' }}>
                <div style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: '350px',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  <Search size={15} style={{ position: 'absolute', left: '0.75rem', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    placeholder="Search student name, ID, or subject..."
                    value={modalSearch}
                    onChange={(e) => setModalSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.45rem 0.75rem 0.45rem 2.2rem',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid var(--glass-border)',
                      fontSize: '0.8rem',
                      color: 'var(--text-primary)'
                    }}
                  />
                  {modalSearch && (
                    <button
                      onClick={() => setModalSearch('')}
                      style={{
                        position: 'absolute',
                        right: '0.5rem',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '0.2rem'
                      }}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Grade Filter */}
                <select
                  value={modalGradeFilter}
                  onChange={(e) => setModalGradeFilter(e.target.value)}
                  style={{
                    padding: '0.45rem 0.85rem',
                    borderRadius: '8px',
                    backgroundColor: '#181a29',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: '#ffffff',
                    cursor: 'pointer',
                    width: 'auto',
                    minWidth: '125px',
                    outline: 'none'
                  }}
                >
                  <option value="all" style={{ backgroundColor: '#181a29', color: '#ffffff' }}>All Grades</option>
                  {[6, 7, 8, 9, 10, 11].map(g => (
                    <option key={g} value={g} style={{ backgroundColor: '#181a29', color: '#ffffff' }}>Grade {g}</option>
                  ))}
                </select>

                {/* Subject Filter */}
                <select
                  value={modalSubjectFilter}
                  onChange={(e) => setModalSubjectFilter(e.target.value)}
                  style={{
                    padding: '0.45rem 0.85rem',
                    borderRadius: '8px',
                    backgroundColor: '#181a29',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: '#ffffff',
                    cursor: 'pointer',
                    width: 'auto',
                    minWidth: '135px',
                    outline: 'none'
                  }}
                >
                  <option value="all" style={{ backgroundColor: '#181a29', color: '#ffffff' }}>All Subjects</option>
                  {['Maths', 'Science', 'English', 'Sinhala', 'History', 'ICT', 'Commerce'].map(s => (
                    <option key={s} value={s} style={{ backgroundColor: '#181a29', color: '#ffffff' }}>{s}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Showing <strong style={{ color: 'var(--text-primary)' }}>{filteredModalList.length}</strong> of {rawModalList.length}
                </span>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  padding: '0.3rem 0.65rem',
                  borderRadius: '6px',
                  background: 'rgba(99, 102, 241, 0.1)',
                  color: 'var(--color-primary-light)',
                  border: '1px solid rgba(99, 102, 241, 0.2)'
                }}>
                  Total: RS. {filteredTotalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Modal Table Body */}
            <div style={{ flex: 1, overflowY: 'auto', maxHeight: '55vh' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#11121c' }}>
                  <tr>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.72rem' }}>Student Profile</th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.72rem' }}>Grade</th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.72rem' }}>Subject & Type</th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.72rem' }}>Fee Amount</th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.72rem' }}>
                      {modalConfig.tab === 'collected' ? 'Paid Date' : modalConfig.tab === 'pending' ? 'Due Date & Attendance' : 'Attendance (2/4 Rule)'}
                    </th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.72rem' }}>Status</th>
                    <th style={{ padding: '0.75rem 1rem', fontSize: '0.72rem' }}>Contact & Guardian</th>
                    {modalConfig.tab === 'overdue' && (
                      <th style={{ padding: '0.75rem 1rem', fontSize: '0.72rem', textAlign: 'right' }}>Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filteredModalList.length === 0 ? (
                    <tr>
                      <td colSpan={modalConfig.tab === 'overdue' ? 8 : 7} style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                          <CheckCircle2 size={32} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
                          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>No matching student records found</span>
                          <span style={{ fontSize: '0.75rem' }}>Try clearing your search query or grade/subject filters</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredModalList.map((item) => (
                      <tr key={item.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{item.studentName}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--color-primary-light)', fontWeight: 600 }}>
                            ID: {item.studentId.toUpperCase()}
                          </div>
                        </td>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <span style={{
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid var(--glass-border)',
                            fontSize: '0.75rem',
                            fontWeight: 700
                          }}>
                            Grade {item.grade}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{item.subject}</div>
                          <span style={{
                            fontSize: '0.68rem',
                            color: item.classType === 'Revision' ? 'var(--color-accent)' : 'var(--text-muted)'
                          }}>
                            {item.classType} Class
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <div style={{
                            fontWeight: 800,
                            fontSize: '0.88rem',
                            color: modalConfig.tab === 'collected'
                              ? 'var(--color-success)'
                              : modalConfig.tab === 'pending'
                                ? 'var(--color-warning)'
                                : 'var(--color-danger)'
                          }}>
                            RS. {item.amount.toLocaleString()}
                          </div>
                        </td>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          {modalConfig.tab === 'collected' ? (
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                              📅 {item.paidDate}
                            </span>
                          ) : modalConfig.tab === 'pending' ? (
                            <div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Due: {item.dueDate}</div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--color-warning)', fontWeight: 600, marginTop: '0.2rem' }}>
                                Attendance: {item.attendedWeeks}/4 Weeks
                              </div>
                            </div>
                          ) : (
                            <div>
                              <span style={{
                                padding: '0.15rem 0.45rem',
                                borderRadius: '4px',
                                background: 'rgba(16, 185, 129, 0.12)',
                                color: 'var(--color-success)',
                                border: '1px solid rgba(16, 185, 129, 0.25)',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.25rem'
                              }}>
                                <Check size={11} /> {item.attendedWeeks}/4 Weeks (Eligible)
                              </span>
                              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                Month: {getPrettyMonthName(prevMonthKey)}
                              </div>
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          {modalConfig.tab === 'collected' ? (
                            <span className="badge badge-paid">Paid</span>
                          ) : modalConfig.tab === 'pending' ? (
                            <span className="badge badge-pending">Pending</span>
                          ) : (
                            <span className="badge badge-overdue">Overdue</span>
                          )}
                        </td>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          {item.parentName && (
                            <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>{item.parentName}</div>
                          )}
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            📞 {item.phone || 'No phone'}
                          </div>
                        </td>
                        {modalConfig.tab === 'overdue' && (
                          <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                            <button
                              className="btn"
                              style={{
                                background: '#25D366',
                                borderColor: '#25D366',
                                color: '#ffffff',
                                fontSize: '0.72rem',
                                padding: '0.35rem 0.65rem',
                                borderRadius: '6px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                fontWeight: 700
                              }}
                              onClick={() => sendOverdueWhatsAppWarning(item.studentId)}
                            >
                              <MessageCircle size={13} />
                              Send Reminder
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Modal Footer */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0.85rem 1.5rem',
              borderTop: '1px solid var(--glass-border)',
              background: 'rgba(255,255,255,0.02)'
            }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {modalConfig.tab === 'overdue'
                  ? `Students with ≥2 weeks attendance in ${getPrettyMonthName(prevMonthKey)} are bound by class fee payment rules.`
                  : `Active academic session: ${getPrettyMonthName(activeSystemMonth)}`}
              </span>
              <button
                className="btn btn-secondary"
                onClick={() => setModalConfig({ ...modalConfig, isOpen: false })}
                style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards interactive styles */}
      <style jsx>{`
        .clickable-kpi {
          cursor: pointer;
          transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .clickable-kpi:hover {
          transform: translateY(-3px);
          border-color: rgba(99, 102, 241, 0.45) !important;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.45), 0 0 15px rgba(99, 102, 241, 0.15);
        }
      `}</style>
    </div>
  );
}
