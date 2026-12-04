import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HomeIcon, UsersIcon, CalendarIcon, ActivityIcon, MenuIcon } from '../ui/Icons';
import ThemeToggle from '../ui/ThemeToggle';
import { clsx } from 'clsx';

export default function RailNav() {
  const [expanded, setExpanded] = useState(false);
  const { user } = useAuth();
  
  const navItems = {
    ADMIN: [
      { to: '/admin', label: 'Dashboard', icon: HomeIcon },
      { to: '/admin/patients', label: 'Patients', icon: UsersIcon },
      { to: '/admin/doctors', label: 'Doctors', icon: UsersIcon },
      { to: '/admin/departments', label: 'Departments', icon: ActivityIcon },
      { to: '/admin/appointments', label: 'Appointments', icon: CalendarIcon },
    ],
    DOCTOR: [
      { to: '/doctor', label: 'Dashboard', icon: HomeIcon },
      { to: '/doctor/availability', label: 'My Availability', icon: CalendarIcon },
      { to: '/doctor/patients', label: 'My Patients', icon: UsersIcon },
    ],
    PATIENT: [
      { to: '/patient', label: 'Dashboard', icon: HomeIcon },
      { to: '/patient/profile', label: 'My Profile', icon: UsersIcon },
      { to: '/patient/book', label: 'Book Appointment', icon: CalendarIcon },
      { to: '/patient/appointments', label: 'My Appointments', icon: CalendarIcon },
      { to: '/patient/history', label: 'Medical History', icon: ActivityIcon },
    ]
  };

  const roleName = user?.roles?.[0]?.name;
  const roleKey = roleName ? roleName.replace('ROLE_', '') : null;
  const links = roleKey ? navItems[roleKey] : [];

  return (
    <nav className={clsx(
      "h-full bg-surface border-r border-default flex flex-col transition-all duration-300 z-10",
      expanded ? "w-[240px]" : "w-[64px]"
    )}>
      <div className="flex items-center h-16 px-4 border-b border-default shrink-0">
        <button onClick={() => setExpanded(!expanded)} className="p-2 -ml-2 rounded hover:bg-surface-hover text-slate">
          <MenuIcon className="w-5 h-5" />
        </button>
        {expanded && (
          <span className="ml-3 font-display font-bold text-base text-ink whitespace-nowrap overflow-hidden tracking-tight">
            AI Hospital System
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-2 px-2">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/admin' || link.to === '/doctor' || link.to === '/patient'}
              className={({ isActive }) => clsx(
                "flex items-center rounded-lg transition-colors p-2 h-10",
                isActive 
                  ? "bg-surface-hover text-sage border-l-4 border-sage" 
                  : "text-slate hover:bg-surface-hover hover:text-ink border-l-4 border-transparent"
              )}
            >
              <Icon className={clsx("w-5 h-5 shrink-0", expanded && "mr-3")} />
              {expanded && (
                <span className="whitespace-nowrap font-medium text-sm">
                  {link.label}
                </span>
              )}
            </NavLink>
          )
        })}
      </div>

      <div className="p-3 border-t border-default flex flex-col items-center shrink-0">
        <div className={clsx("flex items-center w-full", expanded ? "justify-between" : "justify-center")}>
          {expanded && (
            <div className="flex items-center overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-sage flex items-center justify-center text-white text-sm font-bold shrink-0">
                {user?.username?.[0]?.toUpperCase()}
              </div>
              <span className="ml-2 text-sm font-medium truncate text-ink">
                {user?.username}
              </span>
            </div>
          )}
          {!expanded && (
            <div className="w-8 h-8 rounded-full bg-sage flex items-center justify-center text-white text-sm font-bold mb-4">
              {user?.username?.[0]?.toUpperCase()}
            </div>
          )}
          <div className={clsx(!expanded && "mt-2")}>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </nav>
  );
}
