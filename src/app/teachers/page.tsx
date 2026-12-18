'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit2, 
  X, 
  Calendar,
  DollarSign,
  Calculator,
  User,
  Check,
  Info,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Users,
  BookOpen
} from 'lucide-react';

const getMonthName = (m: string) => {
  const parts = m.split('-');
  if (parts.length < 2) return m;
  const monthNum = parseInt(parts[1], 10);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return months[monthNum - 1] || m;
};

interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  username: string;
  password: string;
  subject: string;
  grades: number[];
  sharePercentage: number;
  teachesOlRevision?: boolean;
  status: 'Active' | 'Inactive';
  joinedDate: string;
}

interface Payroll {
  id: string;
  teacherId: string;
  teacherName: string;
  month: string;
  studentPaymentsCount: number;
  grossAmount: number;
  advancedMoney: number;
  paperPrintCost: number;
  additionMoney?: number;
  customConditions: string;
  totalAmount: number;
  status: 'Paid' | 'Unpaid';
  paidDate: string | null;
}

interface DynamicPreview {
  teacherId: string;
  teacherName: string;
  month: string;
  studentPaymentsCount: number;
  totalAmount: number;
}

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

export default function TeachersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [payrollList, setPayrollList] = useState<Payroll[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [availableSubjects, setAvailableSubjects] = useState<string[]>(['Maths', 'Science', 'English', 'Sinhala', 'History', 'ICT', 'Commerce']);
  const [gradeFees, setGradeFees] = useState<any[]>([]);
  const [olRevisionFee, setOlRevisionFee] = useState<number>(800);
  const [olRevisionSubjectFees, setOlRevisionSubjectFees] = useState<{ [subj: string]: number }>({});
  const [activeTab, setActiveTab] = useState<'directory' | 'payroll'>('directory');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dynamic previews for active system month payroll
  const [payrollPreviews, setPayrollPreviews] = useState<DynamicPreview[]>([]);

  // Accordion & visibility state
  const [expandedTeacherIds, setExpandedTeacherIds] = useState<string[]>([]);
  const [visiblePasswordIds, setVisiblePasswordIds] = useState<string[]>([]);

  // Modals state
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [showClearanceModal, setShowClearanceModal] = useState(false);
  const [showPaysheetModal, setShowPaysheetModal] = useState(false);

  // Clearance state inputs
  const [clearanceTeacherId, setClearanceTeacherId] = useState<string | null>(null);
  const [clearanceMonth, setClearanceMonth] = useState<string>('2026-08');
  const [advMoney, setAdvMoney] = useState<number>(0);
  const [printCost, setPrintCost] = useState<number>(0);
  const [specialAddition, setSpecialAddition] = useState<number>(0);
  const [condNotes, setCondNotes] = useState<string>('');

  // Paysheet state data
  const [paysheetData, setPaysheetData] = useState<any | null>(null);

  // Teacher Form state
  const [tName, setTName] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tPhone, setTPhone] = useState('');
  const [tUsername, setTUsername] = useState('');
  const [tPassword, setTPassword] = useState('');
  const [tSubject, setTSubject] = useState('Maths');
  const [tGrades, setTGrades] = useState<number[]>([]);
  const [tTeachesOlRevision, setTTeachesOlRevision] = useState(false);
  const [tShare, setTShare] = useState(80); // 80% by default (20% institute cut)
  const [tStatus, setTStatus] = useState<'Active' | 'Inactive'>('Active');
  const [editId, setEditId] = useState<string | null>(null);
  
  const [usernameWarning, setUsernameWarning] = useState('');
  const [liveEnrolledCount, setLiveEnrolledCount] = useState(0);

  const [currentMonth, setCurrentMonth] = useState('2026-08');

  // Triggered when form changes to show live student enrollment preview
  useEffect(() => {
    if (!tSubject) {
      setLiveEnrolledCount(0);
      return;
    }
    const count = students.filter(s => {
      if (s.status !== 'Active') return false;
      const isTheory = s.subjects.includes(tSubject) && 
                      (!s.normalSubjects || s.normalSubjects.includes(tSubject)) && 
                      tGrades.includes(s.grade);
      const isRevision = tTeachesOlRevision && s.grade === 11 && 
                         s.revisionSubjects && s.revisionSubjects.includes(tSubject);
      return isTheory || isRevision;
    }).length;
    setLiveEnrolledCount(count);
  }, [tSubject, tGrades, tTeachesOlRevision, students]);

  // Check unique username on typing
  useEffect(() => {
    if (!tUsername.trim()) {
      setUsernameWarning('');
      return;
    }
    const exists = teachers.some(t => t.username.toLowerCase() === tUsername.trim().toLowerCase() && t.id !== editId);
    if (exists) {
      setUsernameWarning('⚠️ This login username is already taken by another teacher.');
    } else {
      setUsernameWarning('');
    }
  }, [tUsername, editId, teachers]);

  const toggleAccordion = (teacherId: string) => {
    setExpandedTeacherIds(prev => 
      prev.includes(teacherId) 
        ? prev.filter(id => id !== teacherId) 
        : [...prev, teacherId]
    );
  };

  const togglePasswordVisibility = (teacherId: string) => {
    setVisiblePasswordIds(prev =>
      prev.includes(teacherId)
        ? prev.filter(id => id !== teacherId)
        : [...prev, teacherId]
    );
  };

  const getTeacherClassSlots = (teacher: Teacher) => {
    const slots: Array<{
      student: Student;
      classType: 'Theory' | 'Revision';
      grade: number;
      payment?: Payment;
    }> = [];

    students.forEach(s => {
      if (s.status !== 'Active') return;

      // Check Theory Class enrollment
      if (s.subjects.includes(teacher.subject) &&
          (!s.normalSubjects || s.normalSubjects.includes(teacher.subject)) &&
          teacher.grades.includes(s.grade)) {
        
        const pay = payments.find(p => 
          p.studentId === s.id && 
          p.subject === teacher.subject && 
          p.classType === 'Theory' && 
          p.month === currentMonth
        );
        
        slots.push({
          student: s,
          classType: 'Theory',
          grade: s.grade,
          payment: pay
        });
      }

      // Check Revision Class enrollment
      if (s.grade === 11 &&
          teacher.teachesOlRevision &&
          s.revisionSubjects &&
          s.revisionSubjects.includes(teacher.subject)) {
        
        const pay = payments.find(p => 
          p.studentId === s.id && 
          p.subject === teacher.subject && 
          p.classType === 'Revision' && 
          p.month === currentMonth
        );
        
        slots.push({
          student: s,
          classType: 'Revision',
          grade: 11,
          payment: pay
        });
      }
    });

    return slots;
  };

  const getSubjectTagColor = (subject: string) => {
    switch (subject.toLowerCase()) {
      case 'maths': return 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)';
      case 'science': return 'linear-gradient(135deg, #059669 0%, #10b981 100%)';
      case 'english': return 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)';
      case 'ict': return 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)';
      case 'history': return 'linear-gradient(135deg, #dc2626 0%, #f43f5e 100%)';
      default: return 'linear-gradient(135deg, #4b5563 0%, #6b7280 100%)';
    }
  };

  const handleOpenClearanceForm = (teacherId: string, month: string) => {
    const existing = payrollList.find(pr => pr.teacherId === teacherId && pr.month === month);
    setClearanceTeacherId(teacherId);
    setClearanceMonth(month);
    setAdvMoney(existing?.advancedMoney ?? 0);
    setPrintCost(existing?.paperPrintCost ?? 0);
    setSpecialAddition(existing?.additionMoney ?? 0);
    setCondNotes(existing?.customConditions ?? '');
    setShowClearanceModal(true);
  };

  const handleOpenPaysheet = async (teacherId: string, month: string) => {
    try {
      const clearedRecord = payrollList.find(pr => pr.teacherId === teacherId && pr.month === month);
      const res = await fetch(`/api/payroll?teacherId=${teacherId}&month=${month}`);
      
      if (res.ok) {
        const calcData = await res.json();
        
        setPaysheetData({
          teacher: teachers.find(t => t.id === teacherId),
          month,
          studentPaymentsCount: calcData.studentPaymentsCount,
          matchedPayments: calcData.matchedPayments || [],
          grossAmount: calcData.totalAmount,
          advancedMoney: clearedRecord?.advancedMoney ?? 0,
          paperPrintCost: clearedRecord?.paperPrintCost ?? 0,
          additionMoney: clearedRecord?.additionMoney ?? 0,
          customConditions: clearedRecord?.customConditions ?? '',
          finalAmount: clearedRecord?.totalAmount ?? calcData.totalAmount,
          paidDate: clearedRecord?.paidDate ?? null
        });
        setShowPaysheetModal(true);
      } else {
        alert('Failed to load paysheet data calculations.');
      }
    } catch (err) {
      console.error('Error opening paysheet:', err);
    }
  };

  const downloadPaysheetJpg = () => {
    if (!paysheetData) return;
    const { teacher, month, matchedPayments, grossAmount, advancedMoney, paperPrintCost, finalAmount, customConditions } = paysheetData;
    
    const paymentsWithGrades = matchedPayments.map((p: any) => {
      const student = students.find(s => s.name === p.studentName);
      return {
        ...p,
        grade: p.classType === 'Revision' ? 'OL Revision' : (student ? student.grade : 6)
      };
    });

    const gradesSorted = [...(teacher?.grades || [])].sort((a, b) => a - b);
    const categories = [
      ...gradesSorted,
      ...(teacher?.teachesOlRevision ? ['OL Revision'] : [])
    ];
    
    let totalGross = 0;
    let totalComm = 0;
    let totalNet = 0;

    const shareFactor = (teacher?.sharePercentage ?? 80) / 100;

    const classesBreakdown = categories.map((cat: any) => {
      const classPayments = paymentsWithGrades.filter((p: any) => p.grade === cat);
      const count = classPayments.length;
      const gross = classPayments.reduce((sum: number, p: any) => sum + p.amount, 0);
      const net = gross * shareFactor;
      const commission = gross - net;
      
      let classActiveStudents = [];
      let fee = 0;
      if (cat === 'OL Revision') {
        classActiveStudents = students.filter(s =>
          s.status === 'Active' &&
          s.grade === 11 &&
          s.revisionSubjects &&
          s.revisionSubjects.includes(teacher?.subject)
        );
        fee = teacher && olRevisionSubjectFees[teacher.subject] !== undefined ? olRevisionSubjectFees[teacher.subject] : olRevisionFee;
      } else {
        classActiveStudents = students.filter(s =>
          s.status === 'Active' &&
          s.grade === cat &&
          s.subjects.includes(teacher?.subject) &&
          (!s.normalSubjects || s.normalSubjects.includes(teacher?.subject))
        );
        const feeSetting = gradeFees.find(gf => gf.grade === cat);
        const standardFee = feeSetting ? feeSetting.fee : (cat <= 9 ? 1000 : 1500);
        fee = count > 0 ? classPayments[0].amount : standardFee;
      }
      
      const totalStudents = classActiveStudents.length;
      if (totalStudents === 0 && count === 0) return null;

      totalGross += gross;
      totalComm += commission;
      totalNet += net;

      return { grade: cat, totalStudents, count, fee, gross, commission, net };
    }).filter(Boolean);

    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1100;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 800, 1100);

    // Load images
    const logoImg = new Image();
    logoImg.src = '/LOGO.png';

    const sigImg = new Image();
    sigImg.src = '/HOI.jpg';

    let imagesLoaded = 0;
    const onImageLoad = () => {
      imagesLoaded++;
      if (imagesLoaded === 2) {
        drawContent();
      }
    };

    logoImg.onload = onImageLoad;
    sigImg.onload = onImageLoad;

    logoImg.onerror = onImageLoad;
    sigImg.onerror = onImageLoad;

    const drawContent = () => {
      ctx.save();
      ctx.globalAlpha = 0.05;
      if (logoImg.complete && logoImg.width > 0) {
        const scale = Math.min(300 / logoImg.width, 95 / logoImg.height);
        const drawW = logoImg.width * scale;
        const drawH = logoImg.height * scale;
        ctx.drawImage(logoImg, 400 - drawW / 2, 550 - drawH / 2, drawW, drawH);
      }
      ctx.restore();

      // Top meta row
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 12px "Times New Roman"';
      ctx.textAlign = 'left';
      ctx.fillText('Monthly payment receipt for Teachers', 50, 45);
      ctx.textAlign = 'center';
      ctx.fillText(`WT-PAY-${teacher?.id.toUpperCase()}-${month.replace('-', '')}`, 400, 45);
      ctx.textAlign = 'right';
      ctx.fillText(paysheetData.paidDate || new Date().toLocaleDateString('en-GB'), 750, 45);

      // Top divider
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(50, 55);
      ctx.lineTo(750, 55);
      ctx.stroke();

      // Center logo
      if (logoImg.complete && logoImg.width > 0) {
        const scale = Math.min(240 / logoImg.width, 75 / logoImg.height);
        const drawW = logoImg.width * scale;
        const drawH = logoImg.height * scale;
        ctx.drawImage(logoImg, 400 - drawW / 2, 70 + (75 - drawH) / 2, drawW, drawH);
      }
      ctx.fillStyle = '#475569';
      ctx.font = '600 11px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Turn Your Potential Into Success', 400, 158);

      // Title
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 16px "Times New Roman"';
      ctx.textAlign = 'left';
      ctx.fillText(`${getMonthName(month)} Payment`, 50, 195);

      // Profile details
      ctx.font = '14px "Times New Roman"';
      ctx.fillText(`T_ID:          ${teacher?.id}`, 50, 225);
      ctx.fillText(`T_Name:     Mr./Ms. ${teacher?.name}`, 50, 245);
      ctx.fillText(`Subject:      ${teacher?.subject}`, 50, 265);
      ctx.fillText(`Month:       ${getMonthName(month)}`, 50, 285);

      // Main Table Grid
      const tableX = 50;
      const tableY = 320;
      const tableWidth = 700;
      const rowHeight = 30;
      const cols = [
        { name: 'Grade', w: 90, align: 'center' },
        { name: 'No.of Students', w: 100, align: 'center' },
        { name: 'Paid Students', w: 100, align: 'center' },
        { name: 'Class fee', w: 90, align: 'center' },
        { name: 'Income', w: 100, align: 'center' },
        { name: `Commission (${Math.round((1 - shareFactor) * 100)}%)`, w: 120, align: 'center' },
        { name: 'Payment', w: 100, align: 'center' }
      ];

      // Draw table header background
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(tableX, tableY, tableWidth, rowHeight);

      // Draw header text
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 12px "Times New Roman"';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;

      let currentX = tableX;
      cols.forEach(col => {
        ctx.strokeRect(currentX, tableY, col.w, rowHeight);
        ctx.textAlign = 'center';
        ctx.fillText(col.name, currentX + col.w / 2, tableY + 18);
        currentX += col.w;
      });

      // Draw rows
      let currentY = tableY + rowHeight;
      ctx.font = '13px "Times New Roman"';
      
      classesBreakdown.forEach((row: any) => {
        currentX = tableX;
        const rowVals = [
          typeof row.grade === 'number' ? `Grade ${row.grade}` : row.grade,
          `${row.totalStudents}`,
          `${row.count}`,
          `${row.fee}`,
          `${row.gross}`,
          `${row.commission}`,
          `${row.net}`
        ];

        rowVals.forEach((val, idx) => {
          ctx.strokeRect(currentX, currentY, cols[idx].w, rowHeight);
          ctx.fillText(val, currentX + cols[idx].w / 2, currentY + 18);
          currentX += cols[idx].w;
        });
        currentY += rowHeight;
      });

      // Draw spacer row
      currentX = tableX;
      cols.forEach(col => {
        ctx.strokeRect(currentX, currentY, col.w, rowHeight);
        currentX += col.w;
      });
      currentY += rowHeight;

      // Draw totals row
      currentX = tableX;
      const totalVals = [
        'Total',
        '',
        '',
        '',
        `${totalGross}`,
        `${Math.round(totalComm)}`,
        `${Math.round(totalNet)}`
      ];
      ctx.font = 'bold 13px "Times New Roman"';
      totalVals.forEach((val, idx) => {
        ctx.strokeRect(currentX, currentY, cols[idx].w, rowHeight);
        ctx.fillText(val, currentX + cols[idx].w / 2, currentY + 18);
        currentX += cols[idx].w;
      });
      currentY += rowHeight;

      // Special Conditions & Payout box
      currentY += 20;
      const boxWidth = 700;
      const boxHeight = 130;
      ctx.strokeRect(tableX, currentY, boxWidth, boxHeight);

      // Header row for box
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(tableX, currentY, boxWidth, 30);
      ctx.strokeRect(tableX, currentY, boxWidth, 30);
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 12px "Times New Roman"';
      ctx.textAlign = 'left';
      ctx.fillText('Special Conditions:', tableX + 15, currentY + 18);
      ctx.textAlign = 'center';
      ctx.fillText('Final Payment', tableX + 580, currentY + 18);

      // vertical divider inside box
      ctx.beginPath();
      ctx.moveTo(tableX + 480, currentY);
      ctx.lineTo(tableX + 480, currentY + boxHeight);
      ctx.stroke();

      // Left Column content
      ctx.textAlign = 'left';
      ctx.font = '12px "Times New Roman"';
      let bulletY = currentY + 48;
      
      const unpaidList = students.filter(s => {
        if (s.status !== 'Active') return false;
        
        const isTheoryEnrolled = s.subjects.includes(teacher?.subject || '') && 
                                 (!s.normalSubjects || s.normalSubjects.includes(teacher?.subject || '')) &&
                                 teacher?.grades.includes(s.grade);
        const hasPaidTheory = paymentsWithGrades.some((mp: any) => mp.studentName === s.name && mp.classType !== 'Revision');
        
        if (isTheoryEnrolled && !hasPaidTheory) return true;

        const isRevisionEnrolled = s.grade === 11 && 
                                   s.revisionSubjects && 
                                   s.revisionSubjects.includes(teacher?.subject || '') &&
                                   teacher?.teachesOlRevision;
        const hasPaidRevision = paymentsWithGrades.some((mp: any) => mp.studentName === s.name && mp.classType === 'Revision');

        if (isRevisionEnrolled && !hasPaidRevision) return true;

        return false;
      });

      unpaidList.forEach(s => {
        if (bulletY < currentY + boxHeight - 10) {
          ctx.fillText(`*${s.id.substring(4, 8)} ${s.name} - Did not make ${getMonthName(month)} payment yet`, tableX + 15, bulletY);
          bulletY += 18;
        }
      });

      if (paperPrintCost > 0 && bulletY < currentY + boxHeight - 10) {
        ctx.fillText(`*${paysheetData.paidDate || new Date().toLocaleDateString('en-GB')} - Paper print cost - ${paperPrintCost}`, tableX + 15, bulletY);
        bulletY += 18;
      }
      if (advancedMoney > 0 && bulletY < currentY + boxHeight - 10) {
        ctx.fillText(`*${paysheetData.paidDate || new Date().toLocaleDateString('en-GB')}(Saturday) - Advance Rs.{advancedMoney}`, tableX + 15, bulletY);
        bulletY += 18;
      }
      if (customConditions && bulletY < currentY + boxHeight - 10) {
        ctx.fillText(`*${customConditions}`, tableX + 15, bulletY);
        bulletY += 18;
      }
      
      if (unpaidList.length === 0 && paperPrintCost === 0 && advancedMoney === 0 && !customConditions) {
        ctx.fillStyle = '#64748b';
        ctx.fillText('None - payroll cleared under standard commission rules.', tableX + 15, bulletY);
      }

      // Right Column content
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 20px "Times New Roman"';
      ctx.textAlign = 'right';
      ctx.fillText(`${finalAmount.toLocaleString()}`, tableX + 680, currentY + boxHeight - 18);

      // Paid Date
      currentY += boxHeight + 25;
      ctx.textAlign = 'left';
      ctx.font = '13px "Times New Roman"';
      ctx.fillText(`Paid Date:      ${paysheetData.paidDate || new Date().toLocaleDateString('en-GB')}`, tableX, currentY);

      // Signatures
      currentY += 75;
      if (sigImg.complete && sigImg.width > 0) {
        ctx.drawImage(sigImg, tableX + 30, currentY - 55, 140, 50);
      }
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      
      ctx.beginPath();
      ctx.moveTo(tableX, currentY);
      ctx.lineTo(tableX + 220, currentY);
      ctx.moveTo(tableX + 480, currentY);
      ctx.lineTo(tableX + 700, currentY);
      ctx.stroke();

      ctx.font = 'bold 12px "Times New Roman"';
      ctx.textAlign = 'center';
      ctx.fillText('Ms. Eeshani Fernando', tableX + 110, currentY + 18);
      ctx.font = '11px "Times New Roman"';
      ctx.fillText('HOI', tableX + 110, currentY + 32);

      ctx.fillText('Recipient', tableX + 590, currentY + 18);

      // Guidelines
      currentY += 70;
      ctx.strokeStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(tableX, currentY);
      ctx.lineTo(tableX + 700, currentY);
      ctx.stroke();

      ctx.font = '10px Arial';
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText('When your payment is received, please kindly make your digital signature and resend a copy of this receipt to us!', 400, currentY + 20);
      ctx.fillText('Any complaints or suggestions, free to call: 0707019041 / 0721379189', 400, currentY + 35);
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 11px Arial';
      ctx.fillText('WinTurn Institute', 400, currentY + 52);
      ctx.font = '9px Arial';
      ctx.fillText('Ganemulla.', 400, currentY + 65);

      // Download
      const dataUrl = canvas.toDataURL('image/jpeg');
      const link = document.createElement('a');
      link.download = `paysheet_${teacher ? teacher.name.replace(/\s+/g, '_') : 'teacher'}_${month}.jpg`;
      link.href = dataUrl;
      link.click();
    };
  };

  const sendTeacherWhatsAppNotification = () => {
    if (!paysheetData) return;
    const { teacher, month, grossAmount, advancedMoney, paperPrintCost, finalAmount, customConditions } = paysheetData;
    if (!teacher) return;
    const formattedPhone = teacher.phone.replace(/[^0-9]/g, '');

    const messageText = `Dear ${teacher.name},\n\nPlease find your official WinTurn Paysheet for the month of ${month} attached.\n\n*Earnings Summary:*\n- Subject: ${teacher.subject}\n- Gross Payout (${teacher.sharePercentage ?? 80}%): RS. ${grossAmount.toLocaleString()}\n- Advanced money deducted: RS. ${advancedMoney.toLocaleString()}\n- Paper print cost deducted: RS. ${paperPrintCost.toLocaleString()}\n- *Final Net Payout:* RS. ${finalAmount.toLocaleString()}\n\n*Special Notes:* ${customConditions || 'None.'}\n\nPlease check the downloaded paysheet JPG image for a detailed grade-by-grade student list breakdown and HOI signature.\n\nThank you,\nWinTurn Institute Sri Lanka.`;

    const whatsappUrl = `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(messageText)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Fetch teachers & related data
  const fetchTeachersData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/teachers');
      const data = await res.json();
      setTeachers(data.teachers || []);
      setPayrollList(data.payroll || []);

      // Fetch settings
      const resFees = await fetch('/api/settings');
      let monthToUse = '2026-08';
      if (resFees.ok) {
        const dataFees = await resFees.json();
        setGradeFees(dataFees.gradeFees || []);
        if (dataFees.subjects && Array.isArray(dataFees.subjects)) {
          setAvailableSubjects(dataFees.subjects.map((s: any) => s.name));
        }
        if (dataFees.olRevisionFee !== undefined) {
          setOlRevisionFee(dataFees.olRevisionFee);
        }
        if (dataFees.olRevisionSubjectFees !== undefined) {
          setOlRevisionSubjectFees(dataFees.olRevisionSubjectFees || {});
        }
        if (dataFees.activeSystemMonth) {
          monthToUse = dataFees.activeSystemMonth;
          setCurrentMonth(monthToUse);
          setClearanceMonth(monthToUse);
        }
      }

      // Fetch students & payments list to map dynamically
      const resSt = await fetch('/api/students');
      if (resSt.ok) {
        const dataSt = await resSt.json();
        setStudents(dataSt.students || []);
        setPayments(dataSt.payments || []);
      }

      // Calculate previews using API calculations
      const previews = await Promise.all(
        (data.teachers || []).map(async (t: Teacher) => {
          const resCalc = await fetch(`/api/payroll?teacherId=${t.id}&month=${monthToUse}`);
          if (resCalc.ok) {
            const calc = await resCalc.json();
            return {
              teacherId: t.id,
              teacherName: t.name,
              month: monthToUse,
              studentPaymentsCount: calc.studentPaymentsCount,
              totalAmount: calc.totalAmount
            };
          }
          return { teacherId: t.id, teacherName: t.name, month: monthToUse, studentPaymentsCount: 0, totalAmount: 0 };
        })
      );
      setPayrollPreviews(previews);

    } catch (error) {
      console.error('Error fetching teachers data:', error);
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
    fetchTeachersData();
  }, [router]);

  // Delete Teacher
  const handleDeleteTeacher = async (id: string) => {
    if (!confirm('Are you sure you want to delete this teacher? All payroll history records will be deleted.')) {
      return;
    }
    try {
      const res = await fetch(`/api/teachers?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchTeachersData();
      } else {
        alert('Failed to delete teacher.');
      }
    } catch (error) {
      console.error('Delete teacher error:', error);
    }
  };

  // Open Teacher Add Modal
  const handleOpenAddTeacher = () => {
    setEditId(null);
    setTName('');
    setTEmail('');
    setTPhone('');
    setTUsername('');
    setTPassword('');
    setTSubject('Maths');
    setTGrades([6, 7, 8]);
    setTTeachesOlRevision(false);
    setTShare(80);
    setTStatus('Active');
    setShowTeacherModal(true);
  };

  // Open Teacher Edit Modal
  const handleOpenEditTeacher = (teacher: Teacher) => {
    setEditId(teacher.id);
    setTName(teacher.name);
    setTEmail(teacher.email);
    setTPhone(teacher.phone);
    setTUsername(teacher.username);
    setTPassword(teacher.password);
    setTSubject(teacher.subject);
    setTGrades(teacher.grades);
    setTTeachesOlRevision(!!teacher.teachesOlRevision);
    setTShare(teacher.sharePercentage);
    setTStatus(teacher.status);
    setShowTeacherModal(true);
  };

  // Toggle Grade Checkbox
  const handleGradeToggle = (g: number) => {
    if (tGrades.includes(g)) {
      setTGrades(prev => prev.filter(item => item !== g));
    } else {
      setTGrades(prev => [...prev, g]);
    }
  };

  // Submit Teacher Profile
  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tName || !tEmail || !tPhone || !tUsername || !tPassword) {
      alert('Please fill out all fields.');
      return;
    }
    if (usernameWarning) {
      alert('Please change the username. The selected username is already taken.');
      return;
    }
    if (tGrades.length === 0 && !tTeachesOlRevision) {
      alert('Please select at least one grade taught or OL Revision.');
      return;
    }

    const payload = {
      name: tName,
      email: tEmail,
      phone: tPhone,
      username: tUsername.trim(),
      password: tPassword,
      subject: tSubject,
      grades: tGrades,
      teachesOlRevision: tTeachesOlRevision,
      sharePercentage: Number(tShare),
      status: tStatus
    };

    try {
      let res;
      if (editId) {
        res = await fetch(`/api/teachers?id=${editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('/api/teachers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setShowTeacherModal(false);
        fetchTeachersData();
      } else {
        const errorData = await res.json();
        alert(`Error saving teacher: ${errorData.error}`);
      }
    } catch (error) {
      console.error('Error saving teacher:', error);
    }
  };

  // Record/Execute payroll clearance
  const handleClearPayroll = async (teacherId: string, month: string, advancedMoney: number, paperPrintCost: number, customConditions: string, additionMoney: number) => {
    try {
      const res = await fetch('/api/payroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          teacherId, 
          month, 
          advancedMoney, 
          paperPrintCost, 
          customConditions,
          additionMoney
        })
      });

      if (res.ok) {
        await fetchTeachersData();
        setShowClearanceModal(false);
        // Automatically open the paysheet for visual preview
        await handleOpenPaysheet(teacherId, month);
      } else {
        alert('Failed to clear payroll.');
      }
    } catch (error) {
      console.error('Clear payroll error:', error);
    }
  };

  // Filters
  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Statistics calculation for the top dashboard
  const activeTeachersCount = teachers.filter(t => t.status === 'Active').length;
  const inactiveTeachersCount = teachers.filter(t => t.status === 'Inactive').length;

  const totalClassSlotsCount = teachers.reduce((acc, t) => {
    if (t.status !== 'Active') return acc;
    return acc + getTeacherClassSlots(t).length;
  }, 0);

  const totalPaidSlotsCount = teachers.reduce((acc, t) => {
    if (t.status !== 'Active') return acc;
    const slots = getTeacherClassSlots(t);
    return acc + slots.filter(sl => sl.payment?.status === 'Paid').length;
  }, 0);

  const overallCollectionRate = totalClassSlotsCount > 0 
    ? Math.round((totalPaidSlotsCount / totalClassSlotsCount) * 100)
    : 0;

  const estimatedPayoutTotal = payrollList
    .filter(pr => pr.month === currentMonth && pr.status === 'Paid')
    .reduce((sum, pr) => sum + pr.totalAmount, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Dynamic Directory-Wide Statistics Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem'
      }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
          <div style={{
            background: 'rgba(99, 102, 241, 0.15)',
            color: 'var(--color-primary-light)',
            padding: '0.75rem',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Faculty Size</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{teachers.length}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
              <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>{activeTeachersCount} Active</span> | {inactiveTeachersCount} Inactive
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
          <div style={{
            background: 'rgba(168, 85, 247, 0.15)',
            color: 'var(--color-accent)',
            padding: '0.75rem',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <BookOpen size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Enrolment Slots</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{totalClassSlotsCount}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
              Active student subject mappings
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.15)',
            color: 'var(--color-success)',
            padding: '0.75rem',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Check size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Collection Rate</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-success)' }}>{overallCollectionRate}%</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
              {totalPaidSlotsCount} of {totalClassSlotsCount} fees paid
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem' }}>
          <div style={{
            background: 'rgba(236, 72, 153, 0.15)',
            color: 'var(--color-secondary)',
            padding: '0.75rem',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <DollarSign size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Cleared Payouts</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-secondary)' }}>RS. {estimatedPayoutTotal.toLocaleString()}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
              Settled in {getMonthName(currentMonth)}
            </div>
          </div>
        </div>
      </div>

      {/* Directory / Payroll tab switches */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', padding: '0.35rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <button 
            className={`btn ${activeTab === 'directory' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1.25rem', borderRadius: '8px', border: 'none', background: activeTab === 'directory' ? undefined : 'transparent' }}
            onClick={() => { setActiveTab('directory'); setSearchQuery(''); }}
          >
            <User size={16} />
            Teacher Directory
          </button>
          <button 
            className={`btn ${activeTab === 'payroll' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1.25rem', borderRadius: '8px', border: 'none', background: activeTab === 'payroll' ? undefined : 'transparent' }}
            onClick={() => { setActiveTab('payroll'); setSearchQuery(''); }}
          >
            <Calculator size={16} />
            Payout Clearance Ledger
          </button>
        </div>

        {/* Tab actions */}
        <div>
          {activeTab === 'directory' && (
            <button className="btn btn-primary" onClick={handleOpenAddTeacher}>
              <Plus size={16} />
              Register Teacher
            </button>
          )}
        </div>
      </div>

      {/* Search bar */}
      <div style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          type="text"
          placeholder={activeTab === 'directory' ? "Search teachers by name, subject..." : "Search payouts by teacher name..."}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ paddingLeft: '2.5rem' }}
        />
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Syncing faculty registry and student databases...
        </div>
      ) : (
        <>
          {/* TAB 1: TEACHERS LIST */}
          {activeTab === 'directory' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {filteredTeachers.length === 0 ? (
                <div className="glass-card" style={{ gridColumn: '1/-1', padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  No teacher profile matches the query.
                </div>
              ) : (
                filteredTeachers.map((teacher) => {
                  const slots = getTeacherClassSlots(teacher);
                  const totalSlots = slots.length;
                  const paidSlots = slots.filter(sl => sl.payment?.status === 'Paid').length;
                  const paymentPercentage = totalSlots > 0 ? Math.round((paidSlots / totalSlots) * 100) : 0;
                  const isExpanded = expandedTeacherIds.includes(teacher.id);
                  const isPasswordVisible = visiblePasswordIds.includes(teacher.id);

                  // Calculate breakdown per grade
                  const gradesTaught = [...teacher.grades].sort((a,b)=>a-b);
                  const gradeBreakdown = gradesTaught.map(g => {
                    const count = slots.filter(sl => sl.grade === g && sl.classType === 'Theory').length;
                    return { label: `Grade ${g}`, count };
                  });
                  if (teacher.teachesOlRevision) {
                    const revCount = slots.filter(sl => sl.classType === 'Revision').length;
                    gradeBreakdown.push({ label: 'OL Revision', count: revCount });
                  }

                  return (
                    <div 
                      className="glass-card" 
                      key={teacher.id} 
                      style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        gap: '1rem', 
                        justifyContent: 'space-between',
                        border: '1px solid var(--glass-border)',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        position: 'relative',
                        overflow: 'hidden'
                      }}
                    >
                      {/* Decorative colored subject strip */}
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '4px',
                        background: getSubjectTagColor(teacher.subject)
                      }} />
                      
                      {/* Header info */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '0.25rem' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{teacher.name}</h3>
                            <span 
                              style={{ 
                                background: getSubjectTagColor(teacher.subject),
                                color: 'white',
                                fontSize: '0.65rem',
                                fontWeight: 800,
                                padding: '0.2rem 0.5rem',
                                borderRadius: '4px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                              }}
                            >
                              {teacher.subject}
                            </span>
                          </div>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{teacher.email}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{teacher.phone}</p>
                        </div>
                        <span className={`badge ${teacher.status === 'Active' ? 'badge-paid' : 'badge-pending'}`}>
                          {teacher.status}
                        </span>
                      </div>

                      {/* Info & Stats Body */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', background: 'rgba(255,255,255,0.02)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--glass-border)', fontSize: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Grades Taught:</span>
                          <strong style={{ color: 'var(--text-primary)' }}>
                            {teacher.grades.map(g => `G${g}`).join(', ')} {teacher.teachesOlRevision ? '(+OL Rev)' : ''}
                          </strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Class load:</span>
                          <strong style={{ color: 'var(--color-primary-light)' }}>{totalSlots} Enrolled Student(s)</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed rgba(255,255,255,0.05)', paddingTop: '0.4rem' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Payout Rate:</span>
                          <strong style={{ color: 'var(--color-success)' }}>{teacher.sharePercentage}% Share</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Joined Date:</span>
                          <span style={{ color: 'var(--text-muted)' }}>{teacher.joinedDate}</span>
                        </div>

                        {/* Login Creds Box with Eye toggle */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', background: 'rgba(15,15,30,0.5)', padding: '0.5rem', borderRadius: '6px', marginTop: '0.3rem', border: '1px solid rgba(255,255,255,0.02)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>Login Credentials</span>
                            <button 
                              type="button" 
                              onClick={() => togglePasswordVisibility(teacher.id)}
                              style={{ background: 'transparent', border: 'none', padding: '0.1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}
                              title="Toggle password view"
                            >
                              {isPasswordVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                          </div>
                          <div style={{ fontSize: '0.75rem' }}>
                            UN: <strong style={{ color: 'var(--text-secondary)' }}>{teacher.username}</strong> | PW: <strong style={{ color: 'var(--text-secondary)' }}>
                              {isPasswordVisible ? teacher.password : '••••••••'}
                            </strong>
                          </div>
                        </div>

                        {/* Payment completion progress bar */}
                        {totalSlots > 0 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.35rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Class Payments Received:</span>
                              <strong style={{ color: paymentPercentage === 100 ? 'var(--color-success)' : 'var(--text-secondary)' }}>
                                {paidSlots}/{totalSlots} ({paymentPercentage}%)
                              </strong>
                            </div>
                            <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                              <div style={{ 
                                width: `${paymentPercentage}%`, 
                                height: '100%', 
                                background: paymentPercentage === 100 ? 'var(--color-success)' : 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-accent) 100%)',
                                borderRadius: '4px',
                                transition: 'width 0.4s ease'
                              }} />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Expandable Class Roster Accordion */}
                      <div style={{ borderTop: '1px solid rgba(255,255,255,0.03)' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{
                            width: '100%',
                            padding: '0.5rem',
                            fontSize: '0.75rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderRadius: '8px',
                            background: isExpanded ? 'rgba(255,255,255,0.02)' : 'transparent',
                            border: 'none'
                          }}
                          onClick={() => toggleAccordion(teacher.id)}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700 }}>
                            <BookOpen size={13} style={{ color: 'var(--color-primary-light)' }} />
                            Class Roster ({totalSlots} Students)
                          </span>
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>

                        {isExpanded && (
                          <div style={{ 
                            padding: '0.5rem 0 0 0', 
                            maxHeight: '220px', 
                            overflowY: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.35rem'
                          }}>
                            {slots.length === 0 ? (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem', fontStyle: 'italic' }}>
                                No active students registered in this class.
                              </div>
                            ) : (
                              <table style={{ width: '100%', fontSize: '0.72rem', borderCollapse: 'collapse' }}>
                                <thead>
                                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-muted)', textAlign: 'left' }}>
                                    <th style={{ padding: '0.25rem 0.4rem' }}>Student</th>
                                    <th style={{ padding: '0.25rem 0.4rem' }}>Grade</th>
                                    <th style={{ padding: '0.25rem 0.4rem' }}>Type</th>
                                    <th style={{ padding: '0.25rem 0.4rem', textAlign: 'right' }}>Status</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {slots.map(slot => (
                                    <tr key={`${slot.student.id}-${slot.classType}`} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                      <td style={{ padding: '0.35rem 0.4rem', fontWeight: 600 }}>{slot.student.name}</td>
                                      <td style={{ padding: '0.35rem 0.4rem', color: 'var(--text-secondary)' }}>G{slot.grade}</td>
                                      <td style={{ padding: '0.35rem 0.4rem' }}>
                                        <span style={{ 
                                          fontSize: '0.62rem', 
                                          color: slot.classType === 'Revision' ? 'var(--color-accent)' : 'var(--color-primary-light)',
                                          background: slot.classType === 'Revision' ? 'rgba(168, 85, 247, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                                          padding: '0.1rem 0.3rem',
                                          borderRadius: '3px'
                                        }}>
                                          {slot.classType}
                                        </span>
                                      </td>
                                      <td style={{ padding: '0.35rem 0.4rem', textAlign: 'right' }}>
                                        <span style={{
                                          fontSize: '0.62rem',
                                          fontWeight: 700,
                                          color: slot.payment?.status === 'Paid' ? 'var(--color-success)' :
                                                 slot.payment?.status === 'Waived' ? 'var(--color-primary-light)' :
                                                 slot.payment?.status === 'Overdue' ? 'var(--color-danger)' : 'var(--color-warning)',
                                          background: slot.payment?.status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' :
                                                      slot.payment?.status === 'Waived' ? 'rgba(99, 102, 241, 0.1)' :
                                                      slot.payment?.status === 'Overdue' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                          padding: '0.1rem 0.35rem',
                                          borderRadius: '4px'
                                        }}>
                                          {slot.payment?.status || 'Pending'}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Action Row */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '0.75rem', marginTop: 'auto' }}>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '0.45rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem' }}
                          onClick={() => handleOpenEditTeacher(teacher)}
                        >
                          <Edit2 size={12} />
                          Edit Info
                        </button>
                        <button 
                          className="btn btn-danger" 
                          style={{ padding: '0.45rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem' }}
                          onClick={() => handleDeleteTeacher(teacher.id)}
                        >
                          <Trash2 size={12} />
                          Remove
                        </button>
                      </div>

                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 2: PAYROLL CLEARANCE SHEET */}
          {activeTab === 'payroll' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* Dynamic pending payouts card */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Calculator size={18} style={{ color: 'var(--color-primary-light)' }} />
                  Pending Teacher Payouts (Month: {currentMonth})
                </h3>
                
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Teacher</th>
                        <th>Subject</th>
                        <th>Grades Taught</th>
                        <th>Paid Student Count</th>
                        <th>Calculated Payout Share (80%)</th>
                        <th style={{ textAlign: 'right' }}>Clearance Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payrollPreviews.map((preview) => {
                        const teacherObj = teachers.find(t => t.id === preview.teacherId);
                        if (!teacherObj) return null;
                        
                        // Check if already paid in the database list
                        const isAlreadyCleared = payrollList.some(pr => pr.teacherId === preview.teacherId && pr.month === currentMonth && pr.status === 'Paid');

                        return (
                          <tr key={preview.teacherId}>
                            <td style={{ fontWeight: 700 }}>{preview.teacherName}</td>
                            <td style={{ fontWeight: 600, color: 'var(--color-primary-light)' }}>{teacherObj.subject}</td>
                            <td>{teacherObj.grades.map(g => `G${g}`).join(', ')}</td>
                            <td>
                              <span className="badge badge-paid">{preview.studentPaymentsCount} paid fees</span>
                            </td>
                            <td style={{ fontWeight: 800, color: 'var(--color-success)' }}>
                              RS. {preview.totalAmount.toLocaleString()}
                            </td>
                            <td>
                              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                {isAlreadyCleared ? (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: 'var(--color-success)', fontSize: '0.75rem', fontWeight: 700 }}>
                                      <Check size={14} /> Payout Cleared
                                    </span>
                                    <button
                                      className="btn btn-secondary"
                                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.65rem', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)' }}
                                      onClick={() => handleOpenPaysheet(preview.teacherId, currentMonth)}
                                    >
                                      Paysheet
                                    </button>
                                    <button
                                      className="btn btn-secondary no-print"
                                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.65rem', borderRadius: '4px', border: '1px solid rgba(168, 85, 247, 0.25)', background: 'rgba(168, 85, 247, 0.05)', color: 'var(--color-accent)' }}
                                      onClick={() => handleOpenClearanceForm(preview.teacherId, currentMonth)}
                                      title="Edit clearance deductions or notes"
                                    >
                                      Record Again
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    className="btn btn-primary"
                                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.7rem', borderRadius: '8px' }}
                                    onClick={() => handleOpenClearanceForm(preview.teacherId, currentMonth)}
                                    disabled={preview.totalAmount === 0}
                                  >
                                    Clear & Record Payout
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Past Payroll History spreadsheet */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>Cleared Payroll Archive</h3>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Teacher</th>
                        <th>Month</th>
                        <th>Student Count</th>
                        <th>Total Paid Amount</th>
                        <th>Payout Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payrollList.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '2rem' }}>
                            No past payouts archived.
                          </td>
                        </tr>
                      ) : (
                        payrollList
                          .sort((a, b) => b.month.localeCompare(a.month))
                          .map((pr) => (
                            <tr key={pr.id}>
                              <td style={{ fontWeight: 700 }}>{pr.teacherName}</td>
                              <td>{pr.month}</td>
                              <td>{pr.studentPaymentsCount} Students</td>
                              <td style={{ fontWeight: 800, color: 'var(--color-success)' }}>
                                RS. {pr.totalAmount.toLocaleString()}
                              </td>
                              <td>{pr.paidDate}</td>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <span className="badge badge-paid">Settled</span>
                                  <button
                                    className="btn btn-secondary"
                                    style={{ padding: '0.2rem 0.45rem', fontSize: '0.65rem', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)' }}
                                    onClick={() => handleOpenPaysheet(pr.teacherId, pr.month)}
                                    title="Print / Share Paysheet"
                                  >
                                    Paysheet
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}
        </>
      )}

      {/* --- ADD / EDIT TEACHER MODAL --- */}
      {showTeacherModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {editId ? 'Modify Teacher Details' : 'Register New Teacher'}
              </h3>
              <button className="logoutBtn" style={{ padding: '0.25rem' }} onClick={() => setShowTeacherModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleTeacherSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label>Teacher Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Charles Xavier"
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                />
              </div>

              <div className="responsive-grid-2">
                <div>
                  <label>Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="charles@winturn.edu"
                    value={tEmail}
                    onChange={(e) => setTEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label>Phone Number</label>
                  <input
                    type="text"
                    required
                    placeholder="+94 71 111 2222"
                    value={tPhone}
                    onChange={(e) => setTPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="responsive-grid-2">
                <div>
                  <label>Portal Login Username</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. charles.x"
                    value={tUsername}
                    onChange={(e) => setTUsername(e.target.value)}
                  />
                  {usernameWarning && (
                    <div style={{ color: 'var(--color-danger)', fontSize: '0.7rem', marginTop: '0.25rem', fontWeight: 600 }}>
                      {usernameWarning}
                    </div>
                  )}
                </div>
                <div>
                  <label>Portal Login Password</label>
                  <input
                    type="password"
                    required
                    placeholder="e.g. password123"
                    value={tPassword}
                    onChange={(e) => setTPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="responsive-grid-2">
                <div>
                  <label>Subject Taught</label>
                  <select value={tSubject} onChange={(e) => setTSubject(e.target.value)}>
                    {availableSubjects.map(subj => (
                      <option key={subj} value={subj}>{subj}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>Revenue Share Percentage (%)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100}
                    value={tShare}
                    onChange={(e) => setTShare(Number(e.target.value))}
                  />
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Default is 80% (Institute keeps 20%)</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label>Select Grades Taught</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(45px, 1fr))', gap: '0.5rem', background: 'rgba(15,15,30,0.6)', padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--glass-border)', marginBottom: '0.5rem' }}>
                  {(gradeFees.length > 0 ? gradeFees.map(gf => gf.grade).sort((a,b) => a - b) : [6, 7, 8, 9, 10, 11]).map(g => (
                    <label key={g} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem', textTransform: 'none', cursor: 'pointer', marginBottom: 0 }}>
                      <span style={{ fontSize: '0.75rem' }}>G{g}</span>
                      <input
                        type="checkbox"
                        checked={tGrades.includes(g)}
                        onChange={() => handleGradeToggle(g)}
                        style={{ width: '15px', height: '15px', cursor: 'pointer' }}
                      />
                    </label>
                  ))}
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textTransform: 'none', cursor: 'pointer', background: 'rgba(168, 85, 247, 0.05)', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid rgba(168, 85, 247, 0.15)', fontSize: '0.8rem', fontWeight: tTeachesOlRevision ? 700 : 500 }}>
                  <input
                    type="checkbox"
                    checked={tTeachesOlRevision}
                    onChange={() => setTTeachesOlRevision(prev => !prev)}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                  <span style={{ color: 'var(--color-accent)' }}>Teaches OL Revision Class (Grade 11)</span>
                </label>
              </div>

              {/* Dynamic live preview load message */}
              <div style={{ 
                background: 'rgba(99, 102, 241, 0.07)', 
                border: '1px solid rgba(99, 102, 241, 0.2)', 
                borderRadius: '8px', 
                padding: '0.75rem', 
                fontSize: '0.75rem',
                color: 'var(--text-secondary)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--color-primary-light)', marginBottom: '0.15rem' }}>
                  <Info size={14} />
                  Live Student Mapping Preview
                </div>
                This teacher matches <strong>{liveEnrolledCount}</strong> active student(s) currently enrolled in <strong>{tSubject}</strong> classes in the student database for your selected grades.
              </div>

              <div>
                <label>Employment Status</label>
                <select value={tStatus} onChange={(e) => setTStatus(e.target.value as any)}>
                  <option value="Active">Active Teacher</option>
                  <option value="Inactive">Suspended/Resigned</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowTeacherModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={!!usernameWarning}>
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- PAYOUT DEDUCTIONS / ADJUSTMENTS FORM MODAL --- */}
      {showClearanceModal && clearanceTeacherId && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content" style={{ maxWidth: '420px', background: '#0e0e16', border: '1px solid var(--glass-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Record Teacher Payout</h3>
              <button className="logoutBtn" style={{ padding: '0.25rem' }} onClick={() => setShowClearanceModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                Please specify any advanced money or paper printing costs to adjust this teacher's payout before recording.
              </div>

              <div>
                <label>Advanced Money Paid (Deductions)</label>
                <input
                  type="number"
                  value={advMoney}
                  onChange={(e) => setAdvMoney(Number(e.target.value))}
                  placeholder="RS. 0"
                  min={0}
                />
              </div>

              <div>
                <label>Paper Printing Cost Share (Deductions)</label>
                <input
                  type="number"
                  value={printCost}
                  onChange={(e) => setPrintCost(Number(e.target.value))}
                  placeholder="RS. 0"
                  min={0}
                />
              </div>

              <div>
                <label>Special Addition Money (Bonuses/Incentives)</label>
                <input
                  type="number"
                  value={specialAddition}
                  onChange={(e) => setSpecialAddition(Number(e.target.value))}
                  placeholder="RS. 0"
                  min={0}
                />
              </div>

              <div>
                <label>Special Conditions Notes / Comments</label>
                <textarea
                  value={condNotes}
                  onChange={(e) => setCondNotes(e.target.value)}
                  placeholder="Specify details (e.g., cash advance taken on 12th July, shared printing cost for grade 11 exams)"
                  style={{
                    width: '100%',
                    height: '80px',
                    padding: '0.65rem',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontFamily: 'inherit',
                    fontSize: '0.85rem'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowClearanceModal(false)}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => handleClearPayroll(clearanceTeacherId, clearanceMonth, advMoney, printCost, condNotes, specialAddition)}
                >
                  Clear & Generate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TEACHER OFFICIAL PAYSHEET MODAL --- */}
      {showPaysheetModal && paysheetData && (
        <div className="modal-overlay" style={{ zIndex: 1200 }}>
          {/* Printable Styles Override */}
          <style dangerouslySetInnerHTML={{__html: `
            #printable-paysheet, #printable-paysheet * {
              color: #000000 !important;
            }
            #printable-paysheet table, #printable-paysheet th, #printable-paysheet td {
              border-color: #000000 !important;
            }
            @media print {
              body {
                background: white !important;
                color: black !important;
              }
              aside, header, nav, footer, button, .no-print, [class*="sidebar"], [class*="topBar"] {
                display: none !important;
              }
              main, [class*="mainWrapper"], [class*="contentBody"], [class*="layoutContainer"] {
                margin: 0 !important;
                padding: 0 !important;
                background: transparent !important;
                border: none !important;
                box-shadow: none !important;
                display: block !important;
                min-height: 0 !important;
              }
              .table-container, .glass-card:not(.modal-content), .responsive-grid-2-1, h1 {
                display: none !important;
              }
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
              #printable-paysheet {
                border: none !important;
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

          <div className="modal-content" style={{ maxWidth: '640px', background: '#0e0e16', border: '1px solid var(--glass-border)', boxShadow: '0 8px 32px var(--glass-shadow)' }}>
            <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Teacher Paysheet & Revenue slip</h3>
              <button className="logoutBtn" style={{ padding: '0.25rem' }} onClick={() => setShowPaysheetModal(false)}>
                <X size={18} />
              </button>
            </div>

            {/* Printable Paysheet Voucher */}
            <div id="printable-paysheet" style={{
              background: '#ffffff',
              color: '#000000',
              padding: '1.75rem',
              borderRadius: '0px',
              border: 'none',
              fontFamily: '"Times New Roman", Times, serif',
              position: 'relative'
            }}>
              {/* Faint Watermark Logo */}
              <div className="watermark-logo-wrapper" style={{
                position: 'absolute',
                top: '55%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                opacity: 0.06,
                width: '300px',
                pointerEvents: 'none',
                zIndex: 0
              }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/LOGO.png" alt="watermark" style={{ width: '100%' }} />
              </div>

              {/* Upper Header Row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.35rem', zIndex: 1, position: 'relative' }}>
                <span>Monthly payment receipt for Teachers</span>
                <span>WT-PAY-{paysheetData.teacher?.id.toUpperCase()}-{paysheetData.month.replace('-', '')}</span>
                <span>{paysheetData.paidDate || new Date().toLocaleDateString('en-GB')}</span>
              </div>

              {/* Logo Header */}
              <div style={{ textAlign: 'center', marginBottom: '1.25rem', zIndex: 1, position: 'relative' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/LOGO.png" alt="WinTurn Institute Logo" style={{ width: '220px', height: 'auto', display: 'inline-block' }} />
                <div style={{ fontSize: '0.62rem', color: '#475569', marginTop: '0.15rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Turn Your Potential Into Success</div>
              </div>

              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#000000', marginBottom: '0.75rem', zIndex: 1, position: 'relative' }}>
                {getMonthName(paysheetData.month)} Payment
              </h4>

              {/* Profile Details Block */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.85rem', marginBottom: '1.25rem', zIndex: 1, position: 'relative' }}>
                <div style={{ display: 'flex' }}><span style={{ width: '90px', fontWeight: 600 }}>T_ID:</span> <span>{paysheetData.teacher?.id}</span></div>
                <div style={{ display: 'flex' }}><span style={{ width: '90px', fontWeight: 600 }}>T_Name:</span> <span>Mr./Ms. {paysheetData.teacher?.name}</span></div>
                <div style={{ display: 'flex' }}><span style={{ width: '90px', fontWeight: 600 }}>Subject:</span> <span>{paysheetData.teacher?.subject}</span></div>
                <div style={{ display: 'flex' }}><span style={{ width: '90px', fontWeight: 600 }}>Month:</span> <span>{getMonthName(paysheetData.month)}</span></div>
              </div>

              {/* Main table grid with solid black lines */}
              <div style={{ marginBottom: '1rem', zIndex: 1, position: 'relative' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000000', fontSize: '0.8rem', textAlign: 'center' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #000000' }}>
                      <th style={{ padding: '0.5rem', border: '1px solid #000000', fontWeight: 700 }}>Grade</th>
                      <th style={{ padding: '0.5rem', border: '1px solid #000000', fontWeight: 700 }}>No.of Students</th>
                      <th style={{ padding: '0.5rem', border: '1px solid #000000', fontWeight: 700 }}>Paid Students</th>
                      <th style={{ padding: '0.5rem', border: '1px solid #000000', fontWeight: 700 }}>Class fee</th>
                      <th style={{ padding: '0.5rem', border: '1px solid #000000', fontWeight: 700 }}>Income</th>
                      <th style={{ padding: '0.5rem', border: '1px solid #000000', fontWeight: 700 }}>Commission ({100 - (paysheetData.teacher?.sharePercentage ?? 80)}%)</th>
                      <th style={{ padding: '0.5rem', border: '1px solid #000000', fontWeight: 700 }}>Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const paymentsWithGrades = paysheetData.matchedPayments.map((p: any) => {
                        const student = students.find(s => s.name === p.studentName);
                        return {
                          ...p,
                          grade: p.classType === 'Revision' ? 'OL Revision' : (student ? student.grade : 6)
                        };
                      });

                      const gradesSorted = [...(paysheetData.teacher?.grades || [])].sort((a, b) => a - b);
                      const categories = [
                        ...gradesSorted,
                        ...(paysheetData.teacher?.teachesOlRevision ? ['OL Revision'] : [])
                      ];
                      
                      let totalGross = 0;
                      let totalComm = 0;
                      let totalNet = 0;

                      const shareFactor = (paysheetData.teacher?.sharePercentage ?? 80) / 100;

                      const rows = categories.map((cat: any) => {
                        const classPayments = paymentsWithGrades.filter((p: any) => p.grade === cat);
                        const paidCount = classPayments.length;
                        const gross = classPayments.reduce((sum: number, p: any) => sum + p.amount, 0);
                        const net = gross * shareFactor;
                        const commission = gross - net;
                        
                        let classActiveStudents = [];
                        let fee = 0;
                        if (cat === 'OL Revision') {
                          classActiveStudents = students.filter(s =>
                            s.status === 'Active' &&
                            s.grade === 11 &&
                            s.revisionSubjects &&
                            s.revisionSubjects.includes(paysheetData.teacher?.subject)
                          );
                          fee = paysheetData.teacher && olRevisionSubjectFees[paysheetData.teacher.subject] !== undefined ? olRevisionSubjectFees[paysheetData.teacher.subject] : olRevisionFee;
                        } else {
                          classActiveStudents = students.filter(s =>
                            s.status === 'Active' &&
                            s.grade === cat &&
                            s.subjects.includes(paysheetData.teacher?.subject) &&
                            (!s.normalSubjects || s.normalSubjects.includes(paysheetData.teacher?.subject))
                          );
                          const feeSetting = gradeFees.find(gf => gf.grade === cat);
                          const standardFee = feeSetting ? feeSetting.fee : (cat <= 9 ? 1000 : 1500);
                          fee = paidCount > 0 ? classPayments[0].amount : standardFee;
                        }

                        const totalStudents = classActiveStudents.length;
                        if (totalStudents === 0 && paidCount === 0) return null;

                        totalGross += gross;
                        totalComm += commission;
                        totalNet += net;

                        return (
                          <tr key={cat} style={{ borderBottom: '1px solid #000000' }}>
                            <td style={{ padding: '0.45rem', border: '1px solid #000000', fontWeight: 600 }}>
                              {typeof cat === 'number' ? `Grade ${cat}` : cat}
                            </td>
                            <td style={{ padding: '0.45rem', border: '1px solid #000000' }}>{totalStudents}</td>
                            <td style={{ padding: '0.45rem', border: '1px solid #000000' }}>{paidCount}</td>
                            <td style={{ padding: '0.45rem', border: '1px solid #000000' }}>{fee}</td>
                            <td style={{ padding: '0.45rem', border: '1px solid #000000' }}>{gross}</td>
                            <td style={{ padding: '0.45rem', border: '1px solid #000000' }}>{Math.round(commission)}</td>
                            <td style={{ padding: '0.45rem', border: '1px solid #000000', fontWeight: 700 }}>{Math.round(net)}</td>
                          </tr>
                        );
                      }).filter(Boolean);

                      return (
                        <>
                          {rows}
                          {/* Empty spacer row */}
                          <tr style={{ height: '24px', borderBottom: '1px solid #000000' }}>
                            <td style={{ border: '1px solid #000000' }}></td>
                            <td style={{ border: '1px solid #000000' }}></td>
                            <td style={{ border: '1px solid #000000' }}></td>
                            <td style={{ border: '1px solid #000000' }}></td>
                            <td style={{ border: '1px solid #000000' }}></td>
                            <td style={{ border: '1px solid #000000' }}></td>
                            <td style={{ border: '1px solid #000000' }}></td>
                          </tr>
                          {/* Totals row */}
                          <tr style={{ fontWeight: 700 }}>
                            <td style={{ padding: '0.5rem', border: '1px solid #000000', fontWeight: 800 }}>Total</td>
                            <td style={{ border: '1px solid #000000' }}></td>
                            <td style={{ border: '1px solid #000000' }}></td>
                            <td style={{ border: '1px solid #000000' }}></td>
                            <td style={{ padding: '0.5rem', border: '1px solid #000000' }}>{totalGross}</td>
                            <td style={{ padding: '0.5rem', border: '1px solid #000000' }}>{Math.round(totalComm)}</td>
                            <td style={{ padding: '0.5rem', border: '1px solid #000000', fontWeight: 800 }}>{Math.round(totalNet)}</td>
                          </tr>
                        </>
                      );
                    })()}
                  </tbody>
                </table>
              </div>

              {/* Special Conditions & Final Payout side-by-side Table Box */}
              <div style={{ zIndex: 1, position: 'relative', marginBottom: '1.25rem' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #000000', fontSize: '0.8rem' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #000000', fontWeight: 700 }}>
                      <th style={{ padding: '0.5rem', borderRight: '1px solid #000000', textAlign: 'left', width: '70%' }}>Special Conditions:</th>
                      <th style={{ padding: '0.5rem', textAlign: 'center', width: '30%' }}>Final Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ padding: '0.75rem', borderRight: '1px solid #000000', verticalAlign: 'top', fontSize: '0.78rem', lineHeight: '1.5', textAlign: 'left' }}>
                        {/* Auto-generate unpaid students */}
                        {(() => {
                          const paymentsWithGrades = paysheetData.matchedPayments.map((p: any) => {
                            const student = students.find(s => s.name === p.studentName);
                            return {
                              ...p,
                              grade: p.classType === 'Revision' ? 'OL Revision' : (student ? student.grade : 6)
                            };
                          });

                          const unpaidList = students.filter(s => {
                            if (s.status !== 'Active') return false;
                            
                            const isTheoryEnrolled = s.subjects.includes(paysheetData.teacher?.subject || '') && 
                                                     (!s.normalSubjects || s.normalSubjects.includes(paysheetData.teacher?.subject || '')) &&
                                                     paysheetData.teacher?.grades.includes(s.grade);
                            const hasPaidTheory = paymentsWithGrades.some((mp: any) => mp.studentName === s.name && mp.classType !== 'Revision');
                            
                            if (isTheoryEnrolled && !hasPaidTheory) return true;

                            const isRevisionEnrolled = s.grade === 11 && 
                                                       s.revisionSubjects && 
                                                       s.revisionSubjects.includes(paysheetData.teacher?.subject || '') &&
                                                       paysheetData.teacher?.teachesOlRevision;
                            const hasPaidRevision = paymentsWithGrades.some((mp: any) => mp.studentName === s.name && mp.classType === 'Revision');

                            if (isRevisionEnrolled && !hasPaidRevision) return true;

                            return false;
                          });

                          const unpaidBullets = unpaidList.map(s => (
                            <div key={s.id}>*{s.id.substring(4, 8)} {s.name} - Did not make {getMonthName(paysheetData.month)} payment yet</div>
                          ));

                          const adjustmentsBullets = [];
                          if (paysheetData.paperPrintCost > 0) {
                            adjustmentsBullets.push(
                              <div key="print-cost">*{paysheetData.paidDate || new Date().toLocaleDateString('en-GB')} - Paper print cost - {paysheetData.paperPrintCost}</div>
                            );
                          }
                          if (paysheetData.advancedMoney > 0) {
                            adjustmentsBullets.push(
                              <div key="advance">*{paysheetData.paidDate || new Date().toLocaleDateString('en-GB')}(Saturday) - Advance Rs.{paysheetData.advancedMoney}</div>
                            );
                          }
                          if (paysheetData.additionMoney > 0) {
                            adjustmentsBullets.push(
                              <div key="addition">*{paysheetData.paidDate || new Date().toLocaleDateString('en-GB')} - Special Addition Rs.{paysheetData.additionMoney}</div>
                            );
                          }
                          if (paysheetData.customConditions) {
                            adjustmentsBullets.push(
                              <div key="custom">*{paysheetData.customConditions}</div>
                            );
                          }

                          if (unpaidBullets.length === 0 && adjustmentsBullets.length === 0) {
                            return <div style={{ color: '#64748b', fontStyle: 'italic' }}>None - payroll cleared under standard commission rules.</div>;
                          }

                          return (
                            <>
                              {unpaidBullets}
                              {adjustmentsBullets}
                            </>
                          );
                        })()}
                      </td>
                      <td style={{ padding: '0.75rem', verticalAlign: 'bottom', textAlign: 'right', fontSize: '1.25rem', fontWeight: 800, color: '#000000', letterSpacing: '0.02em' }}>
                        {paysheetData.finalAmount.toLocaleString()}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Paid Date */}
              <div style={{ fontSize: '0.85rem', marginBottom: '1.5rem', zIndex: 1, position: 'relative' }}>
                Paid Date: &nbsp;&nbsp;&nbsp;&nbsp;<strong>{paysheetData.paidDate || new Date().toLocaleDateString('en-GB')}</strong>
              </div>

              {/* Signatures */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '1rem', fontSize: '0.75rem', zIndex: 1, position: 'relative' }}>
                <div style={{ textAlign: 'center', width: '200px' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/HOI.jpg" alt="HOI Signature" style={{ height: '42px', width: 'auto', display: 'inline-block', marginBottom: '0.25rem' }} />
                  <div style={{ fontWeight: 700 }}>Ms. Eeshani Fernando</div>
                  <div style={{ fontSize: '0.65rem', color: '#475569' }}>HOI</div>
                </div>
                <div style={{ textAlign: 'center', width: '200px' }}>
                  <div style={{ borderBottom: '1px dotted #000000', width: '100%', height: '40px', marginBottom: '0.35rem' }}></div>
                  <div style={{ fontWeight: 700 }}>Recipient</div>
                </div>
              </div>

              {/* Footer Guidelines */}
              <div style={{ marginTop: '2rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.85rem', fontSize: '0.65rem', color: '#64748b', textAlign: 'center', lineHeight: '1.5', zIndex: 1, position: 'relative' }}>
                <div>When your payment is received, please kindly make your digital signature and resend a copy of this receipt to us!</div>
                <div>Any complaints or suggestions, free to call: 0707019041 / 0721379189</div>
                <div style={{ fontWeight: 700, marginTop: '0.25rem', color: '#334155' }}>WinTurn Institute</div>
                <div style={{ fontSize: '0.6rem' }}>Ganemulla.</div>
              </div>
            </div>

            {/* Actions */}
            <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.25rem' }}>
              <div className="responsive-grid-2" style={{ gap: '0.75rem' }}>
                <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => window.print()}>
                  Print Paysheet (PDF)
                </button>
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={downloadPaysheetJpg}>
                  Download Paysheet (JPG)
                </button>
              </div>
              <button 
                className="btn btn-secondary" 
                style={{ width: '100%', border: '1px solid rgba(16, 185, 129, 0.3)', color: 'var(--color-success)', background: 'rgba(16, 185, 129, 0.05)' }} 
                onClick={sendTeacherWhatsAppNotification}
              >
                Send Notification & Slip to Teacher's WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
