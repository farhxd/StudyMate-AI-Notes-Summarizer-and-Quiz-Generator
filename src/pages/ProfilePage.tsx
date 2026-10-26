import React, { useEffect, useState } from 'react';
import {
  User as UserIcon,
  Shield,
  Mail,
  Calendar,
  Sparkles,
  Cpu,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../api/client.ts';
import { User } from '../types/client.ts';

interface ProfilePageProps {
  onNavigate: (view: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onNavigate }) => {
  const { user, logout, loginDemoStudent, loginDemoAdmin } = useAuth();
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [healthStatus, setHealthStatus] = useState<{ status: string; geminiConfigured: boolean; service: string } | null>(null);

  useEffect(() => {
    api.getHealth()
      .then((res) => setHealthStatus(res))
      .catch((err) => console.error('Health check failed:', err));

    if (user?.role === 'ADMIN') {
      api.getAdminUsers()
        .then((users) => setAdminUsers(users))
        .catch((err) => console.error('Failed to load admin users:', err));
    }
  }, [user]);

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-2xl shadow-md shadow-indigo-600/30">
            {user.fullName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {user.fullName}
              </h1>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                  user.role === 'ADMIN'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}
              >
                {user.role === 'ADMIN' ? 'Faculty Admin' : 'Student'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> {user.email}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {/* College Viva / Evaluation Quick Switcher */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span>Evaluation Demo Account Quick-Switch</span>
        </div>
        <p className="text-xs text-slate-500">
          Switch roles instantly to inspect the student quiz taking flow vs. the faculty administrative dashboard.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            onClick={loginDemoStudent}
            className={`p-3.5 rounded-2xl border text-left text-xs transition-all ${
              user.email === 'alex@college.edu'
                ? 'border-indigo-600 bg-indigo-50/70 font-bold text-indigo-950 ring-2 ring-indigo-600/20'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
            }`}
          >
            <p className="font-bold flex items-center justify-between">
              <span>Student Account: Alex Chen</span>
              {user.email === 'alex@college.edu' && (
                <span className="text-[10px] text-indigo-700 font-bold">Active</span>
              )}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">alex@college.edu • Role: USER</p>
          </button>

          <button
            onClick={loginDemoAdmin}
            className={`p-3.5 rounded-2xl border text-left text-xs transition-all ${
              user.email === 'admin@college.edu'
                ? 'border-amber-600 bg-amber-50/70 font-bold text-amber-950 ring-2 ring-amber-600/20'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
            }`}
          >
            <p className="font-bold flex items-center justify-between">
              <span>Faculty Account: Prof. Sarah Williams</span>
              {user.email === 'admin@college.edu' && (
                <span className="text-[10px] text-amber-800 font-bold">Active</span>
              )}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">admin@college.edu • Role: ADMIN</p>
          </button>
        </div>
      </div>

      {/* Admin Panel (Visible only to ADMIN role) */}
      {user.role === 'ADMIN' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Faculty Admin Panel — Registered Users ({adminUsers.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {adminUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-bold text-slate-900">{u.fullName}</td>
                    <td className="p-3 font-mono">{u.email}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* System Diagnostics Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-indigo-600" /> System Diagnostics
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Engine Status</span>
            <p className="font-bold text-emerald-700 mt-0.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> {healthStatus?.status || 'ONLINE'}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase">AI Provider</span>
            <p className="font-bold text-indigo-700 mt-0.5">Gemini 3.8 Flash</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Gemini API Key</span>
            <p className="font-bold text-slate-800 mt-0.5">
              {healthStatus?.geminiConfigured ? (
                <span className="text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Configured
                </span>
              ) : (
                <span className="text-amber-700 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> Inject in Secrets
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
