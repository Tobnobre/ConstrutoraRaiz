import { supabase } from './supabase';
import { PropertyCard } from '@/types';

// Função para buscar todas as obras com suas seções e tarefas aninhadas
export async function getObras(): Promise<PropertyCard[]> {
  const { data, error } = await supabase
    .from('properties')
    .select(`
      id,
      title,
      type,
      description,
      spreadsheet_url,
      sections (
        id,
        title,
        items (
          id,
          title,
          is_completed,
          description,
          date,
          value,
          file_url,
          attachments
        )
      )
    `)
    .eq('type', 'obra') // Filtra direto no banco apenas pelo tipo 'obra'
    .order('created_at', { ascending: false }); // Traz as obras mais recentes primeiro

  if (error) {
    console.error("Erro ao buscar obras no Supabase:", error.message);
    return [];
  }
  

  // Mapeamos os dados do banco para garantir perfeita compatibilidade com o nosso TypeScript
  // (Transformando snake_case do banco em camelCase do JS onde necessário)
  const obrasFormatadas: PropertyCard[] = (data || []).map((obra: any) => ({
    id: obra.id,
    title: obra.title,
    type: obra.type,
    description: obra.description || '',
    spreadsheetUrl: obra.spreadsheet_url || '',
    sections: (obra.sections || []).map((section: any) => ({
      id: section.id,
      title: section.title,
      items: (section.items || []).map((item: any) => ({
        id: item.id,
        title: item.title,
        isCompleted: item.is_completed,
        description: item.description || '',
        date: item.date || '',
        value: Number(item.value) || 0,
        fileUrl: item.file_url || '', // (Pegando do banco!)
        attachments: item.attachments || [], // <-- Pegando a lista de anexos do banco!
      }))
    }))
  }));

  return obrasFormatadas;
}

// Grava uma obra completa e suas tarefas padrão no banco de dados real
export async function createObra(title: string): Promise<PropertyCard | null> {
  // 1. Inserimos a Obra na tabela 'properties'
  const { data: novaObraData, error: obraError } = await supabase
    .from('properties')
    .insert([{ title: title, type: 'obra', description: '' }])
    .select()
    .single();

  if (obraError || !novaObraData) {
    console.error("Erro ao criar obra no Supabase:", obraError?.message);
    return null;
  }

  const obraId = novaObraData.id;

  // 2. CORRIGIDO: Inserimos as 3 Seções oficiais na tabela 'sections'
  const { data: secoesData, error: secoesError } = await supabase
    .from('sections')
    .insert([
      { property_id: obraId, title: 'Fase Inicial - Regularização do Terreno' },
      { property_id: obraId, title: 'Fase Intermediária - Regularização da Construção' },
      { property_id: obraId, title: 'Fase Final - Venda Financiada' }
    ])
    .select();

  if (secoesError || !secoesData) {
    console.error("Erro ao criar seções no Supabase:", secoesError?.message);
    return null;
  }

  // Identificamos qual seção é qual pelos títulos retornados do banco
  const secInicial = secoesData.find(s => s.title === 'Fase Inicial - Regularização do Terreno');
  const secConstrucao = secoesData.find(s => s.title === 'Fase Intermediária - Regularização da Construção');
  const secVenda = secoesData.find(s => s.title === 'Fase Final - Venda Financiada');

  // 3. Inserimos as Tarefas padrão na tabela 'items' amarradas aos IDs das seções correspondentes
  const itensParaInserir = [];
  
  if (secInicial) {
    itensParaInserir.push(
      { section_id: secInicial.id, title: 'Escritura pública', is_completed: false },
      { section_id: secInicial.id, title: 'Matrícula atualizada do imóvel', is_completed: false },
      { section_id: secInicial.id, title: 'Planta e memorial descritivo do terreno', is_completed: false },
      { section_id: secInicial.id, title: 'Pagamento de IPTU', is_completed: false },
      { section_id: secInicial.id, title: 'Certidão negativa de débitos municipais', is_completed: false },
      { section_id: secInicial.id, title: 'Certidão negativa de ônus reais', is_completed: false }
    );
  }
  
  if (secConstrucao) {
    itensParaInserir.push(
      { section_id: secConstrucao.id, title: 'Projeto Arquitetônico', is_completed: false },
      { section_id: secConstrucao.id, title: 'Aprovação do Projeto - Protocolado na Prefeitura', is_completed: false },
      { section_id: secConstrucao.id, title: 'Registrar ART(CREA) ou RRT(CAU) do responsável técnico', is_completed: false },
      { section_id: secConstrucao.id, title: 'Solicitar vistoria da Prefeitura (após execução da obra)', is_completed: false },
      { section_id: secConstrucao.id, title: 'Obter o Habite-se', is_completed: false },
      { section_id: secConstrucao.id, title: 'Levar documentos para averbação da construção', is_completed: false }
    );
  }

  if (secVenda) {
    itensParaInserir.push(
      { section_id: secVenda.id, title: 'Obter a matrícula atualizada do imóvel', is_completed: false },
      { section_id: secVenda.id, title: 'Tirar a certidão negativa de débitos de IPTU', is_completed: false },
      { section_id: secVenda.id, title: 'Emitir certidões do vendedor (trabalhista, federal, estadual, protesto, cível)', is_completed: false },
      { section_id: secVenda.id, title: 'Assinar contrato de financiamento e registrar no cartório', is_completed: false },
      { section_id: secVenda.id, title: 'Liberação do valor da venda', is_completed: false }
    );
  }

  const { data: itensData, error: itensError } = await supabase
    .from('items')
    .insert(itensParaInserir)
    .select();

  if (itensError) {
    console.error("Erro ao criar tarefas no Supabase:", itensError.message);
    return null;
  }

  // 4. Montamos o objeto completo formatado para devolver ao nosso Front-end!
  const obraCompleta: PropertyCard = {
    id: novaObraData.id,
    title: novaObraData.title,
    type: novaObraData.type,
    description: novaObraData.description || '',
    spreadsheetUrl: novaObraData.spreadsheet_url || '',
    sections: secoesData.map((sec: any) => ({
      id: sec.id,
      title: sec.title,
      items: (itensData || [])
        .filter((item: any) => item.section_id === sec.id)
        .map((item: any) => ({
          id: item.id,
          title: item.title,
          isCompleted: item.is_completed,
          description: item.description || '',
          date: item.date || '',
          value: Number(item.value) || 0,
          fileUrl: item.file_url || '',
          attachments: item.attachments || [], // <-- Pegando a lista de anexos do banco!
        }))
    }))
  };

  return obraCompleta;
}

