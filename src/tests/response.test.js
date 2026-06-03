import { describe, expect, it, vi } from 'vitest';
import { buildError, buildSuccess, errorResponse, successResponse } from '../utils/response.js';

const mockRes = () => {
  const res = {};
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
};

describe('response utilities', () => {
  it('builds success payloads', () => {
    expect(buildSuccess('OK', { id: 1 })).toEqual({ success: true, message: 'OK', data: { id: 1 } });
  });

  it('builds error payloads', () => {
    expect(buildError('Nope')).toEqual({ success: false, message: 'Nope' });
  });

  it('sends standard success responses', () => {
    const res = mockRes();
    successResponse(res, 'Done', { value: 1 }, 201);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ success: true, message: 'Done', data: { value: 1 } });
  });

  it('sends standard error responses', () => {
    const res = mockRes();
    errorResponse(res, 'Bad', 400);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ success: false, message: 'Bad' });
  });
});
