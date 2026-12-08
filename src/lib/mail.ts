/**
 * Verification mail helper.
 * Priority: Resend API → SMTP (nodemailer) → pending-page fallback URL.
 */

export type SendVerifyResult = {
  sent: boolean;
  verifyUrl: string;
  message: string;
};

function siteOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    "http://localhost:3000";
  const cleaned = raw.replace(/\/$/, "");
  if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
    return cleaned;
  }
  return `https://${cleaned}`;
}

export function buildVerifyUrl(token: string): string {
  return `${siteOrigin()}/verify-email?token=${encodeURIComponent(token)}`;
}

async function sendWithResend(
  email: string,
  verifyUrl: string,
  from: string,
): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return false;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Drop — e-posta doğrulama",
      text: `Drop hesabını doğrulamak için bu bağlantıya tıkla:\n\n${verifyUrl}\n\nBağlantı 24 saat geçerlidir.`,
      html: `<p>Drop hesabını doğrulamak için bağlantıya tıkla:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p><p>Bağlantı 24 saat geçerlidir.</p>`,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error("[drop mail] Resend failed", res.status, body);
    return false;
  }
  return true;
}

async function sendWithSmtp(
  email: string,
  verifyUrl: string,
  from: string,
): Promise<boolean> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass) return false;

  const nodemailer = await import("nodemailer");
  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to: email,
    subject: "Drop — e-posta doğrulama",
    text: `Drop hesabını doğrulamak için bu bağlantıya tıkla:\n\n${verifyUrl}\n\nBağlantı 24 saat geçerlidir.`,
    html: `<p>Drop hesabını doğrulamak için bağlantıya tıkla:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p><p>Bağlantı 24 saat geçerlidir.</p>`,
  });
  return true;
}

export async function sendVerificationEmail(
  email: string,
  token: string,
): Promise<SendVerifyResult> {
  const verifyUrl = buildVerifyUrl(token);
  const from =
    process.env.SMTP_FROM?.trim() ||
    process.env.RESEND_FROM?.trim() ||
    "Drop <onboarding@resend.dev>";

  try {
    if (await sendWithResend(email, verifyUrl, from)) {
      return {
        sent: true,
        verifyUrl,
        message: "Doğrulama bağlantısı e-postana gönderildi.",
      };
    }

    if (await sendWithSmtp(email, verifyUrl, from)) {
      return {
        sent: true,
        verifyUrl,
        message: "Doğrulama bağlantısı e-postana gönderildi.",
      };
    }
  } catch (err) {
    console.error("[drop mail] send failed", err);
  }

  console.info(`[drop mail] verification for ${email}: ${verifyUrl}`);
  return {
    sent: false,
    verifyUrl,
    message:
      "E-posta henüz yapılandırılmadı. Doğrulama için aşağıdaki bağlantıyı kullan.",
  };
}
