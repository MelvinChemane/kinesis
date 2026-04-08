'use client';

import { useState, useRef } from 'react';
import { ArrowLeft, Save, Upload, X, Loader2, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { events, questionnaires } from '@/lib/api';
import type { EventFormData, Question } from '@/types';
import QuestionnaireModal from '@/components/ui/QuestionnaireModal';

export default function NewEventPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    date_start: '',
    date_end: '',
    capacity: '',
    price: '',
    category: 'conference',
    is_active: true,
  });

  // Questionnaire state
  const [activeTab, setActiveTab] = useState<'pre_event' | 'post_event'>('pre_event');
  const [showQuestionnaireModal, setShowQuestionnaireModal] = useState(false);
  const [questionnaireName, setQuestionnaireName] = useState('');
  const [questions, setQuestions] = useState<Partial<Question>[]>([]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setPreviewImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddQuestionnaire = (name: string, questions: Partial<Question>[]) => {
    // Store questionnaire temporarily (will be saved after event creation)
    const newQuestionnaire = {
      name,
      type: activeTab,
      questions: questions.map((q, idx) => ({
        text: q.text || '',
        type: q.type || 'text',
        required: q.required || false,
        order: idx,
        options: q.options || [],
      })),
    };

    // Save to sessionStorage to use after event creation
    const existing = JSON.parse(sessionStorage.getItem('pendingQuestionnaires') || '[]');
    existing.push(newQuestionnaire);
    sessionStorage.setItem('pendingQuestionnaires', JSON.stringify(existing));

    toast.success('Questionário adicionado! Será criado após salvar o evento.');
    setShowQuestionnaireModal(false);
  };

  // Generate slug from title
  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Prepare event data
      const eventData: EventFormData = {
        title: formData.title,
        slug: generateSlug(formData.title),
        description: formData.description,
        location: formData.location,
        date_start: new Date(formData.date_start).toISOString(),
        date_end: new Date(formData.date_end).toISOString(),
        capacity: parseInt(formData.capacity),
        price: parseFloat(formData.price) || 0,
        category: formData.category,
        is_active: formData.is_active,
        image_url: previewImage || undefined,
      };

      console.log('Creating event with data:', eventData);

      const response = await events.create(eventData);
      console.log('Event created:', response);

      // Create pending questionnaires
      const pendingQuestionnaires = JSON.parse(sessionStorage.getItem('pendingQuestionnaires') || '[]');
      const eventId = response.data?.id || response.id;
      
      if (eventId && pendingQuestionnaires.length > 0) {
        for (const q of pendingQuestionnaires) {
          await questionnaires.create({
            event_id: eventId,
            name: q.name,
            type: q.type,
            questions: q.questions,
          });
        }
        sessionStorage.removeItem('pendingQuestionnaires');
        toast.success(`${pendingQuestionnaires.length} questionário(s) criado(s) com sucesso!`);
      }

      toast.success('Evento criado com sucesso!');
      
      // Redirect to events list
      router.push('/dashboard/eventos');
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error('Erro ao criar evento. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/eventos" className="p-2 hover:bg-surface-muted rounded-lg transition-colors">
          <ArrowLeft size={24} className="text-content-subtle" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-content">Novo Evento</h1>
          <p className="text-content-subtle mt-1">Crie um novo evento na plataforma</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="label">Título do Evento *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input-field"
                placeholder="Ex: Conferência de Tecnologia 2026"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="label">Descrição *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-field min-h-[120px]"
                placeholder="Descreva o evento..."
                required
              />
            </div>

            <div>
              <label className="label">Localização *</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="input-field"
                placeholder="Ex: Maputo, Moçambique"
                required
              />
            </div>

            <div>
              <label className="label">Categoria *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="input-field"
                required
              >
                <option value="conference">Conferência</option>
                <option value="workshop">Workshop</option>
                <option value="networking">Networking</option>
                <option value="social">Evento Social</option>
                <option value="other">Outro</option>
              </select>
            </div>

            <div>
              <label className="label">Data de Início *</label>
              <input
                type="datetime-local"
                value={formData.date_start}
                onChange={(e) => setFormData({ ...formData, date_start: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">Data de Fim *</label>
              <input
                type="datetime-local"
                value={formData.date_end}
                onChange={(e) => setFormData({ ...formData, date_end: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">Capacidade *</label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className="input-field"
                placeholder="Ex: 100"
                min="1"
                required
              />
            </div>

            <div>
              <label className="label">Preço (MZN) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="input-field"
                placeholder="Ex: 5000.00 (0 para gratuito)"
                required
              />
            </div>
          </div>

          {/* Image Upload */}
          <div className="md:col-span-2">
            <label className="label">Imagem do Evento</label>
            <div className="mt-2">
              {previewImage ? (
                <div className="relative w-full max-w-md">
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <Upload className="mx-auto h-12 w-12 text-content-subtle" />
                  <p className="mt-2 text-sm text-content-subtle">
                    Clique para fazer upload da imagem do evento
                  </p>
                  <p className="text-xs text-content-subtle mt-1">
                    PNG, JPG até 5MB
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Link href="/dashboard/eventos" className="btn-ghost">
              Cancelar
            </Link>
            <button
              type="submit"
              className="btn-primary flex items-center gap-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  A criar...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Criar Evento
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
