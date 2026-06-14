import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Button, Card, Badge, Modal, EmptyState } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import type { Tutor, Subject } from '../../types';
import {
  BookOpen,
  Plus,
  Search,
  Edit2,
  Trash2,
  Star,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  DollarSign,
  GraduationCap,
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export function TutorsPage() {
  const [tutors, setTutors] = useState<(Tutor & { user: any })[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [formData, setFormData] = useState({
    hourly_rate: '',
    experience_years: '',
    education: '',
    bio: '',
    specialization: [] as string[],
    bank_name: '',
    bank_account_number: '',
    bank_account_name: '',
  });

  useEffect(() => {
    fetchTutors();
    fetchSubjects();
  }, []);

  const fetchTutors = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('tutors')
        .select(`*, user:users(*)`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTutors(data || []);
    } catch (error) {
      console.error('Error fetching tutors:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    const { data } = await supabase.from('subjects').select('*').eq('is_active', true);
    setSubjects(data || []);
  };

  const handleOpenModal = (tutor?: Tutor) => {
    if (tutor) {
      setSelectedTutor(tutor);
      setFormData({
        hourly_rate: tutor.hourly_rate?.toString() || '',
        experience_years: tutor.experience_years?.toString() || '',
        education: tutor.education || '',
        bio: tutor.bio || '',
        specialization: tutor.specialization || [],
        bank_name: tutor.bank_name || '',
        bank_account_number: tutor.bank_account_number || '',
        bank_account_name: tutor.bank_account_name || '',
      });
    } else {
      setSelectedTutor(null);
      setFormData({
        hourly_rate: '',
        experience_years: '',
        education: '',
        bio: '',
        specialization: [],
        bank_name: '',
        bank_account_number: '',
        bank_account_name: '',
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTutor) return;

    try {
      const { error } = await supabase
        .from('tutors')
        .update({
          hourly_rate: parseFloat(formData.hourly_rate) || 0,
          experience_years: parseInt(formData.experience_years) || 0,
          education: formData.education || null,
          bio: formData.bio || null,
          specialization: formData.specialization,
          bank_name: formData.bank_name || null,
          bank_account_number: formData.bank_account_number || null,
          bank_account_name: formData.bank_account_name || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedTutor.id);

      if (error) throw error;
      setModalOpen(false);
      fetchTutors();
    } catch (error) {
      console.error('Error saving tutor:', error);
    }
  };

  const handleToggleVerification = async (tutor: Tutor) => {
    try {
      const { error } = await supabase
        .from('tutors')
        .update({
          is_verified: !tutor.is_verified,
          updated_at: new Date().toISOString(),
        })
        .eq('id', tutor.id);

      if (error) throw error;
      fetchTutors();
    } catch (error) {
      console.error('Error toggling verification:', error);
    }
  };

  const handleToggleActive = async (tutor: Tutor) => {
    try {
      const { error } = await supabase
        .from('tutors')
        .update({
          is_active: !tutor.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', tutor.id);

      if (error) throw error;
      fetchTutors();
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  const filteredTutors = tutors.filter((tutor) => {
    const matchesSearch =
      tutor.user?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tutor.education?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject =
      !subjectFilter || tutor.specialization?.includes(subjectFilter);
    return matchesSearch && matchesSubject;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Tutor</h1>
          <p className="text-gray-500 mt-1">Kelola semua tutor yang terdaftar</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{tutors.length}</p>
              <p className="text-sm text-gray-500">Total Tutor</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {tutors.filter((t) => t.is_verified).length}
              </p>
              <p className="text-sm text-gray-500">Terverifikasi</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {(tutors.reduce((sum, t) => sum + (t.rating || 0), 0) / tutors.length || 0).toFixed(1)}
              </p>
              <p className="text-sm text-gray-500">Rating Rata-rata</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {tutors.reduce((sum, t) => sum + (t.total_sessions || 0), 0)}
              </p>
              <p className="text-sm text-gray-500">Total Sesi</p>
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
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Bidang</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="animate-pulse space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-gray-100 rounded-lg" />
            ))}
          </div>
        ) : filteredTutors.length === 0 ? (
          <EmptyState
            icon={<BookOpen size={24} />}
            title="Tidak ada tutor"
            description="Belum ada tutor yang terdaftar."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTutors.map((tutor) => (
              <div
                key={tutor.id}
                className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white font-semibold text-xl">
                      {tutor.user?.full_name?.charAt(0).toUpperCase() || 'T'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-900">
                          {tutor.user?.full_name}
                        </p>
                        {tutor.is_verified && (
                          <CheckCircle size={16} className="text-blue-500" />
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{tutor.education}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <div className="flex items-center gap-1 text-sm">
                          <Star size={14} className="text-yellow-500" />
                          <span className="font-medium">{tutor.rating?.toFixed(1) || '0.0'}</span>
                        </div>
                        <span className="text-gray-300">|</span>
                        <span className="text-sm text-gray-500">
                          {tutor.total_sessions} sesi
                        </span>
                        <span className="text-gray-300">|</span>
                        <span className="text-sm font-medium text-blue-600">
                          {formatCurrency(tutor.hourly_rate || 0)}/jam
                        </span>
                      </div>
                    </div>
                  </div>
                  <Badge variant={tutor.is_active ? 'success' : 'danger'}>
                    {tutor.is_active ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </div>
                {tutor.specialization && tutor.specialization.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {tutor.specialization.slice(0, 3).map((subj) => (
                      <Badge key={subj} variant="info">
                        {subj}
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    Pendapatan:{' '}
                    <span className="font-medium text-gray-900">
                      {formatCurrency(tutor.total_earnings || 0)}
                    </span>
                  </p>
                  <p className="text-sm text-gray-500 ml-auto">
                    Tersedia:{' '}
                    <span className="font-medium text-green-600">
                      {formatCurrency(tutor.available_balance || 0)}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSelectedTutor(tutor);
                      setViewModalOpen(true);
                    }}
                  >
                    Lihat Detail
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenModal(tutor)}
                  >
                    <Edit2 size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleVerification(tutor)}
                  >
                    {tutor.is_verified ? (
                      <XCircle size={16} className="text-red-500" />
                    ) : (
                      <CheckCircle size={16} className="text-green-500" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Edit Data Tutor"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              Simpan
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Tarif per Jam (Rp)"
              type="number"
              value={formData.hourly_rate}
              onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
            />
            <Input
              label="Pengalaman (tahun)"
              type="number"
              value={formData.experience_years}
              onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
            />
            <Input
              label="Pendidikan Terakhir"
              value={formData.education}
              onChange={(e) => setFormData({ ...formData, education: e.target.value })}
            />
          </div>
          <Textarea
            label="Bio / Profil Singkat"
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            rows={3}
          />
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Bidang Keahlian
            </label>
            <div className="flex flex-wrap gap-2">
              {subjects.map((subj) => (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => {
                    if (formData.specialization.includes(subj.name)) {
                      setFormData({
                        ...formData,
                        specialization: formData.specialization.filter(
                          (s) => s !== subj.name
                        ),
                      });
                    } else {
                      setFormData({
                        ...formData,
                        specialization: [...formData.specialization, subj.name],
                      });
                    }
                  }}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    formData.specialization.includes(subj.name)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {subj.name}
                </button>
              ))}
            </div>
          </div>
          <div className="border-t pt-4 mt-4">
            <p className="text-sm font-medium text-gray-700 mb-3">
              Informasi Bank
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nama Bank"
                value={formData.bank_name}
                onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
              />
              <Input
                label="Nomor Rekening"
                value={formData.bank_account_number}
                onChange={(e) => setFormData({ ...formData, bank_account_number: e.target.value })}
              />
              <Input
                label="Nama Pemilik Rekening"
                value={formData.bank_account_name}
                onChange={(e) => setFormData({ ...formData, bank_account_name: e.target.value })}
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        title="Detail Tutor"
        size="lg"
      >
        {selectedTutor && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white font-bold text-2xl">
                {selectedTutor.user?.full_name?.charAt(0).toUpperCase() || 'T'}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {selectedTutor.user?.full_name}
                </h3>
                <p className="text-gray-500">{selectedTutor.user?.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  {selectedTutor.is_verified && (
                    <Badge variant="success">Terverifikasi</Badge>
                  )}
                  <Badge variant={selectedTutor.is_active ? 'success' : 'danger'}>
                    {selectedTutor.is_active ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <div className="flex items-center justify-center mb-1">
                  <Star className="w-4 h-4 text-yellow-500" />
                </div>
                <p className="text-lg font-bold">
                  {selectedTutor.rating?.toFixed(1) || '0.0'}
                </p>
                <p className="text-xs text-gray-500">Rating</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <Clock className="w-4 h-4 mx-auto mb-1 text-blue-500" />
                <p className="text-lg font-bold">{selectedTutor.total_sessions}</p>
                <p className="text-xs text-gray-500">Sesi</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <Users className="w-4 h-4 mx-auto mb-1 text-purple-500" />
                <p className="text-lg font-bold">{selectedTutor.total_reviews}</p>
                <p className="text-xs text-gray-500">Review</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <DollarSign className="w-4 h-4 mx-auto mb-1 text-green-500" />
                <p className="text-lg font-bold">
                  {formatCurrency(selectedTutor.total_earnings || 0)}
                </p>
                <p className="text-xs text-gray-500">Total Pendapatan</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-2">Bidang Keahlian</h4>
              <div className="flex flex-wrap gap-2">
                {selectedTutor.specialization?.map((subj) => (
                  <Badge key={subj} variant="info">
                    {subj}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-2">Profil</h4>
              <p className="text-gray-600">
                {selectedTutor.bio || 'Belum ada bio.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
