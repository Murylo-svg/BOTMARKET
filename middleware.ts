// middleware.ts

import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Defina aqui quais rotas você quer proteger
const adminRoutes = ['/painel'];

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  // Cria um cliente Supabase que pode ser usado no middleware
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options) {
          request.cookies.set({
            name,
            value,
            ...options,
          });
          response.cookies.set({
            name,
            value,
            ...options,
          });
        },
        remove(name: string, options) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          });
          response.cookies.set({
            name,
            value: '',
            ...options,
          });
        },
      },
    }
  );

  // Pega a informação do usuário logado
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const url = request.nextUrl.clone();

  // VERIFICAÇÃO PRINCIPAL: Checa se a rota acessada é uma rota de admin
  if (adminRoutes.some(path => request.nextUrl.pathname.startsWith(path))) {
    
    // 1. Se não há usuário logado, redireciona para a página de login
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // 2. Se o usuário está logado, busca o perfil dele para checar o cargo (role)
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();
    
    // Se deu erro ao buscar o perfil ou o perfil não existe, nega o acesso
    if (error || !profile) {
      url.pathname = '/';
      url.searchParams.set('error', 'profile_not_found');
      return NextResponse.redirect(url);
    }
    
    // 3. Se o cargo do usuário NÃO é 'admin', redireciona para a página inicial
    if (profile.role !== 'admin') {
      url.pathname = '/';
      url.searchParams.set('error', 'unauthorized');
      return NextResponse.redirect(url);
    }
  }

  // Se passou por todas as verificações, permite o acesso à página
  return response;
}

// Configuração para dizer ao Next.js em quais rotas o middleware deve rodar
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};