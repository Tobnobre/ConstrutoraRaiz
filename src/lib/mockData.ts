// src/lib/mockData.ts
import { PropertyCard } from '../types';

export const mockProperties: PropertyCard[] = [
  {
    id: '1',
    title: 'Edifício Horizonte - Torre A',
    type: 'obra',
    description: 'Empreendimento de alto padrão com 20 andares.',
    sections: [
      {
        id: 'sec-1',
        title: 'Documentação da Obra',
        items: [
          { 
            id: 'item-1', 
            title: 'Alvará de Construção', 
            isCompleted: true,
            description: 'Alvará emitido pela prefeitura. Necessário renovar em 12 meses.',
            date: '2026-06-05',
            value: "Valor = 1500.00"
          },
          { id: 'item-2', title: 'Matrícula do Terreno', isCompleted: true },
          { id: 'item-3', title: 'Licença Ambiental', isCompleted: false },
        ],
      },
      {
        id: 'sec-2',
        title: 'Contratos Básicos',
        items: [
          { id: 'item-4', title: 'Contrato da Empreiteira', isCompleted: false },
        ],
      }
    ],
  },
  {
    id: '2',
    title: 'Apto 402 - Condomínio Flores',
    type: 'locacao',
    sections: [
      {
        id: 'sec-3',
        title: 'Checklist de Aluguel',
        items: [
          { id: 'item-5', title: 'Vistoria Inicial', isCompleted: true },
          { id: 'item-6', title: 'Contrato Assinado', isCompleted: false },
        ],
      },
    ],
  },
];