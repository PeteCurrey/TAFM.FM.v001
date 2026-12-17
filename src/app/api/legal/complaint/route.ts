import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabaseClient } from '@/server/db/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fullName, email, phone, organisationName, complaintType, details } = body;

    if (!fullName || !email || !details) {
      return NextResponse.json(
        { error: 'Please provide your name, email address, and complaint details.' },
        { status: 400 }
      );
    }

    const reference = `DPC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const supabase = getServiceSupabaseClient();
    if (supabase) {
      await supabase.from('tafm_enquiries').insert({
        full_name: String(fullName).trim(),
        company: String(organisationName || 'Data Protection Complaint').trim(),
        email: String(email).trim(),
        phone: String(phone || '').trim(),
        scope: `Data Protection Complaint (${complaintType || 'UK GDPR'}) [${reference}]`,
        sites_count: 'N/A',
        message: `Reference: ${reference}\nType: ${complaintType || 'General'}\nDetails: ${details}`,
        source: 'WEBSITE',
        source_page: '/legal/data-protection-complaints',
        status: 'NEW',
        is_read: false,
      });
    }

    return NextResponse.json({
      success: true,
      reference,
      message: `Your data protection complaint (${reference}) has been logged with the TAFM Data Protection Officer.`,
    });
  } catch (err) {
    console.error('Error creating data protection complaint:', err);
    return NextResponse.json(
      { error: 'Unable to submit complaint right now. Please email privacy@tafm.co.uk.' },
      { status: 500 }
    );
  }
}
