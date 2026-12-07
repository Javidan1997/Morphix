import { awaitPublicReceipt } from "./publicInquiryReceipt.mjs";
import { syncInquiryToErpNext } from './erpnextSync';
import {
  insertSupabaseInquiry,
  isSupabaseConfigured,
  readSupabaseInquiries,
  updateSupabaseInquiryStatus,
} from './supabaseInquiries';

const INQUIRIES_STORAGE_KEY = "morphix.admin.inquiries.v1";

function getStorage() {
  if (typeof window === "undefined") return null;
  return window.localStorage;
}

function createInquiryId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `inq_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function persistInquiries(inquiries) {
  const storage = getStorage();
  if (!storage) return inquiries;

  storage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(inquiries));
  return inquiries;
}

export function readInquiries() {
  const storage = getStorage();
  if (!storage) return [];

  try {
    const raw = storage.getItem(INQUIRIES_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.sort(
      (left, right) => new Date(right.receivedAt).getTime() - new Date(left.receivedAt).getTime(),
    );
  } catch {
    return [];
  }
}

function createInquiryRecord(payload) {
  return {
    id: createInquiryId(),
    status: "new",
    receivedAt: new Date().toISOString(),
    source: payload.source ?? "website",
    fullName: payload.fullName?.trim() ?? "",
    email: payload.email?.trim() ?? "",
    company: payload.company?.trim() ?? "",
    website: payload.website?.trim() ?? "",
    productName: payload.productName?.trim() ?? "",
    brief: payload.brief?.trim() ?? "",
    projectType: payload.projectType ?? "",
    productStage: payload.productStage ?? "",
    goals: Array.isArray(payload.goals) ? payload.goals : [],
    deliverables: Array.isArray(payload.deliverables) ? payload.deliverables : [],
    timeline: payload.timeline ?? "",
    budget: payload.budget ?? "",
    designPreviewPng: payload.designPreviewPng ?? "",
    templateDesign:
      payload.templateDesign && typeof payload.templateDesign === "object"
        ? payload.templateDesign
        : null,
    language: payload.language ?? "",
    // Visitor-proposed meeting times as ISO strings, plus the IANA zone they
    // were entered in, so the admin view can show them unambiguously.
    meetingSlots: Array.isArray(payload.meetingSlots) ? payload.meetingSlots : [],
    timezone: payload.timezone ?? "",
    configuration:
      payload.configuration && typeof payload.configuration === "object"
        ? payload.configuration
        : null,
  };

}

function createSavedInquiry(payload) {
  return persistInquiries([createInquiryRecord(payload), ...readInquiries()])[0];
}

export function createInquiry(payload) {
  const savedInquiry = createSavedInquiry(payload);

  insertSupabaseInquiry(savedInquiry).catch((error) => {
    console.warn("Configuro inquiry saved locally but Supabase sync failed.", error);
  });

  syncInquiryToErpNext(savedInquiry).catch((error) => {
    console.warn("Configuro inquiry saved locally but ERPNext sync failed.", error);
  });

  return savedInquiry;
}

// The public page must not claim "Sent" on a local browser write.
export async function submitPublicInquiry(payload) {
  const inquiry = createInquiryRecord(payload);
  return awaitPublicReceipt(inquiry, {
    writeShared: (record) => insertSupabaseInquiry(record),
    writeSecondary: syncInquiryToErpNext,
    onDegraded: () => console.warn("Configuro inquiry accepted; the secondary integration did not confirm sync."),
  });
}

export async function readInquiriesAsync(session) {
  if (isSupabaseConfigured() && session?.accessToken) {
    return readSupabaseInquiries(session);
  }

  return readInquiries();
}

export async function createInquiryAsync(payload, session) {
  const savedInquiry = createSavedInquiry(payload);

  if (isSupabaseConfigured() && session?.accessToken) {
    const result = await insertSupabaseInquiry(savedInquiry, session);
    const inquiry = result.inquiry || savedInquiry;
    syncInquiryToErpNext(inquiry).catch((error) => {
      console.warn("Configuro inquiry saved but ERPNext sync failed.", error);
    });
    return inquiry;
  }

  insertSupabaseInquiry(savedInquiry).catch((error) => {
    console.warn("Configuro inquiry saved locally but Supabase sync failed.", error);
  });

  syncInquiryToErpNext(savedInquiry).catch((error) => {
    console.warn("Configuro inquiry saved locally but ERPNext sync failed.", error);
  });

  return savedInquiry;
}

export function updateInquiryStatus(inquiryId, status) {
  const nextInquiries = readInquiries().map((inquiry) => (
    inquiry.id === inquiryId
      ? {
        ...inquiry,
        status,
        statusUpdatedAt: new Date().toISOString(),
      }
      : inquiry
  ));

  return persistInquiries(nextInquiries);
}

export async function updateInquiryStatusAsync(inquiryId, status, session) {
  if (isSupabaseConfigured() && session?.accessToken) {
    const updatedInquiry = await updateSupabaseInquiryStatus(inquiryId, status, session);
    return updatedInquiry;
  }

  return updateInquiryStatus(inquiryId, status).find((inquiry) => inquiry.id === inquiryId) || null;
}
