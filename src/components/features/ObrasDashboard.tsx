// src/components/features/ObrasDashboard.tsx
"use client";

import React, { useState } from 'react';
import { PropertyCard } from './PropertyCard';
import { PropertyCard as PropertyCardType } from '@/types';

interface ObrasDashboardProps {
  initialObras: PropertyCardType[];
}

export function ObrasDashboard({ initialObras }: ObrasDashboardProps) {
  const [obras, setObras] = useState<PropertyCardType[]>(initialObras);
  const [novaObraTitle, setNovaObraTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleAddObra = (e: React.FormEvent) => {
    // ... (Mantenha o código existente do handleAddObra igualzinho)
    e.preventDefault();
    if (!novaObraTitle.trim()) return;

    const novaObra: PropertyCardType = {
      id: `obra-${Date.now()}`,
      title: novaObraTitle,
      type: 'obra',
      description: '',
      sections: [
        {
          id: `sec-init-${Date.now()}`,
          title: 'Fase Inicial (Documentação)',
          items: [
            { id: `item-1-${Date.now()}`, title: 'Alvará de Construção', isCompleted: false },
            { id: `item-2-${Date.now()}`, title: 'Matrícula do Terreno', isCompleted: false },
          ]
        }
      ]
    };

    setObras([novaObra, ...obras]);
    setNovaObraTitle('');
    setIsCreating(false);
  };

  // NOVA FUNÇÃO: Exclui a Obra do estado global do Painel
  const handleDeleteObra = (obraId: string) => {
    if (!window.confirm("ATENÇÃO: Tem certeza que deseja excluir este empreendimento inteiro?")) return;
    setObras(obras.filter(obra => obra.id !== obraId));
  };

  return (
    <div className="p-8 min-h-screen bg-gray-50">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Acompanhamento de Obras</h1>
          <p className="text-sm text-gray-500 mt-1">Gerencie documentações, prazos e planilhas dos empreendimentos.</p>
        </div>

        {!isCreating && (
          <button
            onClick={() => setIsCreating(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg transition-colors shadow-sm flex items-center gap-2 self-start sm:self-auto"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nova Obra
          </button>
        )}
      </div>

      {isCreating && (
        <form onSubmit={handleAddObra} className="mb-8 p-5 bg-white border border-gray-200 rounded-xl shadow-sm max-w-md animate-in fade-in slide-in-from-top-4 duration-200">
          <h3 className="font-semibold text-gray-800 mb-3 text-base">Cadastrar Novo Empreendimento</h3>
          <div className="flex flex-col gap-3">
            <input
              type="text"
              required
              value={novaObraTitle}
              onChange={(e) => setNovaObraTitle(e.target.value)}
              placeholder="Ex: Casa 44 - São Gonçalo"
              className="w-full text-sm p-2.5 bg-gray-50 border border-gray-200 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg outline-none transition-all"
            />
            <div className="flex justify-end gap-2 text-sm font-medium mt-1">
              <button
                type="button"
                onClick={() => { setIsCreating(false); setNovaObraTitle(''); }}
                className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm"
              >
                Criar Obra
              </button>
            </div>
          </div>
        </form>
      )}

      {obras.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl bg-white">
          <p className="text-gray-400 font-medium">Nenhuma obra cadastrada ainda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {obras.map((obra) => (
            <PropertyCard 
              key={obra.id} 
              property={obra} 
              onDeleteObra={handleDeleteObra} // Repassando a função para o filho
            />
          ))}
        </div>
      )}
    </div>
  );
}