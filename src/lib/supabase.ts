// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

// Busca as chaves de acesso escondidas no .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Cria uma única instância de conexão para a aplicação inteira usar
export const supabase = createClient(supabaseUrl, supabaseAnonKey);