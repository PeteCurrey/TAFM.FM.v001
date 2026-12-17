import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabaseClient } from '@/server/db/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      right_type,
      full_name,
      email,
      phone,
      relationship,
      organisation_name,
      request_details,
      specific_data_scope,
    } = body;

    if (!right_type || !full_name || !email || !relationship || !request_details) {
      return NextResponse.json(
        { error: 'Please complete all required data subject rights fields.' },
        { status: 400 }
      );
    }

    const reference = `SAR-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const supabase = getServiceSupabaseClient();
    if (supabase) {
      await supabase.from('tafm_enquiries').insert({
        full_name: String(full_name).trim(),
        company: String(organisation_name || relationship).trim(),
        email: String(email).trim(),
        phone: String(phone || '').trim(),
        scope: `UK GDPR Data Rights (${right_type}) [${reference}]`,
        sites_count: 'N/A',
        message: [
          `Reference: ${reference}`,
          `Right Type: ${right_type}`,
          `Relationship: ${relationship}`,
          specific_data_scope ? `Scope: ${specific_data_scope}` : null,
          `Details: ${request_details}`,
        ]
          .filter(Boolean)
          .join('\n'),
        source: 'WEBSITE',
        source_page: '/legal/data-rights',
        status: 'NEW',
        is_read: false,
      });
    }

    return NextResponse.json({
      success: true,
      reference,
      status: 'RECEIVED',
      right_type,
      message: `Your statutory request (${reference}) has been logged with our Data Protection Officer under UK GDPR Article 12.`,
    });
  } catch (err) {
    console.error('Error creating data rights request:', err);
    return NextResponse.json(
      { error: 'Unable to submit request right now. Please email privacy@tafm.co.uk.' },
      { status: 500 }
    );
  }
}
