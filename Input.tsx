import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Card } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Button';
import {
  Users,
  GraduationCap,
  BookOpen,
  CreditCard,
  TrendingUp,
  DollarSign,
  Calendar,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface DashboardStats {
  totalStudents: number;
  totalTutors: number;
  totalParents: number;
  activeSchedules: number;
  pendingPayments: number;
  totalRevenue: number;
  monthlyRevenue: number;
  sessionsCompleted: number;
  averageRating: number;
  pendingWithdrawals: number;
}

export function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    totalTutors: 0,
    totalParents: 0,
    activeSchedules: 0,
    pendingPayments: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    sessionsCompleted: 0,
    averageRating: 0,
    pendingWithdrawals: 0,
  });
  const [loading, setLoading] = useState(true);
  const [revenueData, setRevenueData] = useState<{ month: string; revenue: number }[]>([]);
  const [sessionsData, setSessionsData] = useState<{ day: string; sessions: number }[]>([]);
  const [recentPayments, setRecentPayments] = useState<any[]>([]);
  const [recentSchedules, setRecentSchedules] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch counts
      const [studentsCount, tutorsCount, parentsCount, schedulesCount, paymentsCount, withdrawalsCount] =
        await Promise.all([
          supabase.from('students').select('id', { count: 'exact', head: true }).eq('is_active', true),
          supabase.from('tutors').select('id', { count: 'exact', head: true }).eq('is_active', true),
          supabase.from('parents').select('id', { count: 'exact', head: true }),
          supabase.from('schedules').select('id', { count: 'exact', head: true }).eq('status', 'scheduled'),
          supabase.from('payments').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
          supabase.from('withdrawals').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        ]);

      // Fetch revenue
      const { data: payments } = await supabase
        .from('payments')
        .select('amount, created_at')
        .eq('status', 'approved');

      const totalRevenue = payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
      const monthlyRevenue =
        payments
          ?.filter((p) => new Date(p.created_at).getMonth() === new Date().getMonth())
          .reduce((sum, p) => sum + Number(p.amount), 0) || 0;

      // Fetch completed sessions
      const { count: completedCount } = await supabase
        .from('schedules')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'completed');

      // Fetch average rating
      const { data: tutors } = await supabase.from('tutors').select('rating');
      const avgRating = tutors?.reduce((sum, t) => sum + (t.rating || 0), 0) / (tutors?.length || 1) || 0;

      setStats({
        totalStudents: studentsCount.count || 0,
        totalTutors: tutorsCount.count || 0,
        totalParents: parentsCount.count || 0,
        activeSchedules: schedulesCount.count || 0,
        pendingPayments: paymentsCount.count || 0,
        totalRevenue,
        monthlyRevenue,
        sessionsCompleted: completedCount || 0,
        averageRating: Math.round(avgRating * 10) / 10,
        pendingWithdrawals: withdrawalsCount.count || 0,
      });

      // Generate mock revenue data for last 6 months
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
      setRevenueData(
        months.map((month) => ({
          month,
          revenue: Math.floor(Math.random() * 50000000) + 10000000,
        }))
      );

      // Generate sessions data for last 7 days
      const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
      setSessionsData(
        days.map((day) => ({
          day,
          sessions: Math.floor(Math.random() * 50) + 10,
        }))
      );

      // Fetch recent payments
      const { data: recentPaymentsData } = await supabase
        .from('payments')
        .select(`*, parent:parents(id, user:users(full_name)), student_package:student_packages(package:packages(name))`)
        .order('created_at', { ascending: false })
        .limit(5);
      setRecentPayments(recentPaymentsData || []);

      // Fetch recent schedules
      const { data: recentSchedulesData } = await supabase
        .from('schedules')
        .select(`*, student:students(name), tutor:tutors(user:users(full_name))`)
        .order('created_at', { ascending: false })
        .limit(5);
      setRecentSchedules(recentSchedulesData || []);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const statCards = [
    {
      title: 'Total Siswa',
      value: stats.totalStudents,
      icon: GraduationCap,
      color: 'bg-blue-500',
      change: '+12%',
      increase: true,
    },
    {
      title: 'Total Tutor',
      value: stats.totalTutors,
      icon: BookOpen,
      color: 'bg-green-500',
      change: '+8%',
      increase: true,
    },
    {
      title: 'Orang Tua',
      value: stats.totalParents,
      icon: Users,
      color: 'bg-purple-500',
      change: '+15%',
      increase: true,
    },
    {
      title: 'Jadwal Aktif',
      value: stats.activeSchedules,
      icon: Calendar,
      color: 'bg-orange-500',
      change: '+5%',
      increase: true,
    },
  ];

  const revenueCards = [
    {
      title: 'Total Pendapatan',
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Pendapatan Bulan Ini',
      value: formatCurrency(stats.monthlyRevenue),
      icon: TrendingUp,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Pembayaran Pending',
      value: stats.pendingPayments.toString(),
      icon: AlertCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Penarikan Pending',
      value: stats.pendingWithdrawals.toString(),
      icon: Clock,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
  ];

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-gray-200 rounded-xl" />
          <div className="h-80 bg-gray-200 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin</h1>
        <p className="text-gray-500 mt-1">Selamat datang kembali! Berikut ringkasan sistem Anda.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div
                className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}
              >
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div
                className={`flex items-center gap-1 text-sm font-medium ${
                  stat.increase ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {stat.increase ? (
                  <ArrowUpRight size={16} />
                ) : (
                  <ArrowDownRight size={16} />
                )}
                {stat.change}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-bold text-gray-900">
                {stat.value.toLocaleString()}
              </p>
              <p className="text-sm text-gray-500 mt-1">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {revenueCards.map((card) => (
          <div
            key={card.title}
            className={`rounded-xl p-6 ${card.bgColor} border border-gray-100`}
          >
            <div className="flex items-center gap-3 mb-4">
              <card.icon className={`w-6 h-6 ${card.color}`} />
              <p className="text-sm font-medium text-gray-600">{card.title}</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card title="Tren Pendapatan" description="6 bulan terakhir">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#888" fontSize={12} />
                <YAxis
                  stroke="#888"
                  fontSize={12}
                  tickFormatter={(value) => `${value / 1000000}jt`}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  labelStyle={{ color: '#111' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Sessions Chart */}
        <Card title="Sesi Minggu Ini" description="Jumlah sesi per hari">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sessionsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" stroke="#888" fontSize={12} />
                <YAxis stroke="#888" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                  }}
                />
                <Bar
                  dataKey="sessions"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Payments */}
        <Card title="Pembayaran Terbaru">
          <div className="space-y-4">
            {recentPayments.length > 0 ? (
              recentPayments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        payment.status === 'approved'
                          ? 'bg-green-100 text-green-600'
                          : payment.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-600'
                            : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {payment.status === 'approved' ? (
                        <CheckCircle2 size={20} />
                      ) : payment.status === 'pending' ? (
                        <Clock size={20} />
                      ) : (
                        <XCircle size={20} />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {payment.parent?.user?.full_name || 'Unknown'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {payment.student_package?.package?.name || 'Package'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {formatCurrency(payment.amount)}
                    </p>
                    <Badge
                      variant={
                        payment.status === 'approved'
                          ? 'success'
                          : payment.status === 'pending'
                            ? 'warning'
                            : 'danger'
                      }
                    >
                      {payment.status}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                Belum ada pembayaran
              </div>
            )}
          </div>
        </Card>

        {/* Recent Schedules */}
        <Card title="Jadwal Terbaru">
          <div className="space-y-4">
            {recentSchedules.length > 0 ? (
              recentSchedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                      <Calendar size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {schedule.student?.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {schedule.tutor?.user?.full_name}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-900 font-medium">
                      {new Date(schedule.scheduled_date).toLocaleDateString(
                        'id-ID',
                        { day: 'numeric', month: 'short' }
                      )}
                    </p>
                    <p className="text-sm text-gray-500">
                      {schedule.start_time?.slice(0, 5)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                Belum ada jadwal
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {stats.sessionsCompleted}
          </p>
          <p className="text-sm text-gray-500 mt-1">Sesi Selesai</p>
        </Card>

        <Card className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center">
              <Star className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {stats.averageRating}
          </p>
          <p className="text-sm text-gray-500 mt-1">Rating Rata-rata</p>
        </Card>

        <Card className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">95%</p>
          <p className="text-sm text-gray-500 mt-1">Tingkat Kepuasan</p>
        </Card>
      </div>
    </div>
  );
}
