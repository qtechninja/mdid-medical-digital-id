const crypto = require('crypto');

function hashIp(ip) {
  if (!ip) return null;
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

function logScan(db, profileId, ip) {
  const stmt = db.prepare(
    'INSERT INTO scan_logs (profileId, scannedAt, ipHash) VALUES (?, ?, ?)'
  );
  stmt.run(profileId, new Date().toISOString(), hashIp(ip));
}

function getCountByProfileId(db, profileId) {
  return db.prepare('SELECT COUNT(*) as count FROM scan_logs WHERE profileId = ?').get(profileId).count;
}

function getRecentByProfileId(db, profileId, limit = 10) {
  return db.prepare(
    'SELECT * FROM scan_logs WHERE profileId = ? ORDER BY scannedAt DESC LIMIT ?'
  ).all(profileId, limit);
}

function getTotalScansToday(db) {
  const today = new Date().toISOString().slice(0, 10);
  return db.prepare(
    "SELECT COUNT(*) as count FROM scan_logs WHERE scannedAt LIKE ?"
  ).get(`${today}%`).count;
}

module.exports = { logScan, getCountByProfileId, getRecentByProfileId, getTotalScansToday };
