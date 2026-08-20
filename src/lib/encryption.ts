let crypto: any = null;
const isServer = typeof window === 'undefined';

async function initCrypto() {
  if (isServer && !crypto) {
    crypto = (await import('crypto')).default;
  }
}

const CBC_ALGORITHM = 'aes-256-cbc';
const GCM_ALGORITHM = 'aes-256-gcm';

async function getEncryptionKey(): Promise<Buffer> {
  await initCrypto();
  const MASTER_KEY = process.env.ENCRYPTION_MASTER_KEY || process.env.APP_WALLET_SECRET || 'nexgen-master-wallet-key-secure-256';
  return crypto.scryptSync(MASTER_KEY, 'salt', 32);
}

export async function encrypt(text: string): Promise<string> {
  await initCrypto();
  const KEY = await getEncryptionKey();
  const iv = crypto.randomBytes(12); // Standard 12 bytes for GCM
  const cipher = crypto.createCipheriv(GCM_ALGORITHM, KEY, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  
  // Save as iv:encrypted:authTag for GCM
  return `${iv.toString('hex')}:${encrypted}:${authTag}`;
}

export async function decrypt(encryptedText: string): Promise<string> {
  await initCrypto();
  const KEY = await getEncryptionKey();
  const parts = encryptedText.split(':');
  
  // If we have 3 parts, it's AES-256-GCM
  if (parts.length === 3) {
    const [ivHex, encryptedHex, authTagHex] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    
    const decipher = crypto.createDecipheriv(GCM_ALGORITHM, KEY, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }
  
  // Backward compatibility fallback to AES-256-CBC
  const [ivHex, encryptedHex] = parts;
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(CBC_ALGORITHM, KEY, iv);
  
  let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

