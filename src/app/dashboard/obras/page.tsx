// src/app/dashboard/obras/page.tsx
import { ObrasDashboard } from '@/components/features/ObrasDashboard';
import { getObras } from '@/lib/api'; // Importamos nossa nova consulta real!

// Transformamos o Server Component em 'async' para poder esperar (await) o banco de dados
export default async function ObrasPage() {
  // Busca os dados diretamente no PostgreSQL em tempo real via servidor do Next.js
  const obrasReais = await getObras();

  // Entregamos os dados do banco para o nosso container interativo
  return <ObrasDashboard initialObras={obrasReais} />;
}