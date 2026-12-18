import clientPromise from './mongodb';

// --- DATABASE SCHEMAS ---

export interface Student {
  id: string;
  name: string;
  address: string; // instead of email
  phone: string;
  parentName: string;
  parentPhone: string;
  dob: string; // Date of birth
  grade: number; // 6 to 11
  subjects: string[]; // Maths, Science, English, Sinhala, History, ICT, Commerce
  normalSubjects?: string[];
  revisionSubjects?: string[];
  status: 'Active' | 'Inactive';
  joinedDate: string;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  username: string; // login credential
  password: string; // login credential
  subject: string; // e.g. "Maths"
  grades: number[]; // e.g. [6, 7, 8, 9, 10, 11]
  sharePercentage: number; // e.g. 80 means 80% share of total paid fees (20% institute cut)
  teachesOlRevision?: boolean;
  status: 'Active' | 'Inactive';
  joinedDate: string;
}

export interface Attendance {
  id: string;
  studentId: string;
  studentName: string;
  grade: number;
  subject: string;
  classType?: 'Theory' | 'Revision';
  month: string; // YYYY-MM
  weeks: boolean[]; // [Week1, Week2, Week3, Week4]
}

export interface Payment {
  id: string;
  studentId: string;
  studentName: string;
  subject: string; // payments tracked per subject
  classType?: 'Theory' | 'Revision';
  amount: number; // fee amount
  month: string; // YYYY-MM
  dueDate: string; // YYYY-MM-DD
  paidDate: string | null;
  status: 'Paid' | 'Pending' | 'Overdue' | 'Waived';
}

export interface GradeFeeSetting {
  grade: number;
  fee: number;
}

export interface Subject {
  id: string;
  name: string;
}

export interface Payroll {
  id: string;
  teacherId: string;
  teacherName: string;
  month: string;
  studentPaymentsCount: number; // number of students who paid before end of month
  grossAmount: number; // payout before adjustments
  advancedMoney: number; // deductions
  paperPrintCost: number; // deductions
  additionMoney?: number; // addition money in special situations
  customConditions: string; // custom notes
  totalAmount: number; // final net payout
  status: 'Paid' | 'Unpaid';
  paidDate: string | null;
}

// --- INITIAL SEED DATA ---

const initialGradeFees: GradeFeeSetting[] = [
  { grade: 6, fee: 1000 },
  { grade: 7, fee: 1000 },
  { grade: 8, fee: 1000 },
  { grade: 9, fee: 1000 },
  { grade: 10, fee: 1500 },
  { grade: 11, fee: 1500 }
];

const initialSubjects: Subject[] = [
  { id: 'sub-1', name: 'Maths' },
  { id: 'sub-2', name: 'Science' },
  { id: 'sub-3', name: 'English' },
  { id: 'sub-4', name: 'Sinhala' },
  { id: 'sub-5', name: 'History' },
  { id: 'sub-6', name: 'ICT' },
  { id: 'sub-7', name: 'Commerce' }
];

const initialStudents: Student[] = [
  { id: 'st-1', name: 'Alexander Wright', address: '123 Galle Road, Colombo', phone: '+94 77 123 4567', parentName: 'John Wright', parentPhone: '+94 77 999 0001', dob: '2011-05-15', grade: 10, subjects: ['Maths', 'Science'], status: 'Active', joinedDate: '2026-01-10' },
  { id: 'st-2', name: 'Sophia Martinez', address: '456 Kandy Road, Kadawatha', phone: '+94 77 234 5678', parentName: 'Maria Martinez', parentPhone: '+94 77 999 0002', dob: '2010-08-22', grade: 11, subjects: ['Maths', 'Science', 'English'], status: 'Active', joinedDate: '2026-01-12' },
  { id: 'st-3', name: 'Liam Gallagher', address: '789 High Level Road, Maharagama', phone: '+94 77 345 6789', parentName: 'Peggy Gallagher', parentPhone: '+94 77 999 0003', dob: '2013-03-05', grade: 8, subjects: ['Maths', 'English'], status: 'Active', joinedDate: '2026-01-15' },
  { id: 'st-4', name: 'Emily Watson', address: '101 Havelock Road, Colombo 05', phone: '+94 77 456 7890', parentName: 'Richard Watson', parentPhone: '+94 77 999 0004', dob: '2012-11-10', grade: 9, subjects: ['Science', 'Sinhala'], status: 'Active', joinedDate: '2026-02-05' },
  { id: 'st-5', name: 'Jackson Miller', address: '202 Baseline Road, Borella', phone: '+94 77 567 8901', parentName: 'Sarah Miller', parentPhone: '+94 77 999 0005', dob: '2014-01-18', grade: 7, subjects: ['History', 'Maths'], status: 'Active', joinedDate: '2026-02-18' },
  { id: 'st-6', name: 'Olivia Chen', address: '303 Negombo Road, Wattala', phone: '+94 77 678 9012', parentName: 'David Chen', parentPhone: '+94 77 999 0006', dob: '2011-09-30', grade: 10, subjects: ['Maths', 'ICT'], status: 'Active', joinedDate: '2026-03-01' },
  { id: 'st-7', name: 'Ethan Hunt', address: '404 Parliament Road, Rajagiriya', phone: '+94 77 789 0123', parentName: 'Julia Hunt', parentPhone: '+94 77 999 0007', dob: '2010-07-04', grade: 11, subjects: ['Science', 'ICT', 'Maths'], status: 'Active', joinedDate: '2026-03-05' },
  { id: 'st-8', name: 'Isabella Ross', address: '505 Duplication Road, Colombo 03', phone: '+94 77 890 1234', parentName: 'Marcus Ross', parentPhone: '+94 77 999 0008', dob: '2015-02-14', grade: 6, subjects: ['Maths', 'Science', 'English'], status: 'Active', joinedDate: '2026-03-12' },
  { id: 'st-9', name: 'Lucas Scott', address: '606 Horana Road, Piliyandala', phone: '+94 77 901 2345', parentName: 'Karen Scott', parentPhone: '+94 77 999 0009', dob: '2012-06-25', grade: 9, subjects: ['Maths', 'History', 'Commerce'], status: 'Active', joinedDate: '2026-03-20' },
  { id: 'st-10', name: 'Mia Alvarez', address: '707 Avissawella Road, Wellampitiya', phone: '+94 77 012 3456', parentName: 'Carlos Alvarez', parentPhone: '+94 77 999 0010', dob: '2013-10-09', grade: 8, subjects: ['English', 'Science'], status: 'Active', joinedDate: '2026-04-02' },
  { id: 'st-11', name: 'Noah Bennett', address: '808 Cotta Road, Borella', phone: '+94 77 111 2222', parentName: 'Laura Bennett', parentPhone: '+94 77 999 0011', dob: '2011-12-01', grade: 10, subjects: ['ICT', 'Commerce'], status: 'Active', joinedDate: '2026-04-10' },
  { id: 'st-12', name: 'Chloe Jenkins', address: '909 Low Level Road, Kaduwela', phone: '+94 77 222 3333', parentName: 'Tom Jenkins', parentPhone: '+94 77 999 0012', dob: '2014-04-15', grade: 7, subjects: ['Science', 'Sinhala'], status: 'Active', joinedDate: '2026-04-15' },
  { id: 'st-13', name: 'Daniel Park', address: '111 Dehiwala Road, Nugegoda', phone: '+94 77 333 4444', parentName: 'Sun-Young Park', parentPhone: '+94 77 999 0013', dob: '2010-09-09', grade: 11, subjects: ['Maths', 'Science', 'ICT'], status: 'Active', joinedDate: '2026-05-01' },
  { id: 'st-14', name: 'Grace Taylor', address: '222 Katukurunda Road, Kalutara', phone: '+94 77 444 5555', parentName: 'Helen Taylor', parentPhone: '+94 77 999 0014', dob: '2015-05-10', grade: 6, subjects: ['History', 'Sinhala'], status: 'Active', joinedDate: '2026-05-10' },
  { id: 'st-15', name: 'Ryan Reynolds', address: '333 Marine Drive, Bambalapitiya', phone: '+94 77 555 6666', parentName: 'James Reynolds', parentPhone: '+94 77 999 0015', dob: '2011-10-23', grade: 10, subjects: ['ICT', 'English', 'Maths'], status: 'Active', joinedDate: '2026-05-15' }
];

