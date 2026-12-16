import React, { useState, useEffect, useCallback } from 'react';
import { AdminLogin } from './AdminLogin';
import { Navbar } from './Navbar';
import { DashboardOverview } from './DashboardOverview';
import { UserManagementTable } from './UserManagementTable';
import { AdAnalyticsView } from './AdAnalyticsView';
import { SpotApprovalsView } from './SpotApprovalsView';
import { BroadcastNotificationView } from './BroadcastNotificationView';
import { AppUpdateSettingsView } from './AppUpdateSettingsView';
import { adminApi } from '../services/adminApi';
import { AdminAnalytics, AdminUser } from '../types';

type Tab = 'overview' | 'users' | 'ads' | 'notifications' | 'approvals' | 'app-update';

export const AdminPanel: React.FC = () => {
  const [adminUser, setAdminUser] = useState<any | null>(() => {
    try {
      const stored = localStorage.getItem('parkbnb_admin_user');
      const token = localStorage.getItem('parkbnb_admin_token');
      return stored && token ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [analyticsRes, usersRes] = await Promise.all([
        adminApi.getAnalytics(),
        adminApi.getUsers(),
      ]);
      setAnalytics(analyticsRes);
      setUsers(usersRes || []);
    } catch (err: any) {
      console.warn('[AdminPanel] Failed to load admin data:', err?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminUser) {
      loadData();
    }
  }, [adminUser, loadData]);

  const handleLogout = () => {
    localStorage.removeItem('parkbnb_admin_token');
    localStorage.removeItem('parkbnb_admin_refresh_token');
    localStorage.removeItem('parkbnb_admin_user');
    setAdminUser(null);
    setAnalytics(null);
    setUsers([]);
  };

  if (!adminUser) {
    return <AdminLogin onLoginSuccess={setAdminUser} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        adminUser={adminUser}
        onLogout={handleLogout}
        onRefresh={loadData}
        isRefreshing={loading}
      />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && <DashboardOverview analytics={analytics} loading={loading} />}
        {activeTab === 'users' && <UserManagementTable users={users} onRefresh={loadData} />}
        {activeTab === 'ads' && <AdAnalyticsView analytics={analytics} />}
        {activeTab === 'approvals' && <SpotApprovalsView />}
        {activeTab === 'notifications' && <BroadcastNotificationView users={users} />}
        {activeTab === 'app-update' && <AppUpdateSettingsView />}
      </main>
    </div>
  );
};
