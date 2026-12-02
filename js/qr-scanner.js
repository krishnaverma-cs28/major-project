/**
 * AgriTrace 360 - L1 Presentation: QR Scanner (qr-scanner.js)
 *
 * Layered Architecture Mapping (Fig. 1):
 * - Receives R1: QR tag scan (webcam camera stream, uploaded QR image, or simulated pack QR tag scan)
 * - Emits   R2: Decoded batch ID to L2 Application Logic Controller (app.js)
 */

class AgriQRScanner {
  constructor(options = {}) {
    this.videoElement = options.videoElement || null;
    this.canvasElement = options.canvasElement || null;
    this.onScanSuccess = options.onScanSuccess || null;
    this.stream = null;
    this.scanning = false;
    this.animationFrameId = null;
    this.audioContext = null;
  }

  /**
   * R2: Extracts clean Batch ID from raw QR tag payloads
   * Supports verification URLs (?batch=AGRI-...), JSON payloads, or plain Batch IDs.
   */
  decodeBatchId(rawCode) {
    if (!rawCode || typeof rawCode !== "string") return "";
    const trimmed = rawCode.trim();

    if (trimmed.includes("batch=")) {
      const match = trimmed.match(/batch=([A-Z0-9-]+)/i);
      if (match && match[1]) {
        return match[1].toUpperCase();
      }
    }

    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      try {
        const obj = JSON.parse(trimmed);
        const candidate = obj.batchId || obj.id || obj.qrPayload;
        if (candidate) return String(candidate).trim().toUpperCase();
      } catch (e) {
        // Fall through to raw string
      }
    }

    return trimmed.toUpperCase();
  }

  // Audio synthesizer for crystal-clear tactile confirmation
  playScanBeep() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!this.audioContext) {
        this.audioContext = new AudioContext();
      }
      if (this.audioContext.state === "suspended") {
        this.audioContext.resume();
      }
      const now = this.audioContext.currentTime;
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1480, now + 0.08);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch (e) {
      console.warn("Audio chime unsupported or blocked:", e);
    }
  }

  // Play pleasant mechanical ledger block confirmation chord
  playBlockConfirmationSound() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!this.audioContext) {
        this.audioContext = new AudioContext();
      }
      if (this.audioContext.state === "suspended") {
        this.audioContext.resume();
      }
      const now = this.audioContext.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        gain.gain.setValueAtTime(0.12, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        osc.start(now + idx * 0.04);
        osc.stop(now + 0.35);
      });
    } catch (e) {
      console.warn("Audio block sound blocked:", e);
    }
  }

  // R1: Start webcam video scanner
  async startCamera(videoElement, canvasElement) {
    this.videoElement = videoElement;
    this.canvasElement = canvasElement;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("Camera API not supported in this browser. Please use the simulated scanner or upload a QR image.");
    }

    try {
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 640 }, height: { ideal: 480 } }
        });
      } catch (constraintErr) {
        this.stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      this.videoElement.srcObject = this.stream;
      this.videoElement.muted = true;
      this.videoElement.setAttribute("muted", "true");
      this.videoElement.setAttribute("playsinline", "true");
      await this.videoElement.play();
      this.scanning = true;
      this.requestFrameLoop();
      return true;
    } catch (err) {
      console.error("Camera access failed:", err);
      throw err;
    }
  }

  // Continuous frame loop analyzing camera video frames with jsQR
  requestFrameLoop() {
    if (!this.scanning) return;

    if (this.videoElement && this.videoElement.readyState >= this.videoElement.HAVE_CURRENT_DATA && this.videoElement.videoWidth > 0) {
      const canvas = this.canvasElement || (this._frameCanvas = this._frameCanvas || document.createElement("canvas"));
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      canvas.width = this.videoElement.videoWidth;
      canvas.height = this.videoElement.videoHeight;
      ctx.drawImage(this.videoElement, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      if (window.jsQR) {
        const code = window.jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "attemptBoth"
        });

        if (code && code.data) {
          const decodedBatchId = this.decodeBatchId(code.data);
          this.playScanBeep();
          this.stopCamera();
          if (this.onScanSuccess) {
            this.onScanSuccess(decodedBatchId, code.data.trim());
          }
          return;
        }
      }
    }

    this.animationFrameId = requestAnimationFrame(() => this.requestFrameLoop());
  }

  // Stop camera stream cleanly
  stopCamera() {
    this.scanning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }
  }

  // Helper: run jsQR on canvas with white background and optional quiet-zone padding
  _tryDecodeImageOnCanvas(img, targetWidth, targetHeight, paddingPx, crisp = false) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    canvas.width = targetWidth + paddingPx * 2;
    canvas.height = targetHeight + paddingPx * 2;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (crisp) {
      ctx.imageSmoothingEnabled = false;
    }
    ctx.drawImage(img, paddingPx, paddingPx, targetWidth, targetHeight);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    if (!window.jsQR) return null;
    return window.jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: "attemptBoth"
    });
  }

  // R1 -> R2: Decode QR code from an uploaded image file (PNG, JPG, WebP, SVG)
  decodeImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const img = new Image();
        img.onload = async () => {
          const w = img.width || 1;
          const h = img.height || 1;
          const maxDim = 1200;
          const scale = Math.min(1, maxDim / Math.max(w, h));
          const scaledW = Math.max(1, Math.round(w * scale));
          const scaledH = Math.max(1, Math.round(h * scale));

          // Attempt 1: scaled + white quiet zone padding
          let code = this._tryDecodeImageOnCanvas(img, scaledW, scaledH, 28, false);
          // Attempt 2: unpadded with white background (exact native size)
          if (!code) {
            code = this._tryDecodeImageOnCanvas(img, w, h, 0, false);
          }
          // Attempt 3: nearest-neighbor 3x upscale for tiny QR thumbnails (< 240px)
          if (!code && Math.max(w, h) < 240) {
            code = this._tryDecodeImageOnCanvas(img, w * 3, h * 3, 24, true);
          }
          // Attempt 4: fast native BarcodeDetector (bounded to 400ms so headless never hangs)
          if (!code && typeof window.BarcodeDetector === "function") {
            try {
              const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
              const results = await Promise.race([
                detector.detect(img),
                new Promise((res) => setTimeout(() => res(null), 400))
              ]);
              if (results && results[0] && results[0].rawValue) {
                code = { data: results[0].rawValue };
              }
            } catch (bdErr) {}
          }

          if (code && code.data) {
            this.playScanBeep();
            resolve(this.decodeBatchId(code.data));
            return;
          }
          reject(new Error("No QR code detected in this image. Make sure the QR code is clear and well-lit."));
        };
        img.onerror = () => reject(new Error("Failed to load image file."));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error("Could not read uploaded file."));
      reader.readAsDataURL(file);
    });
  }

  // R1 -> R2: Simulate an optical scan of a pack QR tag
  simulateScan(batchIdOrPayload, onComplete) {
    const decodedBatchId = this.decodeBatchId(batchIdOrPayload);
    this.playScanBeep();
    if (onComplete) {
      setTimeout(() => {
        onComplete(decodedBatchId);
      }, 280);
    } else if (this.onScanSuccess) {
      setTimeout(() => {
        this.onScanSuccess(decodedBatchId, batchIdOrPayload);
      }, 280);
    }
  }
}

window.AgriQRScanner = AgriQRScanner;
