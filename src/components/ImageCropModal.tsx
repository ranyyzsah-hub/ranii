import { ChangeEvent, PointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Maximize2,
  Minimize2,
  Move,
  RotateCw,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { AppLanguage } from '../types/library.ts';

export type CropMode = 'avatar' | 'cover';

interface AspectOption {
  id: string;
  labelId: string;
  labelEn: string;
  ratio: number; // width / height
}

interface SizePreset {
  id: string;
  labelId: string;
  labelEn: string;
  baseWidth: number;
}

const AVATAR_ASPECTS: AspectOption[] = [
  { id: '1:1', labelId: '1:1 Persegi', labelEn: '1:1 Square', ratio: 1 },
  { id: '3:4', labelId: '3:4 Potret', labelEn: '3:4 Portrait', ratio: 3 / 4 },
  { id: '4:3', labelId: '4:3 Lanskap', labelEn: '4:3 Landscape', ratio: 4 / 3 },
];

const COVER_ASPECTS: AspectOption[] = [
  { id: '3:4', labelId: '3:4 Sampul Standar', labelEn: '3:4 Standard Cover', ratio: 3 / 4 },
  { id: '2:3', labelId: '2:3 Novel', labelEn: '2:3 Novel', ratio: 2 / 3 },
  { id: '1:1', labelId: '1:1 Persegi', labelEn: '1:1 Square', ratio: 1 },
];

const AVATAR_SIZES: SizePreset[] = [
  { id: 'sm', labelId: 'Kecil (320px)', labelEn: 'Small (320px)', baseWidth: 320 },
  { id: 'md', labelId: 'Sedang (512px)', labelEn: 'Medium (512px)', baseWidth: 512 },
  { id: 'lg', labelId: 'Besar (800px)', labelEn: 'Large (800px)', baseWidth: 800 },
];

const COVER_SIZES: SizePreset[] = [
  { id: 'sm', labelId: 'Ringan (450px)', labelEn: 'Compact (450px)', baseWidth: 450 },
  { id: 'md', labelId: 'Standar (600px)', labelEn: 'Standard (600px)', baseWidth: 600 },
  { id: 'lg', labelId: 'Tajam (900px)', labelEn: 'Crisp (900px)', baseWidth: 900 },
];

const BG_SWATCHES = [
  { color: '#FDF9FA', label: 'Ivory Rose' },
  { color: '#FAF2F4', label: 'Soft Blush' },
  { color: '#F3E5E9', label: 'Rosewood Tint' },
  { color: '#FFFFFF', label: 'Pure White' },
  { color: '#2D2226', label: 'Deep Espresso' },
];

interface ImageCropModalProps {
  open: boolean;
  language: AppLanguage;
  mode: CropMode;
  imageSrc: string | null;
  onClose: () => void;
  onReplaceSource: (nextSrc: string) => void;
  onConfirm: (croppedDataUrl: string) => Promise<void> | void;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca berkas gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.readAsDataURL(file);
  });
}

