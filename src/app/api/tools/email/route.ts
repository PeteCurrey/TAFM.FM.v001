import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServiceSupabaseClient } from '@/server/db/supabase';

const EmailToolSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.'),
  email: z.string().trim().email('Valid email address is required.'),
  company: z.string().trim().min(2, 'Organisation name is required.'),
  toolTitle: z.string().min(1),
  siteName: z.string().optional().default('Commercial Estate'),
  summaryMetrics: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  sections: z.array(z.object({ heading: z.string(), rows: z.array(z.string()) })).default([]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = EmailToolSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid details.' },
        { status: 400 }
      );
    }

    const { name, email, company, toolTitle, siteName, summaryMetrics, sections } = parsed.data;

    // 1. Persist lead to Supabase Admin Inbox independently of Resend/email
    const supabase = getServiceSupabaseClient();
    if (supabase) {
      await supabase.from('tafm_enquiries').insert({
        full_name: name,
        company,
        email,
        phone: '',
        scope: `Tool Report: ${toolTitle}`,
        sites_count: siteName,
        message: JSON.stringify({ summaryMetrics, sections }),
        source: 'FM_TOOL_REPORT',
        source_page: '/tools',
        status: 'NEW',
        is_read: false,
      });
    }

    // 2. Resend Email Delivery to Customer & TAFM Operations Desk
    const resendKey = process.env.RESEND_API_KEY;
    const internalTo = process.env.LEAD_DELIVERY_EMAIL || 'enquiries@tafm.co.uk';

    if (resendKey) {
      const metricsHtml = summaryMetrics
        .map(
          (m) =>
            `<td style="padding:12px;background:#F5F4F0;border-left:3px solid #FF7A00;">
              <div style="font-size:11px;color:#465066;text-transform:uppercase;">${m.label}</div>
              <div style="font-size:18px;color:#0B132B;margin-top:4px;">${m.value}</div>
            </td>`
        )
        .join('');

      const sectionsHtml = sections
        .map(
          (s) =>
            `<h3 style="color:#0B132B;border-bottom:1px solid #E2E8F0;padding-bottom:6px;margin-top:20px;">${s.heading}</h3>
             <ul style="color:#334155;font-size:13px;line-height:1.6;">
               ${s.rows.map((r) => `<li>${r}</li>`).join('')}
             </ul>`
        )
        .join('');

      const htmlBody = `
        <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#0B132B;">
          <div style="background:#0B132B;padding:24px;border-bottom:3px solid #FF7A00;color:#FFFFFF;">
            <div style="font-size:22px;letter-spacing:0.08em;">T<span style="color:#FF7A00;">A</span>FM</div>
            <div style="font-size:10px;letter-spacing:0.2em;color:#CBD2DE;margin-top:4px;">TOTAL ASSURED FACILITIES MANAGEMENT</div>
          </div>
          <div style="padding:24px;background:#FFFFFF;border:1px solid #E2E8F0;">
            <h2 style="margin-top:0;color:#0B132B;">${toolTitle} Report</h2>
            <p style="font-size:13px;color:#465066;">Prepared for ${name} (${company}) · Site: ${siteName}</p>
            <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:18px 0;"><tr>${metricsHtml}</tr></table>
            ${sectionsHtml}
            <hr style="border:none;border-top:1px solid #E2E8F0;margin:24px 0;" />
            <p style="font-size:12px;color:#465066;">Need a physical asset condition audit or formal proposal? Call <strong>020 4617 0228</strong> or reply to this email.</p>
          </div>
        </div>
      `;

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'TAFM Engineering Tools <enquiries@tafm.co.uk>',
          to: [email],
          bcc: [internalTo],
          subject: `Your TAFM ${toolTitle} Report — ${company}`,
          html: htmlBody,
        }),
      });

      if (!res.ok) {
        return NextResponse.json({
          ok: true,
          delivered: false,
          message: `Your ${toolTitle} details have been saved to the TAFM Admin Inbox. Email dispatch is currently unavailable — please download your branded PDF directly.`,
        });
      }

      return NextResponse.json({
        ok: true,
        delivered: true,
        message: `Your branded ${toolTitle} report has been emailed to ${email}.`,
      });
    }

    return NextResponse.json({
      ok: true,
      delivered: false,
      message: `Your ${toolTitle} report has been logged to the TAFM Admin Inbox for ${email}. You can download your branded PDF directly right now.`,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to process email request.' }, { status: 500 });
  }
}
