import { Router } from 'express';
import crypto from 'crypto';
import multer from 'multer';
import { z } from 'zod';
import marketplaceStore from '../db/marketplaceStore.js';
import { sendSupportTicketEmails } from '../services/emailService.js';

const router = Router();

export const SUPPORT_CATEGORIES = [
  'Technical Support',
  'Crop and Disease Assistance',
  'Market Price Assistance',
  'Account and Login Problems',
  'Government Scheme Assistance',
  'Report a Bug',
];

const CATEGORY_ALIASES = new Map(
  SUPPORT_CATEGORIES.flatMap((label) => [
    [label.toLowerCase(), label],
    [label.toLowerCase().replace(/[^a-z0-9]+/g, '_'), label],
    [label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label],
  ])
);

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_ATTACHMENT_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_ATTACHMENT_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype.toLowerCase())) {
      const err = new Error('Only PNG, JPG, WEBP, or GIF image attachments are allowed.');
      err.code = 'INVALID_FILE_TYPE';
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

function handleAttachmentUpload(req, res, next) {
  upload.single('attachment')(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          status: 'error',
          message: 'Attachment size must be 5 MB or less.',
        });
      }
      return res.status(400).json({
        status: 'error',
        message: err.message || 'Invalid file upload.',
      });
    }

    return res.status(err.statusCode || 400).json({
      status: 'error',
      message: err.message || 'Invalid attachment.',
    });
  });
}

const supportTicketSchema = z.object({
  name: z
    .string({ required_error: 'Farmer name is required.' })
    .trim()
    .min(2, 'Farmer name must be at least 2 characters.')
    .max(100, 'Farmer name must not exceed 100 characters.'),
  email: z
    .string({ required_error: 'Registered email address is required.' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid registered email address.')
    .max(150, 'Email address must not exceed 150 characters.'),
  category: z
    .string({ required_error: 'Support category is required.' })
    .trim()
    .refine((val) => CATEGORY_ALIASES.has(val.toLowerCase()), {
      message: 'Please select a valid support category.',
    })
    .transform((val) => CATEGORY_ALIASES.get(val.toLowerCase())),
  subject: z
    .string({ required_error: 'Subject is required.' })
    .trim()
    .min(4, 'Subject must be at least 4 characters.')
    .max(150, 'Subject must not exceed 150 characters.'),
  description: z
    .string({ required_error: 'Detailed description is required.' })
    .trim()
    .min(15, 'Please provide at least 15 characters describing your issue.')
    .max(3000, 'Description must not exceed 3000 characters.'),
  location: z
    .string()
    .trim()
    .max(150, 'Location must not exceed 150 characters.')
    .optional()
    .default(''),
});

function generateUniqueTicketId() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  for (let attempt = 0; attempt < 5; attempt++) {
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const candidate = `SUP-${datePart}-${suffix}`;
    if (!marketplaceStore.findSupportTicketByTicketId(candidate)) {
      return candidate;
    }
  }
  return `SUP-${datePart}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
}

/**
 * GET /api/v1/support/categories
 * List supported farmer helpdesk categories
 */
router.get('/categories', (_req, res) => {
  return res.status(200).json({
    status: 'success',
    data: {
      categories: SUPPORT_CATEGORIES,
    },
  });
});

/**
 * POST /api/v1/support/tickets
 * Validate support submission, dispatch emails via Gmail SMTP, and return ticket ID
 */
router.post('/tickets', handleAttachmentUpload, async (req, res) => {
  try {
    const parsed = supportTicketSchema.safeParse(req.body || {});
    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || 'form';
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Please check the support form fields.',
        errors: fieldErrors,
      });
    }

    const { name, email, category, subject, description, location } = parsed.data;
    const ticketId = generateUniqueTicketId();
    const attachment = req.file || null;

    // Must succeed before reporting ticket submission success
    await sendSupportTicketEmails({
      ticketId,
      name,
      email,
      category,
      subject,
      description,
      location,
      attachment,
    });

    const savedTicket = marketplaceStore.createSupportTicket({
      ticket_id: ticketId,
      name,
      email,
      category,
      subject,
      description,
      location,
      attachment_meta: attachment
        ? {
            filename: attachment.originalname,
            mimetype: attachment.mimetype,
            size: attachment.size,
          }
        : null,
    });

    return res.status(201).json({
      status: 'success',
      message: `Support ticket ${ticketId} submitted. A confirmation email has been sent to ${email}.`,
      data: {
        ticketId: savedTicket.ticket_id,
        category: savedTicket.category,
        subject: savedTicket.subject,
        email: savedTicket.email,
        attachmentIncluded: Boolean(attachment),
        createdAt: savedTicket.created_at,
      },
    });
  } catch (error) {
    console.error('[SUPPORT TICKET ERROR]', error);
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      status: 'error',
      code: error.code || 'SUPPORT_SUBMISSION_FAILED',
      message:
        error.statusCode && error.message
          ? error.message
          : 'Unable to process support ticket right now. Please try again later.',
    });
  }
});

export default router;
