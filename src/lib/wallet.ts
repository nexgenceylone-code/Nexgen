import { db, addDoc, updateDoc, doc, getDoc, collection, query, getDocs, setDoc, getMySQLPool } from './firebase-admin';

export interface Transaction {
  id?: string;
  type: 'CREDIT' | 'DEBIT';
  amount: number;
  description: string;
  timestamp: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  userId?: string;
}

export async function getUserWalletBalance(userId: string): Promise<number> {
  try {
    // 1. Try to query the real relational database transaction ledger first (the ultimate source of truth)
    let balance = 0;
    let fetchedFromLedger = false;
    
    try {
      const pool = getMySQLPool();
      if (pool) {
        const [rows] = await pool.query(
          "SELECT SUM(CASE WHEN `type` = 'CREDIT' THEN CAST(`amount` AS DECIMAL(15,2)) ELSE -CAST(`amount` AS DECIMAL(15,2)) END) as balance FROM `wallet_transactions` WHERE `wallet_id` = ? AND `status` = 'COMPLETED'",
          [userId]
        );
        if (rows && rows[0] && rows[0].balance !== null && rows[0].balance !== undefined) {
          balance = parseFloat(rows[0].balance.toString());
          fetchedFromLedger = true;
        }
      }
    } catch (e) {
      console.warn("[LEDGER_SUM_WARN] Failed to query ledger balance. Falling back to Firestore:", e);
    }

    // 2. Fallback to Firestore if ledger query failed
    const docRef = doc(db, 'nexgen_wallets', userId);
    const docSnap = await getDoc(docRef);
    
    if (!fetchedFromLedger) {
      if (docSnap.exists()) {
        const fsVal = docSnap.data().availableBalance ?? docSnap.data().balance ?? 0;
        balance = parseFloat(fsVal.toString());
      }
    } else {
      // 3. If we calculated the balance from the ledger, keep Firestore in sync so they match perfectly!
      if (docSnap.exists()) {
        const currentFsVal = parseFloat((docSnap.data().availableBalance ?? docSnap.data().balance ?? 0).toString());
        if (Math.abs(currentFsVal - balance) > 0.01) {
          await updateDoc(docRef, { 
            availableBalance: balance,
            updatedAt: new Date().toISOString()
          });
        }
      } else {
        await setDoc(docRef, { 
          availableBalance: balance,
          userId,
          updatedAt: new Date().toISOString()
        });
      }
    }

    return balance;
  } catch (error) {
    console.error("Balance fetch error:", error);
    return 0;
  }
}

export async function addUserWalletBalance(userId: string, amount: number, description: string = "Payout Deposit"): Promise<void> {
  try {
    const docRef = doc(db, 'nexgen_wallets', userId);
    const docSnap = await getDoc(docRef);
    let currentBalance = 0;
    if (docSnap.exists()) {
      currentBalance = parseFloat((docSnap.data().availableBalance || 0).toString());
    }
    
    const newBalance = currentBalance + parseFloat(amount.toString());
    if (docSnap.exists()) {
      await updateDoc(docRef, { 
        availableBalance: newBalance,
        updatedAt: new Date().toISOString()
      });
    } else {
      await setDoc(docRef, { 
        availableBalance: newBalance,
        userId,
        updatedAt: new Date().toISOString()
      });
    }
    
    // Log transaction
    await addDoc(collection(db, 'transactions'), {
      type: 'CREDIT',
      amount,
      description,
      status: 'COMPLETED',
      userId,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Wallet update failed:", error);
  }
}

export async function deductUserWalletBalance(userId: string, amount: number, description: string): Promise<boolean> {
  try {
    const currentBalance = await getUserWalletBalance(userId);
    if (currentBalance < amount) return false;

    const newBalance = currentBalance - amount;
    const docRef = doc(db, 'nexgen_wallets', userId);
    await updateDoc(docRef, { 
      availableBalance: newBalance,
      updatedAt: new Date().toISOString()
    });

    await addDoc(collection(db, 'transactions'), {
      type: 'DEBIT',
      amount,
      description,
      status: 'COMPLETED',
      userId,
      timestamp: new Date().toISOString()
    });

    return true;
  } catch (error) {
    console.error("Wallet deduction failed:", error);
    return false;
  }
}

export async function getWalletBalance(): Promise<number> {
  try {
    const docRef = doc(db, 'wallet', 'platform_balance');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return parseFloat((docSnap.data().balance || 0).toString());
    }
    return 0;
  } catch (error) {
    console.error("Balance fetch error:", error);
    return 0;
  }
}

export async function addWalletBalance(amount: number, description: string = "Platform Deposit"): Promise<void> {
  try {
    const docRef = doc(db, 'wallet', 'platform_balance');
    const docSnap = await getDoc(docRef);
    let currentBalance = 0;
    if (docSnap.exists()) {
      currentBalance = parseFloat((docSnap.data().balance || 0).toString());
    }
    
    const newBalance = currentBalance + parseFloat(amount.toString());
    
    if (docSnap.exists()) {
        await updateDoc(docRef, { balance: newBalance });
    } else {
        const { setDoc } = await import('./firebase-admin');
        await setDoc(docRef, { balance: newBalance });
    }
    
    // Log transaction
    await addDoc(collection(db, 'transactions'), {
      type: 'CREDIT',
      amount,
      description,
      status: 'COMPLETED',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Wallet update failed:", error);
  }
}

export async function deductWalletBalance(amount: number, description: string): Promise<boolean> {
  try {
    const currentBalance = await getWalletBalance();
    if (currentBalance < amount) return false;

    const newBalance = currentBalance - amount;
    const docRef = doc(db, 'wallet', 'platform_balance');
    await updateDoc(docRef, { balance: newBalance });

    await addDoc(collection(db, 'transactions'), {
      type: 'DEBIT',
      amount,
      description,
      status: 'COMPLETED',
      timestamp: new Date().toISOString()
    });

    return true;
  } catch (error) {
    console.error("Wallet deduction failed:", error);
    return false;
  }
}
