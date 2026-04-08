'use client';

import { useEffect, useState } from 'react';
import { Mail, Send, Users, Loader2, Trash2, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { newsletter } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { NewsletterSubscriber } from '@/types';

export default function NewsletterPage() {
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loadingSubscribers, setLoadingSubscribers] = useState(true);

  // Fetch subscribers on mount
  useEffect(() => {
    const fetchSubscribers = async () => {
      try {
        setLoadingSubscribers(true);
        const response = await newsletter.subscribers();
        const subsData = response.data || response;
        setSubscribers(Array.isArray(subsData) ? subsData : []);
      } catch (error) {
        console.error('Error fetching subscribers:', error);
        toast.error('Erro ao carregar subscritores');
      } finally {
        setLoadingSubscribers(false);
      }
    };

    fetchSubscribers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await newsletter.send({ subject, content });
      toast.success('Newsletter enviada com sucesso!');
      setSubject('');
      setContent('');
      setShowModal(false);
    } catch (error) {
      console.error('Error sending newsletter:', error);
      toast.error('Erro ao enviar newsletter');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnsubscribe = async (id: string) => {
    try {
      await newsletter.unsubscribe(id);
      setSubscribers(subscribers.map(s => 
        s.id === id ? { ...s, status: 'unsubscribed' } : s
      ));
      toast.success('Subscritor removido com sucesso!');
    } catch (error) {
      console.error('Error unsubscribing:', error);
      toast.error('Erro ao remover subscritor');
    }
  };

  const handleSendNewsletter = () => {
    setShowModal(true);
  };

  const activeSubscribers = subscribers.filter(s => s.status === 'active');

  if (loadingSubscribers) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-content">Newsletter</h1>
          <p className="text-content-subtle mt-1">Envie newsletters para os seus subscritores</p>
        </div>
        <div className="card flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">Newsletter</h1>
          <p className="text-content-subtle mt-1">Envie newsletters para os seus subscritores</p>
        </div>
        <button 
          onClick={handleSendNewsletter}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Escrever Newsletter
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-light rounded-lg">
              <Users className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Total Subscritores</p>
              <p className="text-2xl font-bold text-content">{subscribers.length}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-success-light rounded-lg">
              <Mail className="text-success" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Ativos</p>
              <p className="text-2xl font-bold text-success">{activeSubscribers.length}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-warning-light rounded-lg">
              <Send className="text-warning" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Taxa de Atividade</p>
              <p className="text-2xl font-bold text-warning">
                {subscribers.length > 0 
                  ? Math.round((activeSubscribers.length / subscribers.length) * 100) 
                  : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Subscribers List */}
      <div className="card">
        <h2 className="text-lg font-semibold text-content mb-4">Lista de Subscritores</h2>
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full">
            <thead className="sticky top-0 bg-white">
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-content">Nome</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Email</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Data Subscrição</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Estado</th>
                <th className="text-right py-3 px-4 font-semibold text-content">Ação</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((sub) => (
                <tr key={sub.id} className="border-b border-border last:border-0">
                  <td className="py-3 px-4 text-content">{sub.name}</td>
                  <td className="py-3 px-4 text-content-subtle text-sm">{sub.email}</td>
                  <td className="py-3 px-4 text-content-subtle text-sm">{formatDate(sub.subscribed_at)}</td>
                  <td className="py-3 px-4">
                    <span className={`badge ${sub.status === 'active' ? 'badge-success' : 'badge-secondary'}`}>
                      {sub.status === 'active' ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {sub.status === 'active' && (
                      <button
                        onClick={() => handleUnsubscribe(sub.id)}
                        className="p-2 text-content-subtle hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {subscribers.length === 0 && (
            <div className="text-center py-8">
              <p className="text-content-subtle">Nenhum subscritor encontrado.</p>
            </div>
          )}
        </div>
      </div>

      {/* Newsletter Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-xl font-bold text-content">Escrever Newsletter</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-surface-muted rounded-lg transition-colors"
              >
                <X size={24} className="text-content-subtle" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="label">Assunto *</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="input-field"
                  placeholder="Assunto do email"
                  required
                />
              </div>
              <div>
                <label className="label">Conteúdo *</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="input-field min-h-[300px]"
                  placeholder="Escreva o conteúdo da newsletter..."
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setShowModal(false);
                    setSubject('');
                    setContent('');
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary flex items-center gap-2"
                  disabled={isLoading || activeSubscribers.length === 0}
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      A enviar...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Enviar Newsletter
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
