import twilio from 'twilio';

export async function sendWhatsAppNotification(to: string, message: string) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (!accountSid || !authToken) return null;
  const client = twilio(accountSid, authToken);
  try {
    const response = await client.messages.create({ body: message, from: 'whatsapp:+14155238886', to: `whatsapp:${to}` });
    return response.sid;
  } catch (error) {
    return null;
  }
}