// Atualiza o status de concluído (checkbox) de uma tarefa específica
export async function updateItemStatus(itemId: string, isCompleted: boolean): Promise<boolean> {
  const { error } = await supabase
    .from('items')
    .update({ is_completed: isCompleted })
    .eq('id', itemId); // O '.eq' é a nossa cláusula WHERE do SQL: WHERE id = itemId

  if (error) {
    console.error("Erro ao atualizar status da tarefa:", error.message);
    return false;
  }
  return true;
}

// Atualiza os detalhes (descrição, data, valor) de uma tarefa
export async function updateItemDetails(
  itemId: string, 
  description: string, 
  date: string, 
  value: number
): Promise<boolean> {
  const { error } = await supabase
    .from('items')
    .update({ 
      description: description, 
      date: date, 
      value: value 
    })
    .eq('id', itemId);

  if (error) {
    console.error("Erro ao atualizar detalhes da tarefa:", error.message);
    return false;
  }
  return true;
}

// Atualiza o link da planilha e a descrição do Card principal da Obra
export async function updateObraMeta(
  obraId: string, 
  description: string, 
  spreadsheetUrl: string
): Promise<boolean> {
  const { error } = await supabase
    .from('properties')
    .update({ 
      description: description, 
      spreadsheet_url: spreadsheetUrl 
    })
    .eq('id', obraId);

  if (error) {
    console.error("Erro ao atualizar metadados da obra:", error.message);
    return false;
  }
  return true;
}

// Exclui uma tarefa/item específico do banco de dados
export async function deleteItem(itemId: string): Promise<boolean> {
  const { error } = await supabase
    .from('items')
    .delete()
    .eq('id', itemId);

  if (error) {
    console.error("Erro ao excluir tarefa no Supabase:", error.message);
    return false;
  }
  return true;
}

// Exclui uma seção inteira (o CASCADE do banco apagará as tarefas dentro dela)
export async function deleteSection(sectionId: string): Promise<boolean> {
  const { error } = await supabase
    .from('sections')
    .delete()
    .eq('id', sectionId);

  if (error) {
    console.error("Erro ao excluir seção no Supabase:", error.message);
    return false;
  }
  return true;
}

// Exclui a obra completa (o CASCADE do banco apagará seções e tarefas)
export async function deleteObra(obraId: string): Promise<boolean> {
  const { error } = await supabase
    .from('properties')
    .delete()
    .eq('id', obraId);

  if (error) {
    console.error("Erro ao excluir obra no Supabase:", error.message);
    return false;
  }
  return true;
}

