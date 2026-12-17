import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/portal/session';
import { getServiceSupabaseClient } from '@/server/db/supabase';

function advanceDueDate(dateStr: string, freq: string): string {
  const d = new Date(dateStr);
  if (freq === 'WEEKLY') d.setUTCDate(d.getUTCDate() + 7);
  else if (freq === 'MONTHLY') d.setUTCMonth(d.getUTCMonth() + 1);
  else if (freq === 'QUARTERLY') d.setUTCMonth(d.getUTCMonth() + 3);
  else if (freq === 'SEMI_ANNUAL') d.setUTCMonth(d.getUTCMonth() + 6);
  else if (freq === 'FIVE_YEAR') d.setUTCFullYear(d.getUTCFullYear() + 5);
  else d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

export async function POST() {
  const auth = await requireApiAuth('platform:admin', { disallowDemo: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const sb = getServiceSupabaseClient();
  if (!sb) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const { data: dueSchedules } = await sb
    .from('ppm_schedules')
    .select('*')
    .eq('is_active', true)
    .eq('auto_generate', true)
    .lte('next_due_date', today);

  let generatedCount = 0;

  for (const sched of dueSchedules ?? []) {
    const woNumber = `TAFM-PPM-${Math.floor(10000 + Math.random() * 90000)}`;
    const slaDue = new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString();

    const { data: wo } = await sb
      .from('work_orders')
      .insert({
        organisation_id: sched.organisation_id,
        site_id: sched.site_id,
        asset_id: sched.asset_id,
        wo_number: woNumber,
        title: `PPM: ${sched.title}`,
        description: `Auto-generated ${sched.frequency} preventative maintenance (${sched.sfg20_task_ref || 'SFG20'}).`,
        trade: sched.trade,
        priority: sched.is_statutory ? 'P2_URGENT' : 'P4_PLANNED',
        status: sched.assigned_engineer_id ? 'ASSIGNED' : 'APPROVED',
        assigned_engineer_id: sched.assigned_engineer_id,
        assigned_supplier_id: sched.assigned_supplier_id,
        ppm_schedule_id: sched.id,
        sla_due_at: slaDue,
        data_origin: 'PRODUCTION_VERIFIED',
      })
      .select('id')
      .single();

    if (wo) {
      generatedCount += 1;
      await sb
        .from('ppm_schedules')
        .update({
          last_generated_at: new Date().toISOString(),
          next_due_date: advanceDueDate(sched.next_due_date, sched.frequency),
        })
        .eq('id', sched.id);
    }
  }

  return NextResponse.json({ ok: true, generatedCount });
}
