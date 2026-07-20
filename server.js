require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const PAYFAST_BASE = process.env.PAYFAST_BASE || 'https://sandbox.payfast.co.za/eng/process';
const MERCHANT_ID = process.env.PAYFAST_MERCHANT_ID || '10000100';
const MERCHANT_KEY = process.env.PAYFAST_MERCHANT_KEY || '46f0cd694581a';

function buildSignature(payload){
  const keys = Object.keys(payload).sort();
  const parts = keys.map(k => `${k}=${encodeURIComponent(payload[k])}`);
  return crypto.createHash('md5').update(parts.join('&')).digest('hex');
}

app.post('/payfast/create', (req, res) => {
  try{
    const data = req.body || {};
    const amount = (parseFloat(data.amount) || 0).toFixed(2);
    const payload = {
      merchant_id: MERCHANT_ID,
      merchant_key: MERCHANT_KEY,
      return_url: data.return_url || (data.base_url + '/'),
      cancel_url: data.cancel_url || (data.base_url + '/'),
      notify_url: data.notify_url || (data.base_url + '/payfast/notify'),
      m_payment_id: data.m_payment_id || data.reference || 'REF-' + Date.now(),
      amount: amount,
      item_name: data.item_name || 'MHSK Booking',
      name_first: data.name_first || '',
      name_last: data.name_last || '',
      email_address: data.email_address || ''
    };

    const signature = buildSignature(payload);
    payload.signature = signature;

    const query = Object.keys(payload).map(k => `${k}=${encodeURIComponent(payload[k])}`).join('&');
    const url = PAYFAST_BASE + '?' + query;
    return res.json({url});
  }catch(err){
    console.error('payfast create error', err);
    return res.status(500).json({error:'internal'});
  }
});

app.post('/payfast/notify', (req, res) => {
  console.log('PAYFAST NOTIFY', {body: req.body});
  // In production verify signature and update booking state
  res.send('OK');
});

app.get('/', (req, res) => res.send('MHSK payments backend'));

app.listen(PORT, () => console.log(`PayFast demo backend running on http://localhost:${PORT}`));
