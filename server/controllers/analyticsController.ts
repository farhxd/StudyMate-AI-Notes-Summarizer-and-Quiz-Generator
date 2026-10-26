import { Response } from 'express';
import { dbStore } from '../db/store.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';

export function getDashboardAnalytics(req: AuthenticatedRequest, res: Response): void {
  try {
    const userId = req.user!.id;
    const analytics = dbStore.getUserAnalytics(userId);
    res.status(200).json(analytics);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'ANALYTICS_FAILED',
      message: errorMsg,
    });
  }
}
