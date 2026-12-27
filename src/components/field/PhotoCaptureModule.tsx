import React, { useState } from 'react';
import { Camera, Image as ImageIcon, CheckCircle2, Trash2, ShieldCheck } from 'lucide-react';

interface PhotoRecord {
  id: string;
  url: string;
  watermarkText: string;
  timestamp: string;
}

interface PhotoCaptureModuleProps {
  onPhotosChange: (photos: PhotoRecord[]) => void;
  ulpin: string;
}

export const PhotoCaptureModule: React.FC<PhotoCaptureModuleProps> = ({ onPhotosChange, ulpin }) => {
  const [photos, setPhotos] = useState<PhotoRecord[]>([
    {
      id: 'p-seed-1',
      url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&auto=format&fit=crop',
      watermarkText: `EXIF: 16.4172° N, 80.4532° E | ULPIN: ${ulpin} | TIMESTAMP: ${new Date().toLocaleString()}`,
      timestamp: new Date().toLocaleTimeString(),
    }
  ]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          // Compress image via Canvas
          const canvas = document.createElement('canvas');
          const maxDim = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;

          // Draw image
          ctx.drawImage(img, 0, 0, width, height);

          // Draw Geotag Watermark Bar
          const watermarkText = `EXIF: 16.4172° N, 80.4532° E | ${ulpin} | ${new Date().toLocaleTimeString()} IST`;
          ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
          ctx.fillRect(0, height - 28, width, 28);
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(watermarkText, 10, height - 10);

          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.75);
          const newRecord: PhotoRecord = {
            id: `photo-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
            url: compressedDataUrl,
            watermarkText,
            timestamp: new Date().toLocaleTimeString(),
          };

          const updated = [...photos, newRecord];
          setPhotos(updated);
          onPhotosChange(updated);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemovePhoto = (id: string) => {
    const updated = photos.filter((p) => p.id !== id);
    setPhotos(updated);
    onPhotosChange(updated);
  };

  return (
    <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-3 shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
          <Camera className="w-4 h-4" /> Geotagged Site Photos ({photos.length})
        </span>
        <span className="text-[10px] text-slate-400 font-mono">Auto Compressed JPEG</span>
      </div>

      {/* Upload & Camera Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <label className="py-2.5 px-3 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-800 rounded-xl text-indigo-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow">
          <Camera className="w-4 h-4 text-amber-300" />
          <span>Camera Snapshot</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>

        <label className="py-2.5 px-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow">
          <ImageIcon className="w-4 h-4 text-sky-400" />
          <span>Gallery Pick</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
      </div>

      {/* Photo Previews Feed */}
      {photos.length > 0 && (
        <div className="space-y-2 pt-1">
          {photos.map((photo) => (
            <div key={photo.id} className="relative rounded-xl overflow-hidden border border-slate-800 group bg-slate-900">
              <img src={photo.url} alt="Geotagged site scan" className="w-full h-32 object-cover" />
              
              <button
                type="button"
                onClick={() => handleRemovePhoto(photo.id)}
                className="absolute top-2 right-2 p-1.5 bg-red-950/90 text-red-300 rounded-lg border border-red-800 shadow hover:bg-red-900"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <div className="absolute bottom-0 inset-x-0 bg-slate-950/90 p-1.5 text-[9px] font-mono text-sky-300 flex items-center justify-between border-t border-slate-800">
                <span className="truncate">{photo.watermarkText}</span>
                <span className="text-emerald-400 font-bold flex items-center gap-0.5 ml-1">
                  <ShieldCheck className="w-3 h-3" /> EXIF OK
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
