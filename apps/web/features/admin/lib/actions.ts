// app/admin/components/actions/dashboard-actions.ts
'use server';

import { revalidatePath } from 'next/cache';

export async function refreshDashboard() {
  // Revalidate the dashboard page to fetch fresh data
  revalidatePath('/admin');
  return { success: true };
}