const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:6061").replace(/\/$/, "");

export const MAX_CV_SIZE = 5 * 1024 * 1024; // 5MB (backend limit)

export type InquiryType = "enquiry" | "job";

export interface LeadPayload {
  fullName: string;
  email: string;
  phone?: string;
  message: string;
  inquiryType: InquiryType;
  position?: string; // required when inquiryType === "job"
  cv?: File; // required when inquiryType === "job"
}

export interface LeadRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  message: string;
  inquiryType: InquiryType;
  position: string | null;
  resumeUrl: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface LeadResponse {
  statusCode: number;
  data: LeadRecord;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Reads the values of the given fields from a <form>, keyed by field id. */
function readValues(form: HTMLFormElement, fields: readonly { id: unknown }[]) {
  const values: Record<string, string> = {};
  fields.forEach((field) => {
    const id = String(field.id);
    const el = form.elements.namedItem(id) as HTMLInputElement | HTMLTextAreaElement | null;
    values[id] = (el?.value ?? "").trim();
  });
  return values;
}

/**
 * Maps the form's field ids to the API names (fullName / email / phone / message)
 * by keyword, so it works whatever ids you used in constants.
 */
export function collectLeadFields(form: HTMLFormElement, fields: readonly { id: unknown }[]) {
  const values = readValues(form, fields);
  const pick = (test: (key: string) => boolean) => {
    const id = Object.keys(values).find((k) => test(k.toLowerCase()));
    return id ? values[id] : "";
  };

  const fullName = pick((k) => k.includes("name"));
  const email = pick((k) => k.includes("email"));
  const phone = pick((k) => k.includes("phone"));
  const message = pick((k) => !k.includes("name") && !k.includes("email") && !k.includes("phone"));

  return { fullName, email, phone, message };
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = await res.json();
    const msg = body?.message ?? body?.error;
    if (Array.isArray(msg)) return msg.join(", ");
    if (typeof msg === "string" && msg) return msg;
  } catch {
    /* response was not JSON */
  }
  return `Something went wrong (${res.status}). Please try again.`;
}

/** POST /api/leads-contact (multipart/form-data) */
export async function submitLead(payload: LeadPayload): Promise<LeadResponse> {
  const body = new FormData();
  body.append("fullName", payload.fullName);
  body.append("email", payload.email);
  body.append("message", payload.message);
  body.append("inquiryType", payload.inquiryType);
  if (payload.phone) body.append("phone", payload.phone);

  if (payload.inquiryType === "job") {
    if (payload.position) body.append("position", payload.position);
    if (payload.cv) body.append("cv", payload.cv); // field name MUST be "cv"
  }

  let res: Response;
  try {
    // Do NOT set Content-Type: the browser adds the multipart boundary itself.
    res = await fetch(`${API_BASE_URL}/api/leads-contact`, { method: "POST", body });
  } catch {
    throw new ApiError("Unable to reach the server. Please check your connection and try again.");
  }

  if (!res.ok) throw new ApiError(await parseError(res), res.status);

  return (await res.json()) as LeadResponse;
}