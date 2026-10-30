'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function login(formData: FormData) {
  const email = formData.get('email');
  const password = formData.get('password');

  if (
    typeof email !== 'string' || !email.includes('@') || email.length > 254 ||
    typeof password !== 'string' || password.length === 0 || password.length > 1024
  ) {
    redirect('/login?error=invalid');
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    redirect('/login?error=invalid');
  }

  // Ensure a valid token belongs to the intended owner account.
  const { data, error: claimsError } = await supabase.auth.getClaims();
  const ownerId = process.env.CLIENTFLOW_OWNER_UID;
  if (!ownerId || claimsError || data?.claims?.sub !== ownerId) {
    await supabase.auth.signOut();
    redirect('/login?error=unauthorized');
  }

  revalidatePath('/', 'layout');
  redirect('/dashboard');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login');
}