const initialTeachers: Teacher[] = [
  { id: 'tr-1', name: 'Prof. Charles Xavier', email: 'charles.x@winturn.edu', phone: '+94 71 111 2222', username: 'charles.x', password: 'charles123', subject: 'Maths', grades: [6, 7, 8, 9, 10, 11], sharePercentage: 80, status: 'Active', joinedDate: '2025-08-20' },
  { id: 'tr-2', name: 'Dr. Sarah Connor', email: 'sarah.connor@winturn.edu', phone: '+94 71 222 3333', username: 'sarah.c', password: 'sarah123', subject: 'Science', grades: [6, 7, 8, 9, 10, 11], sharePercentage: 80, status: 'Active', joinedDate: '2025-08-15' },
  { id: 'tr-3', name: 'Prof. Bruce Banner', email: 'bruce.banner@winturn.edu', phone: '+94 71 333 4444', username: 'bruce.b', password: 'bruce123', subject: 'English', grades: [6, 7, 8, 9, 10, 11], sharePercentage: 80, status: 'Active', joinedDate: '2025-11-15' },
  { id: 'tr-4', name: 'Dr. Bruce Wayne', email: 'bruce.wayne@winturn.edu', phone: '+94 71 444 5555', username: 'bruce.w', password: 'batman123', subject: 'ICT', grades: [9, 10, 11], sharePercentage: 80, status: 'Active', joinedDate: '2025-12-01' }
];

// Helper to seed payments & attendance
function generateSeedPaymentsAndAttendance(students: Student[], gradeFees: GradeFeeSetting[]): { payments: Payment[]; attendances: Attendance[] } {
  const payments: Payment[] = [];
  const attendances: Attendance[] = [];
  const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07'];

  const currentYear = 2026;
  const currentMonthNum = 7;

  students.forEach((student) => {
    const joinDate = new Date(student.joinedDate);
    const joinYear = joinDate.getFullYear();
    const joinMonth = joinDate.getMonth() + 1;

    student.subjects.forEach((subject) => {
      const feeConfig = gradeFees.find(gf => gf.grade === student.grade);
      const feeAmount = feeConfig ? feeConfig.fee : 1000;

      months.forEach((m) => {
        const [yearStr, monthStr] = m.split('-');
        const year = parseInt(yearStr);
        const month = parseInt(monthStr);

        if (year < joinYear || (year === joinYear && month < joinMonth)) {
          return;
        }

        const isCurrentMonth = (year === currentYear && month === currentMonthNum);
        const isPastMonth = (year < currentYear || (year === currentYear && month < currentMonthNum));

        let weeks = [true, true, true, true];

        if (student.id === 'st-3' && subject === 'English') {
          weeks = [true, false, false, false];
        } else if (student.id === 'st-5' && isCurrentMonth) {
          weeks = [true, false, false, false];
        } else if (student.id === 'st-9' && isPastMonth && month % 2 === 0) {
          weeks = [true, false, false, false];
        } else if (isCurrentMonth) {
          weeks = [true, false, false, false];
        }

        const totalWeeksAttended = weeks.filter(Boolean).length;
        const isWaived = (totalWeeksAttended < 2 && isPastMonth);
        
        let status: Payment['status'] = 'Pending';
        let paidDate: string | null = null;

        if (isWaived) {
          status = 'Waived';
        } else if (isPastMonth) {
          status = 'Paid';
          const dueDay = 10;
          let delayDays = Math.floor(Math.random() * 5);
          if (['st-3', 'st-4', 'st-9'].includes(student.id)) {
            delayDays = Math.floor(Math.random() * 12) + 5;
          }
          const paidDayNum = dueDay + delayDays;
          paidDate = `${m}-${paidDayNum.toString().padStart(2, '0')}`;
        } else {
          if (['st-1', 'st-6', 'st-8'].includes(student.id)) {
            status = 'Paid';
            paidDate = `2026-07-05`;
          } else {
            status = 'Pending';
          }
        }

        const pId = `pay-${student.id}-${subject}-${m}`;
        payments.push({
          id: pId,
          studentId: student.id,
          studentName: student.name,
          subject,
          amount: feeAmount,
          month: m,
          dueDate: `${m}-10`,
          paidDate,
          status
        });

        attendances.push({
          id: `att-${student.id}-${subject}-${m}`,
          studentId: student.id,
          studentName: student.name,
          grade: student.grade,
          subject,
          month: m,
          weeks
        });
      });
    });
  });

  return { payments, attendances };
}

