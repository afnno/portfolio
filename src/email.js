// Contact-form notification email - styled like the site (dark, glassy, accent #818cf8).
export function contactEmail({ name, email, subject, message, date }) {
  const subjectLine = subject ? `${subject} - ${name}` : `New message from ${name} - afnano.com`;
  const safe = (s = "") => String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#070b18;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#070b18;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#0f1526;border:1px solid #1e2740;border-radius:16px;overflow:hidden;">
        <tr>
          <td style="padding:22px 28px;border-bottom:1px solid #1e2740;">
            <span style="font-size:18px;font-weight:700;color:#e5e7eb;">afnan<span style="color:#818cf8;">.</span></span>
            <span style="float:right;font-size:12px;color:#8b93a7;padding-top:4px;">contact form</span>
          </td>
        </tr>
        <tr><td style="height:4px;background:linear-gradient(90deg,#6366f1,#a855f7,#06b6d4);"></td></tr>
        <tr>
          <td style="padding:28px;">
            <h1 style="margin:0 0 6px;font-size:20px;color:#e5e7eb;">New message from ${safe(name)}</h1>
            <p style="margin:0 0 22px;font-size:13px;color:#8b93a7;">via afnano.com contact form${date ? ` · ${safe(date)}` : ""}</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#e5e7eb;">
              <tr>
                <td style="padding:10px 0;color:#8b93a7;width:90px;">From</td>
                <td style="padding:10px 0;"><a href="mailto:${safe(email)}" style="color:#818cf8;text-decoration:none;">${safe(name)} &lt;${safe(email)}&gt;</a></td>
              </tr>
              <tr>
                <td style="padding:10px 0;color:#8b93a7;border-top:1px solid #1e2740;">Subject</td>
                <td style="padding:10px 0;border-top:1px solid #1e2740;">${safe(subject || "-")}</td>
              </tr>
            </table>
            <div style="margin-top:22px;padding:16px 18px;background:#070b18;border-left:3px solid #818cf8;border-radius:0 10px 10px 0;font-size:14px;line-height:1.7;color:#cdd3e0;white-space:pre-wrap;">${safe(message)}</div>
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:26px;">
              <tr>
                <td style="border-radius:999px;background:#818cf8;">
                  <a href="mailto:${safe(email)}?subject=Re: ${encodeURIComponent(subject || "your message")}" style="display:inline-block;padding:11px 22px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">Reply to ${safe(name.split(" ")[0])}</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 28px;border-top:1px solid #1e2740;font-size:12px;color:#8b93a7;">
            Sent from <a href="https://afnano.com" style="color:#818cf8;text-decoration:none;">afnano.com</a> · contact form
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = `New message from ${name} <${email}>

Subject: ${subject || "-"}

${message}

--
Sent from afnano.com contact form`;

  return { subject: subjectLine, html, text };
}
