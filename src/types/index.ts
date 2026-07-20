// Representa uma linha do nosso checklist (ex: "Alvará da Prefeitura")
export interface ChecklistItem {
  id: string;
  title: string;
  isCompleted: boolean;
  description?: string;
  date?: string;
  value?: number;
  fileUrl?: string; // (Mantemos aqui apenas por segurança para não quebrar referências antigas)
  attachments?: Attachment[]; // <-- NOVA PROPRIEDADE: Uma lista (array) de anexos!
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

// NOVA INTERFACE: Define o formato de cada arquivo anexado na tarefa
export interface Attachment {
  id: string;   // Um identificador único para o arquivo (ex: "file-1720000...")
  name: string; // O nome original do arquivo (ex: "Boleto_IPTU.pdf")
  url: string;  // O link público gerado pelo Supabase Storage
}