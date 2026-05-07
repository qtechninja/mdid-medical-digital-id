function parseProfile(row) {
  if (!row) return null;
  return {
    ...row,
    allergies: JSON.parse(row.allergies || '[]'),
    medications: JSON.parse(row.medications || '[]'),
    conditions: JSON.parse(row.conditions || '[]'),
    publicFields: JSON.parse(row.publicFields || '[]'),
  };
}

function getAll(db) {
  const rows = db.prepare('SELECT * FROM medical_profiles ORDER BY updatedAt DESC').all();
  return rows.map(parseProfile);
}

function getById(db, id) {
  const row = db.prepare('SELECT * FROM medical_profiles WHERE id = ?').get(id);
  return parseProfile(row);
}

function getByToken(db, token) {
  const row = db.prepare('SELECT * FROM medical_profiles WHERE scanToken = ?').get(token);
  return parseProfile(row);
}

function create(db, data) {
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO medical_profiles
      (name, dateOfBirth, bloodType, allergies, medications, conditions,
       emergencyContactName, emergencyContactPhone, publicFields, scanToken, createdAt, updatedAt)
    VALUES
      (@name, @dateOfBirth, @bloodType, @allergies, @medications, @conditions,
       @emergencyContactName, @emergencyContactPhone, @publicFields, @scanToken, @createdAt, @updatedAt)
  `);
  const result = stmt.run({
    name: data.name,
    dateOfBirth: data.dateOfBirth || null,
    bloodType: data.bloodType || null,
    allergies: JSON.stringify(data.allergies || []),
    medications: JSON.stringify(data.medications || []),
    conditions: JSON.stringify(data.conditions || []),
    emergencyContactName: data.emergencyContactName || null,
    emergencyContactPhone: data.emergencyContactPhone || null,
    publicFields: JSON.stringify(data.publicFields || ['name', 'dateOfBirth', 'bloodType', 'allergies', 'medications', 'conditions', 'emergencyContactName', 'emergencyContactPhone']),
    scanToken: data.scanToken,
    createdAt: now,
    updatedAt: now,
  });
  return getById(db, result.lastInsertRowid);
}

function update(db, id, data) {
  const now = new Date().toISOString();
  const fields = [];
  const values = {};

  if (data.name !== undefined) { fields.push('name = @name'); values.name = data.name; }
  if (data.dateOfBirth !== undefined) { fields.push('dateOfBirth = @dateOfBirth'); values.dateOfBirth = data.dateOfBirth; }
  if (data.bloodType !== undefined) { fields.push('bloodType = @bloodType'); values.bloodType = data.bloodType; }
  if (data.allergies !== undefined) { fields.push('allergies = @allergies'); values.allergies = JSON.stringify(data.allergies); }
  if (data.medications !== undefined) { fields.push('medications = @medications'); values.medications = JSON.stringify(data.medications); }
  if (data.conditions !== undefined) { fields.push('conditions = @conditions'); values.conditions = JSON.stringify(data.conditions); }
  if (data.emergencyContactName !== undefined) { fields.push('emergencyContactName = @emergencyContactName'); values.emergencyContactName = data.emergencyContactName; }
  if (data.emergencyContactPhone !== undefined) { fields.push('emergencyContactPhone = @emergencyContactPhone'); values.emergencyContactPhone = data.emergencyContactPhone; }
  if (data.publicFields !== undefined) { fields.push('publicFields = @publicFields'); values.publicFields = JSON.stringify(data.publicFields); }

  if (fields.length === 0) return getById(db, id);

  fields.push('updatedAt = @updatedAt');
  values.updatedAt = now;
  values.id = id;

  db.prepare(`UPDATE medical_profiles SET ${fields.join(', ')} WHERE id = @id`).run(values);
  return getById(db, id);
}

function remove(db, id) {
  return db.prepare('DELETE FROM medical_profiles WHERE id = ?').run(id);
}

module.exports = { getAll, getById, getByToken, create, update, remove };
