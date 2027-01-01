// Token disimpan di Environment Variables Vercel, tidak pernah dikirim ke browser
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const { nama, email, pesan } = req.body || {};
  if (!nama || !email || !pesan) return res.status(400).end();
  if (!process.env.TELEGRAM_TOKEN || !process.env.TELEGRAM_CHAT_ID) return res.status(503).end();
  const text = `Pesan baru dari portofolio\nNama: ${nama}\nEmail: ${email}\nPesan:\n${pesan}`.slice(0, 4000);
  const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text })
  });
  res.status(r.ok ? 200 : 502).end();
};
