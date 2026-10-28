'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  BrainCircuit, 
  LogOut, 
  Bell,
  Menu,
  X,
  Sun,
  Moon,
  Settings
} from 'lucide-react';
import styles from './AppLayout.module.css';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string>('admin');
  const [userName, setUserName] = useState<string>('Admin Portal');
  const [notifications, setNotifications] = useState<string[]>([]);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [mounted, setMounted] = useState<boolean>(false);
  const [isStorageFull, setIsStorageFull] = useState<boolean>(false);
  const [activeSystemMonth, setActiveSystemMonth] = useState<string>('2026-08');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Load active system month from API
  useEffect(() => {
    const fetchActiveMonth = async () => {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const data = await res.json();
          if (data.activeSystemMonth) {
            setActiveSystemMonth(data.activeSystemMonth);
          }
        }
      } catch (e) {
        console.error('Failed to fetch active month:', e);
      }
    };
    fetchActiveMonth();
  }, []);

  const formatMonthKey = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  };

  const formatMonthLabel = (d: Date) => {
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const getMonthsOptions = () => {
    const today = new Date();
    // Anchor to 2026 for the workspace duration if today is not 2026
    const targetDate = today.getFullYear() === 2026 ? today : new Date(2026, 7, 2);
    const curr = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    
    const prev = new Date(curr);
    prev.setMonth(prev.getMonth() - 1);
    
    const next = new Date(curr);
    next.setMonth(next.getMonth() + 1);
    
    return {
      prev: { key: formatMonthKey(prev), label: formatMonthLabel(prev) },
      curr: { key: formatMonthKey(curr), label: formatMonthLabel(curr) },
      next: { key: formatMonthKey(next), label: formatMonthLabel(next) }
    };
  };

  const handleToggleMonth = async (monthKey: string) => {
    setActiveSystemMonth(monthKey);
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'updateActiveSystemMonth', month: monthKey })
      });
      window.location.reload();
    } catch (e) {
      console.error('Failed to update active month:', e);
    }
  };

  // Initialize theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('winturn_theme') as 'dark' | 'light';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('winturn_theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  useEffect(() => {
    const loggedIn = localStorage.getItem('winturn_auth');
    const userRole = localStorage.getItem('winturn_role');
    const uName = localStorage.getItem('winturn_user_name') || 'Administrator';

    // Close mobile menu on route change
    setIsMobileMenuOpen(false);

    // Self-healing: if loggedIn is true but role is missing, it is a corrupt session from previous app versions.
    if (loggedIn === 'true' && !userRole) {
      localStorage.setItem('winturn_auth', 'false');
      router.push('/login');
      return;
    }

    if (loggedIn === 'false' || !loggedIn) {
      if (pathname !== '/login') {
        router.push('/login');
      }
    } else {
      setRole(userRole || 'admin');
      setUserName(uName);

      // Guard routing permissions:
      // If a teacher tries to access admin routes, redirect to teacher dashboard
      if (userRole === 'teacher' && ['/', '/students', '/teachers', '/ai-portal'].includes(pathname)) {
        router.push('/teacher-dashboard');
      }
    }
  }, [pathname, router]);

  // Load contextual alerts
  useEffect(() => {
    if (pathname !== '/login') {
      const fetchStorageAlert = async () => {
        let baseAlerts = [];
        if (role === 'admin') {
          baseAlerts = [
            "Liam Gallagher's fee payment is 3 days overdue.",
            "Ryan Reynolds's fee payment is overdue.",
            "Generative AI model predicted a 12% revenue drop risk."
          ];
          try {
            const res = await fetch('/api/settings/storage');
            if (res.ok) {
              const data = await res.json();
              setIsStorageFull(data.isFull);
              if (data.isFull) {
                baseAlerts.unshift("⚠️ ALERT: MongoDB Database storage is full (90%+)! Please back up and clear monthly logs immediately.");
              }
            }
          } catch (e) {
            console.error('Failed to load storage alert:', e);
          }
        } else {
          baseAlerts = [
            "Attendance for Grade 10 Maths (Week 2) needs marking.",
            "Attendance for Grade 8 Maths (Week 2) needs marking."
          ];
          // Teachers can also check if storage is full to warn them
          try {
            const res = await fetch('/api/settings/storage');
            if (res.ok) {
              const data = await res.json();
              setIsStorageFull(data.isFull);
            }
          } catch (e) {}
        }
        setNotifications(baseAlerts);
      };

      fetchStorageAlert();
    }
  }, [pathname, role]);

  const handleLogout = () => {
    localStorage.setItem('winturn_auth', 'false');
    localStorage.removeItem('winturn_role');
    localStorage.removeItem('winturn_user_name');
    localStorage.removeItem('winturn_teacher_id');
    router.push('/login');
  };

  if (pathname === '/login') {
    return <>{children}</>;
  }

  // Get active page title
  const getPageTitle = () => {
    switch (pathname) {
      case '/':
        return 'Overview Dashboard';
      case '/students':
        return 'Student Directory & Fees';
      case '/teachers':
        return 'Teacher Directory & Payroll';
      case '/ai-portal':
        return 'AI Predictive Analytics';
      case '/teacher-dashboard':
        return 'Teacher Portal Dashboard';
      default:
        return 'Winturn Portal';
    }
  };

  return (
    <div className={styles.layoutContainer}>
      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div 
          className={styles.drawerOverlay} 
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`${styles.sidebar} ${isMobileMenuOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.logoArea}>
          <img 
            src="/LOGO.png" 
            alt="Winturn Logo" 
            className={styles.logoImg}
          />
          
          
          {/* Close button for mobile menu drawer */}
          <button 
            className={styles.closeSidebarBtn} 
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className={styles.navLinks}>
          {role === 'admin' ? (
            <>
              <Link 
                href="/" 
                className={`${styles.navLink} ${pathname === '/' ? styles.activeNavLink : ''}`}
              >
                <LayoutDashboard size={20} />
                Dashboard
              </Link>

              <Link 
                href="/students" 
                className={`${styles.navLink} ${pathname === '/students' ? styles.activeNavLink : ''}`}
              >
                <Users size={20} />
                Students & Fees
              </Link>

              <Link 
                href="/teachers" 
                className={`${styles.navLink} ${pathname === '/teachers' ? styles.activeNavLink : ''}`}
              >
                <Briefcase size={20} />
                Teachers & Payroll
              </Link>

              <Link 
                href="/ai-portal" 
                className={`${styles.navLink} ${pathname === '/ai-portal' ? styles.activeNavLink : ''}`}
              >
                <BrainCircuit size={20} />
                AI Analysis Portal
              </Link>

              <Link 
                href="/settings" 
                className={`${styles.navLink} ${pathname === '/settings' ? styles.activeNavLink : ''}`}
              >
                <Settings size={20} />
                Settings
              </Link>
            </>
          ) : (
            <>
              <Link 
                href="/teacher-dashboard" 
                className={`${styles.navLink} ${pathname === '/teacher-dashboard' ? styles.activeNavLink : ''}`}
              >
                <LayoutDashboard size={20} />
                My Classes
              </Link>

              <Link 
                href="/settings" 
                className={`${styles.navLink} ${pathname === '/settings' ? styles.activeNavLink : ''}`}
              >
                <Settings size={20} />
                Settings
              </Link>
            </>
          )}
        </nav>

        {/* User profile footer */}
        <div className={styles.userProfile}>
          <div className={styles.userAvatar}>
            {role === 'admin' ? 'AD' : 'TR'}
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userName} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {userName}
            </span>
            <span className={styles.userRole}>
              {role === 'admin' ? 'Administrator' : 'Teacher'}
            </span>
          </div>
          <button 
            className={styles.logoutBtn} 
            onClick={handleLogout}
            title="Log Out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={styles.mainWrapper}>
        <header className={styles.topBar}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button 
              className={styles.mobileMenuToggle}
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={22} />
            </button>
            <h1 className={styles.topBarTitle}>{getPageTitle()}</h1>
          </div>
          
          <div className={styles.topBarActions}>
            {/* Active System Month Dropdown Selector */}
            <div>
              <select
                value={activeSystemMonth}
                onChange={(e) => handleToggleMonth(e.target.value)}
                className={styles.monthSelectDropdown}
              >
                {[
                  { key: '2026-01', label: 'January 2026' },
                  { key: '2026-02', label: 'February 2026' },
                  { key: '2026-03', label: 'March 2026' },
                  { key: '2026-04', label: 'April 2026' },
                  { key: '2026-05', label: 'May 2026' },
                  { key: '2026-06', label: 'June 2026' },
                  { key: '2026-07', label: 'July 2026' },
                  { key: '2026-08', label: 'August 2026' },
                  { key: '2026-09', label: 'September 2026' },
                  { key: '2026-10', label: 'October 2026' },
                  { key: '2026-11', label: 'November 2026' },
                  { key: '2026-12', label: 'December 2026' }
                ].map(m => (
                  <option key={m.key} value={m.key} style={{ background: 'var(--bg-sidebar)', color: 'var(--text-primary)' }}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Theme Toggle Switch */}
            <button 
              className={styles.themeToggleBtn}
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle light and dark mode"
              type="button"
            >
              {mounted && theme === 'light' ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block', color: 'var(--text-primary)' }}>
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block', color: 'var(--text-primary)' }}>
                  <circle cx="12" cy="12" r="4"></circle>
                  <path d="M12 2v2"></path>
                  <path d="M12 20v2"></path>
                  <path d="m4.93 4.93 1.41 1.41"></path>
                  <path d="m17.66 17.66 1.41 1.41"></path>
                  <path d="M2 12h2"></path>
                  <path d="M20 12h2"></path>
                  <path d="m6.34 17.66-1.41 1.41"></path>
                  <path d="m19.07 4.93-1.41 1.41"></path>
                </svg>
              )}
            </button>

            {/* Notification Center (Admin Only) */}
            {role === 'admin' && (
              <div style={{ position: 'relative' }}>
                <button 
                  className="btn btn-secondary" 
                  style={{ padding: '0.6rem', borderRadius: '10px' }}
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <Bell size={18} />
                  {notifications.length > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-4px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-danger)',
                      boxShadow: '0 0 8px var(--color-danger)'
                    }} />
                  )}
                </button>

                {showNotifications && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '110%',
                    width: '320px',
                    background: 'var(--bg-sidebar)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    padding: '1rem',
                    boxShadow: 'var(--shadow-md)',
                    zIndex: 200,
                    backdropFilter: 'blur(20px)'
                  }}>
                    <h4 style={{ fontSize: '0.85rem', marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Active Notifications</span>
                      <span className="badge badge-overdue" style={{ fontSize: '0.65rem' }}>{notifications.length} Alerts</span>
                    </h4>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {notifications.map((n, idx) => (
                        <li key={idx} style={{ 
                          fontSize: '0.75rem', 
                          padding: '0.5rem', 
                          borderRadius: '6px', 
                          background: 'rgba(255,255,255,0.02)',
                          borderLeft: '3px solid var(--color-primary-light)'
                        }}>
                          {n}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {isStorageFull && (
          <div style={{
            background: 'linear-gradient(90deg, #ef4444 0%, #b91c1c 100%)',
            color: 'white',
            padding: '0.65rem 1rem',
            textAlign: 'center',
            fontSize: '0.8rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)',
            zIndex: 10
          }}>
            <span>⚠️ MongoDB Storage is full (90%+)! Please go to Settings to back up and purge monthly logs.</span>
          </div>
        )}

        <main className={styles.contentBody}>
          {children}
        </main>
      </div>
    </div>
  );
}
