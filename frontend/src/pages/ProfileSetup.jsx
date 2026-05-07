import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Shield, Eye, EyeOff } from 'lucide-react';
import Layout from '../components/Layout';
import TagInput from '../components/ui/TagInput';
import { LoadingPage } from '../components/ui/Loading';
import { ToastContainer, useToast } from '../components/ui/Toast';
import { api } from '../lib/api';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const ALL_FIELDS = [
  { key: 'name', label: 'Full Name' },
  { key: 'dateOfBirth', label: 'Date of Birth' },
  { key: 'bloodType', label: 'Blood Type' },
  { key: 'allergies', label: 'Allergies' },
  { key: 'medications', label: 'Medications' },
  { key: 'conditions', label: 'Medical Conditions' },
  { key: 'emergencyContactName', label: 'Emergency Contact Name' },
  { key: 'emergencyContactPhone', label: 'Emergency Contact Phone' },
];

const DEFAULT_PUBLIC_FIELDS = ALL_FIELDS.map(f => f.key);

const EMPTY_FORM = {
  name: '',
  dateOfBirth: '',
  bloodType: '',
  allergies: [],
  medications: [],
  conditions: [],
  emergencyContactName: '',
  emergencyContactPhone: '',
  publicFields: DEFAULT_PUBLIC_FIELDS,
};

export default function ProfileSetup() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/profiles/${id}`)
      .then(res => {
        const p = res.data;
        setForm({
          name: p.name || '',
          dateOfBirth: p.dateOfBirth || '',
          bloodType: p.bloodType || '',
          allergies: p.allergies || [],
          medications: p.medications || [],
          conditions: p.conditions || [],
          emergencyContactName: p.emergencyContactName || '',
          emergencyContactPhone: p.emergencyContactPhone || '',
          publicFields: p.publicFields || DEFAULT_PUBLIC_FIELDS,
        });
      })
      .catch(err => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const set = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: null }));
  };

  const togglePublicField = (fieldKey) => {
    setForm(prev => ({
      ...prev,
      publicFields: prev.publicFields.includes(fieldKey)
        ? prev.publicFields.filter(f => f !== fieldKey)
        : [...prev.publicFields, fieldKey],
    }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        dateOfBirth: form.dateOfBirth || null,
        bloodType: form.bloodType || null,
        emergencyContactName: form.emergencyContactName.trim() || null,
        emergencyContactPhone: form.emergencyContactPhone.trim() || null,
      };
      let result;
      if (isEdit) {
        result = await api.put(`/profiles/${id}`, payload);
      } else {
        result = await api.post('/profiles', payload);
      }
      showToast(isEdit ? 'Profile updated successfully' : 'Profile created successfully');
      setTimeout(() => navigate(`/profiles/${result.data.id}/qr`), 800);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Layout><LoadingPage /></Layout>;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-gray-400 hover:text-gray-600 transition-colors duration-150 p-1 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Profile' : 'New Medical Profile'}</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {isEdit ? 'Update your medical information' : 'Create a new medical digital ID'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Info */}
          <div className="card card-body space-y-4">
            <h2 className="text-base font-semibold text-gray-900">Personal Information</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                className={`input-field ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="e.g. John Smith"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Date of Birth</label>
                <input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={e => set('dateOfBirth', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Blood Type</label>
                <select
                  value={form.bloodType}
                  onChange={e => set('bloodType', e.target.value)}
                  className="input-field"
                >
                  <option value="">Select blood type</option>
                  {BLOOD_TYPES.map(bt => (
                    <option key={bt} value={bt}>{bt}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Medical Info */}
          <div className="card card-body space-y-4">
            <h2 className="text-base font-semibold text-gray-900">Medical Information</h2>

            <TagInput
              label="Allergies"
              value={form.allergies}
              onChange={v => set('allergies', v)}
              placeholder="e.g. Penicillin, Peanuts"
            />
            <TagInput
              label="Current Medications"
              value={form.medications}
              onChange={v => set('medications', v)}
              placeholder="e.g. Aspirin 81mg daily"
            />
            <TagInput
              label="Medical Conditions"
              value={form.conditions}
              onChange={v => set('conditions', v)}
              placeholder="e.g. Type 2 Diabetes"
            />
          </div>

          {/* Emergency Contact */}
          <div className="card card-body space-y-4">
            <h2 className="text-base font-semibold text-gray-900">Emergency Contact</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Contact Name</label>
                <input
                  type="text"
                  value={form.emergencyContactName}
                  onChange={e => set('emergencyContactName', e.target.value)}
                  className="input-field"
                  placeholder="e.g. Jane Smith"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Contact Phone</label>
                <input
                  type="tel"
                  value={form.emergencyContactPhone}
                  onChange={e => set('emergencyContactPhone', e.target.value)}
                  className="input-field"
                  placeholder="e.g. +1 (555) 123-4567"
                />
              </div>
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="card card-body space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary-600" />
              <h2 className="text-base font-semibold text-gray-900">Privacy Settings</h2>
            </div>
            <p className="text-sm text-gray-500">Choose which fields appear on your public QR scan page.</p>
            <div className="space-y-2">
              {ALL_FIELDS.map(field => {
                const isPublic = form.publicFields.includes(field.key);
                return (
                  <label
                    key={field.key}
                    className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors duration-150"
                  >
                    <span className="text-sm font-medium text-gray-700">{field.label}</span>
                    <div className="flex items-center gap-2">
                      {isPublic
                        ? <Eye className="w-4 h-4 text-emerald-600" />
                        : <EyeOff className="w-4 h-4 text-gray-400" />
                      }
                      <input
                        type="checkbox"
                        checked={isPublic}
                        onChange={() => togglePublicField(field.key)}
                        className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                      />
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pb-4">
            <Link to="/" className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={submitting} className="btn-primary gap-2">
              <Save className="w-4 h-4" />
              {submitting ? 'Saving...' : isEdit ? 'Update Profile' : 'Create Profile'}
            </button>
          </div>
        </form>
      </div>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </Layout>
  );
}