// Cria uma etapa/seção avulsa no banco e devolve com o UUID real
export async function createSection(propertyId: string, title: string) {
  const { data, error } = await supabase
    .from('sections')
    .insert([{ property_id: propertyId, title: title }])
    .select()
    .single();

  if (error || !data) {
    console.error("Erro ao criar seção no Supabase:", error?.message);
    return null;
  }
  return data; // Retorna { id: "uuid-real...", title: "..." }
}

// Cria uma tarefa avulsa no banco e devolve com o UUID real
export async function createItem(sectionId: string, title: string) {
  const { data, error } = await supabase
    .from('items')
    .insert([{ section_id: sectionId, title: title, is_completed: false, value: 0 }])
    .select()
    .single();

  if (error || !data) {
    console.error("Erro ao criar tarefa no Supabase:", error?.message);
    return null;
  }
  return data; // Retorna { id: "uuid-real...", title: "...", is_completed: false ... }
}

// Faz upload do arquivo para o Storage e ADICIONA à lista JSONB da tarefa
export async function addAttachmentToItem(
itemId: string, 
currentAttachments: { id: string; name: string; url: string }[], 
file: File
) {
// 1. Geramos um caminho único e seguro no bucket para não haver conflito de nomes
const fileExt = file.name.split('.').pop();
const fileId = `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
const filePath = `${itemId}/${fileId}.${fileExt}`;

// 2. Fazemos o upload físico para o bucket 'documentos'
const { error: uploadError } = await supabase.storage
  .from('documentos')
  .upload(filePath, file, { cacheControl: '3600', upsert: true });

if (uploadError) {
  console.error("Erro no upload do Storage:", uploadError.message);
  return null;
}

// 3. Pegamos a URL pública gerada
const { data: urlData } = supabase.storage
  .from('documentos')
  .getPublicUrl(filePath);

// 4. Criamos o novo objeto de anexo
const newAttachment = {
  id: fileId,
  name: file.name, // Salva o nome bonito original (ex: "Comprovante.pdf")
  url: urlData.publicUrl
};

// 5. Juntamos os anexos que já existiam com o novo anexo
const updatedAttachmentsList = [...(currentAttachments || []), newAttachment];

// 6. Atualizamos a coluna JSONB na tabela 'items' no banco de dados!
const { error: dbError } = await supabase
  .from('items')
  .update({ attachments: updatedAttachmentsList })
  .eq('id', itemId);

if (dbError) {
  console.error("Erro ao salvar anexo no JSONB do banco:", dbError.message);
  return null;
}

// Devolvemos a lista atualizada para o front-end atualizar a tela instantaneamente
return updatedAttachmentsList;
}

// NOVA FUNÇÃO: Remove um anexo da lista JSONB da tarefa (e opcionalmente do Storage)
export async function removeAttachmentFromItem(
  itemId: string,
  currentAttachments: { id: string; name: string; url: string }[],
  attachmentIdToRemove: string
) {
  // 1. Filtramos a lista, removendo apenas o arquivo que o usuário clicou para apagar
  const updatedAttachmentsList = currentAttachments.filter(
    att => att.id !== attachmentIdToRemove
  );

  // 2. Grava a nova lista sem aquele item no PostgreSQL
  const { error: dbError } = await supabase
    .from('items')
    .update({ attachments: updatedAttachmentsList })
    .eq('id', itemId);

  if (dbError) {
    console.error("Erro ao remover anexo do banco:", dbError.message);
    return null;
  }

  return updatedAttachmentsList;
}
    
// Envia o arquivo físico para o Storage e salva o link na tabela items
export async function uploadItemFile(itemId: string, file: File): Promise<string | null> {
  // 1. Criamos um caminho único no bucket: ex: "item-c3a8d1_comprovante.pdf"
  const fileExt = file.name.split('.').pop();
  const fileName = `${itemId}_${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  // 2. Fazemos o upload físico do arquivo para o bucket 'documentos'
  const { error: uploadError } = await supabase.storage
    .from('documentos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true // Se já existir arquivo com esse nome, ele substitui
    });

  if (uploadError) {
    console.error("Erro ao fazer upload para o Storage:", uploadError.message);
    return null;
  }

  // 3. Pedimos ao Supabase a URL pública definitiva desse arquivo recém-enviado
  const { data: urlData } = supabase.storage
    .from('documentos')
    .getPublicUrl(filePath);

  const publicUrl = urlData.publicUrl;

  // 4. Vamos na nossa tabela 'items' e salvamos esse link na linha da tarefa!
  const { error: dbError } = await supabase
    .from('items')
    .update({ file_url: publicUrl })
    .eq('id', itemId);

  if (dbError) {
    console.error("Erro ao salvar URL do arquivo no banco:", dbError.message);
    return null;
  }

  return publicUrl;
}