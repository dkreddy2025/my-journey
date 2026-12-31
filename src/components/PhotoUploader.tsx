import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, X, ZoomIn } from 'lucide-react';
import type { PhotoMeta } from '../types/lifeos';
import { deletePhotoById, getPhotoDataUrl, savePhotoFile } from '../lib/photoDb';

interface StoredImageProps {
  photo: PhotoMeta;
  className?: string;
  onClick?: (url: string) => void;
}

export const StoredImage: React.FC<StoredImageProps> = ({ photo, className = '', onClick }) => {
  const [src, setSrc] = useState<string | null>(photo.remoteUrl || null);

  useEffect(() => {
    let active = true;
    getPhotoDataUrl(photo).then((url) => {
      if (active) setSrc(url);
    });
    return () => {
      active = false;
    };
  }, [photo.id, photo.remoteUrl]);

  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-slate-500/20 text-[10px] text-muted ${className}`}>
        Loading...
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={photo.name}
      className={className}
      onClick={() => onClick?.(src)}
    />
  );
};

interface PhotoUploaderProps {
  photos: PhotoMeta[];
  onChange: (next: PhotoMeta[]) => void;
  multiple?: boolean;
  label?: string;
  compact?: boolean;
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  photos,
  onChange,
  multiple = true,
  label = 'Add Photos',
  compact = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaded: PhotoMeta[] = [];
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        const { meta } = await savePhotoFile(file);
        uploaded.push(meta);
      }
      if (multiple) {
        onChange([...photos, ...uploaded]);
      } else {
        onChange(uploaded.slice(0, 1));
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = async (id: string) => {
    await deletePhotoById(id);
    onChange(photos.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="glass-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-primary hover:bg-white/15 transition"
        >
          <ImagePlus className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          {uploading ? 'Saving...' : label}
        </button>
        {photos.length > 0 && (
          <span className="text-[11px] text-muted">
            {photos.length} photo{photos.length > 1 ? 's' : ''} attached
          </span>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={handleFiles}
          className="hidden"
        />
      </div>

      {photos.length > 0 && (
        <div className={`grid gap-2 ${compact ? 'grid-cols-3 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="group relative aspect-square overflow-hidden rounded-xl border border-slate-400/25 bg-black/20"
            >
              <StoredImage
                photo={photo}
                className="h-full w-full cursor-pointer object-cover transition duration-300 group-hover:scale-105"
                onClick={(url) => setLightboxUrl(url)}
              />
              <button
                type="button"
                onClick={() => handleRemove(photo.id)}
                className="absolute right-1.5 top-1.5 rounded-lg bg-black/65 p-1 text-white opacity-0 transition group-hover:opacity-100 hover:bg-rose-600"
                aria-label="Remove photo"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Close image preview"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full preview"
            className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export const PhotoGalleryStrip: React.FC<{ photos: PhotoMeta[] }> = ({ photos }) => {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  if (photos.length === 0) return null;

  return (
    <>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="group relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-400/25 bg-black/20"
          >
            <StoredImage
              photo={photo}
              className="h-full w-full cursor-pointer object-cover transition duration-300 group-hover:scale-105"
              onClick={(url) => setLightboxUrl(url)}
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/25 group-hover:opacity-100">
              <ZoomIn className="h-4 w-4 text-white" />
            </div>
          </div>
        ))}
      </div>

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Close image preview"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full preview"
            className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
};
