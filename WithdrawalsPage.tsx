import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Button, Card, Badge, Modal, EmptyState } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import type { Schedule, Student, Tutor, Subject } from '../../types';
import {
  Calendar as CalendarIcon,
  Plus,
  Search,
  Edit2,
  Trash2,
  Clock,
  MapPin,
  User,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Grid,
  List,
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns';
import { id } from 'date-fns/locale';

export function SchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [formData, setFormData] = useState({
    student_id: '',
    tutor_id: '',
    subject_id: '',
    scheduled_date: '',
    start_time: '09:00',
    end_time: '10:00',
    title: '',
    location: '',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [schedulesRes, studentsRes, tutorsRes, subjectsRes] = await Promise.all([
        supabase
          .from('schedules')
          .select(`*, student:students(id, name), tutor:tutors(id, user:users(full_name)), subject:subjects(id, name)`)
          .order('scheduled_date', { ascending: true }),
        supabase.from('students').select('id, name').eq('is_active', true),
        supabase.from('tutors').select('id, user:users(full_name)').eq('is_active', true),
        supabase.from('subjects').select('id, name').eq('is_active', true),
      ]);

      setSchedules(schedulesRes.data || []);
      setStudents(studentsRes.data || []);
      setTutors(tutorsRes.data || []);
      setSubjects(subjectsRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (schedule?: Schedule, date?: Date) => {
    if (schedule) {
      setEditingSchedule(schedule);
      setFormData({
        student_id: schedule.student_id,
        tutor_id: schedule.tutor_id,
        subject_id: schedule.subject_id || '',
        scheduled_date: schedule.scheduled_date,
        start_time: schedule.start_time,
        end_time: schedule.end_time,
        title: schedule.title || '',
        location: schedule.location || '',
        notes: schedule.notes || '',
      });
    } else {
      setEditingSchedule(null);
      setFormData({
        student_id: '',
        tutor_id: '',
        subject_id: '',
        scheduled_date: date ? format(date, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
        start_time: '09:00',
        end_time: '10:00',
        title: '',
        location: '',
        notes: '',
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSchedule) {
        const { error } = await supabase
          .from('schedules')
          .update({
            student_id: formData.student_id,
            tutor_id: formData.tutor_id,
            subject_id: formData.subject_id || null,
            scheduled_date: formData.scheduled_date,
            start_time: formData.start_time,
            end_time: formData.end_time,
            title: formData.title || null,
            location: formData.location || null,
            notes: formData.notes || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingSchedule.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('schedules').insert({
          student_id: formData.student_id,
          tutor_id: formData.tutor_id,
          subject_id: formData.subject_id || null,
          scheduled_date: formData.scheduled_date,
          start_time: formData.start_time,
          end_time: formData.end_time,
          title: formData.title || null,
          location: formData.location || null,
          notes: formData.notes || null,
          status: 'scheduled',
        });

        if (error) throw error;
      }

      setModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('Error saving schedule:', error);
    }
  };

  const handleDelete = async (scheduleId: string) => {
    try {
      const { error } = await supabase.from('schedules').delete().eq('id', scheduleId);
      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error deleting schedule:', error);
    }
  };

  const handleStatusChange = async (scheduleId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('schedules')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', scheduleId);
      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // Calendar generation
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const generateCalendarDays = () => {
    const days: Date[] = [];
    let day = calendarStart;
    while (day <= calendarEnd) {
      days.push(day);
      day = addDays(day, 1);
    }
    return days;
  };

  const getSchedulesForDate = (date: Date) => {
    return schedules.filter((schedule) =>
      isSameDay(new Date(schedule.scheduled_date), date)
    );
  };

  const days = generateCalendarDays();
  const weekDays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Jadwal</h1>
          <p className="text-gray-500 mt-1">Kelola jadwal les siswa</p>
        </div>
        <Button variant="primary" icon={<Plus size={16} />} onClick={() => handleOpenModal()}>
          Tambah Jadwal
        </Button>
      </div>

      {/* Calendar Controls */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-lg font-semibold">
              {format(currentDate, 'MMMM yyyy', { locale: id })}
            </h2>
            <button
              onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'calendar' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setViewMode('calendar')}
            >
              <Grid size={16} />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List size={16} />
            </Button>
          </div>
        </div>

        {viewMode === 'calendar' ? (
          <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-lg overflow-hidden">
            {weekDays.map((day) => (
              <div
                key={day}
                className="bg-gray-50 p-2 text-center text-sm font-medium text-gray-600"
              >
                {day}
              </div>
            ))}
            {days.map((day, index) => {
              const daySchedules = getSchedulesForDate(day);
              const isCurrentMonth = isSameMonth(day, currentDate);
              const isTodayDate = isToday(day);

              return (
                <div
                  key={index}
                  onClick={() => {
                    setSelectedDate(day);
                  }}
                  className={`bg-white p-2 min-h-24 cursor-pointer hover:bg-gray-50 transition-colors ${
                    !isCurrentMonth ? 'bg-gray-50 text-gray-400' : ''
                  } ${selectedDate && isSameDay(day, selectedDate) ? 'bg-blue-50' : ''}`}
                >
                  <p
                    className={`text-sm font-medium mb-1 ${
                      isTodayDate ? 'bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center' : ''
                    }`}
                  >
                    {format(day, 'd')}
                  </p>
                  <div className="space-y-1">
                    {daySchedules.slice(0, 3).map((schedule) => (
                      <div
                        key={schedule.id}
                        className={`text-xs px-1 py-0.5 rounded truncate ${
                          schedule.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : schedule.status === 'cancelled'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-blue-100 text-blue-700'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenModal(schedule);
                        }}
                      >
                        {schedule.start_time?.slice(0, 5)} {schedule.student?.name}
                      </div>
                    ))}
                    {daySchedules.length > 3 && (
                      <p className="text-xs text-gray-500">+{daySchedules.length - 3} lainnya</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {schedules.length === 0 ? (
              <EmptyState
                icon={<CalendarIcon size={24} />}
                title="Tidak ada jadwal"
                description="Belum ada jadwal yang dibuat."
              />
            ) : (
              schedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <CalendarIcon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">
                          {schedule.student?.name || 'Unknown'}
                        </p>
                        <Badge
                          variant={
                            schedule.status === 'completed'
                              ? 'success'
                              : schedule.status === 'cancelled'
                                ? 'danger'
                                : 'warning'
                          }
                        >
                          {schedule.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <User size={12} />
                          {schedule.tutor?.user?.full_name || 'Unknown'}
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen size={12} />
                          {schedule.subject?.name || '-'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        {format(new Date(schedule.scheduled_date), 'd MMM yyyy', {
                          locale: id,
                        })}
                      </p>
                      <p className="text-sm text-gray-500">
                        {schedule.start_time?.slice(0, 5)} - {schedule.end_time?.slice(0, 5)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => handleOpenModal(schedule)}>
                        <Edit2 size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(schedule.id)}
                      >
                        <Trash2 size={16} className="text-red-500" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSchedule ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              {editingSchedule ? 'Simpan' : 'Tambah'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Siswa"
              value={formData.student_id}
              onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
              options={students.map((s) => ({ value: s.id, label: s.name }))}
              required
            />
            <Select
              label="Tutor"
              value={formData.tutor_id}
              onChange={(e) => setFormData({ ...formData, tutor_id: e.target.value })}
              options={tutors.map((t) => ({
                value: t.id,
                label: (t.user as any)?.full_name || 'Unknown',
              }))}
              required
            />
            <Select
              label="Mata Pelajaran"
              value={formData.subject_id}
              onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
              options={subjects.map((s) => ({ value: s.id, label: s.name }))}
            />
            <Input
              label="Tanggal"
              type="date"
              value={formData.scheduled_date}
              onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
              required
            />
            <Input
              label="Waktu Mulai"
              type="time"
              value={formData.start_time}
              onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              required
            />
            <Input
              label="Waktu Selesai"
              type="time"
              value={formData.end_time}
              onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
              required
            />
            <Input
              label="Judul"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Tambahan (opsional)"
            />
            <Input
              label="Lokasi"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Online / Alamat"
            />
          </div>
          <Textarea
            label="Catatan"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={2}
          />
          {editingSchedule && (
            <div className="pt-4 border-t">
              <Select
                label="Status"
                value={editingSchedule.status}
                onChange={(e) => handleStatusChange(editingSchedule.id, e.target.value)}
                options={[
                  { value: 'scheduled', label: 'Terjadwal' },
                  { value: 'in_progress', label: 'Berlangsung' },
                  { value: 'completed', label: 'Selesai' },
                  { value: 'cancelled', label: 'Dibatalkan' },
                ]}
              />
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}
