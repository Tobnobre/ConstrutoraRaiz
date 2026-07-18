// src/app/dashboard/obras/page.tsx
import React from 'react';
import { ObrasDashboard } from '@/components/features/ObrasDashboard';
import { getObras } from '@/lib/api';

// A LINHA MÁGICA QUE RESOLVE O PROBLEMA NA VERCEL:
// Força o Next.js a sempre ir no banco de dados em tempo real, ignorando o cache estático!
export const dynamic = 'force-dynamic';

export default async function ObrasPage() {
  const obras = await getObras();
  return <ObrasDashboard initialObras={obras} />;
}