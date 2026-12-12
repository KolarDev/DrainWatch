import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { z } from 'zod';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
const inputSchema = z.object({ fileName: z.string().min(1).max(160), contentType: z.string().regex(/^image\/(jpeg|png|webp|gif)$/), sizeBytes: z.number().int().positive().max(3_500_000) });
export const uploadsRouter = Router();
uploadsRouter.post('/presign', requireAuth, async (req, res, next) => {
    try {
        const input = inputSchema.parse(req.body);
        if (!env.R2_ACCOUNT_ID || !env.R2_ACCESS_KEY_ID || !env.R2_SECRET_ACCESS_KEY || !env.R2_BUCKET_NAME || !env.R2_PUBLIC_URL)
            return res.status(503).json({ error: 'Image storage is not configured' });
        const client = new S3Client({ region: 'auto', endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials: { accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY } });
        const extension = input.contentType.split('/')[1];
        const key = `drainwatch/incidents/${res.locals.user.id}/${randomUUID()}.${extension}`;
        const command = new PutObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key: key, ContentType: input.contentType, ContentLength: input.sizeBytes });
        const uploadUrl = await getSignedUrl(client, command, { expiresIn: 600 });
        res.json({ uploadUrl, publicUrl: `${env.R2_PUBLIC_URL.replace(/\/$/, '')}/${key}`, key });
    }
    catch (error) {
        next(error);
    }
});
