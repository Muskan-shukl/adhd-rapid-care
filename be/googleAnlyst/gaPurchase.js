const gaPurchaseHandler = async(req, res)=>{

  if (req.method !== 'POST') return res.status(405).end();
  try {
    const { transaction_id, value, currency, client_id } = req.body || {};
    
    if (!transaction_id || !value || !currency) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const gaCookie = req.cookies?._ga;
    const resolvedClientId =  client_id || (gaCookie && gaCookie.split('.').slice(-2).join('.')) ||
      `${Math.floor(Math.random() * 1e10)}.${Date.now()}`;

    const payload = {
      client_id: resolvedClientId,
      events: [
        {
          name: 'purchase',
          params: {
            transaction_id,
            value,
            currency,
            engagement_time_msec: 1 // GA4 recommends including this param
          }
        }
      ]
    };

    const url = `https://www.google-analytics.com/mp/collect?measurement_id=${process.env.GA4_MEASUREMENT_ID}&api_secret=${process.env.GA4_API_SECRET}`;

    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!r.ok) {
      const text = await r.text();
      return res.status(500).json({ error: 'GA4 MP failed', details: text });
    }
    

    return res.status(204).end();
  } catch (e) {
    return res.status(500).json({ error: 'Server error', details: String(e) });
  }
}


module.exports = gaPurchaseHandler; 