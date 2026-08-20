import { addDoc, collection, db } from './firebase-admin';

export async function processLogisticsBooking(dealId: string, details: any) {
  console.log(`[LOGISTICS] Booking shipment for deal ${dealId}...`);
  try {
    const booking = {
      dealId,
      carrier: details.carrier || 'Maersk / MSC Consortium',
      origin: 'Colombo, Sri Lanka',
      destination: details.destination || 'Global Port',
      status: 'BOOKED',
      trackingNumber: `NEX-LOG-${Math.random().toString(36).toUpperCase().substr(2, 8)}`,
      timestamp: new Date().toISOString()
    };
    
    await addDoc(collection(db, 'logistics_bookings'), booking);
    return booking;
  } catch (error) {
    console.error("Logistics booking failed:", error);
    throw error;
  }
}

export async function getShippingRate(origin: string, dest: string, weight: number) {
  return getFreightQuote(origin, dest, weight);
}

export async function getFreightQuote(origin: string, destination: string, weight: number) {
  // Simulated freight calculator
  const baseRate = 1200;
  const ratePerKg = 2.5;
  return {
    quoteId: `QT-${Math.random().toString(36).substr(2, 6)}`,
    amount: baseRate + (weight * ratePerKg),
    currency: 'USD',
    validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  };
}
