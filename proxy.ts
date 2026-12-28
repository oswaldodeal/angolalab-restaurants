import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { accountsConfigured } from './lib/account-auth';

const authenticate = clerkMiddleware();

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  return accountsConfigured() ? authenticate(request, event) : NextResponse.next();
}

export const config = {
  matcher: ['/pt/bancos/registar','/en/banks/register','/pt/bancos/:id','/en/banks/:id','/api/talent/files/:id','/pt/conta/mensagens','/en/account/messages','/pt/conta/colaboracoes','/en/account/collaborations','/pt/profissionais/projectos','/en/professionals/projects','/api/talent/image/:id','/pt/industria/registar','/en/industry-connection/register', '/pt/alojamentos/:id/gerir','/en/accommodation/:id/manage','/pt/alojamentos/:id','/en/accommodation/:id','/pt/alojamentos/registar','/en/accommodation/register','/en/aeis/investors','/pt/aeis/investors','/findme','/findme/demand','/staff/review/travel/experiences','/staff/review/travel/experiences/audit','/pt/profissionais/diretorio','/en/professionals/directory','/pt/viagens/:id', '/en/travelling/:id','/pt/viagens/registar', '/en/travelling/register', '/en/signin', '/en/signup', '/en/account', '/pt/entrar', '/pt/registar', '/pt/conta', '/en/professionals', '/pt/profissionais', '/en/professionals/profile/:id', '/pt/profissionais/perfil/:id'],
};
