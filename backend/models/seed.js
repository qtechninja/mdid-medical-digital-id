const crypto = require('crypto');

const SEED_PROFILES = [
  {
    name: 'Sarah Chen',
    dateOfBirth: '1990-07-22',
    bloodType: 'O+',
    allergies: ['Penicillin', 'Sulfonamides'],
    medications: ['Insulin glargine 20 units nightly', 'Metformin 500mg twice daily'],
    conditions: ['Type 1 Diabetes', 'Hypothyroidism'],
    emergencyContactName: 'David Chen',
    emergencyContactPhone: '+1 (555) 234-5678',
    publicFields: ['name', 'dateOfBirth', 'bloodType', 'allergies', 'medications', 'conditions', 'emergencyContactName', 'emergencyContactPhone'],
    scanToken: 'a1b2c3d4e5f601234567890abcdef001',
  },
  {
    name: 'Robert Martinez',
    dateOfBirth: '1978-11-03',
    bloodType: 'B+',
    allergies: ['Shellfish', 'Latex', 'Ibuprofen'],
    medications: ['Lisinopril 10mg daily', 'Atorvastatin 40mg nightly', 'Aspirin 81mg daily'],
    conditions: ['Hypertension', 'High Cholesterol', 'Coronary Artery Disease'],
    emergencyContactName: 'Maria Martinez',
    emergencyContactPhone: '+1 (555) 345-6789',
    publicFields: ['name', 'bloodType', 'allergies', 'medications', 'conditions', 'emergencyContactName', 'emergencyContactPhone'],
    scanToken: 'b2c3d4e5f601234567890abcdef00102',
  },
  {
    name: 'Emma Wilson',
    dateOfBirth: '2000-02-14',
    bloodType: 'AB-',
    allergies: [],
    medications: ['Albuterol inhaler as needed', 'Fluticasone nasal spray daily'],
    conditions: ['Asthma', 'Seasonal Allergic Rhinitis'],
    emergencyContactName: 'James Wilson',
    emergencyContactPhone: '+1 (555) 456-7890',
    publicFields: ['name', 'dateOfBirth', 'bloodType', 'allergies', 'medications', 'conditions', 'emergencyContactName', 'emergencyContactPhone'],
    scanToken: 'c3d4e5f601234567890abcdef0010203',
  },
  {
    name: 'Michael Brown',
    dateOfBirth: '1965-09-30',
    bloodType: 'A+',
    allergies: ['Bee stings (carry EpiPen)', 'Codeine'],
    medications: ['Levetiracetam 500mg twice daily', 'Escitalopram 10mg daily', 'Omeprazole 20mg daily'],
    conditions: ['Epilepsy', 'Depression', 'GERD'],
    emergencyContactName: 'Lisa Brown',
    emergencyContactPhone: '+1 (555) 567-8901',
    publicFields: ['name', 'dateOfBirth', 'bloodType', 'allergies', 'medications', 'conditions', 'emergencyContactName', 'emergencyContactPhone'],
    scanToken: 'd4e5f601234567890abcdef001020304',
  },
];

function seedScanLogs(db, profileId, count) {
  const stmt = db.prepare('INSERT INTO scan_logs (profileId, scannedAt, ipHash) VALUES (?, ?, ?)');
  for (let i = 0; i < count; i++) {
    const daysAgo = Math.floor(Math.random() * 30);
    const hoursAgo = Math.floor(Math.random() * 24);
    const date = new Date(Date.now() - daysAgo * 86400000 - hoursAgo * 3600000).toISOString();
    const fakeIpHash = crypto.randomBytes(8).toString('hex');
    stmt.run(profileId, date, fakeIpHash);
  }
}

module.exports = function seedDatabase(db) {
  const count = db.prepare('SELECT COUNT(*) as count FROM medical_profiles').get().count;
  if (count > 0) return;

  const insert = db.prepare(`
    INSERT INTO medical_profiles
      (name, dateOfBirth, bloodType, allergies, medications, conditions,
       emergencyContactName, emergencyContactPhone, publicFields, scanToken, createdAt, updatedAt)
    VALUES
      (@name, @dateOfBirth, @bloodType, @allergies, @medications, @conditions,
       @emergencyContactName, @emergencyContactPhone, @publicFields, @scanToken, @createdAt, @updatedAt)
  `);

  const scanCounts = [12, 7, 24, 3];

  SEED_PROFILES.forEach((profile, i) => {
    const daysAgo = (i + 1) * 5;
    const createdAt = new Date(Date.now() - daysAgo * 86400000).toISOString();
    const updatedAt = new Date(Date.now() - Math.floor(daysAgo / 2) * 86400000).toISOString();

    const result = insert.run({
      ...profile,
      allergies: JSON.stringify(profile.allergies),
      medications: JSON.stringify(profile.medications),
      conditions: JSON.stringify(profile.conditions),
      publicFields: JSON.stringify(profile.publicFields),
      createdAt,
      updatedAt,
    });

    seedScanLogs(db, result.lastInsertRowid, scanCounts[i]);
  });

  console.log('Database seeded with sample profiles');
};
