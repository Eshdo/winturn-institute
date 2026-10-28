'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit2, 
  CreditCard, 
  X, 
  Calendar,
  DollarSign,
  BookOpen
} from 'lucide-react';

interface Student {
  id: string;
  name: string;
  address?: string;
  email?: string;
  phone: string;
  parentName?: string;
  parentPhone?: string;
  dob?: string;
  grade: number;
  subjects: string[];
  normalSubjects?: string[];
  revisionSubjects?: string[];
  status: 'Active' | 'Inactive';
  joinedDate: string;
}

interface Payment {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  classType?: 'Theory' | 'Revision';
  amount: number;
  month: string;
  dueDate: string;
  paidDate: string | null;
  status: 'Paid' | 'Pending' | 'Overdue' | 'Waived';
}

interface GradeFeeSetting {
  grade: number;
  fee: number;
}

export default function StudentsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [gradeFees, setGradeFees] = useState<GradeFeeSetting[]>([]);
  const [availableSubjects, setAvailableSubjects] = useState<string[]>(['Maths', 'Science', 'English', 'Sinhala', 'History', 'ICT', 'Commerce']);
  const [olRevisionFee, setOlRevisionFee] = useState<number>(800);
  const [olRevisionSubjectFees, setOlRevisionSubjectFees] = useState<{ [subj: string]: number }>({});
  const [revisionEnabledSubjects, setRevisionEnabledSubjects] = useState<string[]>(['Maths', 'Science', 'English']);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSystemMonth, setActiveSystemMonth] = useState<string>('2026-08');

  const getPrettyMonthName = (m: string) => {
    const parts = m.split('-');
    if (parts.length < 2) return m;
    const year = parts[0];
    const monthNum = parseInt(parts[1], 10);
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthName = months[monthNum - 1] || parts[1];
    return `${monthName} ${year}`;
  };
  
  // Modals state
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptData, setReceiptData] = useState<{ student: Student, payments: Payment[] } | null>(null);

  const getDisplaySubjectName = (subj: string, classType?: 'Theory' | 'Revision', grade?: number) => {
    if (Number(grade) === 11) {
      if (classType === 'Revision') return `${subj} (Revision)`;
      return `${subj} (Theory)`;
    }
    return subj;
  };

  const handleOpenSingleReceipt = (student: Student, payment: Payment) => {
    setReceiptData({ student, payments: [payment] });
    setShowReceiptModal(true);
  };

  const handleOpenCombinedReceipt = (student: Student, payment: Payment) => {
    const relatedPayments = payments.filter(p => p.studentId === student.id && p.month === payment.month && p.status === 'Paid');
    setReceiptData({ student, payments: relatedPayments });
    setShowReceiptModal(true);
  };

  const downloadReceiptJpg = () => {
    if (!receiptData) return;
    const { student, payments } = receiptData;
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    
    // We adjust canvas height dynamically based on the number of items
    const rowHeight = 32;
    const dynamicTableHeight = payments.length * rowHeight;
    const totalHeight = 650 + Math.max(0, dynamicTableHeight - 32);
    canvas.height = totalHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 600, totalHeight);

    // Outer border
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 15;
    ctx.strokeRect(0, 0, 600, totalHeight);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 560, totalHeight - 40);

    const img = new Image();
    img.src = '/LOGO.png';
    img.onload = () => {
      // Draw Logo centered
      if (img.width > 0) {
        const scale = Math.min(300 / img.width, 90 / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        ctx.drawImage(img, 300 - drawW / 2, 45 + (90 - drawH) / 2, drawW, drawH);
      }

      // Subtitle
      ctx.fillStyle = '#64748b';
      ctx.font = '600 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Turn Your Potential Into Success', 300, 155);

      // Divider line
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(40, 175);
      ctx.lineTo(560, 175);
      ctx.stroke();

      // Title
      ctx.fillStyle = '#1e1b4b';
      ctx.font = 'bold 22px Arial';
      ctx.fillText('PAYMENT RECEIPT', 300, 215);

      // Metadata
      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748b';
      ctx.font = '11px Arial';
      const firstPay = payments[0] || { id: 'WT-REC-N/A', paidDate: 'N/A', month: 'N/A' };
      ctx.fillText(`Receipt No: WT-REC-${firstPay.id.substring(4, 16).toUpperCase()}`, 50, 255);
      ctx.fillText(`Paid Date: ${firstPay.paidDate || 'N/A'}`, 50, 275);
      ctx.fillText(`Billing Month: ${getPrettyMonthName(firstPay.month)}`, 50, 295);

      // Fields
      ctx.textAlign = 'left';
      ctx.font = '14px Arial';
      ctx.fillStyle = '#64748b';
      ctx.fillText('Student Name:', 50, 335);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 14px Arial';
      ctx.fillText(student.name, 170, 335);

      ctx.font = '14px Arial';
      ctx.fillStyle = '#64748b';
      ctx.fillText('Grade Level:', 350, 335);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 14px Arial';
      ctx.fillText(`Grade ${student.grade}`, 470, 335);

      // Table Header
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(50, 365, 500, 32);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(50, 365, 500, 32);
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 12px Arial';
      ctx.fillText('Enrolled Subject & Class Type', 65, 385);
      ctx.textAlign = 'right';
      ctx.fillText('Tuition Fee', 535, 385);

      // Draw subject line items
      let currentY = 415;
      payments.forEach((pay) => {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#334155';
        ctx.font = '13px Arial';
        ctx.fillText(getDisplaySubjectName(pay.subject, pay.classType, student.grade), 65, currentY);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 13px Arial';
        ctx.fillText(`RS. ${pay.amount.toLocaleString()}.00`, 535, currentY);

        // Draw dotted separator
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(50, currentY + 10);
        ctx.lineTo(550, currentY + 10);
        ctx.stroke();

        currentY += rowHeight;
      });

      const totalAmountVal = payments.reduce((sum, p) => sum + p.amount, 0);

      // Total Box
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(50, currentY + 10, 500, 50);
      ctx.strokeRect(50, currentY + 10, 500, 50);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 15px Arial';
      ctx.textAlign = 'left';
      ctx.fillText('Total Amount Paid:', 65, currentY + 41);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 18px Arial';
      ctx.fillText(`RS. ${totalAmountVal.toLocaleString()}.00`, 535, currentY + 41);

      // PAID stamp
      ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
      ctx.fillRect(400, currentY + 80, 130, 36);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(400, currentY + 80, 130, 36);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 15px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('PAID', 465, currentY + 103);

      // Footer
      ctx.textAlign = 'left';
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'italic 11px Arial';
      ctx.fillText('WinTurn Institute', 50, currentY + 92);
      ctx.fillText('Turn Your Potential Into Success', 50, currentY + 108);

      // Trigger JPG download
      const dataUrl = canvas.toDataURL('image/jpeg');
      const link = document.createElement('a');
      link.download = `receipt_${student.name.replace(/\s+/g, '_')}_${firstPay.month}.jpg`;
      link.href = dataUrl;
      link.click();
    };
  };

  const sendWhatsAppNotification = () => {
    if (!receiptData) return;
    const { student, payments } = receiptData;
    const rawPhone = student.parentPhone || student.phone;
    const formattedPhone = rawPhone.replace(/[^0-9]/g, '');
    
    const paidListStr = payments.map(p => `- ${getDisplaySubjectName(p.subject, p.classType, student.grade)}: RS. ${p.amount.toLocaleString()}`).join('\n');
    const totalAmountVal = payments.reduce((sum, p) => sum + p.amount, 0);
    const firstPay = payments[0] || { id: 'N/A', paidDate: 'N/A', month: 'N/A' };
    const receiptNo = `WT-REC-${firstPay.id.substring(4, 16).toUpperCase()}`;

    const messageText = `Dear Parent, please find the payment receipt for ${student.name}'s tuition fees for the month of ${getPrettyMonthName(firstPay.month)}.\n\n*Receipt details:*\n${paidListStr}\n\n*Total Amount Paid: RS. ${totalAmountVal.toLocaleString()}*\n- Paid Date: ${firstPay.paidDate || 'N/A'}\n- Receipt No: ${receiptNo}\n\nThank you,\nWinTurn Institute.`;

    const whatsappUrl = `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(messageText)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Add/Edit Form state
  const [formCustomId, setFormCustomId] = useState('');
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formParentName, setFormParentName] = useState('');
  const [formParentPhone, setFormParentPhone] = useState('');
  const [formDob, setFormDob] = useState('');
  const [formGrade, setFormGrade] = useState<number>(6);
  const [formSubjects, setFormSubjects] = useState<string[]>([]);
  const [formRevisionSubjects, setFormRevisionSubjects] = useState<string[]>([]);
  const [formNormalSubjects, setFormNormalSubjects] = useState<string[]>([]);
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');
  const [editId, setEditId] = useState<string | null>(null);

  // Attendance Viewer Modal state
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [attSelectedGrade, setAttSelectedGrade] = useState<number | string>(6);
  const [attSelectedSubject, setAttSelectedSubject] = useState<string>('Maths');
  const [attDataList, setAttDataList] = useState<any[]>([]);
  const [attLoading, setAttLoading] = useState(false);

  const fetchAttendanceData = async (gradeVal: number | string, subjVal: string) => {
    try {
      setAttLoading(true);
      const classType = gradeVal === 'OL Revision' ? 'Revision' : 'Theory';
      const gradeQuery = typeof gradeVal === 'number' ? `&grade=${gradeVal}` : '';
      const res = await fetch(`/api/attendance?subject=${encodeURIComponent(subjVal)}&month=${activeSystemMonth}&classType=${classType}${gradeQuery}`);
      if (res.ok) {
        const data = await res.json();
        setAttDataList(data.attendances || []);
      }
    } catch (err) {
      console.error('Error fetching attendance data:', err);
    } finally {
      setAttLoading(false);
    }
  };

  const handleOpenAttendanceModal = () => {
    setShowAttendanceModal(true);
    fetchAttendanceData(attSelectedGrade, attSelectedSubject);
  };

  const handleAdminToggleAttendance = async (studentId: string, subject: string, weekIdx: number, currentWeeks: boolean[]) => {
    const currentClassType = attSelectedGrade === 'OL Revision' ? 'Revision' : 'Theory';
    const newWeeks = [...currentWeeks];
    newWeeks[weekIdx] = !newWeeks[weekIdx];
    
    setAttDataList(prev => {
      const existing = prev.find(a => a.studentId === studentId && a.subject.toLowerCase() === subject.toLowerCase() && (a.classType || 'Theory') === currentClassType);
      if (existing) {
        return prev.map(a => (a.studentId === studentId && a.subject.toLowerCase() === subject.toLowerCase() && (a.classType || 'Theory') === currentClassType) ? { ...a, weeks: newWeeks } : a);
      }
      return [...prev, { studentId, subject, classType: currentClassType, month: activeSystemMonth, weeks: newWeeks }];
    });

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          subject,
          classType: currentClassType,
          month: activeSystemMonth,
          weeks: newWeeks
        })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error('Save attendance error:', err);
    }
  };

  // Fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/students');
      const data = await res.json();
      setStudents(data.students || []);
      setPayments(data.payments || []);

      const resFees = await fetch('/api/settings');
      const dataFees = await resFees.json();
      setGradeFees(dataFees.gradeFees || []);
      if (dataFees.subjects && Array.isArray(dataFees.subjects)) {
        setAvailableSubjects(dataFees.subjects.map((s: any) => s.name));
      }
      if (dataFees.olRevisionFee !== undefined) {
        setOlRevisionFee(dataFees.olRevisionFee);
      }
      if (dataFees.revisionEnabledSubjects !== undefined) {
        setRevisionEnabledSubjects(dataFees.revisionEnabledSubjects);
      }
      if (dataFees.olRevisionSubjectFees !== undefined) {
        setOlRevisionSubjectFees(dataFees.olRevisionSubjectFees || {});
      }
      if (dataFees.activeSystemMonth) {
        setActiveSystemMonth(dataFees.activeSystemMonth);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Auth Check
    const auth = localStorage.getItem('winturn_auth');
    const role = localStorage.getItem('winturn_role');
    if (auth !== 'true' || role !== 'admin') {
      router.push('/login');
      return;
    }
    fetchData();
  }, [router]);

  // Handle student delete
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student? All payment history and attendance logs will be permanently deleted.')) {
      return;
    }
    try {
      const res = await fetch(`/api/students?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      } else {
        alert('Failed to delete student.');
      }
    } catch (error) {
      console.error('Delete student error:', error);
    }
  };

  // Open modal for Adding Student
  const handleOpenAdd = () => {
    setEditId(null);
    setFormCustomId('');
    setFormName('');
    setFormAddress('');
    setFormPhone('');
    setFormParentName('');
    setFormParentPhone('');
    setFormDob('');
    setFormGrade(6);
    setFormSubjects([]);
    setFormRevisionSubjects([]);
    setFormNormalSubjects([]);
    setFormStatus('Active');
    setShowAddEditModal(true);
  };

  // Open modal for Editing Student
  const handleOpenEdit = (student: Student) => {
    setEditId(student.id);
    setFormCustomId(student.id);
    setFormName(student.name);
    setFormAddress(student.address || student.email || '');
    setFormPhone(student.phone);
    setFormParentName(student.parentName || '');
    setFormParentPhone(student.parentPhone || '');
    setFormDob(student.dob || '');
    setFormGrade(student.grade);
    setFormSubjects(student.subjects);
    setFormRevisionSubjects(student.revisionSubjects || []);
    setFormNormalSubjects(student.normalSubjects || student.subjects);
    setFormStatus(student.status);
    setShowAddEditModal(true);
  };

  // Open modal for Fee History
  const handleOpenHistory = (student: Student) => {
    setSelectedStudent(student);
    setShowHistoryModal(true);
  };

  // Submit student add/edit
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formAddress || !formPhone || !formParentName || !formParentPhone || !formDob) {
      alert('Please fill out all required details (Name, Address, Phone, Parent details, DOB).');
      return;
    }
    if (formSubjects.length === 0) {
      alert('Please select at least one subject.');
      return;
    }

    const payload = {
      id: formCustomId.trim() || undefined,
      name: formName,
      address: formAddress,
      phone: formPhone,
      parentName: formParentName,
      parentPhone: formParentPhone,
      dob: formDob,
      grade: Number(formGrade),
      subjects: formSubjects,
      normalSubjects: Number(formGrade) === 11 ? formNormalSubjects : formSubjects,
      revisionSubjects: Number(formGrade) === 11 ? formRevisionSubjects : [],
      status: formStatus
    };

    try {
      let res;
      if (editId) {
        res = await fetch(`/api/students?id=${editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('/api/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setShowAddEditModal(false);
        fetchData();
      } else {
        const errorData = await res.json();
        alert(`Error saving student: ${errorData.error}`);
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  const getDynamicAmount = (p: Payment, studentGrade: number) => {
    if (p.status === 'Paid') return p.amount;
    if (p.classType === 'Revision') {
      return olRevisionSubjectFees[p.subject] !== undefined ? olRevisionSubjectFees[p.subject] : olRevisionFee;
    }
    const feeSetting = gradeFees.find(gf => gf.grade === studentGrade);
    return feeSetting ? feeSetting.fee : p.amount;
  };

  // Mark pending payment as paid
  const handleRecordPayment = async (paymentId: string) => {
    const payment = payments.find(p => p.id === paymentId);
    const dynamicAmount = payment ? getDynamicAmount(payment, selectedStudent!.grade) : undefined;
    const paidDate = new Date().toISOString().split('T')[0];
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId, paidDate, amount: dynamicAmount })
      });

      if (res.ok) {
        const updatedPayment: Payment = await res.json();
        setPayments(prev => prev.map(p => p.id === paymentId ? updatedPayment : p));
      } else {
        alert('Failed to record payment.');
      }
    } catch (error) {
      console.error('Record payment error:', error);
    }
  };

  // Toggle subject checkboxes
  const handleSubjectToggle = (subj: string) => {
    if (formSubjects.includes(subj)) {
      setFormSubjects(prev => prev.filter(s => s !== subj));
      setFormRevisionSubjects(prev => prev.filter(s => s !== subj));
    } else {
      setFormSubjects(prev => [...prev, subj]);
    }
  };

  // Toggle revision subjects
  const handleRevisionToggle = (subj: string) => {
    if (formRevisionSubjects.includes(subj)) {
      setFormRevisionSubjects(prev => prev.filter(s => s !== subj));
    } else {
      setFormRevisionSubjects(prev => [...prev, subj]);
    }
  };

  // Filters students based on search query
  const filteredStudents = students.filter(student => {
    const address = student.address || student.email || '';
    const parentName = student.parentName || '';
    const parentPhone = student.parentPhone || '';
    return (
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.phone.includes(searchQuery) ||
      parentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      parentPhone.includes(searchQuery) ||
      student.grade.toString() === searchQuery.trim() ||
      student.subjects.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  // Get current class fee value for form display
  const currentGradeFee = gradeFees.find(gf => gf.grade === Number(formGrade))?.fee || 1000;
  const estimatedTotalMonthlyFee = formSubjects.reduce((sum, subj) => {
    if (Number(formGrade) === 11) {
      const isNormal = formNormalSubjects.includes(subj);
      const isRevision = formRevisionSubjects.includes(subj);
      const subjectRevFee = olRevisionSubjectFees[subj] !== undefined ? olRevisionSubjectFees[subj] : olRevisionFee;
      return sum + (isNormal ? currentGradeFee : 0) + (isRevision ? subjectRevFee : 0);
    }
    return sum + currentGradeFee;
  }, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Top action row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        
        {/* Search Input bar */}
        <div style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search by name, grade, or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={handleOpenAttendanceModal}>
            <Calendar size={16} />
            View Class Attendance
          </button>
          <button className="btn btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} />
            Register Student
          </button>
        </div>
      </div>

      {/* Main Student Directory Table */}
      <div className="glass-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Refreshing database records...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No students found matching your query.
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Student Profile</th>
                  <th>Grade Level</th>
                  <th>Subjects Enrolled</th>
                  <th>Estimated Monthly Fee</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => {
                  const studentFee = gradeFees.find(gf => gf.grade === student.grade)?.fee || 1000;
                  const totalFeeVal = student.subjects.reduce((sum, subj) => {
                    const isNormal = !student.normalSubjects || student.normalSubjects.includes(subj);
                    const isRevision = student.grade === 11 && student.revisionSubjects && student.revisionSubjects.includes(subj);
                    const subjectRevFee = olRevisionSubjectFees[subj] !== undefined ? olRevisionSubjectFees[subj] : olRevisionFee;
                    return sum + (isNormal ? studentFee : 0) + (isRevision ? subjectRevFee : 0);
                  }, 0);
                  
                  return (
                    <tr key={student.id}>
                      <td>
                        <code style={{ 
                          fontFamily: 'monospace', 
                          fontSize: '0.78rem', 
                          fontWeight: 700, 
                          color: 'var(--color-primary-light)',
                          background: 'rgba(99, 102, 241, 0.08)',
                          padding: '0.2rem 0.4rem',
                          borderRadius: '6px',
                          border: '1px solid rgba(99, 102, 241, 0.15)'
                        }}>
                          {student.id.toUpperCase()}
                        </code>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{student.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Address: {student.address || student.email || 'N/A'}</div>
                        {student.parentName && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            Parent: {student.parentName} ({student.parentPhone || 'N/A'})
                          </div>
                        )}
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Phone: {student.phone} {student.dob ? `| DOB: ${student.dob}` : ''}
                        </div>
                      </td>
                      <td style={{ fontWeight: 800 }}>
                        Grade {student.grade}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          {student.subjects.map((cls, idx) => {
                            const isRevision = student.grade === 11 && student.revisionSubjects && student.revisionSubjects.includes(cls);
                            if (isRevision) {
                              return (
                                <React.Fragment key={idx}>
                                  <span style={{
                                    fontSize: '0.7rem',
                                    padding: '0.2rem 0.5rem',
                                    borderRadius: '6px',
                                    background: 'rgba(99, 102, 241, 0.08)',
                                    border: '1px solid rgba(99, 102, 241, 0.15)',
                                    color: 'var(--color-primary-light)'
                                  }}>
                                    {cls} (Theory)
                                  </span>
                                  <span style={{
                                    fontSize: '0.7rem',
                                    padding: '0.2rem 0.5rem',
                                    borderRadius: '6px',
                                    background: 'rgba(168, 85, 247, 0.08)',
                                    border: '1px solid rgba(168, 85, 247, 0.25)',
                                    color: 'var(--color-accent)'
                                  }}>
                                    {cls} (Revision)
                                  </span>
                                </React.Fragment>
                              );
                            }
                            return (
                              <span key={idx} style={{
                                fontSize: '0.7rem',
                                padding: '0.2rem 0.5rem',
                                borderRadius: '6px',
                                background: 'rgba(99, 102, 241, 0.08)',
                                border: '1px solid rgba(99, 102, 241, 0.15)',
                                color: 'var(--color-primary-light)'
                              }}>
                                {cls}{student.grade === 11 ? ' (Theory)' : ''}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td style={{ fontWeight: 800, color: 'var(--color-primary-light)' }}>
                        RS. {totalFeeVal.toLocaleString()}
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                          (RS. {studentFee.toLocaleString()} / subject)
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${student.status === 'Active' ? 'badge-paid' : 'badge-pending'}`}>
                          {student.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '0.45rem', borderRadius: '8px' }}
                            onClick={() => handleOpenHistory(student)}
                            title="Tuition Payments Ledger"
                          >
                            <CreditCard size={14} />
                          </button>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '0.45rem', borderRadius: '8px' }}
                            onClick={() => handleOpenEdit(student)}
                            title="Edit Student Info"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            className="btn btn-danger" 
                            style={{ padding: '0.45rem', borderRadius: '8px' }}
                            onClick={() => handleDelete(student.id)}
                            title="Delete Student Profile"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* --- ADD / EDIT STUDENT MODAL --- */}
      {showAddEditModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {editId ? 'Modify Student Details' : 'Register New Student'}
              </h3>
              <button 
                className="logoutBtn" 
                style={{ padding: '0.25rem' }} 
                onClick={() => setShowAddEditModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label>Student ID {editId ? '' : '(Optional - Leave blank to auto-generate)'}</label>
                <input
                  type="text"
                  placeholder="e.g. ST-2026-001"
                  value={formCustomId}
                  onChange={(e) => setFormCustomId(e.target.value)}
                  disabled={!!editId}
                  style={{ opacity: editId ? 0.65 : 1 }}
                />
              </div>

              <div>
                <label>Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>

              <div>
                <label>Home Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 123 Galle Road, Colombo"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                />
              </div>

              <div className="responsive-grid-2">
                <div>
                  <label>Parent Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Robert Doe"
                    value={formParentName}
                    onChange={(e) => setFormParentName(e.target.value)}
                  />
                </div>
                <div>
                  <label>Parent Phone Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +94 77 999 8888"
                    value={formParentPhone}
                    onChange={(e) => setFormParentPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="responsive-grid-2">
                <div>
                  <label>Student Phone Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +94 77 111 2222"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                  />
                </div>
                <div>
                  <label>Date of Birth (DOB)</label>
                  <input
                    type="date"
                    required
                    value={formDob}
                    onChange={(e) => setFormDob(e.target.value)}
                  />
                </div>
              </div>

              <div className="responsive-grid-1-1-5">
                <div>
                  <label>Grade Level</label>
                  <select 
                    value={formGrade} 
                    onChange={(e) => setFormGrade(Number(e.target.value))}
                  >
                    {(gradeFees.length > 0 ? gradeFees.map(gf => gf.grade).sort((a,b) => a - b) : [6, 7, 8, 9, 10, 11]).map(g => (
                      <option key={g} value={g}>Grade {g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>Billing Preview</label>
                  <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px dashed var(--glass-border)', fontSize: '0.8rem' }}>
                    Fee per subject: <strong>RS. {currentGradeFee.toLocaleString()}</strong>
                    <br />
                    Total Monthly: <strong style={{ color: 'var(--color-primary-light)' }}>RS. {estimatedTotalMonthlyFee.toLocaleString()}</strong>
                  </div>
                </div>
              </div>

              <div>
                <label>Select Subjects Enrolled</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(15,15,30,0.6)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
                  {availableSubjects.map((subj) => {
                    const isEnrolled = formSubjects.includes(subj);
                    const isNormal = formNormalSubjects.includes(subj);
                    const isRevision = formRevisionSubjects.includes(subj);
                    const canOfferRevision = revisionEnabledSubjects.includes(subj);

                    return (
                      <div
                        key={subj}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          background: isEnrolled ? 'rgba(255,255,255,0.02)' : 'transparent',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '8px',
                          border: isEnrolled ? '1px solid rgba(99, 102, 241, 0.15)' : '1px solid transparent',
                          gap: '0.5rem'
                        }}
                      >
                        {/* Main Subject Checkbox */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textTransform: 'none', cursor: 'pointer', marginBottom: 0, fontWeight: isEnrolled ? 700 : 500 }}>
                            <input
                              type="checkbox"
                              checked={isEnrolled}
                              onChange={() => {
                                if (isEnrolled) {
                                  // Unenroll
                                  setFormSubjects(prev => prev.filter(s => s !== subj));
                                  setFormNormalSubjects(prev => prev.filter(s => s !== subj));
                                  setFormRevisionSubjects(prev => prev.filter(s => s !== subj));
                                } else {
                                  // Enroll
                                  setFormSubjects(prev => [...prev, subj]);
                                  setFormNormalSubjects(prev => [...prev, subj]); // Default to normal class checked
                                }
                              }}
                              style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                            />
                            <span>{subj}</span>
                          </label>
                        </div>

                        {/* Grade 11 Class Style Sub-options */}
                        {isEnrolled && Number(formGrade) === 11 && (
                          <div style={{ display: 'flex', gap: '1.5rem', marginLeft: '1.75rem', padding: '0.35rem 0.75rem', background: 'rgba(0,0,0,0.2)', borderRadius: '6px', border: '1px dashed rgba(255,255,255,0.04)' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', textTransform: 'none', fontSize: '0.78rem', cursor: 'pointer', marginBottom: 0 }}>
                              <input
                                type="checkbox"
                                checked={isNormal}
                                onChange={() => {
                                  if (isNormal) {
                                    if (!isRevision) {
                                      alert('A student must attend at least one class (Normal or Revision) for an enrolled subject.');
                                      return;
                                    }
                                    setFormNormalSubjects(prev => prev.filter(s => s !== subj));
                                  } else {
                                    setFormNormalSubjects(prev => [...prev, subj]);
                                  }
                                }}
                                style={{ width: '14px', height: '14px', cursor: 'pointer' }}
                              />
                              <span>Normal Class (RS. {currentGradeFee})</span>
                            </label>

                            {canOfferRevision && (
                              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', textTransform: 'none', fontSize: '0.78rem', cursor: 'pointer', marginBottom: 0 }}>
                                <input
                                  type="checkbox"
                                  checked={isRevision}
                                  onChange={() => {
                                    if (isRevision) {
                                      if (!isNormal) {
                                        alert('A student must attend at least one class (Normal or Revision) for an enrolled subject.');
                                        return;
                                      }
                                      setFormRevisionSubjects(prev => prev.filter(s => s !== subj));
                                    } else {
                                      setFormRevisionSubjects(prev => [...prev, subj]);
                                    }
                                  }}
                                  style={{ width: '14px', height: '14px', cursor: 'pointer' }}
                                />
                                <span style={{ color: 'var(--color-accent)', fontWeight: isRevision ? 700 : 500 }}>
                                  Revision Class (RS. {olRevisionSubjectFees[subj] !== undefined ? olRevisionSubjectFees[subj] : olRevisionFee})
                                </span>
                              </label>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label>Enrollment Status</label>
                <select 
                  value={formStatus} 
                  onChange={(e) => setFormStatus(e.target.value as any)}
                >
                  <option value="Active">Active Student</option>
                  <option value="Inactive">Suspended/Graduated</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{ flex: 1 }} 
                  onClick={() => setShowAddEditModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 1 }}
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- PAYMENT HISTORY LEDGER MODAL --- */}
      {showHistoryModal && selectedStudent && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Student Tuition Ledger</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Student: {selectedStudent.name} (Grade {selectedStudent.grade})</p>
              </div>
              <button 
                className="logoutBtn" 
                style={{ padding: '0.25rem' }} 
                onClick={() => setShowHistoryModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div className="table-container" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Subject</th>
                      <th>Class Fee</th>
                      <th>Paid Date</th>
                      <th>Billing Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments
                      .filter(p => {
                        if (p.studentId !== selectedStudent.id) return false;
                        const isChosenMonth = p.month === activeSystemMonth;
                        
                        // Calculate the previous month
                        const [yearStr, monthStr] = activeSystemMonth.split('-');
                        let prevYear = parseInt(yearStr, 10);
                        let prevMonth = parseInt(monthStr, 10) - 1;
                        if (prevMonth === 0) {
                          prevMonth = 12;
                          prevYear -= 1;
                        }
                        const prevMonthKey = `${prevYear}-${String(prevMonth).padStart(2, '0')}`;
                        
                        const isUnpaidPrevious = p.month === prevMonthKey && !p.paidDate;
                        return isChosenMonth || isUnpaidPrevious;
                      })
                      // Sort descending by month & subject
                      .sort((a, b) => b.month.localeCompare(a.month) || a.subject.localeCompare(b.subject))
                      .map((pay) => (
                        <tr key={pay.id}>
                           <td style={{ fontWeight: 700 }}>{getPrettyMonthName(pay.month)}</td>
                           <td style={{ fontWeight: 700, color: 'var(--color-primary-light)' }}>{getDisplaySubjectName(pay.subject, pay.classType, selectedStudent.grade)}</td>
                           <td style={{ fontWeight: 700 }}>RS. {getDynamicAmount(pay, selectedStudent.grade).toLocaleString()}</td>
                           <td>
                             {pay.paidDate ? (
                               <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{pay.paidDate}</span>
                             ) : (
                               <button
                                 className="btn btn-primary"
                                 style={{ padding: '0.25rem 0.6rem', fontSize: '0.7rem', borderRadius: '6px' }}
                                 onClick={() => handleRecordPayment(pay.id)}
                               >
                                 Record Pay
                               </button>
                             )}
                           </td>
                            <td>
                             {pay.status === 'Paid' ? (
                               <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                 <span className="badge badge-paid">Paid</span>
                                 <button
                                   className="btn btn-secondary no-print"
                                   style={{ padding: '0.2rem 0.45rem', fontSize: '0.65rem', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)' }}
                                   onClick={() => handleOpenSingleReceipt(selectedStudent!, pay)}
                                   title="Receipt for this class only"
                                 >
                                   Receipt
                                 </button>
                               </div>
                            ) : pay.status === 'Waived' ? (
                              <span className="badge badge-pending" style={{ background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)', borderColor: 'var(--glass-border)' }}>Waived</span>
                            ) : pay.status === 'Overdue' ? (
                              <span className="badge badge-overdue">Overdue</span>
                            ) : (
                              <span className="badge badge-pending">Pending</span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
              <button 
                className="btn btn-secondary" 
                style={{ flex: '1 1 auto', minWidth: '120px' }} 
                onClick={() => setShowHistoryModal(false)}
              >
                Close Ledger
              </button>
              {(() => {
                const studentPayments = payments.filter(p => p.studentId === selectedStudent.id && p.status === 'Paid');
                const paidMonths = Array.from(new Set(studentPayments.map(p => p.month))).sort().reverse();
                const eligibleMonths = paidMonths.filter(m => 
                  studentPayments.filter(p => p.month === m).length > 1
                );
                
                return eligibleMonths.map(m => {
                  const representativePayment = studentPayments.find(p => p.month === m);
                  return (
                    <button
                      key={m}
                      className="btn btn-primary"
                      style={{ flex: '1 1 auto', minWidth: '160px', background: 'rgba(168, 85, 247, 0.9)', borderColor: 'rgb(168, 85, 247)', color: 'white' }}
                      onClick={() => handleOpenCombinedReceipt(selectedStudent, representativePayment!)}
                    >
                      Combined Receipt ({getPrettyMonthName(m)})
                    </button>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      )}

      {/* --- STUDENT RECEIPT MODAL --- */}
      {showReceiptModal && receiptData && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          {/* Printable Styles Override */}
          <style dangerouslySetInnerHTML={{__html: `
            @media print {
              body {
                background: white !important;
                color: black !important;
              }
              /* Hide all navigation, sidebars, buttons, and normal dashboard grids */
              aside, header, nav, footer, button, .no-print, [class*="sidebar"], [class*="topBar"] {
                display: none !important;
              }
              /* Remove layout flows and offsets */
              main, [class*="mainWrapper"], [class*="contentBody"], [class*="layoutContainer"] {
                margin: 0 !important;
                padding: 0 !important;
                background: transparent !important;
                border: none !important;
                box-shadow: none !important;
                display: block !important;
                min-height: 0 !important;
              }
              /* Hide page content backdrop cards and directory lists */
              .table-container, .glass-card:not(.modal-content), .responsive-grid-2-1, h1 {
                display: none !important;
              }
              /* Position modal overlay at top and override glass styling */
              .modal-overlay {
                position: absolute !important;
                background: white !important;
                padding: 0 !important;
                margin: 0 !important;
                display: block !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                z-index: auto !important;
                backdrop-filter: none !important;
              }
              .modal-content {
                background: white !important;
                border: none !important;
                box-shadow: none !important;
                width: 100% !important;
                max-width: 100% !important;
                padding: 0 !important;
                margin: 0 !important;
              }
              #printable-receipt-card {
                border: 2px solid #000000 !important;
                background: white !important;
                color: black !important;
                width: 100% !important;
                padding: 30px !important;
                margin: 0 auto !important;
                display: block !important;
                box-shadow: none !important;
              }
            }
          `}} />

          <div className="modal-content" style={{ maxWidth: '460px', background: '#0e0e16', border: '1px solid var(--glass-border)', boxShadow: '0 8px 32px var(--glass-shadow)' }}>
            <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Tuition Receipt Voucher</h3>
              <button className="logoutBtn" style={{ padding: '0.25rem' }} onClick={() => setShowReceiptModal(false)}>
                <X size={18} />
              </button>
            </div>

            {/* Printable Receipt area */}
            <div id="printable-receipt-card" style={{
              background: '#ffffff',
              color: '#1e293b',
              padding: '1.5rem',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              fontFamily: 'Arial, sans-serif'
            }}>
              {/* Logo Header */}
              <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/LOGO.png" alt="WinTurn Institute Logo" style={{ width: '200px', height: 'auto', display: 'inline-block' }} />
                <div style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '0.2rem', fontWeight: 600 }}>Turn Your Potential Into Success</div>
              </div>

              <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#64748b', marginBottom: '0.25rem' }}>
                  <span>Receipt No: <strong>WT-REC-{(receiptData.payments[0] || receiptData.payments[0] || {id: ''}).id.substring(4, 16).toUpperCase()}</strong></span>
                  <span>Paid Date: <strong>{(receiptData.payments[0] || {paidDate: 'N/A'}).paidDate || 'N/A'}</strong></span>
                </div>
              </div>

              <h4 style={{ textAlign: 'center', fontSize: '1.1rem', fontWeight: 800, color: '#1e1b4b', marginBottom: '1rem', letterSpacing: '0.05em' }}>PAYMENT RECEIPT</h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.82rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.4rem' }}>
                  <span style={{ width: '130px', color: '#64748b' }}>Student Name:</span>
                  <strong style={{ color: '#0f172a' }}>{receiptData.student.name}</strong>
                </div>
                <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.4rem' }}>
                  <span style={{ width: '130px', color: '#64748b' }}>Grade Level:</span>
                  <strong style={{ color: '#0f172a' }}>Grade {receiptData.student.grade}</strong>
                </div>
                <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.4rem' }}>
                  <span style={{ width: '130px', color: '#64748b' }}>Billing Month:</span>
                  <strong style={{ color: '#0f172a' }}>{getPrettyMonthName((receiptData.payments[0] || {month: 'N/A'}).month)}</strong>
                </div>

                <div style={{ marginTop: '0.5rem' }}>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.35rem' }}>Paid Subjects Details</div>
                  {receiptData.payments.map((p, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f8fafc', padding: '0.35rem 0', fontSize: '0.8rem' }}>
                      <span style={{ color: '#334155' }}>{getDisplaySubjectName(p.subject, p.classType, receiptData.student.grade)}</span>
                      <strong style={{ color: '#0f172a' }}>RS. {p.amount.toLocaleString()}.00</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Total Amount Paid:</span>
                <strong style={{ fontSize: '1.25rem', color: '#10b981' }}>RS. {receiptData.payments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}.00</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div style={{ fontSize: '0.62rem', color: '#94a3b8', fontStyle: 'italic', lineHeight: '1.4' }}>
                  WinTurn Institute
                </div>
                <div style={{ border: '2px solid #10b981', color: '#10b981', fontWeight: 800, padding: '0.15rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem', transform: 'rotate(-4deg)' }}>
                  PAID
                </div>
              </div>
            </div>

            {/* Actions (Not printed) */}
            <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.25rem' }}>
              <div className="responsive-grid-2" style={{ gap: '0.75rem' }}>
                <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => window.print()}>
                  Print (PDF)
                </button>
                <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={downloadReceiptJpg}>
                  Download JPG
                </button>
              </div>

              <button className="btn btn-primary" onClick={sendWhatsAppNotification} style={{ background: '#25D366', borderColor: '#25D366', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', padding: '0.65rem' }}>
                Share via Parents WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- CLASS & SUBJECT ATTENDANCE LOGS MODAL --- */}
      {showAttendanceModal && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content" style={{ maxWidth: '840px', background: '#0e0e16', border: '1px solid var(--glass-border)', padding: '1.5rem' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Calendar size={20} style={{ color: 'var(--color-primary-light)' }} />
                  Class Attendance Sheets ({getPrettyMonthName(activeSystemMonth)})
                </h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>
                  View and manage student weekly attendance records filtered by grade/class and subject.
                </p>
              </div>
              <button className="logoutBtn" style={{ padding: '0.25rem' }} onClick={() => setShowAttendanceModal(false)}>
                <X size={20} />
              </button>
            </div>

            {/* Class & Subject Filter Bar */}
            <div style={{ 
              display: 'flex', 
              gap: '1rem', 
              flexWrap: 'wrap', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              background: 'rgba(255,255,255,0.03)', 
              padding: '0.85rem 1rem', 
              borderRadius: '12px', 
              border: '1px solid var(--glass-border)',
              marginBottom: '1.25rem' 
            }}>
              {/* Grade Selector Buttons */}
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginRight: '0.25rem' }}>Class:</span>
                {[6, 7, 8, 9, 10, 11, 'OL Revision'].map(g => (
                  <button
                    key={g}
                    className={`btn ${attSelectedGrade === g ? 'btn-primary' : 'btn-secondary'}`}
                    style={{
                      padding: '0.35rem 0.7rem',
                      fontSize: '0.75rem',
                      borderRadius: '6px',
                      background: attSelectedGrade === g ? undefined : 'transparent',
                      border: 'none'
                    }}
                    onClick={() => {
                      setAttSelectedGrade(g);
                      fetchAttendanceData(g, attSelectedSubject);
                    }}
                  >
                    {typeof g === 'number' ? `Grade ${g}` : g}
                  </button>
                ))}
              </div>

              {/* Subject Selector Dropdown */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Subject:</span>
                <select
                  value={attSelectedSubject}
                  onChange={(e) => {
                    setAttSelectedSubject(e.target.value);
                    fetchAttendanceData(attSelectedGrade, e.target.value);
                  }}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    fontWeight: 600
                  }}
                >
                  {availableSubjects.map(sub => (
                    <option key={sub} value={sub} style={{ background: '#12131e' }}>{sub}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Attendance Table */}
            <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
              {attLoading ? (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Loading attendance records...
                </div>
              ) : (() => {
                const isOlRev = attSelectedGrade === 'OL Revision';
                const classStudents = students.filter(s => {
                  if (s.status !== 'Active') return false;
                  if (isOlRev) {
                    return s.grade === 11 && s.revisionSubjects && s.revisionSubjects.includes(attSelectedSubject);
                  }
                  return s.grade === attSelectedGrade &&
                         s.subjects.includes(attSelectedSubject) &&
                         (!s.normalSubjects || s.normalSubjects.includes(attSelectedSubject));
                });

                if (classStudents.length === 0) {
                  return (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      No active students enrolled in {typeof attSelectedGrade === 'number' ? `Grade ${attSelectedGrade}` : attSelectedGrade} for {attSelectedSubject}.
                    </div>
                  );
                }

                return (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Student ID</th>
                          <th>Student Name</th>
                          <th style={{ textAlign: 'center' }}>W1</th>
                          <th style={{ textAlign: 'center' }}>W2</th>
                          <th style={{ textAlign: 'center' }}>W3</th>
                          <th style={{ textAlign: 'center' }}>W4</th>
                          <th style={{ textAlign: 'center' }}>Attended</th>
                          <th>Billing Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {classStudents.map(student => {
                          const currentClassType = attSelectedGrade === 'OL Revision' ? 'Revision' : 'Theory';
                          const attRecord = attDataList.find(a => a.studentId === student.id && a.subject.toLowerCase() === attSelectedSubject.toLowerCase() && (a.classType || 'Theory') === currentClassType);
                          const weeks = attRecord ? attRecord.weeks : [false, false, false, false];
                          const totalAttended = weeks.filter(Boolean).length;
                          const isEligible = totalAttended >= 2;

                          return (
                            <tr key={student.id}>
                              <td style={{ fontWeight: 700, color: 'var(--color-primary-light)' }}>{student.id}</td>
                              <td style={{ fontWeight: 700 }}>{student.name}</td>
                              {[0, 1, 2, 3].map(wIdx => (
                                <td key={wIdx} style={{ textAlign: 'center' }}>
                                  <input
                                    type="checkbox"
                                    checked={!!weeks[wIdx]}
                                    onChange={() => handleAdminToggleAttendance(student.id, attSelectedSubject, wIdx, weeks)}
                                    style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--color-primary)' }}
                                  />
                                </td>
                              ))}
                              <td style={{ textAlign: 'center', fontWeight: 800, color: isEligible ? 'var(--color-success)' : 'var(--text-muted)' }}>
                                {totalAttended} / 4
                              </td>
                              <td>
                                {isEligible ? (
                                  <span className="badge badge-paid" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
                                    Eligible (≥ 2 wks)
                                  </span>
                                ) : (
                                  <span className="badge badge-overdue" style={{ background: 'rgba(239, 68, 68, 0.12)', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.25)' }}>
                                    Waived (&lt; 2 wks)
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button className="btn btn-secondary" onClick={() => setShowAttendanceModal(false)}>
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
