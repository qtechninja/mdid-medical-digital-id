import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, QrCode, Activity, Edit, Trash2, Eye, Plus, Clock } from 'lucide-react';
import Layout from '../components/Layout';
import EmptyState from '../components/ui/EmptyState';
import { LoadingPage } from '../components/ui/Loading';
import Modal from '../components/ui/Modal';
import { ToastContainer, useToast } from '../components/ui/Toast';
import { api } from '../lib/api';

function bloodTypeBadge(bt) {
  if (!bt) return null;
  const colors = {
    'A+': 'bg-blue-50 text-blue-700', 'A-': 'bg-blue-50 text-blue-700',
    'B+': 'bg-purple-50 text-purple-700', 'B-': 'bg-purple-50 text-purple-700',
    'AB+': 'bg-amber-50 text-amber-700', 'AB-': 'bg-amber-50 text-amber-700',
    'O+': 'bg-emerald-50 text-emerald-700', 'O-': 'bg-emerald-50 text-emerald-700',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${colors[bt] || 'bg-gray-100 text-gray-700'}`}>
      {bt}
    </span>
  );
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card card-body flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    api.get('/profiles')
      .then(res => setProfiles(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/profiles/${deleteTarget.id}`);
      setProfiles(prev => prev.filter(p => p.id !== deleteTarget.id));
      showToast('Profile deleted successfully');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const totalScans = profiles.reduce((sum, p) => sum + (p.scanCount || 0), 0);

  if (loading) return <Layout><LoadingPage /></Layout>;
  if (error) return (
    <Layout>
      <div className="card card-body text-center py-12">
        <p className="text-red-600 font-medium mb-3">Failed to load profiles</p>
        <p className="text-sm text-gray-500 mb-4">{error}</p>
        <button onClick={() => window.location.reload()} className="btn-secondary">Retry</button>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage your medical digital IDs</p>
          </div>
          <Link to="/profiles/new" className="btn-primary gap-2">
            <Plus className="w-4 h-4" />
            New Profile
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard icon={Users} label="Total Profiles" value={profiles.length} color="bg-primary-50 text-primary-600" />
          <StatCard icon={QrCode} label="Total QR Scans" value={totalScans} color="bg-emerald-50 text-emerald-600" />
          <StatCard icon={Activity} label="Active IDs" value={profiles.length} color="bg-amber-50 text-amber-600" />
        </div>

        {profiles.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={Users}
              title="No medical profiles yet"
              message="Create your first medical digital ID to generate a QR code for emergency use."
              action={
                <Link to="/profiles/new" className="btn-primary gap-2">
                  <Plus className="w-4 h-4" />
                  Create First Profile
                </Link>
              }
            />
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900">Medical Profiles</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {profiles.map(profile => (
                <div key={profile.id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-150">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-primary-700 font-semibold text-sm">
                          {profile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-gray-900 truncate">{profile.name}</p>
                          {bloodTypeBadge(profile.bloodType)}
                        </div>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Updated {formatDate(profile.updatedAt)}
                          </span>
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <QrCode className="w-3 h-3" />
                            {profile.scanCount || 0} scans
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Link
                        to={`/profiles/${profile.id}/qr`}
                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors duration-150"
                        title="View QR Code"
                      >
                        <QrCode className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/profiles/${profile.id}/edit`}
                        className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors duration-150"
                        title="Edit Profile"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <a
                        href={`/scan/${profile.scanToken}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors duration-150"
                        title="Preview Public View"
                      >
                        <Eye className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => setDeleteTarget(profile)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-150"
                        title="Delete Profile"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {(profile.allergies?.length > 0 || profile.conditions?.length > 0) && (
                    <div className="mt-2 ml-14 flex flex-wrap gap-1.5">
                      {profile.allergies?.slice(0, 2).map((a, i) => (
                        <span key={i} className="badge-danger text-xs">{a}</span>
                      ))}
                      {profile.allergies?.length > 2 && (
                        <span className="badge badge-danger text-xs">+{profile.allergies.length - 2} more</span>
                      )}
                      {profile.conditions?.slice(0, 2).map((c, i) => (
                        <span key={i} className="badge-warning text-xs">{c}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Profile"
        size="sm"
      >
        <p className="text-sm text-gray-600 mb-6">
          Are you sure you want to delete <span className="font-semibold text-gray-900">{deleteTarget?.name}</span>? This action cannot be undone and will invalidate their QR code.
        </p>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setDeleteTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} disabled={deleting} className="btn-danger">
            {deleting ? 'Deleting...' : 'Delete Profile'}
          </button>
        </div>
      </Modal>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </Layout>
  );
}