function generateSeedPayroll(teachers: Teacher[], payments: Payment[]): Payroll[] {
  const payrolls: Payroll[] = [];
  const months = ['2026-04', '2026-05', '2026-06'];

  teachers.forEach((teacher) => {
    months.forEach((m) => {
      const matchedPayments = payments.filter(p => 
        p.month === m && 
        p.status === 'Paid' && 
        p.subject === teacher.subject &&
        p.paidDate !== null
      );

      const paidCount = matchedPayments.length;
      const totalAmount = matchedPayments.reduce((sum, p) => sum + (p.amount * (teacher.sharePercentage / 100)), 0);

      payrolls.push({
        id: `pr-${teacher.id}-${m}`,
        teacherId: teacher.id,
        teacherName: teacher.name,
        month: m,
        studentPaymentsCount: paidCount,
        grossAmount: totalAmount,
        advancedMoney: 0,
        paperPrintCost: 0,
        customConditions: '',
        totalAmount,
        status: 'Paid',
        paidDate: `${m}-28`
      });
    });
  });

  return payrolls;
}

// --- DATABASE SERVICE IMPLEMENTATION ---

let isSeeded = false;

async function seedDatabase(database: any) {
  if (isSeeded) return;

  const gradeFeesCount = await database.collection('gradeFees').countDocuments();
  if (gradeFeesCount === 0) {
    await database.collection('gradeFees').insertMany(initialGradeFees);
  }

  const subjectsCount = await database.collection('subjects').countDocuments();
  if (subjectsCount === 0) {
    await database.collection('subjects').insertMany(initialSubjects);
  }

  const settingsCount = await database.collection('settings').countDocuments();
  if (settingsCount === 0) {
    await database.collection('settings').insertOne({ id: 'ol_revision_fee', value: 800 });
  }

  const revEnabledCount = await database.collection('settings').findOne({ id: 'revision_enabled_subjects' });
  if (!revEnabledCount) {
    await database.collection('settings').insertOne({ id: 'revision_enabled_subjects', value: ['Maths', 'Science', 'English'] });
  }

  const studentsCount = await database.collection('students').countDocuments();
  if (studentsCount === 0) {
    await database.collection('students').insertMany(initialStudents);
  }

  const teachersCount = await database.collection('teachers').countDocuments();
  if (teachersCount === 0) {
    await database.collection('teachers').insertMany(initialTeachers);
  }

  const paymentsCount = await database.collection('payments').countDocuments();
  const attendancesCount = await database.collection('attendances').countDocuments();
  if (paymentsCount === 0 || attendancesCount === 0) {
    const { payments, attendances } = generateSeedPaymentsAndAttendance(initialStudents, initialGradeFees);
    if (paymentsCount === 0 && payments.length > 0) {
      await database.collection('payments').insertMany(payments);
    }
    if (attendancesCount === 0 && attendances.length > 0) {
      await database.collection('attendances').insertMany(attendances);
    }
  }

  const payrollCount = await database.collection('payroll').countDocuments();
  if (payrollCount === 0) {
    const allPayments = await database.collection('payments').find().toArray();
    const payrolls = generateSeedPayroll(initialTeachers, allPayments as any);
    if (payrolls.length > 0) {
      await database.collection('payroll').insertMany(payrolls);
    }
  }

  isSeeded = true;
}

async function getDb() {
  const client = await clientPromise;
  const db = client.db();
  await seedDatabase(db);
  return db;
}

