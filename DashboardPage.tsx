import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Card, Badge, DataTable, EmptyState } from '../../components/ui/Button';
import type { AuditLog } from '../../types';
import {
  Shield,
  Search,
  User,
  Calendar,
  Activity,
  Filter,
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('audit_logs')
        .select(`*, user:users(id, full_name, email)`)
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) throw error;
      setLogs(data || []);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter((log) => {
    const userName = log.user?.full_name?.toLowerCase() || '';
    const matchesSearch =
      userName.includes(searchQuery.toLowerCase()) ||
      log.action?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAction = !actionFilter || log.action === actionFilter;
    const matchesEntity = !entityFilter || log.entity_type === entityFilter;
    return matchesSearch && matchesAction && matchesEntity;
  });

  const getActionBadge = (action: string) => {
    if (action.includes('approve') || action.includes('complete')) {
      return <Badge variant="success">{action}</Badge>;
    }
    if (action.includes('reject') || action.includes('delete')) {
      return <Badge variant="danger">{action}</Badge>;
    }
    if (action.includes('update') || action.includes('edit')) {
      return <Badge variant="warning">{action}</Badge>;
    }
    return <Badge variant="info">{action}</Badge>;
  };

  const columns = [
    {
      key: 'created_at' as const,
      header: 'Waktu',
      cell: (row: AuditLog) => (
        <span className="text-sm">
          {format(new Date(row.created_at), 'd MMM yyyy HH:mm:ss', { locale: id })}
        </span>
      ),
    },
    {
      key: 'user' as const,
      header: 'Pengguna',
      cell: (row: AuditLog) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
            <User size={14} className="text-gray-500" />
          </div>
          <div>
            <p className="font-medium text-gray-900">{row.user?.full_name || 'System'}</p>
            <p className="text-xs text-gray-500">{row.user?.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'action' as const,
      header: 'Aksi',
      cell: (row: AuditLog) => getActionBadge(row.action),
    },
    {
      key: 'entity' as const,
      header: 'Target',
      cell: (row: AuditLog) => (
        <div>
          <p className="font-medium text-gray-900">{row.entity_type}</p>
          <p className="text-xs text-gray-500">{row.entity_id?.slice(0, 8) || '-'}</p>
        </div>
      ),
    },
    {
      key: 'details' as const,
      header: 'Detail',
      cell: (row: AuditLog) => (
        <div className="max-w-xs">
          {row.new_values ? (
            <button
              onClick={() => alert(JSON.stringify(row.new_values, null, 2))}
              className="text-blue-600 hover:text-blue-700 text-sm"
            >
              Lihat Detail
            </button>
          ) : (
            <span className="text-gray-400">-</span>
          )}
        </div>
      ),
    },
  ];

  const uniqueActions = [...new Set(logs.map(l => l.action))].filter(Boolean);
  const uniqueEntities = [...new Set(logs.map(l => l.entity_type))].filter(Boolean);

  const stats = {
    total: logs.length,
    today: logs.filter(l => new Date(l.created_at).toDateString() === new Date().toDateString()).length,
    thisWeek: logs.filter(l => {
      const logDate = new Date(l.created_at);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return logDate >= weekAgo;
    }).length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Log Audit</h1>
        <p className="text-gray-500 mt-1">Riwayat aktivitas sistem</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500">Total Log</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.today}</p>
              <p className="text-sm text-gray-500">Hari Ini</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.thisWeek}</p>
              <p className="text-sm text-gray-500">Minggu Ini</p>
            </div>
          </div>
        </div>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg"
          >
            <option value="">Semua Aksi</option>
            {uniqueActions.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg"
          >
            <option value="">Semua Target</option>
            {uniqueEntities.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>

        <DataTable
          data={filteredLogs}
          columns={columns}
          keyExtractor={(row) => row.id}
          loading={loading}
          emptyState={
            <EmptyState
              icon={<Shield size={24} />}
              title="Tidak ada log"
              description="Belum ada aktivitas yang tercatat."
            />
          }
        />
      </Card>
    </div>
  );
}
