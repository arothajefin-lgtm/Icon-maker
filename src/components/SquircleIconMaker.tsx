import React, { useRef, useState, useCallback } from 'react';
import { Upload, Download, RefreshCw } from 'lucide-react';

export default function SquircleIconMaker() {
  const [zoom, setZoom] = useState(1);
  const [image, setImage] = useState<string | null>(null);
  const [processed, setProcessed] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const originalImageRef = useRef<HTMLImageElement | null>(null);

  const processImage = useCallback((img: HTMLImageElement, currentZoom: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const size = Math.min(img.width, img.height);
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 512, 512);

    // Draw image with zoom
    const scale = (512 / size) * currentZoom;
    const imgWidth = img.width * scale;
    const imgHeight = img.height * scale;
    const xOffset = (imgWidth - 512) / 2;
    const yOffset = (imgHeight - 512) / 2;
    ctx.drawImage(img, -xOffset, -yOffset, imgWidth, imgHeight);

    // Mask with squircle
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = '#000';
    
    const s = 512;
    const r = 150; // Corner radius
    
    ctx.beginPath();
    ctx.moveTo(s / 2, 0);
    ctx.lineTo(s - r, 0);
    ctx.arc(s - r, r, r, -Math.PI / 2, 0);
    ctx.lineTo(s, s - r);
    ctx.arc(s - r, s - r, r, 0, Math.PI / 2);
    ctx.lineTo(r, s);
    ctx.arc(r, s - r, r, Math.PI / 2, Math.PI);
    ctx.lineTo(0, r);
    ctx.arc(r, r, r, Math.PI, -Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    setProcessed(canvas.toDataURL('image/png'));
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          originalImageRef.current = img;
          setZoom(1);
          processImage(img, 1);
        };
        img.src = e.target?.result as string;
        setImage(e.target?.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleZoomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newZoom = parseFloat(e.target.value);
    setZoom(newZoom);
    if (originalImageRef.current) {
      processImage(originalImageRef.current, newZoom);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4 font-sans">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 tracking-tight">Squircle Icon Maker</h1>
      
      <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 flex flex-col items-center gap-6 w-full max-w-sm">
        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
        
        {!image ? (
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center gap-4 w-full h-64 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 transition-colors"
          >
            <Upload size={48} className="text-gray-400" />
            <span className="text-gray-600 font-medium">Upload Image</span>
          </button>
        ) : (
          <div className="flex flex-col gap-4 w-full items-center">
            <img src={processed || image} alt="Result" className="w-64 h-64 rounded-3xl shadow-lg" />
            
            <div className="flex flex-col gap-2 w-full">
              <label className="text-sm text-gray-500">Zoom: {zoom.toFixed(1)}x</label>
              <input 
                type="range" 
                min="0.5" 
                max="3" 
                step="0.1" 
                value={zoom} 
                onChange={handleZoomChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="flex gap-2 w-full">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 bg-gray-100 py-3 rounded-lg font-semibold hover:bg-gray-200"
              >
                <RefreshCw size={20} /> Change
              </button>
              <a 
                href={processed || '#'} 
                download="squircle-icon.png"
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
              >
                <Download size={20} /> Download
              </a>
            </div>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
      <p className="text-gray-500 text-sm mt-8 max-w-xs text-center">
        Transform your images into stylish squircle icons instantly.
      </p>
    </div>
  );
}
