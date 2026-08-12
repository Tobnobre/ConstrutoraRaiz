import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: Request) {
  // 1. Verificação de Segurança: Garante que apenas a Vercel pode rodar este código
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Acesso Negado', { status: 401 });
  }

  // 2. O "Ping": Fazemos uma requisição super leve ao Supabase.
  // Mesmo que o RLS bloqueie a leitura (já que a Vercel é "anônima"), 
  // o simples fato de batermos na API do Supabase já zera o relógio de 7 dias!
  const { error } = await supabase.from('properties').select('id').limit(1);

  if (error) {
    console.error('Erro no ping ao Supabase:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, message: 'Ping no Supabase realizado com sucesso! Banco acordado.' });
}