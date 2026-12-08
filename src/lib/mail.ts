/**
 * Verification mail helper.
 * - If SMTP_HOST / SMTP_USER / SMTP_PASS set → tries to send via SMTP (nodemailer optional)
 * - Always returns the verify URL so the pending page can show it when mail isn't configured
 */

export type SendVerifyResult = {
  sent: boolean;
  verifyUrl: string;
  message: string;
};

function siteOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    process.env.SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export function buildVerifyUrl(token: string): string {
  return `${siteOrigin()}/verify-email?token=${encodeURIComponent(token)}`;
}

export async function sendVerificationEmail(
  email: string,
  token: string,
): Promise<SendVerifyResult> {
  const verifyUrl = buildVerifyUrl(token);
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from =
    process.env.SMTP_FROM?.trim() || "Drop <noreply@drop.local>";

  if (host && user && pass) {
    try {
      // Dynamic import keeps nodemailer optional until SMTP is configured.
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

      return {
        sent: true,
        verifyUrl,
        message: "Doğrulama bağlantısı e-postana gönderildi.",
      };
    } catch (err) {
      console.error("[drop mail] SMTP send failed", err);
      console.info("[drop mail] verify URL:", verifyUrl);
      return {
        sent: false,
        verifyUrl,
        message:
          "E-posta gönderilemedi. Aşağıdaki bağlantıyla doğrulayabilirsin.",
      };
    }
  }

  console.info(`[drop mail] verification for ${email}: ${verifyUrl}`);
  return {
    sent: false,
    verifyUrl,
    message:
      "Geliştirme ortamında e-posta gönderilmiyor. Doğrulama bağlantısı aşağıda.",
  };
}
