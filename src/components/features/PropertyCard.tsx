"use client"; // o PAI gerencia os estados na máquina do cliente

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { ChecklistItem } from './ChecklistItem';
import { PropertyCard as PropertyCardType } from '@/types';

interface PropertyCardProps {
  property: PropertyCardType;
}

export function PropertyCard({ property }: PropertyCardProps) {
  // O pai guarda o estado da obra inteira!
  const [propertyData, setPropertyData] = useState(property);
  // Calcula o total de itens e os concluídos vasculhando as seções
  const totalItems = propertyData.sections.reduce((acc, section) => acc + section.items.length, 0);
  const completedItems = propertyData.sections.reduce((acc, section) => 
    acc + section.items.filter(item => item.isCompleted).length, 0
  );
  
  // Calcula a porcentagem da barra de progresso
  const progressPercentage = totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100);

  // Função complexa que acha o item clicado lá no fundo da estrutura e inverte o status dele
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

  // Atualiza os textos (descrição, data, valor) de um item específico
  const handleUpdateItemDetails = (sectionId: string, itemId: string, desc: string, date: string, val: string) => {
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>{propertyData.title}</CardTitle>
        
        {/* === DESCRIÇÃO DO CARD PRINCIPAL === */}
        <div className="mt-2">
          <textarea
            value={propertyData.description || ''}
            onChange={(e) => setPropertyData({ ...propertyData, description: e.target.value })}
            placeholder="Adicione uma descrição detalhada para esta obra/empreendimento..."
            className="w-full text-sm text-gray-600 bg-transparent hover:bg-gray-100/50 focus:bg-white focus:ring-1 focus:ring-blue-500 p-1.5 rounded transition-all resize-none h-12 border-none focus:outline-none placeholder:text-gray-400 placeholder:italic"
          />
        </div>
        
        {/* Barra de Progresso */}
        <div className="mt-4">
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
          <div key={section.id} className="mb-6 last:mb-0">
            <h4 className="font-semibold text-sm uppercase tracking-wider text-gray-500 mb-3">
              {section.title}
            </h4>
            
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
                  // Passando a nova função de atualização para o filho
                  onUpdateDetails={(desc, date, val) => 
                    handleUpdateItemDetails(section.id, item.id, desc, date, val)
                  }
                />
              ))}
            </ul>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}