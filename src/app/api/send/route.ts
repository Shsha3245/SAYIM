import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();

        const aciklama = formData.get("aciklama") as string;
        const oneri = formData.get("oneri") as string;
        const photo1 = formData.get("photo1") as File | null;
        const photo2 = formData.get("photo2") as File | null;
        const tarih = new Date().toLocaleString("tr-TR", {
            timeZone: "Europe/Istanbul",
        });

        const RESEND_API_KEY = process.env.RESEND_API_KEY;
        const TO_EMAIL = process.env.TO_EMAIL || "bubi@example.com";
        const FROM_EMAIL = process.env.FROM_EMAIL || "Sayım Sistemi <onboarding@resend.dev>";

        if (!RESEND_API_KEY) {
            return NextResponse.json(
                { success: false, message: "E-posta servisi yapılandırılmamış. Lütfen RESEND_API_KEY ortam değişkenini ayarlayın." },
                { status: 500 }
            );
        }

        // Build attachments
        const attachments: { filename: string; content: string; type: string }[] = [];

        if (photo1 && photo1.size > 0) {
            const buffer = Buffer.from(await photo1.arrayBuffer());
            attachments.push({
                filename: photo1.name || "sayim-listesi.jpg",
                content: buffer.toString("base64"),
                type: photo1.type || "image/jpeg",
            });
        }

        if (photo2 && photo2.size > 0) {
            const buffer = Buffer.from(await photo2.arrayBuffer());
            attachments.push({
                filename: photo2.name || "urun-yeri.jpg",
                content: buffer.toString("base64"),
                type: photo2.type || "image/jpeg",
            });
        }

        const htmlBody = `
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f8fafc; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.07); }
    .header { background: linear-gradient(135deg, #4f6ef7 0%, #764ba2 100%); padding: 32px 36px; color: #fff; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 700; }
    .header p { margin: 6px 0 0; font-size: 13px; opacity: 0.8; }
    .body { padding: 32px 36px; }
    .field { margin-bottom: 24px; }
    .field-label { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 6px; }
    .field-value { font-size: 15px; color: #1e293b; background: #f1f5f9; border-radius: 10px; padding: 14px 16px; line-height: 1.6; white-space: pre-wrap; }
    .badge { display: inline-block; background: #e0eaff; color: #3a56e4; border-radius: 20px; padding: 2px 10px; font-size: 12px; font-weight: 600; margin-bottom: 16px; }
    .footer { background: #f8fafc; padding: 20px 36px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
    .divider { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📋 Yeni Sayım Raporu</h1>
      <p>Sayım Sistemi — ${tarih}</p>
    </div>
    <div class="body">
      <span class="badge">Yeni Bildirim</span>
      
      <div class="field">
        <div class="field-label">📝 Açıklama</div>
        <div class="field-value">${aciklama ? aciklama.replace(/</g, "&lt;").replace(/>/g, "&gt;") : "<em style='color:#94a3b8'>Belirtilmedi</em>"}</div>
      </div>

      <hr class="divider" />

      <div class="field">
        <div class="field-label">💡 Öneri &amp; İstek</div>
        <div class="field-value">${oneri ? oneri.replace(/</g, "&lt;").replace(/>/g, "&gt;") : "<em style='color:#94a3b8'>Belirtilmedi</em>"}</div>
      </div>

      ${attachments.length > 0 ? `
      <hr class="divider" />
      <div class="field">
        <div class="field-label">📸 Ekli Fotoğraflar</div>
        <div class="field-value">${attachments.map((a) => `• ${a.filename}`).join("\n")}\n\nFotoğraflar bu e-postaya eklenmiştir.</div>
      </div>
      ` : ""}
    </div>
    <div class="footer">Bu rapor Sayım Sistemi üzerinden otomatik olarak gönderilmiştir.</div>
  </div>
</body>
</html>
    `;

        const emailPayload: Record<string, unknown> = {
            from: FROM_EMAIL,
            to: [TO_EMAIL],
            subject: `📋 Yeni Sayım Raporu — ${tarih}`,
            html: htmlBody,
        };

        if (attachments.length > 0) {
            emailPayload.attachments = attachments.map((a) => ({
                filename: a.filename,
                content: a.content,
                type: a.type,
            }));
        }

        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${RESEND_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(emailPayload),
        });

        if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            console.error("Resend error:", errData);
            return NextResponse.json(
                { success: false, message: "E-posta gönderilirken bir hata oluştu." },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Send API error:", error);
        return NextResponse.json(
            { success: false, message: "Beklenmeyen bir hata oluştu." },
            { status: 500 }
        );
    }
}