export function ImageCropModal({
  open,
  language,
  mode,
  imageSrc,
  onClose,
  onReplaceSource,
  onConfirm,
}: ImageCropModalProps) {
  const isEn = language === 'en';
  const aspects = mode === 'avatar' ? AVATAR_ASPECTS : COVER_ASPECTS;
  const sizes = mode === 'avatar' ? AVATAR_SIZES : COVER_SIZES;

  const [aspectId, setAspectId] = useState(aspects[0].id);
  const [sizeId, setSizeId] = useState('md');
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [bgColor, setBgColor] = useState('#FAF2F4');
  const [circleGuide, setCircleGuide] = useState(mode === 'avatar');
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(
    null
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setAspectId(mode === 'avatar' ? AVATAR_ASPECTS[0].id : COVER_ASPECTS[0].id);
    setSizeId('md');
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setRotation(0);
    setCircleGuide(mode === 'avatar');
    setLoadError(null);
  }, [open, mode, imageSrc]);

  useEffect(() => {
    if (!open || !imageSrc) {
      setNaturalSize(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    if (!imageSrc.startsWith('data:') && !imageSrc.startsWith('/')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (cancelled) return;
      setNaturalSize({
        w: img.naturalWidth || 1,
        h: img.naturalHeight || 1,
      });
      setLoadError(null);
    };
    img.onerror = () => {
      if (cancelled) return;
      setNaturalSize(null);
      setLoadError(
        isEn
          ? 'Could not load this image for editing. Please upload a local image file.'
          : 'Gambar tidak dapat dimuat untuk diedit. Silakan unggah berkas gambar dari perangkat.'
      );
    };
    img.src = imageSrc;
    return () => {
      cancelled = true;
    };
  }, [open, imageSrc, isEn]);

  const activeAspect = useMemo(
    () => aspects.find((a) => a.id === aspectId) ?? aspects[0],
    [aspects, aspectId]
  );

  const activeSize = useMemo(
    () => sizes.find((s) => s.id === sizeId) ?? sizes[1],
    [sizes, sizeId]
  );

  // Stage dimensions constrained nicely to viewport while matching activeAspect
  const stageDims = useMemo(() => {
    const maxDim = 280;
    if (activeAspect.ratio >= 1) {
      return {
        w: maxDim,
        h: Math.round(maxDim / activeAspect.ratio),
      };
    }
    return {
      w: Math.round(maxDim * activeAspect.ratio),
      h: maxDim,
    };
  }, [activeAspect.ratio]);

  const { coverScale, containScale } = useMemo(() => {
    if (!naturalSize) {
      return { coverScale: 1, containScale: 1 };
    }
    const swapped = rotation % 180 !== 0;
    const effW = swapped ? naturalSize.h : naturalSize.w;
    const effH = swapped ? naturalSize.w : naturalSize.h;
    return {
      coverScale: Math.max(stageDims.w / effW, stageDims.h / effH),
      containScale: Math.min(stageDims.w / effW, stageDims.h / effH),
    };
  }, [naturalSize, rotation, stageDims.w, stageDims.h]);

  const renderScale = coverScale * zoom;

  if (!open) return null;

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!naturalSize) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    setOffset({
      x: drag.origX + (e.clientX - drag.startX),
      y: drag.origY + (e.clientY - drag.startY),
    });
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === e.pointerId) {
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handlePickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onReplaceSource(dataUrl);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to read image file.'
            : 'Gagal membaca berkas gambar.'
      );
    }
  };

  const handleConfirmExport = async () => {
    if (!imageSrc || !naturalSize) return;
    setSaving(true);
    setLoadError(null);
    try {
      const img = new Image();
      if (!imageSrc.startsWith('data:') && !imageSrc.startsWith('/')) {
        img.crossOrigin = 'anonymous';
      }
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Gagal memproses gambar.'));
        img.src = imageSrc;
      });

      const outW = activeSize.baseWidth;
      const outH = Math.max(120, Math.round(outW / activeAspect.ratio));
      const factor = outW / stageDims.w;

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas tidak tersedia.');
      }

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, outW, outH);

      ctx.save();
      ctx.translate(
        outW / 2 + offset.x * factor,
        outH / 2 + offset.y * factor
      );
      ctx.rotate((rotation * Math.PI) / 180);
      const drawW = img.naturalWidth * renderScale * factor;
      const drawH = img.naturalHeight * renderScale * factor;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      await onConfirm(dataUrl);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to save adjusted image.'
            : 'Gagal menyimpan hasil penyesuaian gambar.'
      );
    } finally {
      setSaving(false);
    }
  };

  const outW = activeSize.baseWidth;
  const outH = Math.max(120, Math.round(outW / activeAspect.ratio));

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#EEDCE2] shadow-2xl">
        <div className="px-6 py-4 border-b border-[#F4EAEE] flex items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#2D2226]">
              {mode === 'avatar'
                ? isEn
                  ? 'Adjust Profile Photo'
                  : 'Atur Foto Profil'
                : isEn
                  ? 'Adjust Collection Cover'
                  : 'Atur Sampul Koleksi'}
            </h3>
            <p className="text-[11px] text-[#8C767F]">
              {isEn
                ? 'Drag to reposition, zoom in/out, rotate, and choose frame size.'
                : 'Geser foto di bingkai, perbesar/perkecil, putar, dan pilih ukuran hasil.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Tutup'}
            className="p-1.5 rounded-lg text-[#8C767F] hover:text-[#2D2226] hover:bg-[#FAF2F4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 items-start">
          {/* Interactive Crop Preview Stage */}
          <div className="flex flex-col items-center gap-3">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                width: stageDims.w,
                height: stageDims.h,
                backgroundColor: bgColor,
              }}
              className="relative overflow-hidden rounded-xl border-2 border-[#B5536E]/50 shadow-inner select-none touch-none cursor-grab active:cursor-grabbing"
            >
              {imageSrc && naturalSize ? (
                <img
                  src={imageSrc}
                  alt="Preview"
                  draggable={false}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: `${naturalSize.w * renderScale}px`,
                    height: `${naturalSize.h * renderScale}px`,
                    maxWidth: 'none',
                    maxHeight: 'none',
                    transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg)`,
                    pointerEvents: 'none',
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-[#8C767F] p-4 text-center">
                  {loadError
                    ? loadError
                    : isEn
                      ? 'Loading image...'
                      : 'Memuat gambar...'}
                </div>
              )}

              {/* Subtle Composition Grid / Avatar Circle Guide */}
              {mode === 'avatar' && circleGuide && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/80 shadow-[0_0_0_999px_rgba(45,34,38,0.38)]"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 border border-white/25"
              />
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#8C767F]">
              <Move className="w-3.5 h-3.5 text-[#B5536E]" />
              <span>
                {isEn ? 'Drag image to adjust framing' : 'Geser gambar untuk memposisikan'}
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/*"
              onChange={handlePickFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 rounded-xl border border-[#EEDCE2] bg-[#FAF2F4] hover:bg-[#F3E2E7] text-[#7D3148] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isEn ? 'Choose Another Image' : 'Pilih Foto Lain'}</span>
            </button>
          </div>

          {/* Adjustment Controls */}
          <div className="space-y-4 text-xs">
            {loadError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px]">
                {loadError}
              </div>
            )}

            {/* Zoom Control */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[#2D2226]">
                  {isEn ? 'Zoom / Image Size' : 'Zoom / Ukuran Foto'}
                </label>
                <span className="font-mono text-[11px] text-[#7D3148] font-semibold">
                  {Math.round(zoom * 100)}%
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) => Math.max(0.35, Number((z - 0.1).toFixed(2))))
                  }
                  aria-label="Zoom out"
                  className="p-1.5 rounded-lg border border-[#EEDCE2] text-[#6E5A62] hover:bg-[#FAF2F4] cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <input
                  type="range"
                  min={0.35}
                  max={3}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1 accent-[#B5536E] cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) => Math.min(3, Number((z + 0.1).toFixed(2))))
                  }
                  aria-label="Zoom in"
                  className="p-1.5 rounded-lg border border-[#EEDCE2] text-[#6E5A62] hover:bg-[#FAF2F4] cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Fit & Transform Actions */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setOffset({ x: 0, y: 0 });
                }}
                className="px-2.5 py-1.5 rounded-xl border border-[#EEDCE2] hover:bg-[#FAF2F4] text-[#5C4951] font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#B5536E]" />
                <span>{isEn ? 'Fill Frame' : 'Isi Penuh'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const fitZoom =
                    coverScale > 0
                      ? Math.max(0.35, Number((containScale / coverScale).toFixed(2)))
                      : 1;
                  setZoom(fitZoom);
                  setOffset({ x: 0, y: 0 });
                }}
                className="px-2.5 py-1.5 rounded-xl border border-[#EEDCE2] hover:bg-[#FAF2F4] text-[#5C4951] font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5 text-[#B5536E]" />
                <span>{isEn ? 'Fit Whole' : 'Muat Utuh'}</span>
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="px-2.5 py-1.5 rounded-xl border border-[#EEDCE2] hover:bg-[#FAF2F4] text-[#5C4951] font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#B5536E]" />
                <span>{isEn ? 'Rotate 90°' : 'Putar 90°'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOffset({ x: 0, y: 0 });
                  setRotation(0);
                  setZoom(1);
                }}
                className="px-2.5 py-1.5 rounded-xl border border-[#EEDCE2] hover:bg-[#FAF2F4] text-[#8C767F] font-medium cursor-pointer"
              >
                {isEn ? 'Reset' : 'Pusatkan'}
              </button>
            </div>

            {/* Aspect Ratio Selector */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#2D2226]">
                {isEn ? 'Frame Proportion' : 'Proporsi Bingkai'}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {aspects.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setAspectId(opt.id);
                      setOffset({ x: 0, y: 0 });
                    }}
                    className={`py-1.5 px-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors ${
                      aspectId === opt.id
                        ? 'bg-[#B5536E] text-white border-[#B5536E]'
                        : 'bg-white text-[#5C4951] border-[#EEDCE2] hover:bg-[#FAF2F4]'
                    }`}
                  >
                    {isEn ? opt.labelEn : opt.labelId}
                  </button>
                ))}
              </div>
              {mode === 'avatar' && (
                <label className="inline-flex items-center gap-2 pt-1 text-[11px] text-[#6E5A62] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={circleGuide}
                    onChange={(e) => setCircleGuide(e.target.checked)}
                    className="accent-[#B5536E]"
                  />
                  <span>
                    {isEn ? 'Show circle avatar guide' : 'Tampilkan panduan lingkar profil'}
                  </span>
                </label>
              )}
            </div>

            {/* Output Resolution Presets */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[#2D2226]">
                  {isEn ? 'Output Resolution' : 'Ukuran Resolusi Simpan'}
                </label>
                <span className="text-[11px] font-mono text-[#8C767F]">
                  {outW} × {outH} px
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {sizes.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSizeId(s.id)}
                    className={`py-1.5 px-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors ${
                      sizeId === s.id
                        ? 'bg-[#2D2226] text-white border-[#2D2226]'
                        : 'bg-white text-[#5C4951] border-[#EEDCE2] hover:bg-[#FAF2F4]'
                    }`}
                  >
                    {isEn ? s.labelEn : s.labelId}
                  </button>
                ))}
              </div>
            </div>

            {/* Backdrop Color (useful when zooming out / fitting whole image) */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-[#2D2226]">
                {isEn ? 'Frame Background (if zoomed out)' : 'Latar Bingkai (saat diperkecil)'}
              </label>
              <div className="flex items-center gap-2">
                {BG_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.color}
                    type="button"
                    title={swatch.label}
                    aria-label={swatch.label}
                    onClick={() => setBgColor(swatch.color)}
                    style={{ backgroundColor: swatch.color }}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                      bgColor === swatch.color
                        ? 'border-[#B5536E] scale-110'
                        : 'border-[#EEDCE2]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#F4EAEE] flex items-center justify-end gap-2 bg-[#FDF9FA]">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 rounded-xl border border-[#EEDCE2] text-xs font-semibold text-[#6E5A62] hover:bg-white cursor-pointer"
          >
            {isEn ? 'Cancel' : 'Batal'}
          </button>
          <button
            type="button"
            disabled={saving || !naturalSize}
            onClick={handleConfirmExport}
            className="px-5 py-2 rounded-xl bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Check className="w-4 h-4" />
            <span>
              {saving
                ? isEn
                  ? 'Applying...'
                  : 'Menyimpan...'
                : isEn
                  ? 'Apply & Use Photo'
                  : 'Terapkan Foto'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
