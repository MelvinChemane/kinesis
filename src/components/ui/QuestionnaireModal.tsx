'use client';

import { useState } from 'react';
import { X, Plus, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import type { Question } from '@/types';

interface QuestionnaireModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, questions: Partial<Question>[]) => void;
  type: 'pre_event' | 'post_event';
}

const questionTypeLabels: Record<string, string> = {
  multiple_choice: 'Múltipla escolha',
  text: 'Texto',
  rating_scale: 'Escala de avaliação',
  yes_no: 'Sim/Não',
};

export default function QuestionnaireModal({ isOpen, onClose, onSubmit, type }: QuestionnaireModalProps) {
  const [name, setName] = useState('');
  const [questions, setQuestions] = useState<Partial<Question>[]>([]);

  if (!isOpen) return null;

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: `temp_${Date.now()}`,
        text: '',
        type: 'text',
        required: false,
        order: questions.length,
        options: [],
      },
    ]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  const addOption = (questionIndex: number) => {
    const updated = [...questions];
    const options = updated[questionIndex].options || [];
    updated[questionIndex] = { ...updated[questionIndex], options: [...options, ''] };
    setQuestions(updated);
  };

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updated = [...questions];
    const options = [...(updated[questionIndex].options || [])];
    options[optionIndex] = value;
    updated[questionIndex] = { ...updated[questionIndex], options };
    setQuestions(updated);
  };

  const removeOption = (questionIndex: number, optionIndex: number) => {
    const updated = [...questions];
    const options = [...(updated[questionIndex].options || [])];
    options.splice(optionIndex, 1);
    updated[questionIndex] = { ...updated[questionIndex], options };
    setQuestions(updated);
  };

  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === questions.length - 1)
    ) {
      return;
    }
    const updated = [...questions];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setQuestions(updated);
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      alert('Nome do questionário é obrigatório');
      return;
    }
    if (questions.length === 0) {
      alert('Adicione pelo menos uma pergunta');
      return;
    }
    onSubmit(name, questions);
    setName('');
    setQuestions([]);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-content">
            Criar Questionário {type === 'pre_event' ? 'Pré-Evento' : 'Pós-Evento'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-surface-muted rounded-lg transition-colors"
          >
            <X size={24} className="text-content-subtle" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="label">Nome do Questionário *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="Ex: Pesquisa de Satisfação"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="label mb-0">Perguntas</label>
              <button
                type="button"
                onClick={addQuestion}
                className="btn-outline flex items-center gap-2 text-sm"
              >
                <Plus size={16} />
                Adicionar Pergunta
              </button>
            </div>

            <div className="space-y-4">
              {questions.map((question, qIndex) => (
                <div key={question.id} className="p-4 border border-border rounded-lg">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="text-sm font-medium text-content-subtle">
                      Pergunta {qIndex + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveQuestion(qIndex, 'up')}
                        disabled={qIndex === 0}
                        className="p-1 hover:bg-surface-muted rounded disabled:opacity-30"
                      >
                        <ChevronUp size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveQuestion(qIndex, 'down')}
                        disabled={qIndex === questions.length - 1}
                        className="p-1 hover:bg-surface-muted rounded disabled:opacity-30"
                      >
                        <ChevronDown size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeQuestion(qIndex)}
                        className="p-1 hover:bg-red-50 text-content-subtle hover:text-red-600 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={question.text || ''}
                    onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
                    className="input-field mb-3"
                    placeholder="Texto da pergunta"
                  />

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <select
                      value={question.type || 'text'}
                      onChange={(e) => updateQuestion(qIndex, 'type', e.target.value)}
                      className="input-field"
                    >
                      {Object.entries(questionTypeLabels).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>

                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={question.required || false}
                        onChange={(e) => updateQuestion(qIndex, 'required', e.target.checked)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-content">Obrigatória</span>
                    </label>
                  </div>

                  {question.type === 'multiple_choice' && (
                    <div className="space-y-2">
                      <label className="text-sm text-content-subtle">Opções:</label>
                      {(question.options || []).map((option, oIndex) => (
                        <div key={oIndex} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                            className="input-field flex-1"
                            placeholder={`Opção ${oIndex + 1}`}
                          />
                          <button
                            type="button"
                            onClick={() => removeOption(qIndex, oIndex)}
                            className="p-1 hover:bg-red-50 text-content-subtle hover:text-red-600 rounded"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addOption(qIndex)}
                        className="text-sm text-primary hover:underline"
                      >
                        + Adicionar opção
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {questions.length === 0 && (
                <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
                  <p className="text-content-subtle">Nenhuma pergunta adicionada</p>
                  <button
                    type="button"
                    onClick={addQuestion}
                    className="btn-outline mt-3"
                  >
                    Adicionar primeira pergunta
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 p-6 border-t border-border sticky bottom-0 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="btn-primary"
          >
            Criar Questionário
          </button>
        </div>
      </div>
    </div>
  );
}
