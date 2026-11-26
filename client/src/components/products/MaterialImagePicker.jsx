import React, { useState, useRef, useEffect } from 'react';
import { 
  Plus, 
  Upload, 
  Camera, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  X, 
  Check, 
  RefreshCw, 
  AlertCircle 
} from 'lucide-react';
import api from '../../services/api';

const STOCK_LIBRARY = [
  {
    name: 'UltraTech Cement Bag',
    category: 'Cement',
    url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Tata Tiscon 550D TMT Steel',
    category: 'Steel & TMT',
    url: 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Natural Narmada River Sand',
    category: 'Sand',
    url: 'https://images.unsplash.com/photo-1607590822606-d0859a68a529?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'First-Class Red Clay Bricks',
    category: 'Bricks',
    url: 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: '20mm Blue Metal Gitti Aggregate',
    category: 'Aggregate',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Supreme PVC Drainage Pipes',
    category: 'Pipes',
    url: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Astral CPVC Water Pipes',
    category: 'Plumbing',
    url: 'https://images.unsplash.com/photo-1542013936693-884638332954?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Havells Flame Retardant Wire',
    category: 'Electrical',
    url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Construction Site Supplies',
    category: 'General',
    url: 'https://images.unsplash.com/photo-1541888946425-d0fbb18f15f7?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'AAC Lightweight Concrete Blocks',
    category: 'Blocks',
    url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&auto=format&fit=crop&q=80'
  }
];

