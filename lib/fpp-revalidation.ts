import 'server-only';
import { revalidatePath } from 'next/cache';

export function revalidateFpp() {
  for (const path of ['/en/account', '/pt/conta', '/en/professionals', '/pt/profissionais', '/staff/review/fpp', '/en/professionals/directory', '/pt/profissionais/diretorio']) {
    revalidatePath(path);
  }
  revalidatePath('/en/professionals/profile/[id]', 'page');
  revalidatePath('/pt/profissionais/perfil/[id]', 'page');
}
