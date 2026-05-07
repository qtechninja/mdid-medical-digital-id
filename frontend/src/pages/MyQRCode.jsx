import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Copy, Eye, Edit, QrCode, CheckCircle, Clock, Scan } from 'lucide-react';
import Layout from '../components/Layout';
import { LoadingPage } from '../components/ui/Loading';
import { ToastContainer, useToast } from '../components/ui/Toast';
import { api } from '../lib/api';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatShortDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function MyQRCode() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [scans, setScans] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  const qrImageUrl = `${API_BASE}/profiles/${id}/qr`;
  const scanUrl = profile ? `${window.location.origin}/scan/${profile.scanToken}` : '';

  useEffect(() => {
    Promise.all([
      api.get(`/profiles/${id}`),
      api.get(`/profiles/${id}/scans`),
    ])
      .then(([profileRes, scansRes]) => {
        setProfile(profileRes.data);
        setScans(scansRes.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownload = async () => {
    try {
      const response = await fetch(qrImageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${profile?.name?.replace(/\s+/g, '-').toLowerCase() || 'medical-id'}-qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('QR code downloaded');
    } catch {
      showToast('Failed to download QR code', 'error');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(scanUrl);
      setCopied(true);
      showToast('Scan link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Failed to copy link', 'error');
    }
  };

  if (loading) return <Layout><LoadingPage /></Layout>;
  if (error) return (
    <Layout>
      <div className="card card-body text-center py-12">
        <p className="text-red-600 font-medium mb-3">Failed to load profile</p>
        <p className="text-sm text-gray-500 mb-4">{error}</p>
        <button onClick={() => navigate('/')} className="btn-secondary">Back to Dashboard</button>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-gray-400 hover:text-gray-600 transition-colors duration-150 p-1 rounded-lg hover:bg-gray-100">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">QR Code</h1>
              <p className="text-sm text-gray-500 mt-0.5">{profile?.name}</p>
            </div>
          </div>
          <Link to={`/profiles/${id}/edit`} className="btn-secondary gap-2">
            <Edit className="w-4 h-4" />
            Edit Profile
          </Link>
        </div>

        {/* QR Card */}
        <div className="card card-body flex flex-col items-center gap-6">
          <div className="bg-white border-2 border-gray-100 rounded-2xl p-4 shadow-sm">
            <img
              src={qrImageUrl}
              alt="Medical ID QR Code"
              className="w-56 h-56 object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div
              className="w-56 h-56 bg-gray-100 rounded-lg hidden items-center justify-center"
              style={{ display: 'none' }}
            >
              <QrCode className="w-16 h-16 text-gray-300" />
            </div>
          </div>

          <div className="text-center">
            <p className="text-sm font-medium text-gray-900">{profile?.name}</p>
            {profile?.bloodType && (
              <p className="text-xs text-gray-500 mt-0.5">Blood Type: <span className="font-semibold">{profile.bloodType}</span></p>
            )}
            <p className="text-xs text-gray-400 mt-1 flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" />
              Updated {formatDate(profile?.updatedAt)}
            </p>
          </div>

          <div className="flex gap-3 w-full max-w-xs">
            <button onClick={handleDownload} className="btn-primary flex-1 gap-2">
              <Download className="w-4 h-4" />
              Download PNG
            </button>
            <button onClick={handleCopy} className="btn-secondary flex-1 gap-2">
              {copied ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>

          <a
            href={`/scan/${profile?.scanToken}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5 transition-colors duration-150"
          >
            <Eye className="w-4 h-4" />
            Preview public scan page
          </a>
        </div>

        {/* Scan Link */}
        <div className="card card-body">
          <p className="text-sm font-medium text-gray-700 mb-2">Scan URL</p>
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5">
            <p className="text-xs text-gray-600 flex-1 break-all font-mono">{scanUrl}</p>
            <button onClick={handleCopy} className="text-gray-400 hover:text-gray-600 transition-colors duration-150 flex-shrink-0">
              {copied ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Scan Stats */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Scan className="w-4 h-4 text-gray-400" />
              Scan Activity
            </h2>
            <span className="badge-primary">{scans?.count || 0} total scans</span>
          </div>
          {scans?.logs?.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {scans.logs.slice(0, 10).map(log => (
                <div key={log.id} className="px-6 py-3 flex items-center justify-between">
                  <span className="text-sm text-gray-600">{formatShortDate(log.scannedAt)}</span>
                  {log.ipHash && (
                    <span className="text-xs text-gray-400 font-mono">{log.ipHash}</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-8 text-center">
              <Scan className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No scans yet. Share your QR code to track activity.</p>
            </div>
          )}
        </div>
      </div>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </Layout>
  );
}
