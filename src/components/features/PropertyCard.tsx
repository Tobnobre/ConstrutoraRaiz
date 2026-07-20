"use client";

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { ChecklistItem } from './ChecklistItem';
import { PropertyCard as PropertyCardType } from '@/types';
// IMPORTANDO O KIT DE ATUALIZAÇÃO DO SUPABASE:
import { 
  updateItemStatus, 
  updateItemDetails, 
  updateObraMeta, 
  deleteItem, 
  deleteSection,
  createSection, 
  createItem,
  addAttachmentToItem,      // Importando a nova função que adiciona ao array
  removeAttachmentFromItem,  // Importando a nova função que remove do array
  uploadItemFile
} from '@/lib/api';

interface PropertyCardProps {
  property: PropertyCardType;
  onDeleteObra: (id: string) => void;
}

export function PropertyCard({ property, onDeleteObra }: PropertyCardProps) {
  const [propertyData, setPropertyData] = useState(property);

  const totalItems = propertyData.sections.reduce((acc, section) => acc + section.items.length, 0);
  const completedItems = propertyData.sections.reduce((acc, section) => 
    acc + section.items.filter(item => item.isCompleted).length, 0
  );
  
  const progressPercentage = totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100);

  // 2. NOVA FUNÇÃO: Dispara o upload na API e atualiza a URL localmente (Optimistic UI)
  const handleUploadFile = async (sectionId: string, itemId: string, file: File) => {
    const urlPublica = await uploadItemFile(itemId, file);

    if (urlPublica) {
      // Se subiu com sucesso, atualizamos a fileUrl no nosso estado do React na hora!
      const newSections = propertyData.sections.map(section => {
        if (section.id !== sectionId) return section;
        const newItems = section.items.map(item => {
          if (item.id !== itemId) return item;
          return { ...item, fileUrl: urlPublica };
        });
        return { ...section, items: newItems };
      });

      setPropertyData({ ...propertyData, sections: newSections });
      return urlPublica;
    } else {
      alert("Houve um erro ao enviar o arquivo para a nuvem. Verifique sua conexão ou tente um arquivo menor.");
      return null;
    }
  };

  // ATUALIZADO: Salva o clique do Checkbox em tempo real no banco!
  const handleToggleItem = async (sectionId: string, itemId: string) => {
    // Primeiro descobrimos qual será o novo status visual da caixinha
    let novoStatus = false;

    const newSections = propertyData.sections.map(section => {
      if (section.id !== sectionId) return section;
      const newItems = section.items.map(item => {
        if (item.id !== itemId) return item;
        novoStatus = !item.isCompleted;
        return { ...item, isCompleted: novoStatus };
      });
      return { ...section, items: newItems };
    });

    // Atualização Otimista: mudamos a tela instantaneamente para o usuário não sentir lag
    setPropertyData({ ...propertyData, sections: newSections });

    // Enviamos para o Supabase no fundo (Background)
    await updateItemStatus(itemId, novoStatus);
  };

  // ATUALIZADO: Salva os detalhes (texto, data, valor) no banco quando o usuário termina de digitar (onBlur)
  const handleUpdateItemDetails = async (sectionId: string, itemId: string, desc: string, date: string, val: number) => {
    const newSections = propertyData.sections.map(section => {
      if (section.id !== sectionId) return section;
      const newItems = section.items.map(item => {
        if (item.id !== itemId) return item;
        return { ...item, description: desc, date: date, value: val }; 
      });
      return { ...section, items: newItems };
    });

    setPropertyData({ ...propertyData, sections: newSections });

    // Envia a gravação silenciosa para o PostgreSQL
    await updateItemDetails(itemId, desc, date, val);
  };

  // Salva a descrição da obra e a planilha quando o usuário tira o foco dos campos do cabeçalho
  const handleBlurHeader = async () => {
    await updateObraMeta(
      propertyData.id, 
      propertyData.description || '', 
      propertyData.spreadsheetUrl || ''
    );
  };

  // ATUALIZADO: Agora é async e chama deleteItem ao final
  const handleDeleteItem = async (sectionId: string, itemId: string) => {
    if (!window.confirm("Tem certeza que deseja excluir esta tarefa?")) return;
    
    // Atualização Otimista: removemos o item visualmente na hora
    const newSections = propertyData.sections.map(section => {
      if (section.id !== sectionId) return section;
      return { ...section, items: section.items.filter(item => item.id !== itemId) };
    });
    setPropertyData({ ...propertyData, sections: newSections });

    // Enviamos a ordem de exclusão para o PostgreSQL
    await deleteItem(itemId);
  };

  // 3. ATUALIZADO: Agora é async e chama deleteSection ao final
  const handleDeleteSection = async (sectionId: string) => {
    if (!window.confirm("Tem certeza que deseja excluir esta etapa inteira e todas as suas tarefas?")) return;
    
    // Atualização Otimista: removemos a seção inteira visualmente na hora
    const newSections = propertyData.sections.filter(section => section.id !== sectionId);
    setPropertyData({ ...propertyData, sections: newSections });

    // Enviamos a ordem de exclusão para o PostgreSQL
    await deleteSection(sectionId);
  };

  // 2. ATUALIZADO (ID SWAP PARA SEÇÕES):
  const handleAddSection = async () => {
    const sectionTitle = window.prompt("Digite o nome da nova etapa/seção:");
    if (!sectionTitle || !sectionTitle.trim()) return;

    // A) Geramos um ID temporário e mostramos na tela NA HORA (Optimistic UI)
    const tempId = `temp-sec-${Date.now()}`;
    const newSectionTemp = { id: tempId, title: sectionTitle.trim(), items: [] };
    
    // Atualizamos o estado visual com a seção temporária
    const estadoComTemp = { ...propertyData, sections: [...propertyData.sections, newSectionTemp] };
    setPropertyData(estadoComTemp);

    // B) Enviamos para o Supabase gerar o UUID oficial em background
    const secaoReal = await createSection(propertyData.id, sectionTitle.trim());

    if (secaoReal) {
      // C) O PULO DO GATO (ID SWAP): A resposta chegou! Substituímos o ID temporário pelo UUID real!
      setPropertyData(prevData => ({
        ...prevData,
        sections: prevData.sections.map(sec => 
          sec.id === tempId ? { ...sec, id: secaoReal.id } : sec
        )
      }));
    } else {
      alert("Erro ao salvar nova etapa no servidor. Dê um F5 para sincronizar.");
    }
  };

  // 3. ATUALIZADO (ID SWAP PARA TAREFAS):
  const handleAddItem = async (sectionId: string) => {
    const itemTitle = window.prompt("Digite o nome do novo documento ou tarefa:");
    if (!itemTitle || !itemTitle.trim()) return;

    // A) Geramos ID temporário e mostramos na tela NA HORA
    const tempId = `temp-item-${Date.now()}`;
    const newItemTemp = { id: tempId, title: itemTitle.trim(), isCompleted: false };

    // Atualizamos o estado visual na hora para o usuário ver a tarefa criada
    const estadoComTemp = {
      ...propertyData,
      sections: propertyData.sections.map(section => {
        if (section.id !== sectionId) return section;
        return { ...section, items: [...section.items, newItemTemp] };
      })
    };
    setPropertyData(estadoComTemp);

    // B) Enviamos para o Supabase gerar a linha relacional com UUID oficial
    // Nota: Se a seção acabou de ser criada, o sectionId já terá sido trocado para o UUID real!
    const itemReal = await createItem(sectionId, itemTitle.trim());

    if (itemReal) {
      // C) O PULO DO GATO (ID SWAP): Trocamos o tempId da tarefa pelo UUID oficial do PostgreSQL!
      setPropertyData(prevData => ({
        ...prevData,
        sections: prevData.sections.map(section => {
          if (section.id !== sectionId) return section;
          return {
            ...section,
            items: section.items.map(item => 
              item.id === tempId ? { ...item, id: itemReal.id } : item
            )
          };
        })
      }));
    } else {
      alert("Erro ao salvar nova tarefa no servidor. Dê um F5 para sincronizar.");
    }
  };

  // 2. NOVA FUNÇÃO: Adiciona um arquivo ao array JSONB da tarefa (Optimistic UI)
  const handleAddAttachment = async (sectionId: string, itemId: string, file: File) => {
    // Primeiro localizamos os anexos que a tarefa já possui na nossa memória local
    const section = propertyData.sections.find(s => s.id === sectionId);
    const item = section?.items.find(i => i.id === itemId);
    const currentAtts = item?.attachments || [];

    // Enviamos para a nuvem e para o PostgreSQL via nossa nova API
    const updatedList = await addAttachmentToItem(itemId, currentAtts, file);

    if (updatedList) {
      // Se subiu com sucesso, atualizamos a tela instantaneamente com a nova lista!
      const newSections = propertyData.sections.map(sec => {
        if (sec.id !== sectionId) return sec;
        const newItems = sec.items.map(it => {
          if (it.id !== itemId) return it;
          return { ...it, attachments: updatedList };
        });
        return { ...sec, items: newItems };
      });

      setPropertyData({ ...propertyData, sections: newSections });
      return updatedList;
    } else {
      alert("Houve um erro ao anexar o arquivo. Verifique sua conexão e tente novamente.");
      return null;
    }
  };

  // 3. NOVA FUNÇÃO: Remove um arquivo específico da lista JSONB da tarefa
  const handleRemoveAttachment = async (sectionId: string, itemId: string, attachmentId: string) => {
    if (!window.confirm("Tem certeza que deseja apagar este anexo?")) return;

    const section = propertyData.sections.find(s => s.id === sectionId);
    const item = section?.items.find(i => i.id === itemId);
    const currentAtts = item?.attachments || [];

    // Atualização Otimista: removemos o anexo da tela imediatamente
    const updatedList = currentAtts.filter(a => a.id !== attachmentId);
    const newSections = propertyData.sections.map(sec => {
      if (sec.id !== sectionId) return sec;
      const newItems = sec.items.map(it => {
        if (it.id !== itemId) return it;
        return { ...it, attachments: updatedList };
      });
      return { ...sec, items: newItems };
    });
    setPropertyData({ ...propertyData, sections: newSections });

    // Enviamos a ordem silenciosa para o banco de dados
    await removeAttachmentFromItem(itemId, currentAtts, attachmentId);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="flex-1">{propertyData.title}</CardTitle>
          <button 
            onClick={() => onDeleteObra(propertyData.id)}
            className="text-gray-300 hover:text-red-500 transition-colors p-1 cursor-pointer"
            title="Excluir Obra"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
        
        <div className="mt-2">
          <textarea
            value={propertyData.description || ''}
            onChange={(e) => setPropertyData({ ...propertyData, description: e.target.value })}
            onBlur={handleBlurHeader} // <-- GATILHO DE SALVAMENTO AO SAIR DO CAMPO!
            placeholder="Adicione uma descrição detalhada para esta obra..."
            className="w-full text-sm text-gray-600 bg-transparent hover:bg-gray-100/50 focus:bg-white focus:ring-1 focus:ring-blue-500 p-1.5 rounded transition-all resize-none h-12 border-none focus:outline-none placeholder:text-gray-400 placeholder:italic"
          />
        </div>

        <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2">
          <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
            Planilha:
          </label>
          <div className="flex items-center gap-1 w-full sm:w-1/2">
            <input
              type="url"
              value={propertyData.spreadsheetUrl || ''}
              onChange={(e) => setPropertyData({ ...propertyData, spreadsheetUrl: e.target.value })}
              onBlur={handleBlurHeader} // <-- GATILHO DE SALVAMENTO DA PLANILHA!
              placeholder="Link externo..."
              className={`flex-1 text-xs bg-white border border-gray-200 focus:border-gray-400 focus:ring-1 focus:ring-gray-400 p-1.5 rounded transition-all outline-none ${
                propertyData.spreadsheetUrl ? 'text-blue-600 underline' : 'text-gray-500'
              }`}
            />
            {propertyData.spreadsheetUrl && (
              <a 
                href={propertyData.spreadsheetUrl.startsWith('http') ? propertyData.spreadsheetUrl : `https://${propertyData.spreadsheetUrl}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-1.5 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors shrink-0"
                title="Acessar Planilha"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}
          </div>
        </div>
        
        <div className="mt-5">
          <div className="flex justify-between text-xs mb-1 text-gray-500 font-medium">
            <span>Progresso da Obra</span>
            <span>{progressPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-500 ease-out" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {propertyData.sections.map((section) => (
          <div key={section.id} className="mb-6 last:mb-0 relative group">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-semibold text-sm uppercase tracking-wider text-gray-500">
                {section.title}
              </h4>
              <button
                onClick={() => handleDeleteSection(section.id)}
                className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                title="Excluir Seção"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <ul className="space-y-4">
              {section.items.map((item) => (
                <ChecklistItem 
                  key={item.id} 
                  title={item.title} 
                  isCompleted={item.isCompleted} 
                  description={item.description}
                  date={item.date}
                  value={item.value}
                  attachments={item.attachments} // <-- Entregando a lista completa de anexos!
                  onToggle={() => handleToggleItem(section.id, item.id)} 
                  onUpdateDetails={(desc, date, val) => 
                    handleUpdateItemDetails(section.id, item.id, desc, date, val)
                  }
                  onDelete={() => handleDeleteItem(section.id, item.id)}
                  // Passando as novas funções de adicionar e remover anexos!
                  onUploadFile={(file) => handleAddAttachment(section.id, item.id, file)}
                  onRemoveAttachment={(attId) => handleRemoveAttachment(section.id, item.id, attId)}
                />
              ))}
            </ul>

            <button
              onClick={() => handleAddItem(section.id)}
              className="mt-2 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 hover:bg-gray-100 font-medium transition-colors px-2 py-1.5 rounded-md cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Adicionar nova tarefa
            </button>
          </div>
        ))}

        <div className="mt-6 pt-4 border-t border-gray-100">
          <button
            onClick={handleAddSection}
            className="w-full py-2.5 border-2 border-dashed border-gray-300 text-gray-500 hover:text-gray-700 hover:border-gray-400 hover:bg-gray-50 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Adicionar Nova Etapa/Seção
          </button>
        </div>
      </CardContent>
    </Card>
  );
}