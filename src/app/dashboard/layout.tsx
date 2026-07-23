"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';


// LISTA VIP (WHITELIST): Apenas e-mails listados aqui podem acessar o painel!
const ALLOWED_EMAILS = [
  'tobiasnbb@gmail.com',
  'tobiasnbb@alu.ufc.br',
  'tobiasnobf@gmail.com',         
  'clovisgurgel@icloud.com',
  'clovisgurgel10@gmail.com',    
  'iraneide.icm@gmail.com',
  'teu_nobrega@outlook.com',
  'mateusnobregadf@gmail.com'
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        // 1. Se não está logado, joga para o login
        router.replace('/login');
        return;
      }

      const emailLogado = session.user.email || '';

      // 2. VERIFICAÇÃO DE AUTORIZAÇÃO (WHITELIST): O e-mail está na lista permitida?
      if (!ALLOWED_EMAILS.includes(emailLogado)) {
        alert(`Acesso Negado! O e-mail (${emailLogado}) não tem autorização para acessar o painel da Construtora Raiz.`);
        
        // Desloga o usuário intruso na hora e joga para a tela inicial
        await supabase.auth.signOut();
        router.replace('/login');
        return;
      }

      // 3. Se passou pela segurança e pela autorização, libera o painel!
      setUserEmail(emailLogado);
      setIsLoading(false);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session) {
        router.replace('/login');
      } else {
        const emailLogado = session.user?.email || '';
        if (!ALLOWED_EMAILS.includes(emailLogado)) {
          await supabase.auth.signOut();
          router.replace('/login');
        } else {
          setUserEmail(emailLogado);
          setIsLoading(false);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-3">
        <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span className="text-sm font-medium text-gray-500">Verificando autorização de segurança...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/logo-icon.png" 
              alt="Logo Construtora Raiz" 
              className="h-9 w-9 object-contain"
            />
            <span className="font-bold text-gray-800 text-base tracking-tight">Construtora Raiz</span>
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

      <main>
        {children}
      </main>
    </div>
  );
}