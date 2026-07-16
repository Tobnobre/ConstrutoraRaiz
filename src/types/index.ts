// Representa uma linha do nosso checklist (ex: "Alvará da Prefeitura")
export interface ChecklistItem {
  id: string;
  title: string;
  isCompleted: boolean;
  description?: string; // Detalhes adicionais, como "Válido até 12/2024" ou "Valor: ..."
  date?: string; // Data relevante, como "Data de Vencimento: 12/2024"
  value?: number; // Valor relevante, como "Valor: R$ 10.000"
  fileUrl?: string; // <-- NOVA PROPRIEDADE PARA O ANEXO EM NUVEM
}

// Representa um grupo de itens (ex: "Documentação Inicial")
export interface ChecklistSection {
  id: string;
  title: string;
  items: ChecklistItem[];
}

// Representa o Card principal do Imóvel/Obra
export interface PropertyCard {
  id: string;
  title: string; // Ex: "Residencial Bosque"
  type: 'obra' | 'locacao'; // Facilita separarmos o que é venda e o que é aluguel
  description?: string; // Detalhes adicionais, como "3 quartos, 2 banheiros, 150m²"
  sections: ChecklistSection[];
  spreadsheetUrl?: string; // URL para a planilha do Google Sheets, se houver
}