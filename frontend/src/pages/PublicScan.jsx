import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Phone, AlertTriangle, Pill, Stethoscope, User, Calendar, Activity, Shield } from 'lucide-react';
import { api } from '../lib/api';

function formatDate(iso) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  } catch { return null; }
}

function bloodTypeBg(bt) {
  const map = {
    'A+': 'bg-blue-600', 'A-': 'bg-blue-700',
    'B+': 'bg-purple-600', 'B-': 'bg-purple-700',
    'AB+': 'bg-amber-600', 'AB-': 'bg-amber-700',
    'O+': 'bg-emerald-600', 'O-': 'bg-emerald-700',
  };
  return map[bt] || 'bg-gray-600';
}

function Section({ icon: Icon, title, items, color = 'text-gray-600', bg = 'bg-gray-50' }) {
  if (!items || items.length === 0) return null;
  return (
    <div className={`rounded-xl p-4 ${bg}`}>
      <div className={`flex items-center gap-2 mb-3 ${color}`}>
        <Icon className="w-5 h-5" />
        <h3 className="font-semibold text-sm">{title}</h3>
      </div>
      <div className="space-y-1.5">
        {items.map((item, i) => (
          <p key={i} className="text-sm text-gray-800 flex items-start gap-2">
            <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${color.replace('text-', 'bg-')}`} />
            {item}
          </p>
        ))}
      </div>
    </div>
  );
}

function LoadingView() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-gray-500">Loading medical information...</p>
      </div>
    </div>
  );
}

function ErrorView({ message }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Medical ID Not Found</h2>
        <p className="text-sm text-gray-500">{message || 'This QR code may be invalid or the profile has been deleted.'}</p>
      </div>
    </div>
  );
}

export default function PublicScan() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get(`/scan/${token}`)
      .then(res => setData(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <LoadingView />;
  if (error || !data) return <ErrorView message={error} />;

  const dob = data.dateOfBirth ? formatDate(data.dateOfBirth) : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Emergency Banner */}
      <div className="bg-red-600 text-white px-4 py-3 text-center">
        <p className="text-sm font-semibold tracking-wide uppercase">Emergency Medical Information</p>
        <p className="text-xs text-red-200 mt-0.5">Scan verified — show to medical personnel</p>
      </div>

      <div className="max-w-md mx-auto px-4 py-6 space-y-4">
        {/* Identity Card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-primary-600 px-6 py-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-primary-200 text-xs font-medium uppercase tracking-wide mb-1">Medical Digital ID</p>
                {data.name && (
                  <h1 className="text-white text-2xl font-bold">{data.name}</h1>
                )}
                {dob && (
                  <p className="text-primary-200 text-sm mt-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {dob}
                  </p>
                )}
              </div>
              {data.bloodType && (
                <div className={`${bloodTypeBg(data.bloodType)} rounded-xl px-4 py-2 text-center ml-4`}>
                  <p className="text-white text-xs font-medium opacity-75">Blood</p>
                  <p className="text-white text-2xl font-black leading-none mt-0.5">{data.bloodType}</p>
                </div>
              )}
            </div>
          </div>

          {/* Emergency Contact — always prominent */}
          {(data.emergencyContactName || data.emergencyContactPhone) && (
            <div className="px-6 py-4 bg-amber-50 border-t border-amber-100">
              <p className="text-amber-700 text-xs font-semibold uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                Emergency Contact
              </p>
              {data.emergencyContactName && (
                <p className="text-gray-900 font-semibold">{data.emergencyContactName}</p>
              )}
              {data.emergencyContactPhone && (
                <a
                  href={`tel:${data.emergencyContactPhone}`}
                  className="text-amber-700 font-bold text-lg hover:text-amber-800 flex items-center gap-2 mt-1 transition-colors duration-150"
                >
                  <Phone className="w-5 h-5" />
                  {data.emergencyContactPhone}
                </a>
              )}
            </div>
          )}
        </div>

        {/* Medical Sections */}
        <div className="space-y-3">
          {data.allergies?.length > 0 && (
            <Section
              icon={AlertTriangle}
              title="Allergies"
              items={data.allergies}
              color="text-red-600"
              bg="bg-red-50"
            />
          )}
          {data.conditions?.length > 0 && (
            <Section
              icon={Stethoscope}
              title="Medical Conditions"
              items={data.conditions}
              color="text-amber-600"
              bg="bg-amber-50"
            />
          )}
          {data.medications?.length > 0 && (
            <Section
              icon={Pill}
              title="Current Medications"
              items={data.medications}
              color="text-blue-600"
              bg="bg-blue-50"
            />
          )}
        </div>

        {/* Empty state if no medical data */}
        {!data.allergies?.length && !data.conditions?.length && !data.medications?.length && (
          <div className="card card-body text-center py-8">
            <Shield className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No additional medical information available.</p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center pt-2 pb-6">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <Activity className="w-3.5 h-3.5 text-gray-300" />
            <span className="text-xs text-gray-400 font-medium">MDID — Medical Digital ID</span>
          </div>
          {data.updatedAt && (
            <p className="text-xs text-gray-400">Last updated: {formatDate(data.updatedAt)}</p>
          )}
        </div>
      </div>
    </div>
  );
}
