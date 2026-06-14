import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Button, Card, Badge, Modal, EmptyState } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import type { Student, Parent } from '../../types';
import {
  GraduationCap,
  Plus,
  Search,
  Edit2,
  Trash2,
  Users,
  Calendar,
  BookOpen,
  UserCheck,
  UserX,
  MoreVertical,
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export function StudentsPage() {
  const [students, setStudents] = useState<(Student & { parent: Parent })[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    parent_id: '',
    email: '',
    phone: '',
    date_of_birth: '',
    gender: '',
    school: '',
    grade: '',
    address: '',
    notes: '',
  });

  useEffect(() => {
    fetchStudents();
    fetchParents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('students')
        .select(`*, parent:parents(*, user:users(*))`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchParents = async () => {
    try {
      const { data } = await supabase
        .from('parents')
        .select('*, user:users(*)')
        .order('created_at');
      setParents(data || []);
    } catch (error) {
      console.error('Error fetching parents:', error);
    }
  };

  const handleOpenModal = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      setFormData({
        name: student.name,
        parent_id: student.parent_id,
        email: student.email || '',
        phone: student.phone || '',
        date_of_birth: student.date_of_birth || '',
        gender: student.gender || '',
        school: student.school || '',
        grade: student.grade || '',
        address: student.address || '',
        notes: student.notes || '',
      });
    } else {
      setEditingStudent(null);
      setFormData({
        name: '',
        parent_id: '',
        email: '',
        phone: '',
        date_of_birth: '',
        gender: '',
        school: '',
        grade: '',
        address: '',
        notes: '',
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        const { error } = await supabase
          .from('students')
          .update({
            name: formData.name,
            email: formData.email || null,
            phone: formData.phone || null,
            date_of_birth: formData.date_of_birth || null,
            gender: formData.gender || null,
            school: formData.school || null,
            grade: formData.grade || null,
            address: formData.address || null,
            notes: formData.notes || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingStudent.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('students').insert({
          name: formData.name,
          parent_id: formData.parent_id,
          email: formData.email || null,
          phone: formData.phone || null,
          date_of_birth: formData.date_of_birth || null,
          gender: formData.gender || null,
          school: formData.school || null,
          grade: formData.grade || null,
          address: formData.address || null,
          notes: formData.notes || null,
        });

        if (error) throw error;

        // Update parent's total_children
        await supabase.rpc('update_parent_children_count', { p_parent_id: formData.parent_id });
      }

      setModalOpen(false);
      fetchStudents();
    } catch (error) {
      console.error('Error saving student:', error);
    }
  };

  const handleDelete = async () => {
    if (!deletingStudent) return;
    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', deletingStudent.id);

      if (error) throw error;
      setDeleteModalOpen(false);
      setDeletingStudent(null);
      fetchStudents();
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  };

  const handleToggleActive = async (student: Student) => {
    try {
      const { error } = await supabase
        .from('students')
        .update({
          is_active: !student.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', student.id);

      if (error) throw error;
      fetchStudents();
    } catch (error) {
      console.error('Error toggling student status:', error);
    }
  };

  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.school?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGrade = !gradeFilter || student.grade === gradeFilter;
    return matchesSearch && matchesGrade;
  });

  const gradeOptions = [
    { value: '1', label: 'Kelas 1 SD' },
    { value: '2', label: 'Kelas 2 SD' },
    { value: '3', label: 'Kelas 3 SD' },
    { value: '4', label: 'Kelas 4 SD' },
    { value: '5', label: 'Kelas 5 SD' },
    { value: '6', label: 'Kelas 6 SD' },
    { value: '7', label: 'Kelas 7 SMP' },
    { value: '8', label: 'Kelas 8 SMP' },
    { value: '9', label: 'Kelas 9 SMP' },
    { value: '10', label: 'Kelas 10 SMA' },
    { value: '11', label: 'Kelas 11 SMA' },
    { value: '12', label: 'Kelas 12 SMA' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Siswa</h1>
          <p className="text-gray-500 mt-1">Kelola semua siswa yang terdaftar</p>
        </div>
        <Button variant="primary" icon={<Plus size={16} />} onClick={() => handleOpenModal()}>
          Tambah Siswa
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{students.length}</p>
              <p className="text-sm text-gray-500">Total Siswa</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <UserCheck className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {students.filter((s) => s.is_active).length}
              </p>
              <p className="text-sm text-gray-500">Siswa Aktif</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <UserX className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {students.filter((s) => !s.is_active).length}
              </p>
              <p className="text-sm text-gray-500">Siswa Nonaktif</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{parents.length}</p>
              <p className="text-sm text-gray-500">Orang Tua</p>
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
              placeholder="Cari nama siswa atau sekolah..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Kelas</option>
            {gradeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="animate-pulse space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-lg" />
            ))}
          </div>
        ) : filteredStudents.length === 0 ? (
          <EmptyState
            icon={<GraduationCap size={24} />}
            title="Tidak ada siswa"
            description="Belum ada siswa yang terdaftar. Klik tombol di atas untuk menambah siswa baru."
          />
        ) : (
          <div className="space-y-3">
            {filteredStudents.map((student) => (
              <div
                key={student.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold text-lg">
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900">{student.name}</p>
                      <Badge variant={student.is_active ? 'success' : 'danger'}>
                        {student.is_active ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                      <span>{student.school || '-'}</span>
                      <span>{student.grade ? `Kelas ${student.grade}` : '-'}</span>
                      <span>
                        Ortu:{' '}
                        {student.parent?.user?.full_name || 'Unknown'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleActive(student)}
                  >
                    {student.is_active ? (
                      <UserX size={16} className="text-red-500" />
                    ) : (
                      <UserCheck size={16} className="text-green-500" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenModal(student)}
                  >
                    <Edit2 size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDeletingStudent(student);
                      setDeleteModalOpen(true);
                    }}
                  >
                    <Trash2 size={16} className="text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStudent ? 'Edit Siswa' : 'Tambah Siswa Baru'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              {editingStudent ? 'Simpan' : 'Tambah'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nama Lengkap"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Select
              label="Orang Tua"
              value={formData.parent_id}
              onChange={(e) => setFormData({ ...formData, parent_id: e.target.value })}
              options={parents.map((p) => ({
                value: p.id,
                label: p.user?.full_name || 'Unknown',
              }))}
              required
            />
            <Input
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="Telepon"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <Input
              label="Tanggal Lahir"
              type="date"
              value={formData.date_of_birth}
              onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
            />
            <Select
              label="Jenis Kelamin"
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              options={[
                { value: 'male', label: 'Laki-laki' },
                { value: 'female', label: 'Perempuan' },
              ]}
            />
            <Input
              label="Sekolah"
              value={formData.school}
              onChange={(e) => setFormData({ ...formData, school: e.target.value })}
            />
            <Select
              label="Kelas"
              value={formData.grade}
              onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
              options={gradeOptions}
            />
          </div>
          <Textarea
            label="Alamat"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            rows={2}
          />
          <Textarea
            label="Catatan"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={2}
          />
        </form>
      </Modal>

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Hapus Siswa"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
              Batal
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Hapus
            </Button>
          </>
        }
      >
        <p className="text-gray-600">
          Apakah Anda yakin ingin menghapus siswa{' '}
          <strong>{deletingStudent?.name}</strong>? Tindakan ini tidak dapat
          dibatalkan.
        </p>
      </Modal>
    </div>
  );
}
