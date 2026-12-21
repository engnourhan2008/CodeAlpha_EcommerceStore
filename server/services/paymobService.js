
const PAYMOB_BASE_URL =
  process.env.PAYMOB_BASE_URL || 'https://accept.paymob.com';

// Create a Paymob Payment Intention
async function createPaymobIntention({
  amount,
  billingData,
  orderId,
}) {
  const secretKey = process.env.PAYMOB_SECRET_KEY;
  const publicKey = process.env.PAYMOB_PUBLIC_KEY;
  const integrationId = process.env.PAYMOB_INTEGRATION_ID;
  const notificationUrl = process.env.PAYMOB_NOTIFICATION_URL;
  const redirectionBaseUrl = process.env.PAYMOB_REDIRECTION_URL;

  if (
    !secretKey ||
    !publicKey ||
    !integrationId ||
    !notificationUrl ||
    !redirectionBaseUrl
  ) {
    throw new Error('Paymob configuration is missing.');
  }

  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error('Invalid payment amount.');
  }

  let parsedNotificationUrl;
  let parsedRedirectionUrl;

  try {
    parsedNotificationUrl = new URL(notificationUrl);
    parsedRedirectionUrl = new URL(redirectionBaseUrl);
  } catch {
    throw new Error('Invalid Paymob callback or redirection URL.');
  }

  if (parsedNotificationUrl.protocol !== 'https:') {
    throw new Error('Paymob notification URL must use HTTPS.');
  }

  const isLocalRedirect =
    ['localhost', '127.0.0.1'].includes(parsedRedirectionUrl.hostname) &&
    parsedRedirectionUrl.protocol === 'http:';

  if (
    parsedRedirectionUrl.protocol !== 'https:' &&
    !isLocalRedirect
  ) {
    throw new Error('Paymob redirection URL must use HTTPS.');
  }

  parsedRedirectionUrl.searchParams.set('orderId', String(orderId));

  const response = await fetch(`${PAYMOB_BASE_URL}/v1/intention/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Token ${secretKey}`,
    },
    body: JSON.stringify({
      amount,
      currency: 'EGP',
      payment_methods: [Number(integrationId)],
      billing_data: billingData,
      special_reference: `LUXORA-${orderId}`,
      notification_url: notificationUrl,
      redirection_url: parsedRedirectionUrl.toString(),
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error('Paymob Intention Error:', data);
    throw new Error('Failed to create Paymob payment intention.');
  }

  if (!data.client_secret || !data.intention_order_id) {
    throw new Error('Invalid Paymob response.');
  }

  const checkoutUrl =
    `${PAYMOB_BASE_URL}/unifiedcheckout/` +
    `?publicKey=${encodeURIComponent(publicKey)}` +
    `&clientSecret=${encodeURIComponent(data.client_secret)}`;

  return {
    checkoutUrl,
    paymobOrderId: data.intention_order_id,
  };
}

module.exports = {
  createPaymobIntention,
};
