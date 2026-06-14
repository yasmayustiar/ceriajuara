import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Button, Card, Badge, Modal, EmptyState } from '../../components/ui/Button';
import { Input, Textarea, Select } from '../../components/ui/Input';
import type { CMSSection } from '../../types';
import {
  Layout,
  Plus,
  Edit2,
  Trash2,
  MoveUp,
  MoveDown,
  Save,
  Eye,
  Image,
  Type,
  List,
  Star,
} from 'lucide-react';

export function CMSPage() {
  const [sections, setSections] = useState<CMSSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<CMSSection | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    type: 'hero',
    content: {} as Record<string, any>,
    styles: {} as Record<string, any>,
    is_active: true,
  });

  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('cms_sections')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) throw error;
      setSections(data || []);
    } catch (error) {
      console.error('Error fetching CMS sections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (section?: CMSSection) => {
    if (section) {
      setEditingSection(section);
      setFormData({
        name: section.name,
        slug: section.slug,
        type: section.type,
        content: section.content || {},
        styles: section.styles || {},
        is_active: section.is_active,
      });
    } else {
      setEditingSection(null);
      setFormData({
        name: '',
        slug: '',
        type: 'hero',
        content: {},
        styles: {},
        is_active: true,
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSection) {
        const { error } = await supabase
          .from('cms_sections')
          .update({
            name: formData.name,
            slug: formData.slug,
            type: formData.type,
            content: formData.content,
            styles: formData.styles,
            is_active: formData.is_active,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingSection.id);

        if (error) throw error;
      } else {
        const maxOrder = sections.length > 0 ? Math.max(...sections.map(s => s.order_index)) : 0;
        const { error } = await supabase.from('cms_sections').insert({
          name: formData.name,
          slug: formData.slug,
          type: formData.type,
          content: formData.content,
          styles: formData.styles,
          is_active: formData.is_active,
          order_index: maxOrder + 1,
        });

        if (error) throw error;
      }

      setModalOpen(false);
      fetchSections();
    } catch (error) {
      console.error('Error saving section:', error);
    }
  };

  const handleDelete = async (sectionId: string) => {
    try {
      await supabase.from('cms_sections').delete().eq('id', sectionId);
      fetchSections();
    } catch (error) {
      console.error('Error deleting section:', error);
    }
  };

  const handleMove = async (section: CMSSection, direction: 'up' | 'down') => {
    const currentIndex = sections.findIndex(s => s.id === section.id);
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const targetSection = sections[targetIndex];

    await Promise.all([
      supabase.from('cms_sections')
        .update({ order_index: targetSection.order_index })
        .eq('id', section.id),
      supabase.from('cms_sections')
        .update({ order_index: section.order_index })
        .eq('id', targetSection.id),
    ]);

    fetchSections();
  };

  const handleToggleActive = async (section: CMSSection) => {
    try {
      await supabase.from('cms_sections')
        .update({ is_active: !section.is_active })
        .eq('id', section.id);
      fetchSections();
    } catch (error) {
      console.error('Error toggling section:', error);
    }
  };

  const renderSectionPreview = (section: CMSSection) => {
    const content = section.content as Record<string, any>;
    switch (section.type) {
      case 'hero':
        return (
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-8 rounded-lg">
            <h2 className="text-2xl font-bold mb-2">{content.title || 'Hero Title'}</h2>
            <p className="text-blue-100">{content.subtitle || 'Hero subtitle'}</p>
            {content.button_text && (
              <button className="mt-4 px-4 py-2 bg-white text-blue-600 rounded-lg font-medium">
                {content.button_text}
              </button>
            )}
          </div>
        );
      case 'features':
        return (
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-bold mb-4">{content.title || 'Features'}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {(content.items || []).map((item: any, i: number) => (
                <div key={i} className="bg-white p-4 rounded-lg text-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-full mx-auto mb-2 flex items-center justify-center">
                    <Star size={16} className="text-blue-600" />
                  </div>
                  <p className="font-medium text-sm">{item.title}</p>
                  <p className="text-xs text-gray-500">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'stats':
        return (
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="grid grid-cols-4 gap-4">
              {(content.items || []).map((item: any, i: number) => (
                <div key={i} className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{item.value}</p>
                  <p className="text-sm text-gray-500">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'cta':
        return (
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-8 rounded-lg text-center">
            <h3 className="text-xl font-bold mb-2">{content.title}</h3>
            <p className="text-green-100 mb-4">{content.subtitle}</p>
            <button className="px-6 py-2 bg-white text-green-600 rounded-lg font-medium">
              {content.button_text}
            </button>
          </div>
        );
      default:
        return <div className="p-4 bg-gray-100 rounded-lg">Custom Section</div>;
    }
  };

  const sectionTypes = [
    { value: 'hero', label: 'Hero Section' },
    { value: 'features', label: 'Features Grid' },
    { value: 'stats', label: 'Statistics' },
    { value: 'cta', label: 'Call to Action' },
    { value: 'testimonials', label: 'Testimonials' },
    { value: 'faq', label: 'FAQ' },
    { value: 'custom', label: 'Custom HTML' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">CMS Builder</h1>
          <p className="text-gray-500 mt-1">Kelola konten dan tampilan halaman</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={<Eye size={16} />} onClick={() => setPreviewOpen(true)}>
            Preview
          </Button>
          <Button variant="primary" icon={<Plus size={16} />} onClick={() => handleOpenModal()}>
            Tambah Section
          </Button>
        </div>
      </div>

      <Card>
        {loading ? (
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-lg" />)}
          </div>
        ) : sections.length === 0 ? (
          <EmptyState
            icon={<Layout size={24} />}
            title="Belum ada section"
            description="Tambahkan section untuk membangun halaman Anda."
          />
        ) : (
          <div className="space-y-4">
            {sections.map((section, index) => (
              <div
                key={section.id}
                className={`bg-gray-50 rounded-lg p-4 ${!section.is_active ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      {section.type === 'hero' ? <Type size={20} className="text-blue-600" /> :
                       section.type === 'features' ? <List size={20} className="text-blue-600" /> :
                       section.type === 'stats' ? <Star size={20} className="text-blue-600" /> :
                       <Layout size={20} className="text-blue-600" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{section.name}</p>
                      <p className="text-sm text-gray-500">{section.type}</p>
                    </div>
                  </div>
                  <Badge variant={section.is_active ? 'success' : 'danger'}>
                    {section.is_active ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </div>

                {renderSectionPreview(section)}

                <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-gray-200">
                  <Button variant="ghost" size="sm" onClick={() => handleMove(section, 'up')} disabled={index === 0}>
                    <MoveUp size={16} />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleMove(section, 'down')} disabled={index === sections.length - 1}>
                    <MoveDown size={16} />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleToggleActive(section)}>
                    {section.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleOpenModal(section)}>
                    <Edit2 size={16} />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(section.id)}>
                    <Trash2 size={16} className="text-red-500" />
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
        title={editingSection ? 'Edit Section' : 'Tambah Section Baru'}
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button variant="primary" onClick={handleSubmit}>Simpan</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Nama Section" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            <Input label="Slug" value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} required />
            <Select label="Tipe Section" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} options={sectionTypes} />
          </div>

          <div className="border-t pt-4">
            <p className="text-sm font-medium text-gray-700 mb-3">Konten Section</p>
            {formData.type === 'hero' && (
              <div className="space-y-3">
                <Input label="Judul" value={formData.content.title || ''} onChange={(e) => setFormData({ ...formData, content: { ...formData.content, title: e.target.value } })} />
                <Input label="Subtitle" value={formData.content.subtitle || ''} onChange={(e) => setFormData({ ...formData, content: { ...formData.content, subtitle: e.target.value } })} />
                <Input label="Teks Tombol" value={formData.content.button_text || ''} onChange={(e) => setFormData({ ...formData, content: { ...formData.content, button_text: e.target.value } })} />
                <Input label="URL Tombol" value={formData.content.button_url || ''} onChange={(e) => setFormData({ ...formData, content: { ...formData.content, button_url: e.target.value } })} />
              </div>
            )}
            {formData.type === 'stats' && (
              <div className="space-y-3">
                {(formData.content.items || [{ value: '', label: '' }, { value: '', label: '' }, { value: '', label: '' }, { value: '', label: '' }]).map((item: any, i: number) => (
                  <div key={i} className="grid grid-cols-2 gap-2">
                    <Input label={i === 0 ? 'Nilai' : ''} value={item.value || ''} onChange={(e) => {
                      const newItems = [...(formData.content.items || [])];
                      newItems[i] = { ...newItems[i], value: e.target.value };
                      setFormData({ ...formData, content: { ...formData.content, items: newItems } });
                    }} placeholder="500+" />
                    <Input label={i === 0 ? 'Label' : ''} value={item.label || ''} onChange={(e) => {
                      const newItems = [...(formData.content.items || [])];
                      newItems[i] = { ...newItems[i], label: e.target.value };
                      setFormData({ ...formData, content: { ...formData.content, items: newItems } });
                    }} placeholder="Siswa" />
                  </div>
                ))}
              </div>
            )}
            {(formData.type === 'cta' || formData.type === 'features') && (
              <div className="space-y-3">
                <Input label="Judul" value={formData.content.title || ''} onChange={(e) => setFormData({ ...formData, content: { ...formData.content, title: e.target.value } })} />
                <Input label="Subtitle" value={formData.content.subtitle || ''} onChange={(e) => setFormData({ ...formData, content: { ...formData.content, subtitle: e.target.value } })} />
                <Input label="Teks Tombol" value={formData.content.button_text || ''} onChange={(e) => setFormData({ ...formData, content: { ...formData.content, button_text: e.target.value } })} />
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="is_active" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4" />
            <label htmlFor="is_active" className="text-sm text-gray-700">Section Aktif</label>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal isOpen={previewOpen} onClose={() => setPreviewOpen(false)} title="Preview Homepage" size="xl">
        <div className="space-y-6">
          {sections.filter(s => s.is_active).map(section => (
            <div key={section.id}>{renderSectionPreview(section)}</div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
