"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    // 1. Perguntamos ao Supabase se existe uma sessão ativa (usuário logado) na memória do navegador
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        // Se NÃO tem sessão, expulsamos para a tela de login sem deixar ver o conteúdo!
        router.replace('/login');
      } else {
        // Se TEM sessão, pegamos o e-mail do usuário e liberamos a tela
        setUserEmail(session.user.email || 'Usuário');
        setIsLoading(false);
      }
    };

    checkAuth();

    // 2. Criamos um "escutador" para caso a sessão expire ou o usuário deslogue em outra aba
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace('/login');
      } else {
        setUserEmail(session.user?.email || 'Usuário');
        setIsLoading(false);
      }
    });

    // Limpeza de memória quando o componente for desmontado
    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  // FUNÇÃO DE LOGOUT: Encerra a sessão no Supabase e manda para o login
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/login');
  };

  // Enquanto estiver verificando a segurança, mostramos uma tela de carregamento neutra
  // (Isso evita aquele "piscar" feio da tela de obras antes de redirecionar!)
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-3">
        <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span className="text-sm font-medium text-gray-500">Verificando credenciais de segurança...</span>
      </div>
    );
  }

  // Se passou pela segurança, desenhamos o Cabeçalho Global e entregamos a página filha ({children})
  return (
    <div className="min-h-screen bg-gray-50">
      {/* BARRA SUPERIOR DO SISTEMA (HEADER GLOBAL DO DASHBOARD) */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-2xs">
              <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <span className="font-bold text-gray-800 text-base">Construtora Raiz</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200/80">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span className="text-xs font-medium text-gray-600">{userEmail}</span>
            </div>

            <button
              onClick={handleLogout}
              className="text-xs font-semibold text-red-600 hover:text-white hover:bg-red-600 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
              title="Encerrar Sessão"
            >
              <span>Sair</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* CONTEÚDO DA PÁGINA (Aqui entra o ObrasDashboard ou qualquer outra tela) */}
      <main>
        {children}
      </main>
    </div>
  );
}