// Vercel serverless function — sends the contact-form enquiry via Resend.
// Requires env vars on Vercel:
//   RESEND_API_KEY     — Resend API key (account must have avelacare.com.au verified,
//                        or set CONTACT_FROM_EMAIL to an address on a verified domain)
//   CONTACT_FROM_EMAIL — optional, default 'Avela Care <enquiries@avelacare.com.au>'
//   CONTACT_TO_EMAIL   — optional, default 'james@avelacare.com.au'

const hits = new Map(); // per-instance rate limit: 5 requests / minute / IP

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 5) return res.status(429).json({ error: 'rate_limited' });
  recent.push(now);
  hits.set(ip, recent);

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { return res.status(400).json({ error: 'bad_json' }); }
  }
  body = body || {};

  const name = String(body.name || '').trim().slice(0, 120);
  const phone = String(body.phone || '').trim().slice(0, 40);
  const email = String(body.email || '').trim().slice(0, 200);
  const message = String(body.message || '').trim().slice(0, 4000);
  const honeypot = String(body.company || '').trim();

  // Bots fill the hidden field — pretend success, send nothing.
  if (honeypot) return res.status(200).json({ ok: true });

  if (!name || !message) return res.status(400).json({ error: 'missing_fields' });
  if (!phone && !email) return res.status(400).json({ error: 'missing_contact' });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'bad_email' });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'not_configured' });

  const from = process.env.CONTACT_FROM_EMAIL || 'Avela Care <enquiries@avelacare.com.au>';
  const to = process.env.CONTACT_TO_EMAIL || 'james@avelacare.com.au';

  const html = `
    <div style="font-family:Arial,sans-serif;font-size:15px;color:#2B322D;line-height:1.6;">
      <h2 style="color:#46594D;">New enquiry from avelacare.com.au</h2>
      <table cellpadding="6" style="border-collapse:collapse;">
        <tr><td style="font-weight:bold;">Name</td><td>${esc(name)}</td></tr>
        <tr><td style="font-weight:bold;">Phone</td><td>${esc(phone) || '—'}</td></tr>
        <tr><td style="font-weight:bold;">Email</td><td>${esc(email) || '—'}</td></tr>
      </table>
      <p style="font-weight:bold;margin-bottom:4px;">Message</p>
      <p style="white-space:pre-wrap;background:#FBF7EE;padding:12px;border-radius:8px;">${esc(message)}</p>
    </div>`;

  try {
    const payload = {
      from,
      to: [to],
      subject: `New enquiry from ${name}`,
      html,
    };
    if (email) payload.reply_to = email;

    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!r.ok) {
      const detail = await r.text().catch(() => '');
      console.error('Resend send failed:', r.status, detail);
      return res.status(502).json({ error: 'send_failed' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact send error:', err);
    return res.status(502).json({ error: 'send_failed' });
  }
}
