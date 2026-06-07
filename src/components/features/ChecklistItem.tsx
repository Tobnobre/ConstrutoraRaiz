// src/components/features/ChecklistItem.tsx
"use client";

import React, { useState } from 'react';

interface ChecklistItemProps {
  title: string;
  isCompleted: boolean;
  onToggle: () => void;
  description?: string;
  date?: string;
  value?: number; // Agora como number
  onUpdateDetails: (description: string, date: string, value: number) => void;
  // NOVA FUNÇÃO: Passada pelo pai para excluir esta tarefa
  onDelete: () => void;
}

export function ChecklistItem({ 
  title, 
  isCompleted, 
  onToggle, 
  description = '', 
  date = '', 
  value = 0,
  onUpdateDetails,
  onDelete // Recebendo a prop
}: ChecklistItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localDesc, setLocalDesc] = useState(description);
  const [localDate, setLocalDate] = useState(date);
  const [localValue, setLocalValue] = useState(value);
  const [localFileName, setLocalFileName] = useState('');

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
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Custo/Valor (R$)</label>
              <input
                type="number"
                step="0.01"
                value={localValue || ''}
                onChange={(e) => setLocalValue(parseFloat(e.target.value) || 0)}
                onBlur={handleBlur}
                placeholder="0.00"
                className="w-full text-sm p-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* ÁREA DE ANEXO E BOTÃO DE EXCLUIR */}
          <div className="mt-4 pt-3 border-t border-gray-200/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">
                Anexar Documento
              </label>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold rounded-md transition-colors flex items-center gap-2 border border-blue-200/50">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                  Escolher Arquivo
                  <input
                    type="file"
                    accept=".pdf, image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        setLocalFileName(e.target.files[0].name);
                      } else {
                        setLocalFileName('');
                      }
                    }}
                  />
                </label>
                <span className="text-xs text-gray-500 italic truncate max-w-[150px]" title={localFileName}>
                  {localFileName || "Nenhum arquivo anexado"}
                </span>
              </div>
            </div>

            {/* BOTÃO EXCLUIR TAREFA */}
            <button
              onClick={onDelete}
              className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1 self-start sm:self-end"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Excluir Tarefa
            </button>
          </div>
        </div>
      )}
    </li>
  );
}