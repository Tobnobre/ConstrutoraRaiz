// src/app/dashboard/obras/page.tsx
import { ObrasDashboard } from '@/components/features/ObrasDashboard';
import { mockProperties } from '@/lib/mockData';

export default function ObrasPage() {
  // O servidor apenas filtra os dados brutos e os entrega prontos para o componente interativo
  const obrasIniciais = mockProperties.filter(propriedade => propriedade.type === 'obra');

  return <ObrasDashboard initialObras={obrasIniciais} />;
}