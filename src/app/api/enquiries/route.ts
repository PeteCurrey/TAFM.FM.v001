import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';

const enquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.'),
  company: z.string().trim().min(2, 'Please enter your organisation name.'),
  email: z.string().trim().email('Please enter a valid work email address.'),
  phone: z.string().trim().optional().default(''),
  scope: z.string().trim().min(2),
  sitesCount: z.string().trim().min(1),
  message: z.string().trim().min(10, 'Please provide a brief overview of your estate.'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Invalid enquiry details.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && supabaseServiceKey) {
      const supabase = createClient(supabaseUrl, supabaseServiceKey);
      const { error } = await supabase.from('tafm_enquiries').insert({
        full_name: parsed.data.fullName,
        company: parsed.data.company,
        email: parsed.data.email,
        phone: parsed.data.phone,
        scope: parsed.data.scope,
        sites_count: parsed.data.sitesCount,
        message: parsed.data.message,
      });

      if (error) {
        return NextResponse.json(
          { error: 'Could not save enquiry right now. Please call 020 4617 0228.' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        ok: true,
        message:
          'Your proposal request has been saved and routed to the TAFM operations team.',
      });
    }

    return NextResponse.json({
      ok: true,
      message:
        'Your proposal request has been validated. To persist submissions to Supabase, configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment.',
    });
  } catch {
    return NextResponse.json({ error: 'Malformed request payload.' }, { status: 400 });
  }
}
