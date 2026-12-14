interface VercelRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

interface VercelResponse {
  setHeader(name: string, value: string): void;
  status(code: number): VercelResponse;
  json(body: Record<string, unknown>): void;
}

type Enquiry = {
  name: string;
  email: string;
  companyName: string;
  message: string;
  turnstileToken: string;
  website: string;
};

const header = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? value[0] || "" : value || "";

const clean = (value: unknown, maxLength: number): string =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

const escapeHtml = (value: string): string =>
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

const respond = (res: VercelResponse, status: number, body: Record<string, unknown>): void => {
  res.status(status).json(body);
};

const verifyTurnstile = async (
  token: string,
  secret: string,
  remoteIp: string,
): Promise<string | null> => {
  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) return null;
  const result = (await response.json()) as { success?: boolean; hostname?: string };
  return result.success && result.hostname ? result.hostname : null;
};

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    respond(res, 405, { message: "Method not allowed." });
    return;
  }

  const origin = header(req.headers.origin);
  const requestHost = header(req.headers["x-forwarded-host"]) || header(req.headers.host);
  if (origin) {
    try {
      if (!requestHost || new URL(origin).host !== requestHost) {
        respond(res, 403, { message: "This request could not be verified." });
        return;
      }
    } catch {
      respond(res, 403, { message: "This request could not be verified." });
      return;
    }
  }

  const contentLength = Number(header(req.headers["content-length"]) || 0);
  if (contentLength > 12_000) {
    respond(res, 413, { message: "The enquiry is too large. Please shorten your message and try again." });
    return;
  }

  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  const recipient = process.env.ENQUIRY_TO_EMAIL;
  const sender = process.env.ENQUIRY_FROM_EMAIL;

  if (!turnstileSecret || !resendKey || !recipient || !sender) {
    respond(res, 503, { message: "The enquiry service is not fully configured. Please contact TSE by email or phone." });
    return;
  }

  let raw: Record<string, unknown> | null = null;
  try {
    if (typeof req.body === "string") {
      const parsed: unknown = JSON.parse(req.body);
      raw = parsed && typeof parsed === "object" ? parsed as Record<string, unknown> : null;
    } else if (req.body && typeof req.body === "object") {
      raw = req.body as Record<string, unknown>;
    }
  } catch {
    respond(res, 400, { message: "The submitted form data could not be read." });
    return;
  }

  if (!raw) {
    respond(res, 400, { message: "Send the enquiry using the website form." });
    return;
  }

  const enquiry: Enquiry = {
    name: clean(raw.name, 120),
    email: clean(raw.email, 254).toLowerCase(),
    companyName: clean(raw.companyName, 160),
    message: clean(raw.message, 5000),
    turnstileToken: clean(raw["cf-turnstile-response"] || raw.turnstileToken, 2048),
    website: clean(raw.website, 200),
  };

  if (enquiry.website) {
    respond(res, 200, { message: "Thank you. Your enquiry has been received." });
    return;
  }

  if (
    enquiry.name.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email) ||
    enquiry.message.length < 20
  ) {
    respond(res, 422, { message: "Enter a valid name, email address and a message of at least 20 characters." });
    return;
  }

  if (!enquiry.turnstileToken) {
    respond(res, 422, { message: "Complete the security check and try again." });
    return;
  }

  let verifiedHostname: string | null;
  try {
    const forwardedFor = header(req.headers["x-forwarded-for"]).split(",")[0].trim();
    verifiedHostname = await verifyTurnstile(
      enquiry.turnstileToken,
      turnstileSecret,
      forwardedFor || req.socket?.remoteAddress || "",
    );
  } catch {
    respond(res, 503, { message: "The security check is temporarily unavailable. Please try again." });
    return;
  }

  if (!verifiedHostname) {
    respond(res, 403, { message: "The security check failed. Please try again." });
    return;
  }

  const allowedHosts = (process.env.TURNSTILE_ALLOWED_HOSTNAMES || "")
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);

  if (allowedHosts.length && !allowedHosts.includes(verifiedHostname.toLowerCase())) {
    respond(res, 403, { message: "The security check could not verify this website." });
    return;
  }

  const reference = crypto.randomUUID();
  const safeName = escapeHtml(enquiry.name);
  const safeEmail = escapeHtml(enquiry.email);
  const safeCompany = escapeHtml(enquiry.companyName || "Not provided");
  const safeMessage = escapeHtml(enquiry.message).replace(/\r?\n/g, "<br>");

  const emailPayload = {
    from: sender,
    to: [recipient],
    reply_to: enquiry.email,
    subject: "New website enquiry — TSE Agency",
    text: [
      "Name: " + enquiry.name,
      "Email: " + enquiry.email,
      "Company: " + (enquiry.companyName || "Not provided"),
      "",
      enquiry.message,
      "",
      "Reference: " + reference,
    ].join("\n"),
    html:
      "<h2>New TSE Agency website enquiry</h2>" +
      "<p><strong>Name:</strong> " + safeName + "</p>" +
      "<p><strong>Email:</strong> " + safeEmail + "</p>" +
      "<p><strong>Company:</strong> " + safeCompany + "</p>" +
      "<p><strong>Message:</strong><br>" + safeMessage + "</p>" +
      "<p><small>Reference: " + reference + "</small></p>",
  };

  try {
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + resendKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(emailPayload),
      signal: AbortSignal.timeout(10_000),
    });

    if (!emailResponse.ok) {
      respond(res, 502, { message: "Your enquiry could not be delivered. Please email us directly." });
      return;
    }
  } catch {
    respond(res, 502, { message: "Your enquiry could not be delivered. Please email us directly." });
    return;
  }

  respond(res, 201, {
    message: "Thank you. Your enquiry has been received. TSE Agency will follow up using the details provided.",
  });
}

export const config = {
  maxDuration: 15,
};
