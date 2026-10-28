'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Settings, 
  Lock, 
  User, 
  Save, 
  DollarSign, 
  Key, 
  ShieldCheck, 
  Database, 
  HardDrive, 
  RefreshCw, 
  AlertTriangle, 
  Download, 
  CloudLightning,
  ShieldAlert,
  Link,
  Trash2
} from 'lucide-react';


export default function SettingsPage() {
  const router = useRouter();
  const [role, setRole] = useState<string>('admin');
  const [teacherId, setTeacherId] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Admin settings fields
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminDriveLink, setAdminDriveLink] = useState('');
  const [gradeFees, setGradeFees] = useState<{ grade: number; fee: number }[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newGradeVal, setNewGradeVal] = useState('');
  const [newGradeFeeVal, setNewGradeFeeVal] = useState('');
  const [olRevisionFee, setOlRevisionFee] = useState(800);
  const [tempOLRevisionFee, setTempOLRevisionFee] = useState(800);
  const [revisionEnabledSubjects, setRevisionEnabledSubjects] = useState<string[]>([]);
  const [olRevisionSubjectFees, setOlRevisionSubjectFees] = useState<{ [subj: string]: number }>({});
  const [tempOlRevisionSubjectFees, setTempOlRevisionSubjectFees] = useState<{ [subj: string]: number }>({});

  // Teacher settings fields
  const [teacherUsername, setTeacherUsername] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherDetails, setTeacherDetails] = useState<any>(null);

  // Storage and simulation states
  const [storageUsed, setStorageUsed] = useState(12 * 1024 * 1024); // 12 MB default mock
  const [storageLimit, setStorageLimit] = useState(512 * 1024 * 1024); // 512 MB default
  const [isStorageFull, setIsStorageFull] = useState(false);
  const [simulateStorageFull, setSimulateStorageFull] = useState(false);

  // Google Drive backup simulation states
  const [driveBackingUp, setDriveBackingUp] = useState(false);
  const [driveProgress, setDriveProgress] = useState(0);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Fetch storage stats
  const fetchStorageStatus = async () => {
    try {
      const res = await fetch('/api/settings/storage');
      if (res.ok) {
        const data = await res.json();
        setStorageUsed(data.usedSize);
        setStorageLimit(data.limitSize);
        setIsStorageFull(data.isFull);
      }
    } catch (e) {
      console.error('Error fetching storage stats:', e);
    }
  };

  useEffect(() => {
    const auth = localStorage.getItem('winturn_auth');
    const userRole = localStorage.getItem('winturn_role');
    const tId = localStorage.getItem('winturn_teacher_id');

    if (auth !== 'true') {
      router.push('/login');
      return;
    }

    setRole(userRole || 'admin');
    if (tId) setTeacherId(tId);

    const loadSettings = async () => {
      try {
        setLoading(true);
        if (userRole === 'admin') {
          // Fetch Admin credentials
          const resCreds = await fetch('/api/settings/admin');
          if (resCreds.ok) {
            const dataCreds = await resCreds.json();
            setAdminUsername(dataCreds.username);
            setAdminPassword(dataCreds.password);
            setAdminDriveLink(dataCreds.googleDriveLink || '');
          }

          // Fetch Tuition settings
          const resFees = await fetch('/api/settings');
          if (resFees.ok) {
            const dataFees = await resFees.json();
            setGradeFees(dataFees.gradeFees || []);
            setSubjects(dataFees.subjects || []);
            if (dataFees.olRevisionFee !== undefined) {
              setOlRevisionFee(dataFees.olRevisionFee);
              setTempOLRevisionFee(dataFees.olRevisionFee);
            }
            if (dataFees.revisionEnabledSubjects !== undefined) {
              setRevisionEnabledSubjects(dataFees.revisionEnabledSubjects);
            }
            if (dataFees.olRevisionSubjectFees !== undefined) {
              setOlRevisionSubjectFees(dataFees.olRevisionSubjectFees || {});
              setTempOlRevisionSubjectFees(dataFees.olRevisionSubjectFees || {});
            }
          }
        } else if (userRole === 'teacher' && tId) {
          // Fetch this teacher details
          const resTeach = await fetch('/api/teachers');
          if (resTeach.ok) {
            const dataTeach = await resTeach.json();
            const current = (dataTeach.teachers || []).find((t: any) => t.id === tId);
            if (current) {
              setTeacherDetails(current);
              setTeacherUsername(current.username);
              setTeacherPassword(current.password);
            }
          }
        }

        // Fetch storage statistics
        await fetchStorageStatus();
      } catch (err) {
        console.error('Error loading settings page:', err);
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, [router]);

  // Handle Admin Credentials save
  const handleSaveAdminCreds = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    
    if (!adminUsername || !adminPassword) {
      setError('Admin Username and Password cannot be blank.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/settings/admin', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: adminUsername, 
          password: adminPassword, 
          googleDriveLink: adminDriveLink
        })
      });

      if (res.ok) {
        setMessage('Admin credentials and sync settings updated successfully.');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to update credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'Error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Teacher Credentials save
  const handleSaveTeacherCreds = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!teacherUsername || !teacherPassword) {
      setError('Username and Password cannot be blank.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`/api/teachers?id=${teacherId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: teacherUsername, 
          password: teacherPassword
        })
      });

      if (res.ok) {
        setMessage('Your credentials updated successfully.');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to update credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'Error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Operations: Add Subject
  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'addSubject', name: newSubjectName.trim() })
      });
      if (res.ok) {
        const newSub = await res.json();
        setSubjects(prev => [...prev, newSub]);
        setNewSubjectName('');
        setMessage(`Subject "${newSub.name}" added successfully.`);
      } else {
        const err = await res.json();
        setError(err.error || 'Failed to add subject.');
      }
    } catch (err: any) {
      setError(err.message || 'Connection error.');
    }
  };

  // Operations: Delete Subject
  const handleDeleteSubject = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete the subject "${name}"?`)) return;
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'deleteSubject', id })
      });
      if (res.ok) {
        setSubjects(prev => prev.filter(s => s.id !== id));
        setMessage(`Subject "${name}" deleted successfully.`);
      } else {
        const err = await res.json();
        setError(err.error || 'Failed to delete subject.');
      }
    } catch (err: any) {
      setError(err.message || 'Connection error.');
    }
  };

  // Operations: Add Grade
  const handleAddGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    const gradeNum = Number(newGradeVal);
    const feeVal = Number(newGradeFeeVal);
    if (!newGradeVal || isNaN(gradeNum) || !newGradeFeeVal || isNaN(feeVal)) {
      alert('Please enter valid grade level and fee amount.');
      return;
    }
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'addGrade', grade: gradeNum, fee: feeVal })
      });
      if (res.ok) {
        const newGrade = await res.json();
        setGradeFees(prev => [...prev, newGrade].sort((a, b) => a.grade - b.grade));
        setNewGradeVal('');
        setNewGradeFeeVal('');
        setMessage(`Grade ${gradeNum} added successfully with default fee RS. ${feeVal.toLocaleString()}.00`);
      } else {
        const err = await res.json();
        setError(err.error || 'Failed to add grade.');
      }
    } catch (err: any) {
      setError(err.message || 'Connection error.');
    }
  };

  // Operations: Delete Grade
  const handleDeleteGrade = async (grade: number) => {
    if (!confirm(`Are you sure you want to delete Grade ${grade}?`)) return;
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'deleteGrade', grade })
      });
      if (res.ok) {
        setGradeFees(prev => prev.filter(gf => gf.grade !== grade));
        setMessage(`Grade ${grade} deleted successfully.`);
      } else {
        const err = await res.json();
        setError(err.error || 'Failed to delete grade.');
      }
    } catch (err: any) {
      setError(err.message || 'Connection error.');
    }
  };

  // Operations: Update OL Revision Fee
  const handleUpdateOLRevisionFee = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'updateOLRevisionFee', fee: tempOLRevisionFee })
      });
      if (res.ok) {
        setOlRevisionFee(tempOLRevisionFee);
        setMessage(`OL Revision class fee successfully updated to RS. ${tempOLRevisionFee.toLocaleString()}.00`);
      } else {
        const err = await res.json();
        setError(err.error || 'Failed to update OL Revision fee.');
      }
    } catch (err: any) {
      setError(err.message || 'Connection error.');
    }
  };

  // Operations: Toggle OL Revision offering for a subject
  const handleToggleRevisionOffering = async (subjName: string) => {
    let updatedList = [];
    if (revisionEnabledSubjects.includes(subjName)) {
      updatedList = revisionEnabledSubjects.filter(s => s !== subjName);
    } else {
      updatedList = [...revisionEnabledSubjects, subjName];
    }
    
    // Optimistically update frontend state
    setRevisionEnabledSubjects(updatedList);
    
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'updateRevisionEnabledSubjects', subjects: updatedList })
      });
      if (!res.ok) {
        alert('Failed to update revision offering status in database.');
        // Rollback state
        setRevisionEnabledSubjects(revisionEnabledSubjects);
      }
    } catch (err) {
      console.error('Error updating revision offering:', err);
      setRevisionEnabledSubjects(revisionEnabledSubjects);
    }
  };

  // Operations: Update Revision Fee for a specific subject
  const handleUpdateSubjectRevisionFee = async (subjectName: string, feeVal: number) => {
    setMessage('');
    setError('');
    const updatedFees = { ...olRevisionSubjectFees, [subjectName]: feeVal };
    
    // Optimistic update
    setOlRevisionSubjectFees(updatedFees);
    
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'updateOLRevisionSubjectFees', subjectFees: updatedFees })
      });
      if (res.ok) {
        setMessage(`Revision fee for "${subjectName}" updated to RS. ${feeVal.toLocaleString()}.00 successfully.`);
      } else {
        const err = await res.json();
        setError(err.error || 'Failed to update subject revision fee.');
        // Rollback
        setOlRevisionSubjectFees(olRevisionSubjectFees);
      }
    } catch (err: any) {
      setError(err.message || 'Connection error.');
      // Rollback
      setOlRevisionSubjectFees(olRevisionSubjectFees);
    }
  };

  // Handle Tuition fee change
  const handleUpdateGradeFee = async (grade: number, fee: number) => {
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade, fee })
      });

      if (res.ok) {
        setGradeFees(prev => prev.map(gf => gf.grade === grade ? { ...gf, fee } : gf));
        setMessage(`Grade ${grade} fee updated to RS. ${fee.toLocaleString()}.00 successfully.`);
      } else {
        setError('Failed to update tuition fee.');
      }
    } catch (err) {
      setError('Connection failed.');
    }
  };

  // Handle Export local CSV backup file
  const handleExportBackup = async () => {
    try {
      setMessage('');
      setError('');
      setLoading(true);
      const res = await fetch('/api/settings/backup?format=csv');
      if (!res.ok) throw new Error('Database backup export failed.');
      const csvText = await res.text();
      
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `winturn_backup_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      
      setMessage('Database CSV backup file downloaded successfully.');
    } catch (err: any) {
      setError(err.message || 'Backup failed.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Google Drive assisted backup (Admin Only)
  const handleBackupToDrive = async () => {
    const finalFolderUrl = adminDriveLink.trim() || 'https://drive.google.com';
    const fileName = `winturn_backup_${new Date().toISOString().split('T')[0]}.csv`;

    try {
      setMessage('');
      setError('');
      setDriveBackingUp(true);
      setDriveProgress(0);
      
      const res = await fetch('/api/settings/backup?format=csv');
      if (!res.ok) throw new Error('Could not pull backup logs.');
      const csvText = await res.text();

      setDriveProgress(50);

      // Download the file locally
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);

      setDriveProgress(100);

      alert('Click OK to open Drive');
      window.open(finalFolderUrl, '_blank');
    } catch (err: any) {
      setError('Google Drive sync failed: ' + err.message);
      alert('Google Drive sync failed: ' + err.message);
    } finally {
      setDriveBackingUp(false);
    }
  };

  // Handle simulate full storage toggle
  const handleSimulateStorageToggle = async (checked: boolean) => {
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/settings/storage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ simulateFull: checked })
      });
      if (res.ok) {
        setSimulateStorageFull(checked);
        await fetchStorageStatus();
        setMessage(checked ? 'MongoDB Storage Full state simulated.' : 'Storage simulation disabled.');
      } else {
        setError('Failed to update storage simulation state.');
      }
    } catch (e) {
      setError('Connection failed.');
    }
  };

  // Handle Purge/Clean monthly logs
  const handleCleanDatabase = async () => {
    if (!isStorageFull) {
      alert('Purge operation is locked. It only activates when MongoDB storage is full.');
      return;
    }

    const firstCheck = confirm('⚠️ WARNING: You are cleaning all monthly transaction logs, attendance lists, and payroll clearance slips.\n\nStudent Profiles and Teacher Accounts will NOT be deleted.\n\nDid you download a backup CSV file first?');
    if (!firstCheck) return;

    const confirmPurge = prompt('Please type "PURGE" to clear the database:');
    if (confirmPurge !== 'PURGE') {
      alert('Purge operation aborted.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/settings/storage', { method: 'DELETE' });
      if (res.ok) {
        const result = await res.json();
        setMessage(`Purged database successfully! Cleared: ${result.purged.deletedPayments} payments, ${result.purged.deletedAttendances} attendance logs, and ${result.purged.deletedPayroll} payroll slips.`);
        await fetchStorageStatus();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to clear database logs.');
      }
    } catch (err) {
      setError('Purge request failed.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats percentage
  const usedPercentage = Math.min(100, Math.round((storageUsed / storageLimit) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Header Title */}
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={24} style={{ color: 'var(--color-primary)' }} />
            Settings Portal
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Configure account credentials and system preferences.
          </p>
        </div>

        {/* Global Notifications / Error messages */}
        {message && (
          <div style={{ padding: '0.75rem 1rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '10px', color: '#6ee7b7', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={16} />
            <span>{message}</span>
          </div>
        )}
        {error && (
          <div style={{ padding: '0.75rem 1rem', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '10px', color: '#fca5a5', fontSize: '0.8rem' }}>
            <span>{error}</span>
          </div>
        )}

        <div className="responsive-grid-2">

          {/* CARD 1: ACCOUNT LOGIN CREDENTIALS */}
          <div className="glass-card" style={{ minWidth: 0, width: '100%' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Key size={18} style={{ color: 'var(--color-accent)' }} />
              Login Credentials
            </h3>

            {role === 'admin' ? (
              <form onSubmit={handleSaveAdminCreds} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label>Admin Login Email</label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      required
                      style={{ paddingLeft: '2.5rem' }}
                      value={adminUsername}
                      onChange={(e) => setAdminUsername(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label>Admin Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="password"
                      required
                      style={{ paddingLeft: '2.5rem' }}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label>Google Drive Backup Folder URL</label>
                  <div style={{ position: 'relative' }}>
                    <Link size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      placeholder="https://drive.google.com/drive/folders/..."
                      style={{ paddingLeft: '2.5rem' }}
                      value={adminDriveLink}
                      onChange={(e) => setAdminDriveLink(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '0.5rem' }} disabled={loading}>
                  <Save size={16} />
                  Update Admin Profile
                </button>
              </form>
            ) : (
              <form onSubmit={handleSaveTeacherCreds} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label>Teacher Username</label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      required
                      style={{ paddingLeft: '2.5rem' }}
                      value={teacherUsername}
                      onChange={(e) => setTeacherUsername(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label>Portal Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="password"
                      required
                      style={{ paddingLeft: '2.5rem' }}
                      value={teacherPassword}
                      onChange={(e) => setTeacherPassword(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '0.5rem' }} disabled={loading}>
                  <Save size={16} />
                  Update Teacher Profile
                </button>
              </form>
            )}
          </div>

          {/* CARD 2: OPERATIONS CONTROL CENTER (ADMIN ONLY) OR TEACHER PROFILE SUMMARY (TEACHER ONLY) */}
          {role === 'admin' ? (
            <div className="glass-card" style={{ minWidth: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Settings size={18} style={{ color: 'var(--color-primary-light)' }} />
                Operations Control Center
              </h3>

              {/* Dynamic Subjects Control */}
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem' }}>Dynamic Institute Subjects</h4>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                  Add or delete course subjects. Updates dynamically cascade to all teacher and student enrollment cards.
                </p>

                {/* List of Subjects */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '10px' }}>
                  {subjects.length === 0 ? (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No subjects configured.</span>
                  ) : (
                    subjects.map((sub) => (
                      <span
                        key={sub.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontSize: '0.72rem',
                          background: 'rgba(99, 102, 241, 0.08)',
                          border: '1px solid rgba(99, 102, 241, 0.2)',
                          color: 'var(--color-primary-light)',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '6px'
                        }}
                      >
                        {sub.name}
                        <button
                          type="button"
                          onClick={() => handleDeleteSubject(sub.id, sub.name)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--color-danger)',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: 0
                          }}
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Add Subject Inline Form */}
                <form onSubmit={handleAddSubject} style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="e.g. Biology"
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    style={{ flex: 1, padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                  />
                  <button type="submit" className="btn btn-primary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                    + Add Subject
                  </button>
                </form>
              </div>

              {/* Dynamic Grades Control */}
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem' }}>Grade Class levels & Monthly Fees</h4>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                  Configure active grade classes and their default billing fees.
                </p>

                {/* List of Grade Fees */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.85rem' }}>
                  {gradeFees.map((gf) => (
                    <div
                      key={gf.grade}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.5rem 0.75rem',
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '8px',
                        gap: '0.5rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button
                          type="button"
                          onClick={() => handleDeleteGrade(gf.grade)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--color-danger)',
                            cursor: 'pointer',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center'
                          }}
                          title="Delete Grade Class"
                        >
                          <Trash2 size={14} />
                        </button>
                        <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>Grade {gf.grade}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>RS.</span>
                        <input
                          type="number"
                          style={{ width: '80px', padding: '0.25rem 0.5rem', fontSize: '0.78rem', textAlign: 'right' }}
                          value={gf.fee}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setGradeFees(prev => prev.map(item => item.grade === gf.grade ? { ...item, fee: val } : item));
                          }}
                        />
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
                          onClick={() => handleUpdateGradeFee(gf.grade, gf.fee)}
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Grade Form */}
                <form onSubmit={handleAddGrade} style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  <input
                    type="number"
                    placeholder="Grade Level"
                    value={newGradeVal}
                    onChange={(e) => setNewGradeVal(e.target.value)}
                    style={{ flex: 1, minWidth: '100px', padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                  />
                  <input
                    type="number"
                    placeholder="Fee (RS.)"
                    value={newGradeFeeVal}
                    onChange={(e) => setNewGradeFeeVal(e.target.value)}
                    style={{ flex: 1, minWidth: '100px', padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                  />
                  <button type="submit" className="btn btn-primary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                    + Add Grade
                  </button>
                </form>
              </div>

              {/* Dynamic OL Revision Fee Control */}
              <div style={{ borderTop: '1px dashed var(--glass-border)', paddingTop: '1.25rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem' }}>Special Revision Class Tuition Rate</h4>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                  Define flat monthly tuition fee for any class marked as Ordinary Level (OL) Revision.
                </p>

                <form onSubmit={handleUpdateOLRevisionFee} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Default:</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>RS.</span>
                  <input
                    type="number"
                    style={{ width: '120px', padding: '0.35rem 0.5rem', fontSize: '0.85rem' }}
                    value={tempOLRevisionFee}
                    onChange={(e) => setTempOLRevisionFee(Number(e.target.value))}
                  />
                  <button type="submit" className="btn btn-primary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                    Save Default Fee
                  </button>
                </form>

                {/* Subject-specific Revision Fees */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Override Fee by Subject:</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'rgba(255,255,255,0.01)', padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
                    {subjects.map((sub) => {
                      const currentFee = olRevisionSubjectFees[sub.name] !== undefined ? olRevisionSubjectFees[sub.name] : olRevisionFee;
                      return (
                        <div key={sub.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.02)', paddingBottom: '0.35rem' }}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{sub.name}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>RS.</span>
                            <input
                              type="number"
                              style={{ width: '80px', padding: '0.25rem 0.5rem', fontSize: '0.78rem', textAlign: 'right' }}
                              value={tempOlRevisionSubjectFees[sub.name] !== undefined ? tempOlRevisionSubjectFees[sub.name] : currentFee}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setTempOlRevisionSubjectFees(prev => ({ ...prev, [sub.name]: val }));
                              }}
                            />
                            <button
                              className="btn btn-secondary"
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
                              onClick={() => handleUpdateSubjectRevisionFee(sub.name, tempOlRevisionSubjectFees[sub.name] !== undefined ? tempOlRevisionSubjectFees[sub.name] : currentFee)}
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Dynamic OL Revision Subjects Selection Checklist */}
              <div style={{ borderTop: '1px dashed var(--glass-border)', paddingTop: '1.25rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem' }}>OL Revision Offerings checklist</h4>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                  Define which dynamic subjects are offered as Ordinary Level (OL) Revision classes.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.5rem', background: 'rgba(15,15,30,0.6)', padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
                  {subjects.map((sub) => {
                    const isChecked = revisionEnabledSubjects.includes(sub.name);
                    return (
                      <label key={sub.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textTransform: 'none', cursor: 'pointer', marginBottom: 0 }}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleRevisionOffering(sub.name)}
                          style={{ width: '14px', height: '14px', cursor: 'pointer' }}
                        />
                        <span style={{ fontSize: '0.78rem', fontWeight: isChecked ? 700 : 500 }}>{sub.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card" style={{ minWidth: 0, width: '100%' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={18} style={{ color: 'var(--color-success)' }} />
                Teacher Profile
              </h3>
              {teacherDetails && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.85rem' }}>
                  <div style={{ padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', borderRadius: '10px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Full Name</span>
                    <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: '0.15rem' }}>{teacherDetails.name}</div>
                  </div>
                  <div style={{ padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', borderRadius: '10px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Subject Expertise</span>
                    <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: '0.15rem', color: 'var(--color-primary-light)' }}>{teacherDetails.subject}</div>
                  </div>
                  <div style={{ padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', borderRadius: '10px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Assigned Classes</span>
                    <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: '0.15rem' }}>
                      {teacherDetails.grades.map((g: any) => `Grade ${g}`).join(', ')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* SECOND ROW: STORAGE OPTIMIZER & BACKUP DRIVES */}
        <div className="responsive-grid-2">
          
          {/* BACKUP MANAGER */}
          <div className="glass-card" style={{ minWidth: 0, width: '100%' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <HardDrive size={18} style={{ color: 'var(--color-primary-light)' }} />
              Cloud Backup & Archives
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              {role === 'admin' 
                ? 'Back up your payments ledger, student rosters, and teacher payroll logs.' 
                : 'Download backup of your grade student registers and logs if needed.'
              }
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              {role === 'admin' ? (
                <>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}
                    onClick={handleExportBackup}
                    disabled={loading || driveBackingUp}
                  >
                    <Download size={16} />
                    Export Monthly Backup (.csv)
                  </button>

                  <button 
                    type="button" 
                    className="btn btn-primary" 
                    style={{ 
                      width: '100%', 
                      display: 'flex', 
                      justifyContent: 'center', 
                      gap: '0.5rem',
                      background: 'linear-gradient(135deg, #4285F4 0%, #34A853 100%)', 
                      border: 'none',
                      boxShadow: '0 4px 12px rgba(66, 133, 244, 0.3)'
                    }}
                    onClick={handleBackupToDrive}
                    disabled={loading || driveBackingUp}
                  >
                    <CloudLightning size={16} />
                    {driveBackingUp ? 'Downloading Backup...' : 'Sync Backup to Google Drive'}
                  </button>

                  <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(66, 133, 244, 0.05)', padding: '0.75rem', borderRadius: '10px', border: '1px solid rgba(66, 133, 244, 0.15)', fontSize: '0.75rem' }}>
                    <Info size={16} style={{ color: '#4285F4', flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      <strong>Drive Sync:</strong> Save folder URL above to sync manually via drag-and-drop. Clicking Sync generates a CSV backup and opens the link in a new tab.
                    </span>
                  </div>
                </>
              ) : (
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}
                  onClick={handleExportBackup}
                  disabled={loading}
                >
                  <Download size={16} />
                  Export Backup if needed
                </button>
              )}

            </div>
          </div>

          {/* STORAGE OPTIMIZER (ADMIN ONLY) */}
          {role === 'admin' && (
            <div className="glass-card" style={{ minWidth: 0, width: '100%' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Database size={18} style={{ color: 'var(--color-danger)' }} />
                Database Storage Manager
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Stats Bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                    <span>MongoDB Atlas Storage Used</span>
                    <span style={{ color: isStorageFull ? 'var(--color-danger)' : 'var(--color-success)' }}>
                      {usedPercentage}% ({Math.round(storageUsed / 1024 / 1024)} MB / 512 MB)
                    </span>
                  </div>
                  <div style={{ width: '100%', background: 'rgba(255,255,255,0.05)', height: '12px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                    <div style={{ 
                      width: `${usedPercentage}%`, 
                      height: '100%', 
                      background: isStorageFull ? 'linear-gradient(90deg, #ef4444 0%, #b91c1c 100%)' : 'linear-gradient(90deg, #6366f1 0%, #10b981 100%)',
                      borderRadius: '6px'
                    }} />
                  </div>
                </div>

                {/* Simulation toggle */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', borderRadius: '10px' }}>
                  <div>
                    <strong style={{ fontSize: '0.85rem' }}>Simulate Storage Full</strong>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Force database full alert to test notifications & cleaning options.</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={simulateStorageFull}
                    onChange={(e) => handleSimulateStorageToggle(e.target.checked)}
                    style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                  />
                </div>

                {/* Purge button */}
                <div>
                  <button 
                    type="button"
                    className="btn btn-danger"
                    style={{ 
                      width: '100%', 
                      display: 'flex', 
                      justifyContent: 'center', 
                      gap: '0.5rem',
                      opacity: isStorageFull ? 1 : 0.45,
                      cursor: isStorageFull ? 'pointer' : 'not-allowed'
                    }}
                    onClick={handleCleanDatabase}
                    disabled={loading || !isStorageFull}
                  >
                    <ShieldAlert size={16} />
                    Purge Monthly Logs (Clean DB)
                  </button>
                  {!isStorageFull && (
                    <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.35rem' }}>
                      *This option is locked and activates automatically only when storage exceeds 90% or simulation is active.
                    </p>
                  )}
                </div>

              </div>
            </div>
          )}

        </div>

      </div>
  );
}

// Simple Info icon replacement since we didn't import it
function Info({ size = 16, style = {} }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      style={style}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}
