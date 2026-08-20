import { db, doc, updateDoc, addDoc, collection } from './firebase-admin';

export async function createEscrowDeposit(dealId: string, amount: number, buyerId: string) {
  return initiateEscrow(dealId, amount, buyerId);
}

export async function initiateEscrow(dealId: string, amount: number, buyerId: string) {
  console.log(`[ESCROW] Initiating secure hold for $${amount} on deal ${dealId}...`);
  try {
    const escrowRecord = {
      dealId,
      amount,
      buyerId,
      status: 'HELD',
      releaseConditions: ['POL_SIGNED', 'INSPECTION_PASSED'],
      initiatedAt: new Date().toISOString()
    };
    
    const docRef = await addDoc(collection(db, 'escrow_records'), escrowRecord);
    return { id: docRef.id, ...escrowRecord };
  } catch (error) {
    console.error("Escrow initiation failed:", error);
    throw error;
  }
}

export async function releaseEscrow(escrowId: string) {
  try {
    const docRef = doc(db, 'escrow_records', escrowId);
    await updateDoc(docRef, {
      status: 'RELEASED',
      releasedAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error("Escrow release failed:", error);
    return false;
  }
}
