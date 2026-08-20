import checkoutNodeJssdk from '@paypal/checkout-server-sdk';
import { SecretProvider } from './providers/SecretProvider';

export const MERCHANT_PAYPAL_EMAIL = "nethsaraexport45@gmail.com";

export async function configurePayPalEnvironment() {
  const clientId = await SecretProvider.getSecret("PAYPAL", "CLIENT_ID");
  const clientSecret = await SecretProvider.getSecret("PAYPAL", "CLIENT_SECRET");
  
  if (!clientId || !clientSecret) {
    throw new Error("PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET are required for PayPal environment.");
  }

  // Use LiveEnvironment or SandboxEnvironment based on PAYPAL_MODE
  if (process.env.PAYPAL_MODE === 'live') {
      return new checkoutNodeJssdk.core.LiveEnvironment(clientId, clientSecret);
  }
  return new checkoutNodeJssdk.core.SandboxEnvironment(clientId, clientSecret);
}

export async function createRealPayPalOrder(contractValue: string) {
  try {
    const client = new checkoutNodeJssdk.core.PayPalHttpClient(await configurePayPalEnvironment());
    const request = new checkoutNodeJssdk.orders.OrdersCreateRequest();
    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [{ amount: { currency_code: 'USD', value: contractValue } }]
    });
    const order = await client.execute(request);
    const approveLink = order.result.links.find((l: any) => l.rel === 'approve');
    return { 
      orderId: order.result.id, 
      approveUrl: approveLink ? approveLink.href : (order.result.links[0]?.href || '#') 
    };
  } catch (error: any) {
    console.error("PayPal Create Order Error:", error);
    throw error;
  }
}

export async function capturePayPalOrder(orderId: string) {
    try {
        const client = new checkoutNodeJssdk.core.PayPalHttpClient(await configurePayPalEnvironment());
        const request = new checkoutNodeJssdk.orders.OrdersCaptureRequest(orderId);
        request.requestBody({});
        const capture = await client.execute(request);
        return capture.result;
    } catch (error: any) {
        console.error("PayPal Capture Order Error:", error);
        throw error;
    }
}

export async function getPayPalOrder(orderId: string) {
    try {
        const client = new checkoutNodeJssdk.core.PayPalHttpClient(await configurePayPalEnvironment());
        const request = new checkoutNodeJssdk.orders.OrdersGetRequest(orderId);
        const order = await client.execute(request);
        return order.result;
    } catch (error) {
        console.error("PayPal Get Order Error:", error);
        return null;
    }
}