export const db = {
  // Students API
  getStudents: async (): Promise<Student[]> => {
    const database = await getDb();
    return await database.collection<Student>('students').find().toArray();
  },

  getStudentById: async (id: string): Promise<Student | null> => {
    const database = await getDb();
    return await database.collection<Student>('students').findOne({ id });
  },

  addStudent: async (student: Omit<Student, 'id'> & { id?: string }): Promise<Student> => {
    const database = await getDb();
    let studentId = student.id ? student.id.trim() : "";
    if (!studentId) {
      const studentsList = await database.collection<Student>('students').find().toArray();
      const maxIdSuffix = studentsList.reduce((max, s) => {
        const match = s.id.match(/^st-(\d+)$/);
        if (match) {
          const num = parseInt(match[1], 10);
          return num > max ? num : max;
        }
        return max;
      }, 0);
      studentId = `st-${maxIdSuffix + 1}`;
    }
    
    const newStudent = {
      id: studentId,
      name: student.name,
      address: student.address,
      phone: student.phone,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      dob: student.dob,
      grade: student.grade,
      subjects: student.subjects,
      normalSubjects: student.normalSubjects || student.subjects,
      revisionSubjects: student.revisionSubjects || [],
      status: student.status,
      joinedDate: student.joinedDate || new Date().toISOString().split('T')[0]
    };
    
    await database.collection('students').insertOne(newStudent);

    // Auto-generate payment records and attendance logs for current month
    const currentMonth = await db.getActiveSystemMonth();
    const gradeFees = await database.collection<GradeFeeSetting>('gradeFees').find().toArray();
    const revisionFeeSetting = await database.collection('settings').findOne({ id: 'ol_revision_fee' });
    const revisionFee = revisionFeeSetting ? revisionFeeSetting.value : 800;

    // Delete legacy payments with missing classType
    await database.collection('payments').deleteMany({
      studentId: newStudent.id,
      month: currentMonth,
      classType: { $exists: false }
    });

    for (const subj of newStudent.subjects) {
      const isNormal = !newStudent.normalSubjects || newStudent.normalSubjects.includes(subj);
      const isRevision = newStudent.grade === 11 && newStudent.revisionSubjects && newStudent.revisionSubjects.includes(subj);
      const feeConfig = gradeFees.find(gf => gf.grade === newStudent.grade);
      const standardFee = feeConfig ? feeConfig.fee : 1000;

      // 1. Generate standard Theory payment
      if (isNormal) {
        const pIdTheory = `pay-${newStudent.id}-${subj}-Theory-${currentMonth}`;
        await database.collection('payments').updateOne(
          { id: pIdTheory },
          {
            $setOnInsert: {
              id: pIdTheory,
              studentId: newStudent.id,
              studentName: newStudent.name,
              subject: subj,
              classType: 'Theory',
              amount: standardFee,
              month: currentMonth,
              dueDate: `${currentMonth}-10`,
              paidDate: null,
              status: 'Pending'
            }
          },
          { upsert: true }
        );
      }

      // 2. Generate Revision payment if registered
      if (isRevision) {
        const pIdRevision = `pay-${newStudent.id}-${subj}-Revision-${currentMonth}`;
        await database.collection('payments').updateOne(
          { id: pIdRevision },
          {
            $setOnInsert: {
              id: pIdRevision,
              studentId: newStudent.id,
              studentName: newStudent.name,
              subject: subj,
              classType: 'Revision',
              amount: revisionFee,
              month: currentMonth,
              dueDate: `${currentMonth}-10`,
              paidDate: null,
              status: 'Pending'
            }
          },
          { upsert: true }
        );
      }

      const attId = `att-${newStudent.id}-${subj}-${currentMonth}`;
      await database.collection('attendances').updateOne(
        { id: attId },
        {
          $setOnInsert: {
            id: attId,
            studentId: newStudent.id,
            studentName: newStudent.name,
            grade: newStudent.grade,
            subject: subj,
            month: currentMonth,
            weeks: [false, false, false, false]
          }
        },
        { upsert: true }
      );
    }

    return newStudent as Student;
  },

  updateStudent: async (id: string, updates: Partial<Student>): Promise<Student | null> => {
    const database = await getDb();
    const result = await database.collection<Student>('students').findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    );
    if (!result) return null;

    // Reconcile records for current month if subjects, grade, or revision settings changed
    if (updates.subjects || updates.grade !== undefined || updates.revisionSubjects !== undefined || updates.normalSubjects !== undefined) {
      const currentMonth = await db.getActiveSystemMonth();
      const updatedStudent = result;

      // Delete payments and attendances for subjects they are no longer enrolled in
      await database.collection('payments').deleteMany({
        studentId: id,
        month: currentMonth,
        subject: { $nin: updatedStudent.subjects }
      });
      // Delete legacy payments with missing classType
      await database.collection('payments').deleteMany({
        studentId: id,
        month: currentMonth,
        classType: { $exists: false }
      });

      // Delete Theory payments if no longer enrolled in Theory class for that subject
      await database.collection('payments').deleteMany({
        studentId: id,
        month: currentMonth,
        classType: 'Theory',
        subject: { $nin: updatedStudent.normalSubjects || [] }
      });
      // Delete revision payments if no longer enrolled in revision for that subject
      await database.collection('payments').deleteMany({
        studentId: id,
        month: currentMonth,
        classType: 'Revision',
        subject: { $nin: updatedStudent.revisionSubjects || [] }
      });
      await database.collection('attendances').deleteMany({
        studentId: id,
        month: currentMonth,
        subject: { $nin: updatedStudent.subjects }
      });

      // Add missing current month records or update unpaid fee amounts
      const gradeFees = await database.collection<GradeFeeSetting>('gradeFees').find().toArray();
      const revisionFeeSetting = await database.collection('settings').findOne({ id: 'ol_revision_fee' });
      const defaultRevisionFee = revisionFeeSetting ? revisionFeeSetting.value : 800;
      const revisionSubjectFeesSetting = await database.collection('settings').findOne({ id: 'ol_revision_subject_fees' });
      const revisionSubjectFees = revisionSubjectFeesSetting ? revisionSubjectFeesSetting.value : {};

      for (const subj of updatedStudent.subjects) {
        const isNormal = !updatedStudent.normalSubjects || updatedStudent.normalSubjects.includes(subj);
        const isRevision = updatedStudent.grade === 11 && updatedStudent.revisionSubjects && updatedStudent.revisionSubjects.includes(subj);
        const feeConfig = gradeFees.find(gf => gf.grade === updatedStudent.grade);
        const standardFee = feeConfig ? feeConfig.fee : 1000;

        // 1. Reconcile Theory payment
        if (isNormal) {
          const pIdTheory = `pay-${id}-${subj}-Theory-${currentMonth}`;
          const existingTheory = await database.collection('payments').findOne({ id: pIdTheory });
          if (existingTheory) {
            if (existingTheory.status !== 'Paid') {
              await database.collection('payments').updateOne(
                { id: pIdTheory },
                { $set: { amount: standardFee } }
              );
            }
          } else {
            await database.collection('payments').insertOne({
              id: pIdTheory,
              studentId: id,
              studentName: updatedStudent.name,
              subject: subj,
              classType: 'Theory',
              amount: standardFee,
              month: currentMonth,
              dueDate: `${currentMonth}-10`,
              paidDate: null,
              status: 'Pending'
            });
          }
        }

        // 2. Reconcile Revision payment
        if (isRevision) {
          const pIdRevision = `pay-${id}-${subj}-Revision-${currentMonth}`;
          const existingRevision = await database.collection('payments').findOne({ id: pIdRevision });
          const subjectRevisionFee = revisionSubjectFees[subj] !== undefined ? revisionSubjectFees[subj] : defaultRevisionFee;
          if (existingRevision) {
            if (existingRevision.status !== 'Paid') {
              await database.collection('payments').updateOne(
                { id: pIdRevision },
                { $set: { amount: subjectRevisionFee } }
              );
            }
          } else {
            await database.collection('payments').insertOne({
              id: pIdRevision,
              studentId: id,
              studentName: updatedStudent.name,
              subject: subj,
              classType: 'Revision',
              amount: subjectRevisionFee,
              month: currentMonth,
              dueDate: `${currentMonth}-10`,
              paidDate: null,
              status: 'Pending'
            });
          }
        }

        const attId = `att-${id}-${subj}-${currentMonth}`;
        await database.collection('attendances').updateOne(
          { id: attId },
          {
            $setOnInsert: {
              id: attId,
              studentId: id,
              studentName: updatedStudent.name,
              grade: updatedStudent.grade,
              subject: subj,
              month: currentMonth,
              weeks: [false, false, false, false]
            }
          },
          { upsert: true }
        );
      }
    }

    return result as Student;
  },

  deleteStudent: async (id: string): Promise<boolean> => {
    const database = await getDb();
    const result = await database.collection('students').deleteOne({ id });
    return result.deletedCount > 0;
  },

  // Teachers API
  getTeachers: async (): Promise<Teacher[]> => {
    const database = await getDb();
    return await database.collection<Teacher>('teachers').find().toArray();
  },

  getTeacherById: async (id: string): Promise<Teacher | null> => {
    const database = await getDb();
    return await database.collection<Teacher>('teachers').findOne({ id });
  },

  addTeacher: async (teacher: Omit<Teacher, 'id'>): Promise<Teacher> => {
    const database = await getDb();
    // Enforce unique username
    const existing = await database.collection<Teacher>('teachers').findOne({ username: teacher.username });
    if (existing) {
      throw new Error(`Username "${teacher.username}" is already taken by another teacher.`);
    }
    const teachersList = await database.collection<Teacher>('teachers').find().toArray();
    const maxIdSuffix = teachersList.reduce((max, t) => {
      const match = t.id.match(/^tr-(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        return num > max ? num : max;
      }
      return max;
    }, 0);
    const id = `tr-${maxIdSuffix + 1}`;
    const newTeacher = { ...teacher, id };
    await database.collection('teachers').insertOne(newTeacher);
    return newTeacher as Teacher;
  },

  updateTeacher: async (id: string, updates: Partial<Teacher>): Promise<Teacher | null> => {
    const database = await getDb();
    // Enforce unique username if it is being updated
    if (updates.username) {
      const existing = await database.collection<Teacher>('teachers').findOne({
        username: updates.username,
        id: { $ne: id }
      });
      if (existing) {
        throw new Error(`Username "${updates.username}" is already taken by another teacher.`);
      }
    }
    const result = await database.collection<Teacher>('teachers').findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    );
    return result;
  },

  deleteTeacher: async (id: string): Promise<boolean> => {
    const database = await getDb();
    const result = await database.collection('teachers').deleteOne({ id });
    return result.deletedCount > 0;
  },

  // Payments API
  getPayments: async (): Promise<Payment[]> => {
    const database = await getDb();
    // Self-healing: Any payment document with a valid paidDate must have status 'Paid'
    await database.collection('payments').updateMany(
      { paidDate: { $ne: null, $exists: true, $regex: /^\d{4}-\d{2}-\d{2}$/ }, status: { $ne: 'Paid' } },
      { $set: { status: 'Paid' } }
    );
    return await database.collection<Payment>('payments').find().toArray();
  },

  addPayment: async (payment: Omit<Payment, 'id'>): Promise<Payment> => {
    const database = await getDb();
    const id = `pay-${payment.studentId}-${payment.subject}-${payment.month}`;
    const newPayment = { ...payment, id };
    await database.collection('payments').insertOne(newPayment);
    return newPayment as Payment;
  },

  updatePayment: async (id: string, updates: Partial<Payment>): Promise<Payment | null> => {
    const database = await getDb();
    const result = await database.collection<Payment>('payments').findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    );
    return result;
  },

  recordPayment: async (paymentId: string, paidDate: string, amount?: number): Promise<Payment | null> => {
    const database = await getDb();
    const updates: any = { paidDate, status: 'Paid' };
    if (amount !== undefined && amount !== null) {
      updates.amount = amount;
    }
    const result = await database.collection<Payment>('payments').findOneAndUpdate(
      { id: paymentId },
      { $set: updates },
      { returnDocument: 'after' }
    );
    return result;
  },

  addCustomPayment: async (payment: Omit<Payment, 'id'>): Promise<Payment> => {
    const database = await getDb();
    const id = `pay-custom-${Date.now()}`;
    const newPayment = { ...payment, id };
    await database.collection('payments').insertOne(newPayment);
    return newPayment as Payment;
  },

  // Attendance API
  getAttendances: async (): Promise<Attendance[]> => {
    const database = await getDb();
    
    // Self-healing database cleanup: Remove legacy blank or un-typed duplicate attendance records if a typed attendance record exists
    const allAtt = await database.collection<Attendance>('attendances').find().toArray();
    const typedKeys = new Set<string>();
    allAtt.forEach(a => {
      if (a.classType) {
        typedKeys.add(`${a.studentId}_${a.subject.toLowerCase()}_${a.month}`);
      }
    });

    const idsToDelete: string[] = [];
    allAtt.forEach(a => {
      if (!a.classType) {
        const key = `${a.studentId}_${a.subject.toLowerCase()}_${a.month}`;
        const hasTyped = typedKeys.has(key);
        const isBlank = !a.weeks || a.weeks.every(w => !w);
        if (hasTyped || isBlank) {
          idsToDelete.push(a.id);
        }
      }
    });

    if (idsToDelete.length > 0) {
      await database.collection('attendances').deleteMany({ id: { $in: idsToDelete } });
    }

    return await database.collection<Attendance>('attendances').find().toArray();
  },

  addAttendance: async (attendance: Omit<Attendance, 'id'>): Promise<Attendance> => {
    const database = await getDb();
    const type = attendance.classType || 'Theory';
    const id = `att-${attendance.studentId}-${attendance.subject}-${type}-${attendance.month}`;
    const newAttendance = { ...attendance, id, classType: type };
    await database.collection('attendances').insertOne(newAttendance);
    return newAttendance as Attendance;
  },

  updateAttendance: async (id: string, updates: Partial<Attendance>): Promise<Attendance | null> => {
    const database = await getDb();
    const result = await database.collection<Attendance>('attendances').findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    );
    return result;
  },

  markAttendance: async (studentId: string, subject: string, month: string, weeks: boolean[], classType?: 'Theory' | 'Revision'): Promise<Attendance | null> => {
    const database = await getDb();
    
    // Find student details for fallback metadata on insert
    const student = await database.collection<Student>('students').findOne({ id: studentId });
    const studentName = student ? student.name : '';
    const grade = student ? student.grade : 6;
    const type = classType || 'Theory';
    const attId = `att-${studentId}-${subject}-${type}-${month}`;

    // 1. Upsert attendance record matching studentId, subject regex, month, and classType
    const att = await database.collection<Attendance>('attendances').findOneAndUpdate(
      { 
        studentId, 
        subject: { $regex: new RegExp(`^${subject.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
        month,
        classType: type 
      },
      { 
        $set: { weeks, studentName, grade, classType: type, month, subject, studentId },
        $setOnInsert: { id: attId }
      },
      { upsert: true, returnDocument: 'after' }
    );

    // Clean up any legacy un-typed document for this student/subject/month
    await database.collection('attendances').deleteMany({
      studentId,
      month,
      subject: { $regex: new RegExp(`^${subject.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      classType: { $exists: false }
    });

    // 2. Reconcile payment status for this specific student, subject, classType, and month
    const totalAttended = weeks.filter(Boolean).length;
    const paymentQuery: any = {
      studentId,
      month,
      subject: { $regex: new RegExp(`^${subject.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    };
    if (classType) {
      paymentQuery.classType = classType;
    }

    const paymentsList = await database.collection<Payment>('payments').find(paymentQuery).toArray();
    
    for (const payment of paymentsList) {
      if (payment.status === 'Paid' || payment.paidDate) continue; // Never override paid status
      
      let newStatus: Payment['status'] = payment.status;
      if (totalAttended >= 2) {
        if (payment.status === 'Waived') {
          newStatus = 'Pending';
        }
      } else {
        newStatus = 'Waived';
      }
      
      if (newStatus !== payment.status) {
        await database.collection<Payment>('payments').updateOne(
          { id: payment.id },
          { $set: { status: newStatus } }
        );
      }
    }
    
    return att as Attendance;
  },

  // Settings API (Grade Fees)
  getGradeFees: async (): Promise<GradeFeeSetting[]> => {
    const database = await getDb();
    return await database.collection<GradeFeeSetting>('gradeFees').find().toArray();
  },

  updateGradeFee: async (grade: number, fee: number): Promise<GradeFeeSetting | null> => {
    const database = await getDb();
    const result = await database.collection<GradeFeeSetting>('gradeFees').findOneAndUpdate(
      { grade },
      { $set: { fee } },
      { returnDocument: 'after' }
    );
    return result;
  },

  addGradeFee: async (grade: number, fee: number): Promise<GradeFeeSetting> => {
    const database = await getDb();
    const newGradeFee = { grade, fee };
    await database.collection('gradeFees').insertOne(newGradeFee);
    return newGradeFee;
  },

  deleteGradeFee: async (grade: number): Promise<boolean> => {
    const database = await getDb();
    const result = await database.collection('gradeFees').deleteOne({ grade });
    return result.deletedCount > 0;
  },

  getSubjects: async (): Promise<Subject[]> => {
    const database = await getDb();
    return await database.collection<Subject>('subjects').find().toArray();
  },

  addSubject: async (name: string): Promise<Subject> => {
    const database = await getDb();
    const id = `sub-${Date.now()}`;
    const newSubject = { id, name };
    await database.collection('subjects').insertOne(newSubject);
    return newSubject;
  },

  deleteSubject: async (id: string): Promise<boolean> => {
    const database = await getDb();
    const result = await database.collection('subjects').deleteOne({ id });
    return result.deletedCount > 0;
  },

  getOLRevisionFee: async (): Promise<number> => {
    const database = await getDb();
    const doc = await database.collection('settings').findOne({ id: 'ol_revision_fee' });
    return doc ? doc.value : 800;
  },

  updateOLRevisionFee: async (fee: number): Promise<boolean> => {
    const database = await getDb();
    const result = await database.collection('settings').updateOne(
      { id: 'ol_revision_fee' },
      { $set: { value: fee } },
      { upsert: true }
    );
    return result.modifiedCount > 0 || result.upsertedCount > 0;
  },

  getRevisionEnabledSubjects: async (): Promise<string[]> => {
    const database = await getDb();
    const doc = await database.collection('settings').findOne({ id: 'revision_enabled_subjects' });
    return doc ? doc.value : ['Maths', 'Science', 'English'];
  },

  updateRevisionEnabledSubjects: async (subjects: string[]): Promise<boolean> => {
    const database = await getDb();
    const result = await database.collection('settings').updateOne(
      { id: 'revision_enabled_subjects' },
      { $set: { value: subjects } },
      { upsert: true }
    );
    return result.modifiedCount > 0 || result.upsertedCount > 0;
  },

  // Payroll calculate & record API
  getPayroll: async (): Promise<Payroll[]> => {
    const database = await getDb();
    return await database.collection<Payroll>('payroll').find().toArray();
  },

  calculateTeacherPayroll: async (teacherId: string, month: string) => {
    const database = await getDb();
    const teacher = await database.collection<Teacher>('teachers').findOne({ id: teacherId });
    if (!teacher) return null;

    const payments = await database.collection<Payment>('payments').find({
      month,
      status: 'Paid',
      subject: teacher.subject
    }).toArray();

    const studentIds = payments.map(p => p.studentId);
    const studentsList = await database.collection<Student>('students').find({
      id: { $in: studentIds }
    }).toArray();

    const matchedPayments = payments.filter(p => {
      const student = studentsList.find(s => s.id === p.studentId);
      if (!student || student.status !== 'Active') return false;
      if (p.classType === 'Revision') {
        return !!teacher.teachesOlRevision && 
               student.grade === 11 &&
               !!student.revisionSubjects && 
               student.revisionSubjects.includes(teacher.subject);
      }
      return teacher.grades.includes(student.grade) &&
             student.subjects.includes(teacher.subject) &&
             (!student.normalSubjects || student.normalSubjects.includes(teacher.subject));
    });

    const paidCount = matchedPayments.length;
    const totalAmount = matchedPayments.reduce((sum, p) => sum + (p.amount * (teacher.sharePercentage / 100)), 0);

    return {
      teacherId,
      teacherName: teacher.name,
      month,
      studentPaymentsCount: paidCount,
      totalAmount,
      matchedPayments: matchedPayments.map(p => ({
        studentName: p.studentName,
        amount: p.amount,
        classType: p.classType,
        share: p.amount * (teacher.sharePercentage / 100),
        paidDate: p.paidDate
      }))
    };
  },

  recordPayrollPayout: async (
    teacherId: string,
    month: string,
    advancedMoney: number = 0,
    paperPrintCost: number = 0,
    customConditions: string = "",
    additionMoney: number = 0
  ): Promise<Payroll | null> => {
    const calc = await db.calculateTeacherPayroll(teacherId, month);
    if (!calc) return null;

    const finalAmount = Math.max(0, calc.totalAmount - advancedMoney - paperPrintCost + additionMoney);

    const newPayroll: Payroll = {
      id: `pr-${teacherId}-${month}`,
      teacherId,
      teacherName: calc.teacherName,
      month,
      studentPaymentsCount: calc.studentPaymentsCount,
      grossAmount: calc.totalAmount,
      advancedMoney,
      paperPrintCost,
      additionMoney,
      customConditions,
      totalAmount: finalAmount,
      status: 'Paid',
      paidDate: new Date().toISOString().split('T')[0]
    };

    const database = await getDb();
    await database.collection('payroll').updateOne(
      { id: newPayroll.id },
      { $set: newPayroll },
      { upsert: true }
    );

    return newPayroll;
  },

  getAdminCredentials: async (): Promise<{ username: string; password: string; googleDriveLink: string; googleAppsScriptUrl: string }> => {
    const database = await getDb();
    const creds = await database.collection('admin').findOne({ id: 'credentials' });
    if (!creds) {
      return { username: 'admin@winturn.edu', password: 'admin123', googleDriveLink: '', googleAppsScriptUrl: '' };
    }
    return { 
      username: creds.username, 
      password: creds.password, 
      googleDriveLink: creds.googleDriveLink || '',
      googleAppsScriptUrl: creds.googleAppsScriptUrl || ''
    };
  },

  updateAdminCredentials: async (username: string, password: string, googleDriveLink?: string, googleAppsScriptUrl?: string): Promise<boolean> => {
    const database = await getDb();
    const updates: any = { id: 'credentials', username, password };
    if (googleDriveLink !== undefined) {
      updates.googleDriveLink = googleDriveLink;
    }
    if (googleAppsScriptUrl !== undefined) {
      updates.googleAppsScriptUrl = googleAppsScriptUrl;
    }
    const result = await database.collection('admin').updateOne(
      { id: 'credentials' },
      { $set: updates },
      { upsert: true }
    );
    return result.acknowledged;
  },

  getStorageStatus: async (): Promise<{ usedSize: number; limitSize: number; isFull: boolean }> => {
    try {
      const database = await getDb();
      // Get DB stats command in MongoDB
      const stats = await database.command({ dbStats: 1 });
      const usedSize = stats.dataSize || 12 * 1024 * 1024; // default mock if empty
      const limitSize = 512 * 1024 * 1024; // 512MB Atlas M0 Free Tier Limit
      
      // Let's read if there is a simulated full flag in settings
      const settings = await database.collection('admin').findOne({ id: 'simulated_full_storage' });
      const isSimulated = settings ? settings.value === true : false;

      const isFull = isSimulated || (usedSize >= (limitSize * 0.9)); // full if >= 90%
      return { usedSize, limitSize, isFull };
    } catch (e) {
      return { usedSize: 12 * 1024 * 1024, limitSize: 512 * 1024 * 1024, isFull: false };
    }
  },

  setSimulatedStorageFull: async (value: boolean): Promise<boolean> => {
    const database = await getDb();
    const result = await database.collection('admin').updateOne(
      { id: 'simulated_full_storage' },
      { $set: { id: 'simulated_full_storage', value } },
      { upsert: true }
    );
    return result.acknowledged;
  },

  cleanMonthlyData: async (): Promise<{ deletedPayments: number; deletedAttendances: number; deletedPayroll: number }> => {
    const database = await getDb();
    const resPayments = await database.collection('payments').deleteMany({});
    const resAttendances = await database.collection('attendances').deleteMany({});
    const resPayroll = await database.collection('payroll').deleteMany({});
    
    return {
      deletedPayments: resPayments.deletedCount || 0,
      deletedAttendances: resAttendances.deletedCount || 0,
      deletedPayroll: resPayroll.deletedCount || 0
    };
  },

  getBackupData: async (): Promise<any> => {
    const database = await getDb();
    const students = await database.collection('students').find().toArray();
    const teachers = await database.collection('teachers').find().toArray();
    const payments = await database.collection('payments').find().toArray();
    const attendances = await database.collection('attendances').find().toArray();
    const payroll = await database.collection('payroll').find().toArray();
    const gradeFees = await database.collection('gradeFees').find().toArray();
    
    return {
      timestamp: new Date().toISOString(),
      students,
      teachers,
      payments,
      attendances,
      payroll,
      gradeFees
    };
  },

  getNotifications: async (): Promise<any[]> => {
    const database = await getDb();
    return database.collection('notifications').find().sort({ timestamp: -1 }).toArray();
  },

  addNotification: async (type: string, senderName: string, message: string): Promise<any> => {
    const database = await getDb();
    const newNotif = {
      id: `notif-${Date.now()}`,
      type,
      senderName,
      message,
      timestamp: new Date().toISOString(),
      status: 'unread'
    };
    await database.collection('notifications').insertOne(newNotif);
    return newNotif;
  },

  markNotificationsRead: async (): Promise<boolean> => {
    const database = await getDb();
    const result = await database.collection('notifications').updateMany(
      { status: 'unread' },
      { $set: { status: 'read' } }
    );
    return result.acknowledged;
  },

  getOLRevisionSubjectFees: async (): Promise<{ [subj: string]: number }> => {
    const database = await getDb();
    const doc = await database.collection('settings').findOne({ id: 'ol_revision_subject_fees' });
    return doc ? doc.value : {};
  },

  updateOLRevisionSubjectFees: async (subjectFees: { [subj: string]: number }): Promise<boolean> => {
    const database = await getDb();
    const result = await database.collection('settings').updateOne(
      { id: 'ol_revision_subject_fees' },
      { $set: { value: subjectFees } },
      { upsert: true }
    );
    return result.acknowledged;
  },

  syncPendingPaymentsWithSettings: async (): Promise<void> => {
    const database = await getDb();
    
    // 1. Get all settings and active students in parallel
    const activeSystemMonth = await db.getActiveSystemMonth();
    const [gradeFees, revisionFeeSetting, revisionSubjectFeesSetting, students, existingPayments, existingAttendances] = await Promise.all([
      database.collection<GradeFeeSetting>('gradeFees').find().toArray(),
      database.collection('settings').findOne({ id: 'ol_revision_fee' }),
      database.collection('settings').findOne({ id: 'ol_revision_subject_fees' }),
      database.collection<Student>('students').find({ status: 'Active' }).toArray(),
      database.collection<Payment>('payments').find({ month: activeSystemMonth }).toArray(),
      database.collection<Attendance>('attendances').find({ month: activeSystemMonth }).toArray()
    ]);

    const defaultRevisionFee = revisionFeeSetting ? revisionFeeSetting.value : 800;
    const revisionSubjectFees = revisionSubjectFeesSetting ? revisionSubjectFeesSetting.value : {};

    // Index existing payments and attendances in memory
    const paymentsMap = new Map<string, Payment>();
    for (const p of existingPayments) {
      paymentsMap.set(p.id, p);
    }

    const attendanceMap = new Map<string, Attendance>();
    for (const a of existingAttendances) {
      const type = a.classType || 'Theory';
      attendanceMap.set(`${a.studentId}_${a.subject.toLowerCase()}_${type}`, a);
    }

    const paymentBulkOps: any[] = [];

    // 2. Reconcile in memory
    for (const student of students) {
      const studentFeeConfig = gradeFees.find(gf => gf.grade === student.grade);
      const standardFee = studentFeeConfig ? studentFeeConfig.fee : 1000;

      for (const subj of student.subjects) {
        const isNormal = !student.normalSubjects || student.normalSubjects.includes(subj);
        const isRevision = student.grade === 11 && student.revisionSubjects && student.revisionSubjects.includes(subj);

        // A. Theory payments
        if (isNormal) {
          const pIdTheory = `pay-${student.id}-${subj}-Theory-${activeSystemMonth}`;
          const existing = paymentsMap.get(pIdTheory);
          if (existing) {
            if (existing.status !== 'Paid' && existing.amount !== standardFee) {
              paymentBulkOps.push({
                updateOne: {
                  filter: { id: pIdTheory },
                  update: { $set: { amount: standardFee } }
                }
              });
            }
          } else {
            paymentBulkOps.push({
              insertOne: {
                document: {
                  id: pIdTheory,
                  studentId: student.id,
                  studentName: student.name,
                  subject: subj,
                  classType: 'Theory',
                  amount: standardFee,
                  month: activeSystemMonth,
                  dueDate: `${activeSystemMonth}-10`,
                  paidDate: null,
                  status: 'Pending'
                }
              }
            });
          }
        }

        // B. Revision payments
        if (isRevision) {
          const pIdRevision = `pay-${student.id}-${subj}-Revision-${activeSystemMonth}`;
          const existing = paymentsMap.get(pIdRevision);
          const subjectRevisionFee = revisionSubjectFees[subj] !== undefined ? revisionSubjectFees[subj] : defaultRevisionFee;
          if (existing) {
            if (existing.status !== 'Paid' && existing.amount !== subjectRevisionFee) {
              paymentBulkOps.push({
                updateOne: {
                  filter: { id: pIdRevision },
                  update: { $set: { amount: subjectRevisionFee } }
                }
              });
            }
          } else {
            paymentBulkOps.push({
              insertOne: {
                document: {
                  id: pIdRevision,
                  studentId: student.id,
                  studentName: student.name,
                  subject: subj,
                  classType: 'Revision',
                  amount: subjectRevisionFee,
                  month: activeSystemMonth,
                  dueDate: `${activeSystemMonth}-10`,
                  paidDate: null,
                  status: 'Pending'
                }
              }
            });
          }
        }

        // C. Attendance reconciliation for payments
        const typesToCheck: ('Theory' | 'Revision')[] = [];
        if (isNormal) typesToCheck.push('Theory');
        if (isRevision) typesToCheck.push('Revision');

        for (const type of typesToCheck) {
          const pId = `pay-${student.id}-${subj}-${type}-${activeSystemMonth}`;
          const payDoc = paymentsMap.get(pId);
          if (!payDoc || payDoc.status === 'Paid' || payDoc.paidDate) continue;

          const attDoc = attendanceMap.get(`${student.id}_${subj.toLowerCase()}_${type}`);
          const totalAttended = attDoc && attDoc.weeks ? attDoc.weeks.filter(Boolean).length : 0;

          if (totalAttended >= 2 && payDoc.status === 'Waived') {
            paymentBulkOps.push({
              updateOne: {
                filter: { id: pId },
                update: { $set: { status: 'Pending' } }
              }
            });
          } else if (totalAttended < 2 && payDoc.status === 'Pending') {
            paymentBulkOps.push({
              updateOne: {
                filter: { id: pId },
                update: { $set: { status: 'Waived' } }
              }
            });
          }
        }
      }
    }

    if (paymentBulkOps.length > 0) {
      await database.collection('payments').bulkWrite(paymentBulkOps);
    }
  },

  getActiveSystemMonth: async (): Promise<string> => {
    const database = await getDb();
    const doc = await database.collection('settings').findOne({ id: 'active_system_month' });
    return doc ? doc.value : '2026-08';
  },

  updateActiveSystemMonth: async (month: string): Promise<boolean> => {
    const database = await getDb();
    const result = await database.collection('settings').updateOne(
      { id: 'active_system_month' },
      { $set: { value: month } },
      { upsert: true }
    );
    return result.acknowledged;
  }
};
