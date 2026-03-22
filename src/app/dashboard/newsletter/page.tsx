'use client';

import { useState } from 'react';
import { Mail, Send, Users } from 'lucide-react';
import { toast } from 'sonner';

export default function NewsletterPage() {
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast.success('Newsletter enviada com sucesso!');
    setSubject('');
    setContent('');
    setIsLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-content">Newsletter</h1>
        <p className="text-content-subtle mt-1">Envie newsletters para os seus subscritores</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-light rounded-lg">
              <Users className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Total Subscritores</p>
              <p className="text-2xl font-bold text-content">1,234</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-success-light rounded-lg">
              <Mail className="text-success" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Emails Enviados</p>
              <p className="text-2xl font-bold text-content">5,678</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-warning-light rounded-lg">
              <Send className="text-warning" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Taxa de Abertura</p>
              <p className="text-2xl font-bold text-content">45.2%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-content mb-4">Nova Newsletter</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Assunto</label>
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
            <label className="label">Conteúdo</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="input-field min-h-[300px]"
              placeholder="Escreva o conteúdo da newsletter..."
              required
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => { setSubject(''); setContent(''); }}
            >
              Limpar
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'A enviar...' : 'Enviar Newsletter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
