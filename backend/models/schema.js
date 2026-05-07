module.exports = function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS medical_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      dateOfBirth TEXT,
      bloodType TEXT,
      allergies TEXT NOT NULL DEFAULT '[]',
      medications TEXT NOT NULL DEFAULT '[]',
      conditions TEXT NOT NULL DEFAULT '[]',
      emergencyContactName TEXT,
      emergencyContactPhone TEXT,
      publicFields TEXT NOT NULL DEFAULT '["name","dateOfBirth","bloodType","allergies","medications","conditions","emergencyContactName","emergencyContactPhone"]',
      scanToken TEXT UNIQUE NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scan_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profileId INTEGER NOT NULL,
      scannedAt TEXT NOT NULL,
      ipHash TEXT,
      FOREIGN KEY (profileId) REFERENCES medical_profiles(id) ON DELETE CASCADE
    );
  `);
};
