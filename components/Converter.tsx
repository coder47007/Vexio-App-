import React, { useState, useRef } from 'react';
import { Upload, FileAudio, CheckCircle, RefreshCcw, Download } from 'lucide-react';

export const Converter: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      // Basic check for video type
      if (selectedFile.type.startsWith('video/') || selectedFile.type.startsWith('audio/')) {
        setFile(selectedFile);
        setDownloadUrl(null);
        setError(null);
        setProgress(0);
      } else {
        setError('Please select a valid video or audio file.');
      }
    }
  };

  const convertToWav = async () => {
    if (!file) return;
    
    setIsConverting(true);
    setProgress(10);
    setError(null);

    try {
      // 1. Read File
      const arrayBuffer = await file.arrayBuffer();
      setProgress(30);

      // 2. Decode Audio
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      setProgress(60);

      // 3. Encode to WAV (Simple helper)
      const wavBuffer = audioBufferToWav(audioBuffer);
      setProgress(90);

      // 4. Create Blob
      const blob = new Blob([wavBuffer], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setProgress(100);
      
    } catch (err) {
      console.error(err);
      setError('Conversion failed. The file format might not be supported by this browser.');
    } finally {
      setIsConverting(false);
    }
  };

  // Helper to write WAV headers
  const audioBufferToWav = (buffer: AudioBuffer) => {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const format = 1; // PCM
    const bitDepth = 16;
    
    let result;
    if (numChannels === 2) {
        result = interleave(buffer.getChannelData(0), buffer.getChannelData(1));
    } else {
        result = buffer.getChannelData(0);
    }

    return encodeWAV(result, format, sampleRate, numChannels, bitDepth);
  };

  const interleave = (inputL: Float32Array, inputR: Float32Array) => {
    const length = inputL.length + inputR.length;
    const result = new Float32Array(length);
    let index = 0;
    let inputIndex = 0;
    while (index < length) {
      result[index++] = inputL[inputIndex];
      result[index++] = inputR[inputIndex];
      inputIndex++;
    }
    return result;
  };

  const encodeWAV = (samples: Float32Array, format: number, sampleRate: number, numChannels: number, bitDepth: number) => {
    const bytesPerSample = bitDepth / 8;
    const blockAlign = numChannels * bytesPerSample;
    const buffer = new ArrayBuffer(44 + samples.length * bytesPerSample);
    const view = new DataView(buffer);

    /* RIFF identifier */
    writeString(view, 0, 'RIFF');
    /* RIFF chunk length */
    view.setUint32(4, 36 + samples.length * bytesPerSample, true);
    /* RIFF type */
    writeString(view, 8, 'WAVE');
    /* format chunk identifier */
    writeString(view, 12, 'fmt ');
    /* format chunk length */
    view.setUint32(16, 16, true);
    /* sample format (raw) */
    view.setUint16(20, format, true);
    /* channel count */
    view.setUint16(22, numChannels, true);
    /* sample rate */
    view.setUint32(24, sampleRate, true);
    /* byte rate (sample rate * block align) */
    view.setUint32(28, sampleRate * blockAlign, true);
    /* block align (channel count * bytes per sample) */
    view.setUint16(32, blockAlign, true);
    /* bits per sample */
    view.setUint16(34, bitDepth, true);
    /* data chunk identifier */
    writeString(view, 36, 'data');
    /* data chunk length */
    view.setUint32(40, samples.length * bytesPerSample, true);

    if (format === 1) { // Float to 16-bit PCM
      floatTo16BitPCM(view, 44, samples);
    } else {
      writeFloat32(view, 44, samples);
    }

    return view;
  };

  const writeString = (view: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  const floatTo16BitPCM = (output: DataView, offset: number, input: Float32Array) => {
    for (let i = 0; i < input.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, input[i]));
      output.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
  };

  const writeFloat32 = (output: DataView, offset: number, input: Float32Array) => {
    for (let i = 0; i < input.length; i++, offset += 4) {
      output.setFloat32(offset, input[i], true);
    }
  };

  return (
    <div className="max-w-3xl mx-auto pt-10 px-4">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold mb-4 text-white">Video to Audio Converter</h2>
        <p className="text-neutral-400">Extract high-quality audio from your video files instantly.</p>
      </div>

      <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center">
         
         {!file ? (
            <div 
               className="border-2 border-dashed border-neutral-700 rounded-xl w-full h-64 flex flex-col items-center justify-center cursor-pointer hover:border-red-500 hover:bg-white/5 transition group"
               onClick={() => fileRef.current?.click()}
            >
               <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center mb-4 group-hover:bg-red-900/50 transition">
                  <Upload size={32} className="text-neutral-400 group-hover:text-red-400" />
               </div>
               <p className="text-lg font-medium mb-1">Click to Upload Video</p>
               <p className="text-xs text-neutral-500">Supports MP4, MOV, MKV, etc.</p>
            </div>
         ) : (
            <div className="w-full">
               <div className="flex items-center gap-4 bg-black/40 p-4 rounded-lg border border-white/5 mb-6">
                  <div className="w-12 h-12 bg-red-900/20 rounded flex items-center justify-center">
                     <FileAudio size={24} className="text-red-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                     <p className="font-bold text-white truncate">{file.name}</p>
                     <p className="text-xs text-neutral-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  {!isConverting && !downloadUrl && (
                     <button onClick={() => setFile(null)} className="text-neutral-500 hover:text-white">Change</button>
                  )}
               </div>

               {error && (
                  <div className="bg-red-900/20 text-red-400 p-4 rounded-lg mb-6 text-sm">
                     {error}
                  </div>
               )}

               {!downloadUrl ? (
                   <button 
                     onClick={convertToWav}
                     disabled={isConverting}
                     className="w-full py-4 bg-red-600 hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-bold text-white flex items-center justify-center gap-2 transition"
                   >
                     {isConverting ? (
                        <>
                           <RefreshCcw size={20} className="animate-spin" />
                           <span>Converting ({progress}%)...</span>
                        </>
                     ) : (
                        <>
                           <RefreshCcw size={20} />
                           <span>Convert to WAV (Audio)</span>
                        </>
                     )}
                   </button>
               ) : (
                   <div className="text-center animate-in fade-in slide-in-from-bottom-4">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500 rounded-full mb-4 shadow-lg shadow-green-900/20">
                         <CheckCircle size={32} className="text-black" />
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-2">Conversion Complete!</h3>
                      <p className="text-neutral-400 mb-6">Your audio file is ready.</p>
                      
                      <div className="flex gap-4">
                         <a 
                           href={downloadUrl} 
                           download={`${file.name.split('.')[0]}.wav`}
                           className="flex-1 py-4 bg-white text-black font-bold rounded-lg hover:bg-neutral-200 transition flex items-center justify-center gap-2"
                         >
                            <Download size={20} />
                            Download Audio
                         </a>
                         <button 
                           onClick={() => { setFile(null); setDownloadUrl(null); }}
                           className="px-6 py-4 bg-neutral-800 text-white font-bold rounded-lg hover:bg-neutral-700 transition"
                         >
                            New
                         </button>
                      </div>
                   </div>
               )}
            </div>
         )}
         
         <input 
            type="file" 
            ref={fileRef} 
            className="hidden" 
            accept="video/*,audio/*"
            onChange={handleFileSelect} 
         />
      </div>
    </div>
  );
};