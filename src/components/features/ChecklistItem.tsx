"use client";

import React, { useState } from 'react';

interface ChecklistItemProps {
  title: string;
  isCompleted: boolean;
  onToggle: () => void;
  description?: string;
  date?: string;
  value?: number;
  fileUrl?: string; // Recebendo a URL do anexo que veio do Supabase
  onUpdateDetails: (description: string, date: string, value: number) => void;
  onDelete: () => void;
  // Passada pelo pai para fazer o upload do arquivo
  onUploadFile: (file: File) => Promise<string | null>;
}

export function ChecklistItem({ 
  title, 
  isCompleted, 
  onToggle, 
  description = '', 
  date = '', 
  value = 0,
  fileUrl = '',
  onUpdateDetails,
  onDelete,
  onUploadFile // Recebendo a prop
}: ChecklistItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localDesc, setLocalDesc] = useState(description);
  const [localDate, setLocalDate] = useState(date);
  const [localValue, setLocalValue] = useState(value);
  
  // NOVO ESTADO DE UX: Controla se o arquivo está subindo para a nuvem no momento
  const [isUploading, setIsUploading] = useState(false);

  const handleBlur = () => {
    onUpdateDetails(localDesc, localDate, localValue);
  };

  // FUNÇÃO: Gerencia a escolha do arquivo e aciona o upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];

    setIsUploading(true); // Bloqueia a UI e mostra o spinner
    
    await onUploadFile(file); // Envia para o bucket no Supabase Storage
    
    setIsUploading(false); // Libera a UI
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
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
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

          {/* ÁREA DE ANEXO DE ARQUIVO COM ESTADO DE CARREGAMENTO E LINK AZUL */}
          <div className="mt-4 pt-3 border-t border-gray-200/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">
                Anexo do Documento
              </label>
              
              <div className="flex flex-wrap items-center gap-3">
                {/* BOTÃO DE UPLOAD (Desabilita e muda visual se estiver fazendo upload) */}
                <label className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                  isUploading 
                    ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' 
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200/50 cursor-pointer'
                }`}>
                  {isUploading ? (
                    <>
                      <svg className="animate-spin h-3.5 w-3.5 text-blue-600" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Enviando para nuvem...
                    </>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                      {fileUrl ? 'Substituir Arquivo' : 'Anexar Arquivo'}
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
                
                {/* LINK AZUL CLICÁVEL (Aparece apenas se já existir um arquivo gravado no banco!) */}
                {fileUrl && !isUploading && (
                  <a 
                    href={fileUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 underline decoration-blue-300 flex items-center gap-1 bg-white px-2 py-1 rounded border border-blue-100 shadow-2xs"
                  >
                    <span>📄 Ver Documento</span>
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                )}
              </div>
            </div>

            <button
              onClick={onDelete}
              className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1 self-start sm:self-end cursor-pointer mt-2 sm:mt-0"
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