export default function MaterialImagePicker({ value, onChange }) {
  const [activeTab, setActiveTab] = useState('stock'); // 'upload', 'camera', 'stock', 'url'
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [customUrl, setCustomUrl] = useState('');

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const mobileCameraRef = useRef(null);

  // Stop camera stream when unmounted or tab changes
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch (err) {
      setCameraError('Camera access not supported or permission denied. You can still use device upload or stock images.');
      setCameraActive(false);
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const base64Image = canvas.toDataURL('image/jpeg', 0.85);

    stopCamera();
    setUploading(true);

    try {
      // Upload snapshot to server
      const res = await api.post('/upload', { imageBase64: base64Image });
      if (res.success && res.data?.url) {
        onChange(res.data.url);
      } else {
        onChange(base64Image); // fallback to data url
      }
      setModalOpen(false);
    } catch {
      onChange(base64Image);
      setModalOpen(false);
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.success && res.data?.url) {
        onChange(res.data.url);
      } else {
        // Fallback to FileReader
        const reader = new FileReader();
        reader.onload = () => onChange(reader.result);
        reader.readAsDataURL(file);
      }
      setModalOpen(false);
    } catch (err) {
      // Fallback to client reader if server offline
      const reader = new FileReader();
      reader.onload = () => onChange(reader.result);
      reader.readAsDataURL(file);
      setModalOpen(false);
    } finally {
      setUploading(false);
    }
  };

  const handleSelectStock = (url) => {
    onChange(url);
    setModalOpen(false);
  };

  const handleApplyUrl = (e) => {
    e.preventDefault();
    if (customUrl.trim()) {
      onChange(customUrl.trim());
      setModalOpen(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block font-bold text-slate-800 text-xs flex items-center justify-between">
        <span>Product Image *</span>
        <span className="text-[10px] text-slate-400 font-normal">Choose from Camera, Upload, or Stock</span>
      </label>

      {/* Main Image View / "+" Add Button */}
      {value ? (
        <div className="relative group rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-50 aspect-video max-h-48 flex items-center justify-center">
          <img
            src={value}
            alt="Material"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1541888946425-d0fbb18f15f7?w=400&auto=format&fit=crop&q=80';
            }}
          />

          <div className="absolute inset-0 bg-navy-950/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-3 py-1.5 bg-white text-navy-950 rounded-lg text-xs font-bold shadow hover:bg-slate-100 transition flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Change Image</span>
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="p-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold shadow hover:bg-rose-500 transition"
              title="Remove Image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="w-full border-2 border-dashed border-slate-300 hover:border-construction-500 hover:bg-construction-50/50 rounded-2xl p-6 transition flex flex-col items-center justify-center gap-2 group text-slate-500 hover:text-construction-700"
        >
          <div className="w-12 h-12 rounded-full bg-slate-100 group-hover:bg-construction-100 text-slate-600 group-hover:text-construction-600 flex items-center justify-center transition shadow-sm">
            <Plus className="w-6 h-6 group-hover:scale-110 transition" />
          </div>
          <span className="font-bold text-xs">Add Material Image</span>
          <span className="text-[11px] text-slate-400">
            Upload from device • Snap with Camera • Pick from Stock Library
          </span>
        </button>
      )}

      {/* Modal Dialog for Image Options */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-base text-navy-950 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-construction-600" />
                <span>Select Material Image</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setModalOpen(false);
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab Selection */}
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl text-xs font-bold text-slate-600">
              <button
                type="button"
                onClick={() => { stopCamera(); setActiveTab('upload'); }}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition ${
                  activeTab === 'upload' ? 'bg-white text-navy-950 shadow-sm' : 'hover:text-navy-950'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('camera'); startCamera(); }}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition ${
                  activeTab === 'camera' ? 'bg-white text-navy-950 shadow-sm' : 'hover:text-navy-950'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Camera</span>
              </button>

              <button
                type="button"
                onClick={() => { stopCamera(); setActiveTab('stock'); }}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition ${
                  activeTab === 'stock' ? 'bg-white text-navy-950 shadow-sm' : 'hover:text-navy-950'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Stock</span>
              </button>

              <button
                type="button"
                onClick={() => { stopCamera(); setActiveTab('url'); }}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition ${
                  activeTab === 'url' ? 'bg-white text-navy-950 shadow-sm' : 'hover:text-navy-950'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Web URL</span>
              </button>
            </div>

            {/* Tab 1: Upload from Device */}
            {activeTab === 'upload' && (
              <div className="space-y-4 py-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 hover:border-construction-500 rounded-2xl p-8 text-center cursor-pointer transition bg-slate-50 hover:bg-construction-50/50 space-y-2"
                >
                  <div className="w-12 h-12 rounded-full bg-white text-construction-600 flex items-center justify-center mx-auto shadow-sm">
                    <Upload className="w-6 h-6" />
                  </div>
                  <strong className="block text-sm text-navy-950">
                    {uploading ? 'Processing Image...' : 'Click to Browse Device Files'}
                  </strong>
                  <p className="text-xs text-slate-400">
                    Supports JPG, PNG, WEBP (Max 10MB)
                  </p>
                </div>
              </div>
            )}

            {/* Tab 2: Live Camera Capture */}
            {activeTab === 'camera' && (
              <div className="space-y-4 py-2 text-center">
                {cameraError ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl space-y-3">
                    <p>{cameraError}</p>
                    <input
                      ref={mobileCameraRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => mobileCameraRef.current?.click()}
                      className="px-4 py-2 bg-construction-600 text-white rounded-lg font-bold"
                    >
                      Open Mobile Camera App
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative rounded-2xl overflow-hidden bg-black aspect-video max-h-56 mx-auto">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex justify-center gap-3">
                      <button
                        type="button"
                        onClick={capturePhoto}
                        disabled={uploading || !cameraActive}
                        className="px-6 py-2.5 bg-construction-600 hover:bg-construction-500 text-white font-extrabold rounded-xl shadow-md text-xs uppercase tracking-wider flex items-center gap-2 transition"
                      >
                        <Camera className="w-4 h-4" />
                        <span>{uploading ? 'Saving Snapshot...' : 'Snap & Use Photo'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Stock Construction Library */}
            {activeTab === 'stock' && (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1 py-1">
                <span className="text-[11px] text-slate-400 font-medium block">
                  Select a high-resolution photo from our verified building materials library:
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {STOCK_LIBRARY.map((item, idx) => {
                    const isSelected = value === item.url;
                    return (
                      <div
                        key={idx}
                        onClick={() => handleSelectStock(item.url)}
                        className={`group relative rounded-xl overflow-hidden border-2 cursor-pointer transition flex flex-col ${
                          isSelected
                            ? 'border-construction-600 ring-2 ring-construction-500/20'
                            : 'border-slate-200 hover:border-construction-400'
                        }`}
                      >
                        <div className="aspect-video bg-slate-100 overflow-hidden">
                          <img
                            src={item.url}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition"
                            loading="lazy"
                          />
                        </div>
                        <div className="p-2 bg-white flex items-center justify-between text-[11px]">
                          <span className="font-bold text-slate-800 truncate" title={item.name}>
                            {item.name}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-construction-600 shrink-0" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 4: Web URL Input */}
            {activeTab === 'url' && (
              <form onSubmit={handleApplyUrl} className="space-y-3 py-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Direct Image URL (Cloudinary / ImageKit / Web)
                  </label>
                  <input
                    type="url"
                    required
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://example.com/images/cement-bag.jpg"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-construction-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-navy-950 text-white rounded-xl font-bold text-xs uppercase tracking-wider"
                >
                  Use URL
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}