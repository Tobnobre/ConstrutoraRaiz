"use client";

import React, { useState } from 'react';

// Tipagem do que esse componente espera receber
interface ChecklistItemProps {
  title: string;
  isCompleted: boolean;
  onToggle: () => void; // Função que o pai vai passar para atualizar o estado
  description?: string; // Detalhes adicionais, como "Válido até 12/2024" ou "Valor: ..."
  date?: string; // Data relevante, como "Data de Vencimento: 12/2024"
  value?: string; // Valor relevante, como "Valor: R$ 10.000"
  onUpdateDetails: (description: string, date: string, value: string) => void;
}

export function ChecklistItem({ 
  title, 
  isCompleted, 
  onToggle, 
  description = '', 
  date = '', 
  value = '',
  onUpdateDetails 
}: ChecklistItemProps) {
  // Estado de UI: Controla apenas se a gaveta desta tarefa está visível
  const [isExpanded, setIsExpanded] = useState(false);
  // Estados locais para controlar o texto dos inputs enquanto o usuário digita
  const [localDesc, setLocalDesc] = useState(description);
  const [localDate, setLocalDate] = useState(date);
  const [localValue, setLocalValue] = useState(value);

  // Função que envia as alterações para o componente pai
  const handleBlur = () => {
    onUpdateDetails(localDesc, localDate, localValue);
  };

  return (
    <li className="flex flex-col gap-1 border-b border-gray-50 pb-2 last:border-none last:pb-0">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isCompleted}
          onChange={onToggle}
          className="mt-1 w-4 h-4 text-blue-600 rounded border-gray-300 cursor-pointer"
        />
        
        <div className="flex-1 flex justify-between items-center">
          <span className={`text-sm transition-all duration-200 ${isCompleted ? "text-gray-400 line-through" : "text-gray-700 font-medium"}`}>
            {title}
          </span>
          
          {/* A seta agora SEMPRE aparece para todos os itens */}
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Editar detalhes"
          >
            <svg 
              className={`w-4 h-4 transform transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`} 
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Gaveta de Edição/Detalhes */}
      {isExpanded && (
        <div className="ml-7 mt-2 p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-3 shadow-inner">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Descrição do Documento</label>
            <textarea
              value={localDesc}
              onChange={(e) => setLocalDesc(e.target.value)}
              onBlur={handleBlur}
              placeholder="Ex: Emitido pela prefeitura, necessita renovação..."
              className="w-full text-sm p-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:border-blue-500 resize-none h-16"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Prazo/Vencimento</label>
              <input
                type="date"
                value={localDate}
                onChange={(e) => setLocalDate(e.target.value)}
                onBlur={handleBlur}
                className="w-full text-sm p-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Custo/Valor</label>
              <input
                type="text"
                value={localValue}
                onChange={(e) => setLocalValue(e.target.value)}
                onBlur={handleBlur}
                placeholder="R$ 0,00"
                className="w-full text-sm p-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      )}
    </li>
  );
}