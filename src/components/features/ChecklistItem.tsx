"use client";

import React, { useState } from 'react';
import { Attachment } from '@/types';

interface ChecklistItemProps {
  title: string;
  isCompleted: boolean;
  onToggle: () => void;
  description?: string;
  date?: string;
  value?: number;
  attachments?: Attachment[]; // RECEBENDO A LISTA DE ARQUIVOS ANEXADOS
  onUpdateDetails: (description: string, date: string, value: number) => void;
  onDelete: () => void;
  onUploadFile: (file: File) => Promise<any>;
  onRemoveAttachment: (attachmentId: string) => Promise<void>; // NOVA PROP PARA APAGAR ARQUIVO INDIVIDUAL
}

export function ChecklistItem({ 
  title, 
  isCompleted, 
  onToggle, 
  description = '', 
  date = '', 
  value = 0,
  attachments = [], // Inicializa com lista vazia por segurança
  onUpdateDetails,
  onDelete,
  onUploadFile,
  onRemoveAttachment
}: ChecklistItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localDesc, setLocalDesc] = useState(description);
  const [localDate, setLocalDate] = useState(date);
  const [localValue, setLocalValue] = useState(value);
  const [isUploading, setIsUploading] = useState(false);

  const handleBlur = () => {
    onUpdateDetails(localDesc, localDate, localValue);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];

    setIsUploading(true);
    await onUploadFile(file);
    setIsUploading(false);
    
    // Limpa o input para permitir anexar o mesmo arquivo novamente se o usuário quiser
    e.target.value = '';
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
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer flex items-center gap-1.5"
            title="Editar detalhes"
          >
            {/* Indicador visual de quantos anexos essa tarefa possui */}
            {attachments && attachments.length > 0 && (
              <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                📎 {attachments.length}
              </span>
            )}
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

          {/* NOVA ÁREA DE ANEXOS MÚLTIPLOS COM LISTAGEM E BOTÃO DE ADICIONAR */}
          <div className="mt-4 pt-3 border-t border-gray-200/60">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-gray-500 uppercase">
                Anexos e Comprovantes
              </label>
              
              {/* BOTÃO DE UPLOAD */}
              <label className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                isUploading 
                  ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' 
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200/50 cursor-pointer shadow-2xs'
              }`}>
                {isUploading ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-blue-600" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Enviando...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Anexar Arquivo</span>
                  </>
                )}
                <input
                  type="file"
                  disabled={isUploading}
                  accept=".pdf, image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
            </div>

            {/* LISTA DE ARQUIVOS SALVOS NO BANCO */}
            {attachments && attachments.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                {attachments.map((att) => (
                  <div 
                    key={att.id} 
                    className="flex items-center justify-between bg-white p-2 rounded-md border border-gray-200/80 shadow-2xs group hover:border-blue-300 transition-colors text-xs"
                  >
                    <a 
                      href={att.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 font-medium truncate flex-1 flex items-center gap-1.5 mr-2"
                      title={att.name}
                    >
                      <span className="shrink-0">📄</span>
                      <span className="truncate underline decoration-blue-200">{att.name}</span>
                    </a>
                    
                    <button
                      type="button"
                      onClick={() => onRemoveAttachment(att.id)}
                      className="text-gray-300 hover:text-red-500 font-bold px-1 py-0.5 rounded transition-colors cursor-pointer shrink-0"
                      title="Remover este anexo"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic py-2 text-center bg-gray-100/50 rounded border border-dashed border-gray-200">
                Nenhum documento ou comprovante anexado a esta tarefa.
              </p>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={onDelete}
                className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Excluir Tarefa Inteira
              </button>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}