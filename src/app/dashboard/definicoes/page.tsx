'use client';

import { useEffect, useState } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { settings } from '@/lib/api';
import type { SiteSettings } from '@/types';

export default function SettingsPage() {
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    site_name: 'Kinesis',
    site_description: 'Plataforma de Gestão de Eventos',
    contact_email: 'contacto@kinesis.pt',
    max_events_per_user: 10,
    enable_registration: true,
    enable_newsletter: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch settings on mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await settings.get();
        const settingsData = response.data || response;
        if (settingsData) {
          setSiteSettings(settingsData);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
        toast.error('Erro ao carregar definições');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      await settings.update(siteSettings);
      toast.success('Definições guardadas com sucesso!');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Erro ao guardar definições');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-content">Definições</h1>
          <p className="text-content-subtle mt-1">Configure as definições da plataforma</p>
        </div>
        <div className="card flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar definições...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-content">Definições</h1>
        <p className="text-content-subtle mt-1">Configure as definições da plataforma</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">Nome do Site</label>
              <input
                type="text"
                value={siteSettings.site_name}
                onChange={(e) => setSiteSettings({ ...siteSettings, site_name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">Email de Contacto</label>
              <input
                type="email"
                value={siteSettings.contact_email}
                onChange={(e) => setSiteSettings({ ...siteSettings, contact_email: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label">Descrição do Site</label>
            <textarea
              value={siteSettings.site_description}
              onChange={(e) => setSiteSettings({ ...siteSettings, site_description: e.target.value })}
              className="input-field"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">Máximo de Eventos por Utilizador</label>
              <input
                type="number"
                value={siteSettings.max_events_per_user}
                onChange={(e) => setSiteSettings({ ...siteSettings, max_events_per_user: parseInt(e.target.value) || 0 })}
                className="input-field"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={siteSettings.enable_registration}
                onChange={(e) => setSiteSettings({ ...siteSettings, enable_registration: e.target.checked })}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-content">Permitir novos registos</span>
            </label>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={siteSettings.enable_newsletter}
                onChange={(e) => setSiteSettings({ ...siteSettings, enable_newsletter: e.target.checked })}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-content">Ativar newsletter</span>
            </label>
          </div>

          <div className="flex justify-end">
            <button 
              type="submit" 
              className="btn-primary flex items-center gap-2"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  A guardar...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Guardar Definições
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
