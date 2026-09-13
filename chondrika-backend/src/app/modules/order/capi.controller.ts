import { Request, Response } from 'express';
import { CapiService } from './capi.service';

const handleCapiEvent = async (req: Request, res: Response): Promise<void> => {
  try {
    const payload = req.body;

    if (!payload.event_name || !payload.event_id) {
      res.status(400).json({ success: false, message: 'event_name and event_id are required' });
      return;
    }

    // Fire-and-forget: dispatch to Meta CAPI asynchronously
    CapiService.sendGenericEvent(payload).catch((err) => {
      console.error('[Meta CAPI] Generic event dispatch error:', err);
    });

    res.status(200).json({ success: true });
  } catch (error: unknown) {
    const err = error as { message?: string };
    res.status(500).json({ success: false, message: err.message || 'CAPI event dispatch failed' });
  }
};

export const CapiController = { handleCapiEvent };
