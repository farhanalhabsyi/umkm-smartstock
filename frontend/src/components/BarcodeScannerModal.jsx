import { useEffect, useId, useRef, useState } from "react";
import { inputClass } from "./ui.jsx";

function playScanBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1046.5, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.13);
    osc.onended = () => ctx.close().catch(() => {});
  } catch {
    // ignore audio restrictions
  }
}

function IconCamera({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function IconImage({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}

function IconX({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function BarcodeScannerDialog({ title, subtitle, onDetected, onClose }) {
  const rawId = useId();
  const readerId = `smartstock-qr-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const scannerRef = useRef(null);
  const handledRef = useRef(false);
  const fileInputRef = useRef(null);

  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");
  const [status, setStatus] = useState("starting"); // starting | active | error
  const [cameraError, setCameraError] = useState("");
  const [fileScanning, setFileScanning] = useState(false);
  const [fileError, setFileError] = useState("");
  const [manualCode, setManualCode] = useState("");

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    let localScanner = null;

    async function stopScannerSafely(instance) {
      if (!instance) return;
      try {
        const state = instance.getState?.();
        // Html5QrcodeScannerState: SCANNING = 2, PAUSED = 3
        if (state === 2 || state === 3) {
          await instance.stop();
        }
      } catch {
        // ignore stop errors
      }
      try {
        await instance.clear();
      } catch {
        // ignore clear errors
      }
    }

    async function initCamera() {
      try {
        setStatus("starting");
        setCameraError("");

        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import(
          "html5-qrcode"
        );
        if (cancelled) return;

        const formatsToSupport = [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.ITF,
          Html5QrcodeSupportedFormats.QR_CODE,
        ];

        localScanner = new Html5Qrcode(readerId, {
          formatsToSupport,
          verbose: false,
        });
        scannerRef.current = localScanner;

        let cameraConfig = { facingMode: "environment" };

        if (selectedCameraId) {
          cameraConfig = { deviceId: { exact: selectedCameraId } };
        } else {
          try {
            const devices = await Html5Qrcode.getCameras();
            if (!cancelled && Array.isArray(devices) && devices.length > 0) {
              setCameras(devices);
              const rearCamera = devices.find((d) =>
                /back|rear|environment|belakang/i.test(d.label || "")
              );
              const preferred = rearCamera || devices[0];
              if (preferred?.id) {
                cameraConfig = { deviceId: { exact: preferred.id } };
              }
            }
          } catch {
            // Fallback to facingMode: "environment"
          }
        }

        if (cancelled) {
          await stopScannerSafely(localScanner);
          return;
        }

        await localScanner.start(
          cameraConfig,
          {
            fps: 10,
            qrbox: { width: 260, height: 150 },
            aspectRatio: 1.6,
          },
          async (decodedText) => {
            if (handledRef.current || cancelled) return;
            const clean = String(decodedText || "").trim();
            if (!clean) return;
            handledRef.current = true;
            playScanBeep();
            await stopScannerSafely(localScanner);
            onDetected(clean);
          },
          () => {
            // Ignore per-frame decode misses
          }
        );

        if (!cancelled) {
          setStatus("active");
        }
      } catch (err) {
        if (cancelled) return;
        setStatus("error");
        const msg = String(err?.message || err || "");
        if (/NotAllowedError|Permission|denied/i.test(msg)) {
          setCameraError(
            "Izin akses kamera ditolak. Izinkan kamera di browser, atau gunakan opsi Scan dari Foto / Scanner USB di bawah."
          );
        } else if (/NotFoundError|Requested device not found|no camera/i.test(msg)) {
          setCameraError(
            "Kamera tidak ditemukan pada perangkat ini. Anda tetap bisa menggunakan Scan dari Foto atau Scanner USB di bawah."
          );
        } else {
          setCameraError(
            "Kamera belum dapat diakses. Pastikan situs dibuka lewat HTTPS/localhost atau gunakan Scan dari Foto di bawah."
          );
        }
      }
    }

    initCamera();

    return () => {
      cancelled = true;
      const toStop = localScanner || scannerRef.current;
      scannerRef.current = null;
      stopScannerSafely(toStop);
    };
  }, [readerId, selectedCameraId, onDetected]);

  async function handleFileSelect(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setFileError("");
    setFileScanning(true);

    try {
      const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import(
        "html5-qrcode"
      );

      // Stop live camera before scanning file on same element or use dedicated temp instance
      if (scannerRef.current) {
        try {
          const state = scannerRef.current.getState?.();
          if (state === 2 || state === 3) {
            await scannerRef.current.stop();
          }
        } catch {
          // ignore
        }
      }

      const tempEl = document.createElement("div");
      tempEl.id = `${readerId}-file`;
      tempEl.style.display = "none";
      document.body.appendChild(tempEl);

      try {
        const fileScanner = new Html5Qrcode(tempEl.id, {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.ITF,
            Html5QrcodeSupportedFormats.QR_CODE,
          ],
          verbose: false,
        });

        const decodedText = await fileScanner.scanFile(file, false);
        await fileScanner.clear().catch(() => {});

        const clean = String(decodedText || "").trim();
        if (!clean) {
          throw new Error("Kode barcode tidak terbaca pada gambar.");
        }

        handledRef.current = true;
        playScanBeep();
        onDetected(clean);
      } finally {
        tempEl.remove();
      }
    } catch {
      setFileError(
        "Barcode / QR tidak terdeteksi pada gambar. Pastikan foto tajam, terang, dan tidak terpotong."
      );
    } finally {
      setFileScanning(false);
    }
  }

  function handleManualSubmit(event) {
    event.preventDefault();
    const clean = manualCode.trim();
    if (!clean) return;
    handledRef.current = true;
    playScanBeep();
    onDetected(clean);
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="barcode-scanner-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/[0.1] bg-linear-to-b from-[#16223D] to-[#10182B] p-5 text-white shadow-2xl shadow-black/50 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-emerald-400 via-blue-500 to-violet-500" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/25">
              <IconCamera className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="barcode-scanner-title"
                className="text-base font-bold text-white"
              >
                {title || "Scan Barcode / QR Produk"}
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                {subtitle ||
                  "Arahkan kamera ke barcode kemasan (EAN-13, Code-128, QR) atau upload foto barcode."}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Tutup pemindai barcode"
            onClick={onClose}
            className="rounded-lg border border-white/[0.1] bg-white/[0.04] p-1.5 text-slate-300 transition hover:bg-white/[0.1] hover:text-white"
          >
            <IconX />
          </button>
        </div>

        {/* Camera switcher if multiple cameras detected */}
        {cameras.length > 1 && (
          <div className="mt-4">
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Pilih Kamera
              </span>
              <select
                value={selectedCameraId}
                onChange={(e) => setSelectedCameraId(e.target.value)}
                className={inputClass}
              >
                <option value="">Otomatis (Kamera Belakang)</option>
                {cameras.map((cam, index) => (
                  <option key={cam.id} value={cam.id}>
                    {cam.label || `Kamera ${index + 1}`}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {/* Live Camera Viewport */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B1120]">
          <div id={readerId} className="w-full" />

          {status === "starting" && (
            <div className="px-4 py-10 text-center text-xs text-slate-400">
              Menyiapkan kamera pemindai barcode...
            </div>
          )}

          {status === "error" && cameraError && (
            <div className="p-4 text-center">
              <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
                {cameraError}
              </p>
            </div>
          )}
        </div>

        {status === "active" && (
          <p className="mt-2 text-center text-[11px] text-emerald-300">
            ● Kamera aktif — posisikan barcode di dalam kotak pemindai
          </p>
        )}

        {/* Alternative 1: Upload Barcode Image */}
        <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.07] pt-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          <button
            type="button"
            disabled={fileScanning}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-blue-400/30 bg-blue-500/12 px-4 py-2.5 text-xs font-semibold text-blue-200 transition hover:bg-blue-500/20 disabled:opacity-50"
          >
            <IconImage />
            {fileScanning
              ? "Membaca barcode dari foto..."
              : "Scan dari Foto / Galeri Gambar"}
          </button>

          {fileError && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-200">
              {fileError}
            </p>
          )}
        </div>

        {/* Alternative 2: USB Barcode Scanner / Manual Quick Input */}
        <form
          onSubmit={handleManualSubmit}
          className="mt-4 border-t border-white/[0.07] pt-4"
        >
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Atau Gunakan Scanner USB / Ketik Kode
          </span>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              maxLength={50}
              placeholder="Scan dengan scanner USB atau ketik kode..."
              className={`${inputClass} font-mono`}
            />
            <button
              type="submit"
              disabled={!manualCode.trim()}
              className="shrink-0 rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:from-emerald-400 hover:to-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Pakai
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BarcodeScannerModal({
  open,
  title,
  subtitle,
  onDetected,
  onClose,
}) {
  if (!open) return null;

  return (
    <BarcodeScannerDialog
      title={title}
      subtitle={subtitle}
      onDetected={onDetected}
      onClose={onClose}
    />
  );
}
