import { syncDataset } from '../services/syncService.js';

export const syncPlacementDataset = async (req, res, next) => {
  try {
    const result = await syncDataset();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};
