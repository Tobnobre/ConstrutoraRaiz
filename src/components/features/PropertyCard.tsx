// src/components/features/PropertyCard.tsx
"use client";

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { ChecklistItem } from './ChecklistItem';
import { PropertyCard as PropertyCardType } from '@/types';

interface PropertyCardProps {
  property: PropertyCardType;
  // NOVA FUNÇÃO: Passada pelo Dashboard para deletar a obra inteira
  onDeleteObra: (id: string) => void;
}

export function PropertyCard({ property, onDeleteObra }: PropertyCardProps) {
  const [propertyData, setPropertyData] = useState(property);

  const totalItems = propertyData.sections.reduce((acc, section) => acc + section.items.length, 0);
  const completedItems = propertyData.sections.reduce((acc, section) => 
    acc + section.items.filter(item => item.isCompleted).length, 0
  );
  
  const progressPercentage = totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100);

  const handleToggleItem = (sectionId: string, itemId: string) => {
    const newSections = propertyData.sections.map(section => {
      if (section.id !== sectionId) return section;
      const newItems = section.items.map(item => {
        if (item.id !== itemId) return item;
        return { ...item, isCompleted: !item.isCompleted };
      });
      return { ...section, items: newItems };
    });
    setPropertyData({ ...propertyData, sections: newSections });
  };

  const handleUpdateItemDetails = (sectionId: string, itemId: string, desc: string, date: string, val: number) => {
    const newSections = propertyData.sections.map(section => {
      if (section.id !== sectionId) return section;
      const newItems = section.items.map(item => {
        if (item.id !== itemId) return item;
        return { ...item, description: desc, date: date, value: val }; 
      });
      return { ...section, items: newItems };
    });
    setPropertyData({ ...propertyData, sections: newSections });
  };

  const handleAddSection = () => {
    const sectionTitle = window.prompt("Digite o nome da nova etapa/seção:");
    if (!sectionTitle || !sectionTitle.trim()) return;

    const newSection = {
      id: `sec-${Date.now()}`,
      title: sectionTitle.trim(),
      items: []
    };
    setPropertyData({ ...propertyData, sections: [...propertyData.sections, newSection] });
  };

  const handleAddItem = (sectionId: string) => {
    const itemTitle = window.prompt("Digite o nome do novo documento ou tarefa:");
    if (!itemTitle || !itemTitle.trim()) return;

    const newSections = propertyData.sections.map(section => {
      if (section.id !== sectionId) return section;
      const newItem = { id: `item-${Date.now()}`, title: itemTitle.trim(), isCompleted: false };
      return { ...section, items: [...section.items, newItem] };
    });
    setPropertyData({ ...propertyData, sections: newSections });
  };

  // NOVA FUNÇÃO: Excluir Tarefa
  const handleDeleteItem = (sectionId: string, itemId: string) => {
    if (!window.confirm("Tem certeza que deseja excluir esta tarefa?")) return;
    
    const newSections = propertyData.sections.map(section => {
      if (section.id !== sectionId) return section;
      // Filtra (remove) o item que tem o ID igual ao que queremos deletar
      return { ...section, items: section.items.filter(item => item.id !== itemId) };
    });
    setPropertyData({ ...propertyData, sections: newSections });
  };

  // NOVA FUNÇÃO: Excluir Seção
  const handleDeleteSection = (sectionId: string) => {
    if (!window.confirm("Tem certeza que deseja excluir esta etapa inteira e todas as suas tarefas?")) return;
    
    // Filtra (remove) a seção inteira
    const newSections = propertyData.sections.filter(section => section.id !== sectionId);
    setPropertyData({ ...propertyData, sections: newSections });
  };

  return (
    <Card>
      <CardHeader>
        {/* Adicionado o ícone de Lixeira no título do Card */}
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="flex-1">{propertyData.title}</CardTitle>
          <button 
            onClick={() => onDeleteObra(propertyData.id)}
            className="text-gray-300 hover:text-red-500 transition-colors p-1"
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
            placeholder="Adicione uma descrição detalhada para esta obra..."
            className="w-full text-sm text-gray-600 bg-transparent hover:bg-gray-100/50 focus:bg-white focus:ring-1 focus:ring-blue-500 p-1.5 rounded transition-all resize-none h-12 border-none focus:outline-none placeholder:text-gray-400 placeholder:italic"
          />
        </div>

        {/* === LINK DA PLANILHA EXTERNA (COMPACTO E ALINHADO À DIREITA) === */}
        <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2">
          <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
            Planilha:
          </label>
          <div className="flex items-center gap-1 w-full sm:w-1/2">
            <input
              type="url"
              value={propertyData.spreadsheetUrl || ''}
              onChange={(e) => setPropertyData({ ...propertyData, spreadsheetUrl: e.target.value })}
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
            
            {/* Cabeçalho da Seção com botão de excluir (Aparece no hover) */}
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-semibold text-sm uppercase tracking-wider text-gray-500">
                {section.title}
              </h4>
              <button
                onClick={() => handleDeleteSection(section.id)}
                className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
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
                  onToggle={() => handleToggleItem(section.id, item.id)} 
                  onUpdateDetails={(desc, date, val) => 
                    handleUpdateItemDetails(section.id, item.id, desc, date, val)
                  }
                  // Passando a função de deletar para o filho!
                  onDelete={() => handleDeleteItem(section.id, item.id)}
                />
              ))}
            </ul>

            {/* BOTÃO ADICIONAR TAREFA - DISCRETO (GHOST BUTTON) */}
            <button
              onClick={() => handleAddItem(section.id)}
              className="mt-2 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 hover:bg-gray-100 font-medium transition-colors px-2 py-1.5 rounded-md"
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
            className="w-full py-2.5 border-2 border-dashed border-gray-300 text-gray-500 hover:text-gray-700 hover:border-gray-400 hover:bg-gray-50 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2"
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