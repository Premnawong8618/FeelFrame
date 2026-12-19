import { sendJson, type ApiRequest, type ApiResponse } from './_lib/http.js';
import { getGeminiConfigStatus, getTmdbAuthMode } from './_lib/tmdb.js';

/**
 * GET /api/health
 * รายงานเฉพาะสถานะ boolean และโหมดการยืนยันตัวตน (ready / missing_key / bearer / api_key)
 * ห้ามคืนค่า API Key หรือส่วนหนึ่งส่วนใดของคีย์ออกมานอกเซิร์ฟเวอร์โดยเด็ดขาด
 */
export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' }, 'no-store');
  }

  const tmdbAuthMode = getTmdbAuthMode();
  const tmdbConfigured = tmdbAuthMode !== 'none';
  const { geminiConfigured, geminiModelSet } = getGeminiConfigStatus();

  return sendJson(
    res,
    200,
    {
      status: tmdbConfigured ? 'ready' : 'missing_key',
      tmdbConfigured,
      tmdbAuthMode,
      geminiConfigured,
      geminiModelSet,
    },
    'no-store'
  );
}
