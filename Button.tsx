import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Button, Card, Badge, Modal, DataTable, EmptyState } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import type { Withdrawal } from '../../types';
import {
  Wallet,
  Search,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export function WithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<Withdrawal | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const fetchWithdrawals = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('withdrawals')
        .select(`
          *,
          tutor:tutors(id, user:users(full_name, email)),
          processor:users(id, full_name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWithdrawals(data || []);
    } catch (error) {
      console.error('Error fetching withdrawals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (withdrawalId: string, status: string, reason?: string) => {
    try {
      setProcessing(true);
      const updateData: any = {
        status,
        processed_by: (await supabase.auth.getUser()).data.user?.id,
        processed_at: new Date().toISOString(),
      };

      if (status === 'rejected' && reason) {
        updateData.rejection_reason = reason;
      }

      if (status === 'paid') {
        updateData.paid_at = new Date().toISOString();
      }

      const { error } = await supabase.from('withdrawals').update(updateData).eq('id', withdrawalId);

      if (error) throw error;

      if (status === 'approved' || status === 'paid') {
        const withdrawal = withdrawals.find(w => w.id === withdrawalId);
        if (withdrawal) {
          await supabase.from('transactions').insert({
            type: 'withdrawal',
            reference_type: 'withdrawal',
            reference_id: withdrawalId,
            user_id: withdrawal.tutor_id,
            amount: -withdrawal.amount,
            description: 'Penarikan dana',
          });

          await supabase.from('tutor_earnings')
            .update({ status: 'withdrawn' })
            .eq('tutor_id', withdrawal.tutor_id)
            .eq('status', 'available');

          await supabase.rpc('update_tutor_balance', { p_tutor_id: withdrawal.tutor_id });
        }
      }

      fetchWithdrawals();
    } catch (error) {
      console.error('Error updating withdrawal:', error);
    } finally {
      setProcessing(false);
    }
  };

  const filteredWithdrawals = withdrawals.filter((w) => {
    const tutorName = (w.tutor as any)?.user?.full_name?.toLowerCase() || '';
    const matchesSearch = tutorName.includes(searchQuery.toLowerCase());
    const matchesStatus = !statusFilter || w.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const stats = {
    total: withdrawals.length,
    pending: withdrawals.filter(w => w.status === 'pending').length,
    approved: withdrawals.filter(w => w.status === 'approved').length,
    paid: withdrawals.filter(w => w.status === 'paid').length,
    totalAmount: withdrawals.filter(w => w.status === 'paid').reduce((sum, w) => sum + w.amount, 0),
    pendingAmount: withdrawals.filter(w => w.status === 'pending').reduce((sum, w) => sum + w.amount, 0),
  };

  const columns = [
    {
      key: 'tutor' as const,
      header: 'Tutor',
      cell: (row: Withdrawal) => (
        <div>
          <p className="font-medium text-gray-900">{(row.tutor as any)?.user?.full_name}</p>
          <p className="text-sm text-gray-500">{(row.tutor as any)?.user?.email}</p>
        </div>
      ),
    },
    {
      key: 'amount' as const,
      header: 'Jumlah',
      cell: (row: Withdrawal) => (
        <span className="font-semibold text-gray-900">{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: 'bank' as const,
      header: 'Bank',
      cell: (row: Withdrawal) => (
        <div>
          <p className="text-gray-900">{row.bank_name}</p>
          <p className="text-sm text-gray-500">{row.bank_account_number}</p>
        </div>
      ),
    },
    {
      key: 'status' as const,
      header: 'Status',
      cell: (row: Withdrawal) => (
        <Badge
          variant={
            row.status === 'paid'
              ? 'success'
              : row.status === 'pending'
                ? 'warning'
                : row.status === 'approved'
                  ? 'info'
                  : 'danger'
          }
        >
          {row.status === 'paid'
            ? 'Dibayar'
            : row.status === 'pending'
              ? 'Menunggu'
              : row.status === 'approved'
                ? 'Disetujui'
                : 'Ditolak'}
        </Badge>
      ),
    },
    {
      key: 'date' as const,
      header: 'Request Date',
      cell: (row: Withdrawal) => (
        <span className="text-gray-500 text-sm">
          {format(new Date(row.requested_at), 'd MMM yyyy', { locale: id })}
        </span>
      ),
    },
    {
      key: 'actions' as const,
      header: '',
      cell: (row: Withdrawal) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => { setSelectedWithdrawal(row); setViewModalOpen(true); }}>
            <Eye size={16} />
          </Button>
          {row.status === 'pending' && (
            <>
              <Button variant="success" size="sm" onClick={() => handleStatusChange(row.id, 'approved')} loading={processing}>
                <CheckCircle size={16} />
              </Button>
              <Button variant="danger" size="sm" onClick={() => { setSelectedWithdrawal(row); setRejectModalOpen(true); }}>
                <XCircle size={16} />
              </Button>
            </>
          )}
          {row.status === 'approved' && (
            <Button variant="primary" size="sm" onClick={() => handleStatusChange(row.id, 'paid')} loading={processing}>
              <DollarSign size={16} /> Mark Paid
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Penarikan</h1>
        <p className="text-gray-500 mt-1">Kelola permintaan penarikan dana tutor</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Request</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Wallet className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Total Dibayar</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(stats.totalAmount)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Pending Amount</p>
              <p className="text-xl font-bold text-orange-600">{formatCurrency(stats.pendingAmount)}</p>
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
              placeholder="Cari nama tutor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Status</option>
            <option value="pending">Menunggu</option>
            <option value="approved">Disetujui</option>
            <option value="paid">Dibayar</option>
            <option value="rejected">Ditolak</option>
          </select>
        </div>

        <DataTable
          data={filteredWithdrawals}
          columns={columns}
          keyExtractor={(row) => row.id}
          loading={loading}
          emptyState={
            <EmptyState
              icon={<Wallet size={24} />}
              title="Tidak ada penarikan"
              description="Belum ada permintaan penarikan."
            />
          }
        />
      </Card>

      {/* View Modal */}
      <Modal
        isOpen={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        title="Detail Penarikan"
        size="lg"
      >
        {selectedWithdrawal && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-500">Status</span>
                <Badge
                  variant={
                    selectedWithdrawal.status === 'paid'
                      ? 'success'
                      : selectedWithdrawal.status === 'pending'
                        ? 'warning'
                        : selectedWithdrawal.status === 'approved'
                          ? 'info'
                          : 'danger'
                  }
                >
                  {selectedWithdrawal.status}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Nama Tutor</p>
                  <p className="font-medium">{(selectedWithdrawal.tutor as any)?.user?.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{(selectedWithdrawal.tutor as any)?.user?.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Jumlah</p>
                  <p className="font-bold text-lg">{formatCurrency(selectedWithdrawal.amount)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Tanggal Request</p>
                  <p className="font-medium">
                    {format(new Date(selectedWithdrawal.requested_at), 'd MMMM yyyy', { locale: id })}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm font-medium text-blue-700 mb-2">Informasi Bank</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Nama Bank</p>
                  <p className="font-medium">{selectedWithdrawal.bank_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Nomor Rekening</p>
                  <p className="font-medium">{selectedWithdrawal.bank_account_number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Nama Pemilik</p>
                  <p className="font-medium">{selectedWithdrawal.bank_account_name}</p>
                </div>
              </div>
            </div>

            {selectedWithdrawal.rejection_reason && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-600">
                  <strong>Alasan Penolakan:</strong> {selectedWithdrawal.rejection_reason}
                </p>
              </div>
            )}

            {selectedWithdrawal.status === 'pending' && (
              <div className="flex gap-2 pt-4 border-t">
                <Button
                  variant="success"
                  onClick={() => { handleStatusChange(selectedWithdrawal.id, 'approved'); setViewModalOpen(false); }}
                  loading={processing}
                  className="flex-1"
                >
                  <CheckCircle size={16} /> Setujui
                </Button>
                <Button
                  variant="danger"
                  onClick={() => { setViewModalOpen(false); setRejectModalOpen(true); }}
                  className="flex-1"
                >
                  <XCircle size={16} /> Tolak
                </Button>
              </div>
            )}

            {selectedWithdrawal.status === 'approved' && (
              <Button
                variant="primary"
                onClick={() => { handleStatusChange(selectedWithdrawal.id, 'paid'); setViewModalOpen(false); }}
                loading={processing}
                className="w-full"
              >
                <DollarSign size={16} /> Tandai Sudah Dibayar
              </Button>
            )}
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Tolak Penarikan"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejectModalOpen(false)}>Batal</Button>
            <Button variant="danger" onClick={() => { handleStatusChange(selectedWithdrawal!.id, 'rejected', rejectionReason); setRejectModalOpen(false); }} loading={processing}>
              Tolak
            </Button>
          </>
        }
      >
        <Textarea
          label="Alasan Penolakan"
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
          rows={4}
          required
        />
      </Modal>
    </div>
  );
}
