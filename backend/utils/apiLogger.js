const ApiLog = require('../models/ApiLog');

/**
 * Log an outbound external API call.
 * Non-blocking — errors are swallowed so logging never breaks the main flow.
 */
async function logApi(opts) {
  try {
    await ApiLog.create({
      user:       opts.userId    || null,
      session:    opts.sessionId || null,
      service:    opts.service,
      action:     opts.action,
      endpoint:   opts.endpoint   || '',
      method:     opts.method     || 'POST',
      statusCode: opts.statusCode || null,
      duration:   opts.duration   || 0,
      success:    opts.success  !== false,
      error:      opts.error    || null,
      metadata:   opts.metadata   || {},
    });
  } catch (_) { /* silent — logging must never throw */ }
}

/**
 * Wrap an async function, log start/end, return result.
 *
 * fn() may return either:
 *   - a plain value  → logged as-is
 *   - { __data, __meta }  → __data is returned to caller, __meta is merged into log metadata
 *
 * Usage:
 *   const result = await withLog({ service:'groq', action:'scoreAnswer', userId, sessionId }, () => scoreAnswer(...));
 */
async function withLog({ service, action, endpoint, method, userId, sessionId, metadata }, fn) {
  const start = Date.now();
  try {
    const raw    = await fn();
    const isTagged = raw && typeof raw === 'object' && '__data' in raw;
    const result = isTagged ? raw.__data : raw;
    const extra  = isTagged ? (raw.__meta || {}) : {};

    await logApi({
      service, action, endpoint, method,
      duration: Date.now() - start,
      success: true,
      userId, sessionId,
      metadata: { ...metadata, ...extra },
    });
    return result;
  } catch (err) {
    await logApi({
      service, action, endpoint, method,
      duration: Date.now() - start,
      success: false,
      error: err.message,
      userId, sessionId,
      metadata,
    });
    throw err;
  }
}

module.exports = { logApi, withLog };
