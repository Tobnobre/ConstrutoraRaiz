// src/components/features/ObrasDashboard.tsx
"use client";

import React, { useState } from 'react';
import { PropertyCard } from './PropertyCard';
import { PropertyCard as PropertyCardType } from '@/types';
import { createObra, deleteObra } from '@/lib/api'; // Importando nossa função do banco

interface ObrasDashboardProps {
  initialObras: PropertyCardType[];
}

export function ObrasDashboard({ initialObras }: ObrasDashboardProps) {
  const [obras, setObras] = useState<PropertyCardType[]>(initialObras);
  const [novaObraTitle, setNovaObraTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  
  //  Controla se estamos esperando a resposta do servidor na nuvem
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Agora é 'async' para esperar o Supabase responder
  const handleAddObra = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaObraTitle.trim() || isSubmitting) return;

    setIsSubmitting(true); // Trava o botão e avisa que está processando

    // Chama a nossa API que insere de verdade no PostgreSQL
    const novaObraReal = await createObra(novaObraTitle.trim());

    if (novaObraReal) {
      // Se o banco salvou com sucesso e devolveu a obra, adicionamos no topo da nossa tela!
      setObras([novaObraReal, ...obras]);
      setNovaObraTitle('');
      setIsCreating(false);
    } else {
      alert("Houve um erro ao salvar a obra no servidor. Tente novamente.");
    }

    setIsSubmitting(false); // Libera o botão
  };

  // ATUALIZADO: Agora é async e apaga no servidor real
  const handleDeleteObra = async (obraId: string) => {
    if (!window.confirm("ATENÇÃO: Tem certeza que deseja excluir este empreendimento inteiro?")) return;
    
    // Atualização Otimista: removemos a obra da tela imediatamente
    setObras(obras.filter(obra => obra.id !== obraId));

    // Enviamos o comando de exclusão definitiva para o Supabase
    const sucesso = await deleteObra(obraId);
    
    if (!sucesso) {
      alert("Houve um problema ao excluir a obra no banco de dados. Dê um F5 para sincronizar a lista.");
    }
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

      {/* FORMULÁRIO ATUALIZADO COM ESTADO DE CARREGAMENTO */}
      {isCreating && (
        <form onSubmit={handleAddObra} className="mb-8 p-5 bg-white border border-gray-200 rounded-xl shadow-sm max-w-md animate-in fade-in slide-in-from-top-4 duration-200">
          <h3 className="font-semibold text-gray-800 mb-3 text-base">Cadastrar Novo Empreendimento</h3>
          <div className="flex flex-col gap-3">
            <input
              type="text"
              required
              disabled={isSubmitting} // Desabilita o input enquanto salva
              value={novaObraTitle}
              onChange={(e) => setNovaObraTitle(e.target.value)}
              placeholder="Ex: Casa 44 - São Gonçalo"
              className="w-full text-gray-800 text-sm p-2.5 bg-gray-50 border border-gray-200 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg outline-none transition-all disabled:opacity-50"
            />
            <div className="flex justify-end gap-2 text-sm font-medium mt-1">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => { setIsCreating(false); setNovaObraTitle(''); }}
                className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm flex items-center gap-2 disabled:bg-blue-400 cursor-pointer"
              >
                {/* Se estiver salvando, mostra um spinner animado no botão! */}
                {isSubmitting && (
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                {isSubmitting ? 'Salvando no banco...' : 'Criar Obra'}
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
              onDeleteObra={handleDeleteObra}
            />
          ))}
        </div>
      )}
    </div>
  );
}