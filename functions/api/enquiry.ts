interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run<T = unknown>(): Promise<{ success: boolean; results?: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  ENQUIRY_TO_EMAIL?: string;
  ENQUIRY_FROM_EMAIL?: string;
  TURNSTILE_ALLOWED_HOSTNAMES?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

type Enquiry = {
  name: string;
  email: string;
  companyName: string;
  message: string;
  turnstileToken: string;
  website: string;
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    },
  });

const clean = (value: unknown, maxLength: number) =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] || character;
  });

const readPayload = async (request: Request): Promise<Record<string, unknown> | null> => {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body: unknown = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  }
  if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    return Object.fromEntries(form.entries());
  }
  return null;
};

const verifyTurnstile = async (token: string, secret: string, remoteIp: string | null) => {
  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) return false;
  const result = (await response.json()) as { success?: boolean; hostname?: string };
  if (!result.success) return false;

  return result.hostname || "";
};

export const onRequestPost = async ({ request, env }: PagesContext): Promise<Response> => {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return json({ message: "This request could not be verified." }, 403);
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 12_000) {
    return json({ message: "The enquiry is too large. Please shorten your message and try again." }, 413);
  }

  if (!env.DB || !env.TURNSTILE_SECRET_KEY || !env.RESEND_API_KEY || !env.ENQUIRY_TO_EMAIL || !env.ENQUIRY_FROM_EMAIL) {
    return json({ message: "The enquiry service is not fully configured. Please contact TSE by email or phone." }, 503);
  }

  let raw: Record<string, unknown> | null;
  try {
    raw = await readPayload(request);
  } catch {
    return json({ message: "The submitted form data could not be read." }, 400);
  }
  if (!raw) return json({ message: "Send the enquiry using the website form." }, 415);

  const enquiry: Enquiry = {
    name: clean(raw.name, 120),
    email: clean(raw.email, 254).toLowerCase(),
    companyName: clean(raw.companyName, 160),
    message: clean(raw.message, 5000),
    turnstileToken: clean(raw["cf-turnstile-response"] || raw.turnstileToken, 2048),
    website: clean(raw.website, 200),
  };

  if (enquiry.website) return json({ message: "Thank you. Your enquiry has been received." }, 200);
  if (enquiry.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email) || enquiry.message.length < 20) {
    return json({ message: "Enter a valid name, email address and a message of at least 20 characters." }, 422);
  }
  if (!enquiry.turnstileToken) return json({ message: "Complete the security check and try again." }, 422);

  let verifiedHostname: string;
  try {
    const hostname = await verifyTurnstile(
      enquiry.turnstileToken,
      env.TURNSTILE_SECRET_KEY,
      request.headers.get("CF-Connecting-IP"),
    );
    if (!hostname) return json({ message: "The security check failed. Please try again." }, 403);
    verifiedHostname = hostname;
  } catch {
    return json({ message: "The security check is temporarily unavailable. Please try again." }, 503);
  }

  const allowedHosts = (env.TURNSTILE_ALLOWED_HOSTNAMES || "")
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);
  if (allowedHosts.length && !allowedHosts.includes(verifiedHostname.toLowerCase())) {
    return json({ message: "The security check could not verify this website." }, 403);
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  try {
    await env.DB.prepare(
      "INSERT INTO enquiries (id, name, email, company_name, message, created_at, notification_status) VALUES (?, ?, ?, ?, ?, ?, 'pending')",
    )
      .bind(id, enquiry.name, enquiry.email, enquiry.companyName || null, enquiry.message, createdAt)
      .run();
  } catch {
    return json({ message: "We could not save your enquiry. Please contact us directly by email." }, 503);
  }

  const safeName = escapeHtml(enquiry.name);
  const safeEmail = escapeHtml(enquiry.email);
  const safeCompany = escapeHtml(enquiry.companyName || "Not provided");
  const safeMessage = escapeHtml(enquiry.message).replace(/\r?\n/g, "<br>");
  const emailPayload = {
    from: env.ENQUIRY_FROM_EMAIL,
    to: [env.ENQUIRY_TO_EMAIL],
    reply_to: enquiry.email,
    subject: "New website enquiry — TSE Agency",
    text: [
      "Name: " + enquiry.name,
      "Email: " + enquiry.email,
      "Company: " + (enquiry.companyName || "Not provided"),
      "",
      enquiry.message,
      "",
      "Reference: " + id,
    ].join("\n"),
    html:
      "<h2>New TSE Agency website enquiry</h2>" +
      "<p><strong>Name:</strong> " + safeName + "</p>" +
      "<p><strong>Email:</strong> " + safeEmail + "</p>" +
      "<p><strong>Company:</strong> " + safeCompany + "</p>" +
      "<p><strong>Message:</strong><br>" + safeMessage + "</p>" +
      "<p><small>Reference: " + id + "</small></p>",
  };

  try {
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(emailPayload),
      signal: AbortSignal.timeout(10_000),
    });
    if (!emailResponse.ok) throw new Error("Email provider rejected the notification.");
    await env.DB.prepare("UPDATE enquiries SET notification_status = 'sent' WHERE id = ?").bind(id).run();
  } catch {
    await env.DB.prepare("UPDATE enquiries SET notification_status = 'failed' WHERE id = ?").bind(id).run().catch(() => undefined);
    return json({ message: "Your message was saved, but the email notification failed. Please also email us directly." }, 502);
  }

  return json({ message: "Thank you. Your enquiry has been received. TSE Agency will follow up using the details provided." }, 201);
};
