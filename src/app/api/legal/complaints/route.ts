import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabaseClient } from '@/server/db/supabase';

const CATEGORY_TEAM: Record<string, string> = {
  SERVICE: 'Operations Helpdesk & Regional Account Management',
  CONTRACTOR: 'Supply Chain Compliance & Vetting Team',
  BILLING: 'Commercial Management & Finance Directorate',
  HEALTH_SAFETY: 'Head of QHSE & Safety Officers',
  DATA_PROTECTION: 'Data Protection Officer',
  WHISTLEBLOWING: 'Independent Directors (Restricted Access)',
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      category,
      subCategory,
      fullName,
      email,
      phone,
      organisationName,
      relationship,
      siteAddress,
      externalReference,
      severity,
      description,
      desiredResolution,
    } = body;

    if (!category || !fullName || !email || !relationship || !description || !desiredResolution) {
      return NextResponse.json(
        {
          error:
            'Missing required fields: category, fullName, email, relationship, description, desiredResolution.',
        },
        { status: 400 }
      );
    }

    const reference = `CMP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const team = CATEGORY_TEAM[category] || 'Operations & Compliance Directorate';
    const receivedAt = new Date().toISOString();

    const supabase = getServiceSupabaseClient();
    if (supabase) {
      await supabase.from('tafm_enquiries').insert({
        full_name: String(fullName).trim(),
        company: String(organisationName || relationship).trim(),
        email: String(email).trim(),
        phone: String(phone || '').trim(),
        scope: `Legal Complaint (${category}${subCategory ? ` / ${subCategory}` : ''}) [${reference}]`,
        sites_count: siteAddress ? String(siteAddress).slice(0, 80) : 'N/A',
        message: [
          `Reference: ${reference}`,
          `Severity: ${severity || 'MEDIUM'}`,
          `Relationship: ${relationship}`,
          externalReference ? `External Ref: ${externalReference}` : null,
          `Description: ${description}`,
          `Desired Resolution: ${desiredResolution}`,
        ]
          .filter(Boolean)
          .join('\n'),
        source: 'WEBSITE',
        source_page: '/legal/complaints',
        status: 'NEW',
        is_read: false,
      });
    }

    return NextResponse.json({
      success: true,
      reference,
      status: 'RECEIVED',
      category,
      responsibleTeam: team,
      receivedAt,
      notice: `Your complaint has been formally logged (${reference}) and routed to ${team}. A written acknowledgement will be sent to ${email} within 2 business days.`,
      escalationRoute:
        category === 'DATA_PROTECTION'
          ? 'Information Commissioner’s Office (ICO) — ico.org.uk'
          : category === 'HEALTH_SAFETY'
          ? 'Health and Safety Executive (HSE) — hse.gov.uk'
          : category === 'WHISTLEBLOWING'
          ? 'Independent whistleblowing & Protect helpline — protect-advice.org.uk'
          : 'Independent Alternative Dispute Resolution / Senior Executive Review',
    });
  } catch (err) {
    console.error('Error creating complaint:', err);
    return NextResponse.json(
      {
        error:
          'An unexpected error occurred while registering your complaint. Please email compliance@tafm.co.uk directly.',
      },
      { status: 500 }
    );
  }
}
