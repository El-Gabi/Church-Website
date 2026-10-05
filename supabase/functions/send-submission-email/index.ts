// ====================================================================
// WINNERS CHAPEL INTERNATIONAL MIDDLESBROUGH
// Supabase Edge Function: Email Dispatcher via Resend / Postmark
// Target Admin Email: ctrlelz0952@gmail.com
// ====================================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") || "";
const POSTMARK_SERVER_TOKEN = Deno.env.get("POSTMARK_SERVER_TOKEN") || "";
const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL") || "ctrlelz0952@gmail.com";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SubmissionPayload {
  form_type?: string; // "contact" | "welcome" | "praise_report"
  record?: Record<string, any>;
  type?: string; // Database webhook payload type
  table?: string; // Database webhook table name
}

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payload: SubmissionPayload = await req.json();
    console.log("Received submission payload:", JSON.stringify(payload));

    let formType = payload.form_type || "";
    let data = payload.record || payload;

    // Handle database webhook payload format if triggered directly from PostgreSQL insert trigger
    if (payload.table) {
      if (payload.table === "contact_submissions") formType = "contact";
      else if (payload.table === "welcome_submissions") formType = "welcome";
      else if (payload.table === "praise_reports") formType = "praise_report";
      
      // Database webhooks enclose row data inside payload.record or payload.type
      if ((payload as any).record) data = (payload as any).record;
    }

    let emailSubject = "";
    let emailHtmlBody = "";

    // 1. Format Email Content based on Form Type
    if (formType === "contact" || data.inquiry_type || data.message) {
      const name = data.name || "Anonymous Visitor";
      const email = data.email || "N/A";
      const phone = data.phone || "Not provided";
      const inquiry = data.inquiry_type || "General Inquiry";
      const message = data.message || "No message content";

      emailSubject = `[WCI Middlesbrough] New Contact Message: ${name} (${inquiry})`;
      emailHtmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
          <div style="background-color: #8b0000; color: #ffffff; padding: 20px; text-align: center;">
            <h2 style="margin: 0;">Winners Chapel Middlesbrough</h2>
            <p style="margin: 5px 0 0 0; font-size: 0.9rem;">New Contact Form Submission</p>
          </div>
          <div style="padding: 24px; color: #333333; line-height: 1.6;">
            <p><strong>Full Name:</strong> ${name}</p>
            <p><strong>Email Address:</strong> <a href="mailto:${email}">${email}</a></p>
            <p><strong>Phone Number:</strong> ${phone}</p>
            <p><strong>Inquiry Category:</strong> ${inquiry}</p>
            <hr style="border: 0; border-top: 1px solid #eeeeee; margin: 20px 0;" />
            <p><strong>Message Content:</strong></p>
            <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #8b0000; font-style: italic;">
              ${message.replace(/\n/g, "<br>")}
            </div>
            <p style="margin-top: 25px; font-size: 0.85rem; color: #777777;">
              Saved securely to Supabase PostgreSQL database. Delivered to church admin inbox: <strong>${ADMIN_EMAIL}</strong>
            </p>
          </div>
        </div>
      `;
    } else if (formType === "welcome" || data.full_name || data.transport_needed) {
      const fullName = data.full_name || "New Visitor";
      const phone = data.phone || "N/A";
      const email = data.email || "Not provided";
      const location = data.location || "Middlesbrough / Teesside";
      const transport = data.transport_needed || "No";

      emailSubject = `[WCI Middlesbrough] New First Timer / Welcome Card: ${fullName}`;
      emailHtmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
          <div style="background-color: #8b0000; color: #ffffff; padding: 20px; text-align: center;">
            <h2 style="margin: 0;">Winners Chapel Middlesbrough</h2>
            <p style="margin: 5px 0 0 0; font-size: 0.9rem;">First Timer / Welcome Packet Request</p>
          </div>
          <div style="padding: 24px; color: #333333; line-height: 1.6;">
            <p><strong>Full Name:</strong> ${fullName}</p>
            <p><strong>Phone Number:</strong> ${phone}</p>
            <p><strong>Email Address:</strong> ${email}</p>
            <p><strong>Location / Area:</strong> ${location}</p>
            <p><strong>Transport Needed:</strong> <span style="font-weight: bold; color: ${transport.toLowerCase() === "yes" ? "#8b0000" : "#2e7d32"};">${transport}</span></p>
            <p style="margin-top: 25px; font-size: 0.85rem; color: #777777;">
              Saved securely to Supabase PostgreSQL database. Hospitalty Team notification.
            </p>
          </div>
        </div>
      `;
    } else if (formType === "praise_report" || data.testimony) {
      const name = data.name || "Brethren";
      const category = data.category || "Testimony";
      const testimony = data.testimony || "Praise report details";

      emailSubject = `[WCI Middlesbrough] Praise Report Submitted: ${name}`;
      emailHtmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
          <div style="background-color: #8b0000; color: #ffffff; padding: 20px; text-align: center;">
            <h2 style="margin: 0;">Winners Chapel Middlesbrough</h2>
            <p style="margin: 5px 0 0 0; font-size: 0.9rem;">Praise Report / Testimony Submission</p>
          </div>
          <div style="padding: 24px; color: #333333; line-height: 1.6;">
            <p><strong>Member / Guest Name:</strong> ${name}</p>
            <p><strong>Category:</strong> ${category}</p>
            <hr style="border: 0; border-top: 1px solid #eeeeee; margin: 20px 0;" />
            <p><strong>Testimony:</strong></p>
            <div style="background-color: #fff8e1; padding: 15px; border-left: 4px solid #ffc107;">
              ${testimony.replace(/\n/g, "<br>")}
            </div>
          </div>
        </div>
      `;
    } else {
      emailSubject = `[WCI Middlesbrough] New Form Submission Received`;
      emailHtmlBody = `<pre>${JSON.stringify(data, null, 2)}</pre>`;
    }

    // 2. Dispatch Email via Resend API (Primary) or Postmark (Fallback)
    let emailSent = false;
    let emailResponseData = null;

    if (RESEND_API_KEY) {
      console.log("Sending email via Resend API to", ADMIN_EMAIL);
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Winners Chapel Middlesbrough <onboarding@resend.dev>",
          to: [ADMIN_EMAIL],
          subject: emailSubject,
          html: emailHtmlBody,
        }),
      });
      emailResponseData = await res.json();
      if (res.ok) emailSent = true;
    } else if (POSTMARK_SERVER_TOKEN) {
      console.log("Sending email via Postmark API to", ADMIN_EMAIL);
      const res = await fetch("https://api.postmarkapp.com/email", {
        method: "POST",
        headers: {
          "X-Postmark-Server-Token": POSTMARK_SERVER_TOKEN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          From: "admin@winnerschapel.org.uk",
          To: ADMIN_EMAIL,
          Subject: emailSubject,
          HtmlBody: emailHtmlBody,
        }),
      });
      emailResponseData = await res.json();
      if (res.ok) emailSent = true;
    } else {
      console.warn("No RESEND_API_KEY or POSTMARK_SERVER_TOKEN configured. Email body simulated log:");
      console.log(emailHtmlBody);
      emailSent = true; // Logged successfully
      emailResponseData = { simulated: true, adminEmail: ADMIN_EMAIL };
    }

    return new Response(
      JSON.stringify({
        success: true,
        emailSent,
        adminEmail: ADMIN_EMAIL,
        result: emailResponseData,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error("Error in send-submission-email Edge Function:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
