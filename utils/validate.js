const mongoose = require("mongoose");

// Keep the email check deliberately simple: a full RFC-compliant check is
// overkill here, and this rejects the common mistakes (no @, no domain,
// spaces). The schema also enforces it, so both layers agree.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Escape user input before putting it in a RegExp (search). Without this,
// a query like ".*" would match everything and crafted input could cause
// catastrophic backtracking (ReDoS).
function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Validate a ?q= search parameter. Express parses a repeated ?q=a&q=b
// into an array (and nested ?q[a]=b into an object with some parsers),
// so q is not always a string — calling .trim() on it used to crash the
// search routes with a 500. The length cap keeps a huge query from
// becoming a huge RegExp. Returns { q } or { error }.
const MAX_SEARCH_LENGTH = 100;

function parseSearchQuery(query) {
  const raw = query ? query.q : undefined;
  if (typeof raw !== "string" || raw.trim() === "") {
    return { error: "Search query is required" };
  }
  const q = raw.trim();
  if (q.length > MAX_SEARCH_LENGTH) {
    return {
      error: `Search query must be at most ${MAX_SEARCH_LENGTH} characters`,
    };
  }
  return { q };
}

module.exports = {
  EMAIL_RE,
  isValidObjectId,
  escapeRegExp,
  parseSearchQuery,
  MAX_SEARCH_LENGTH,
};
