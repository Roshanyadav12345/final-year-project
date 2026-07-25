const crypto = require('crypto');
const axios = require('axios');

const merchantCode = 'EPAYTEST';
const secretKey = '8gBm/:&EnhH.1/q';
const transactionUuid = 'test-uuid-' + Date.now();
const amount = '100';

const message = `total_amount=${amount},transaction_uuid=${transactionUuid},product_code=${merchantCode}`;
// Invalid secret key to test signature mismatch
const hash = crypto.createHmac('sha256', 'INVALID_KEY').update(message).digest('base64');

const params = new URLSearchParams();
params.append('amount', amount);
params.append('tax_amount', '0');
params.append('total_amount', amount);
params.append('transaction_uuid', transactionUuid);
params.append('product_code', merchantCode);
params.append('product_service_charge', '0');
params.append('product_delivery_charge', '0');
params.append('success_url', 'http://localhost:5175/payment/success');
params.append('failure_url', 'http://localhost:5175/payment/failed');
params.append('signed_field_names', 'total_amount,transaction_uuid,product_code');
params.append('signature', hash);

axios.post('https://rc-epay.esewa.com.np/api/epay/main/v2/form', params.toString(), {
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded'
  },
  maxRedirects: 0,
  validateStatus: function (status) {
    return status >= 200 && status < 400; // default
  }
}).then(res => {
  console.log("SUCCESS HTTP", res.status);
  console.log(res.headers.location || "No redirect header");
}).catch(err => {
  console.error("ERROR HTTP", err.response ? err.response.status : err.message);
  console.error(err.response ? err.response.data : '');
});
