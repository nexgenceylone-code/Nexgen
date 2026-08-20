import express from 'express';
import { AppKeyWalletService } from '../lib/appKeyWallet';
import { PROVIDER_REGISTRY } from '../lib/providers/registry';

const router = express.Router();

router.get('/catalog', (req, res) => {
    res.json(PROVIDER_REGISTRY);
});

router.get('/list', async (req, res) => {
    const tenantId = req.headers['x-tenant-id'] as string || 'tenant_corp_alpha_default';
    const keys = await AppKeyWalletService.listKeys(tenantId);
    res.json(keys);
});

router.post('/add', async (req, res) => {
    const { provider, keyName, secretKey } = req.body;
    const tenantId = req.headers['x-tenant-id'] as string || 'tenant_corp_alpha_default';
    const createdBy = req.headers['x-user-id'] as string || 'unknown';

    try {
        const key = await AppKeyWalletService.addKey({ provider, keyName, secretKey, tenantId, createdBy });
        res.json(key);
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});

export default router;
