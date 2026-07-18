// src/app/page.tsx
import { redirect } from 'next/navigation';

export default function RootPage() {
  // Redireciona automaticamente o tráfego da URL raiz (/) para o painel principal.
  // O nosso layout de segurança em /dashboard se encarrega de verificar se precisa de login!
  redirect('/dashboard/obras');
}