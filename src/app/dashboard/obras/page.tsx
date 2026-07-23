"use client";

import React, { useEffect, useState } from 'react';
import { ObrasDashboard } from '@/components/features/ObrasDashboard';
import { getObras } from '@/lib/api';
import { PropertyCard } from '@/types';

export default function ObrasPage() {
  const [obras, setObras] = useState<PropertyCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Como esta função roda no navegador do usuário, o SDK do Supabase
    // anexa automaticamente o token de segurança do Google na requisição!
    const fetchObrasSeguras = async () => {
      const dados = await getObras();
      setObras(dados);
      setIsLoading(false);
    };

    fetchObrasSeguras();
  }, []);

  // Enquanto o navegador apresenta o crachá para o Supabase e baixa os dados,
  // mostramos uma tela de carregamento limpa e suave
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span className="text-sm font-medium text-gray-500">Sincronizando obras com o servidor seguro...</span>
      </div>
    );
  }

  return <ObrasDashboard initialObras={obras} />;
}