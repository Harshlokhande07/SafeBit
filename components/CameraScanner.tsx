
import React, { useRef, useState, useCallback, useEffect } from 'react';

interface CameraScannerProps {
  onCapture: (image: string) => void;
  isProcessing: boolean;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({ onCapture, isProcessing }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
      setHasPermission(true);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setHasPermission(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        onCapture(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        onCapture(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  if (hasPermission === false) {
    return (
      <div className="bg-red-50 p-8 rounded-2xl text-center">
        <p className="text-red-600 mb-4">Camera access denied. Please allow camera permissions or upload a file.</p>
        <label className="bg-white border-2 border-dashed border-red-300 p-6 rounded-xl block cursor-pointer hover:bg-red-100 transition-colors">
          <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          <span className="text-red-500 font-medium">Click to Upload Image</span>
        </label>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-md mx-auto aspect-[3/4] bg-black rounded-3xl overflow-hidden shadow-2xl">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        className="absolute inset-0 w-full h-full object-cover"
      />
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Overlay UI */}
      <div className="absolute inset-0 pointer-events-none border-[20px] border-black/20 flex flex-col items-center justify-center">
        <div className="w-64 h-64 border-2 border-white/50 rounded-3xl" />
        <p className="text-white/80 text-sm mt-4 bg-black/40 px-3 py-1 rounded-full backdrop-blur-sm">Align food or label within the frame</p>
      </div>

      <div className="absolute bottom-8 left-0 right-0 px-8 flex justify-between items-center">
        <label className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center cursor-pointer hover:bg-white/30 transition-colors">
          <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
        </label>

        <button 
          onClick={captureImage}
          disabled={isProcessing}
          className={`w-20 h-20 rounded-full border-4 border-white flex items-center justify-center p-1 transition-transform active:scale-95 ${isProcessing ? 'opacity-50 grayscale' : ''}`}
        >
          <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
             {isProcessing && <div className="w-6 h-6 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />}
          </div>
        </button>

        <div className="w-12 h-12" /> {/* Spacer */}
      </div>
    </div>
  );
};
