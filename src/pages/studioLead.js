import { syncInquiryToErpNext } from "../admin/erpnextSync";
import { isSupabaseConfigured, postSupabaseRow } from "../admin/supabaseClient";
import { toSupabaseInquiry } from "../admin/supabaseInquiries";

export const inbox = "hello@configuro.studio";

export function campaign(search) {
  const query = new URLSearchParams(search);
  return Object.fromEntries(
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
      .filter((k) => query.has(k))
      .map((k) => [
        k,
        query
          .get(k)
          .replace(/[\r\n]/g, " ")
          .slice(0, 100),
      ]),
  );
}

export async function sendLead(values) {
  if (!isSupabaseConfigured())
    throw new Error("Missing lead storage configuration");
  const lead = {
    ...values,
    source: values.source || "home-form",
    status: "new",
    receivedAt: new Date().toISOString(),
    attribution: campaign(window.location.search),
  };
  const row = { ...toSupabaseInquiry(lead), id: lead.id };
  // A retry after a timeout reuses the UUID. No visitor needs read access.
  try {
    await postSupabaseRow("/rest/v1/configuro_inquiries", row, null, {
      returnRepresentation: false,
      signal: AbortSignal.timeout(12000),
    });
  } catch (error) {
    if (
      error.code !== "23505" ||
      !error.message.includes("configuro_inquiries_pkey")
    )
      throw error;
    return;
  }
  syncInquiryToErpNext(lead).catch(() =>
    console.warn("Lead stored. CRM sync failed.", lead.id),
  );
}
