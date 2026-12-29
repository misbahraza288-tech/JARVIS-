import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, CheckCircle2, Mic, MicOff, ShieldCheck } from 'lucide-react';

const PresenceLive: React.FC = () => {
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [error, setError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => () => streamRef.current?.getTracks().forEach(track => track.stop()), []);

  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOn]);

  const updateDevices = async (nextCamera: boolean, nextMic: boolean) => {
    setError('');
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setCameraOn(false);
    setMicOn(false);
    if (!nextCamera && !nextMic) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: nextCamera, audio: nextMic });
      streamRef.current = stream;
      if (videoRef.current && nextCamera) videoRef.current.srcObject = stream;
      setCameraOn(nextCamera);
      setMicOn(nextMic);
    } catch {
      setError('Permission was denied or the selected device is unavailable. Check browser permissions and try again.');
    }
  };

  return <section className="mx-auto max-w-[1000px] space-y-7">
    <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8c98a9]">Local device permissions</p><h2 className="mt-2 font-['Manrope'] text-2xl font-bold tracking-[-0.05em] text-[#1b2b43] md:text-3xl">Presence live</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#8490a1]">Check your camera and microphone before a call. The preview stays in this browser tab and is not sent to an AI service.</p></div>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
      <div className="overflow-hidden rounded-[24px] border border-[#e5eaf0] bg-white p-3 shadow-[0_10px_32px_rgba(31,48,73,0.045)]">
        <div className="relative grid aspect-video place-items-center overflow-hidden rounded-[17px] bg-[#edf1f5]">
          {cameraOn ? <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" /> : <div className="text-center text-[#98a4b3]"><CameraOff className="mx-auto mb-2" size={28} /><p className="text-xs">Camera preview is off</p></div>}
          {cameraOn && <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold text-[#47617f]"><span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#58a887]" /> Local preview</span>}
        </div>
        <div className="flex flex-wrap gap-2 p-3">
          <button onClick={() => void updateDevices(!cameraOn, micOn)} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${cameraOn ? 'bg-[#edf2f8] text-[#385b82]' : 'bg-[#203a5d] text-white'}`}>{cameraOn ? <CameraOff size={15} /> : <Camera size={15} />}{cameraOn ? 'Turn camera off' : 'Enable camera'}</button>
          <button onClick={() => void updateDevices(cameraOn, !micOn)} className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${micOn ? 'border-[#cfe3d8] bg-[#f0f8f3] text-[#4d8b68]' : 'border-[#e2e8ef] bg-white text-[#52647b]'}`}>{micOn ? <MicOff size={15} /> : <Mic size={15} />}{micOn ? 'Turn mic off' : 'Enable microphone'}</button>
        </div>
      </div>
      <div className="rounded-[24px] border border-[#e5eaf0] bg-white p-5 shadow-[0_10px_32px_rgba(31,48,73,0.045)]">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#34465e]"><ShieldCheck size={18} className="text-[#648c7a]" /> Privacy and device status</div>
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between rounded-xl bg-[#f8fafb] px-3 py-3 text-xs"><span className="text-[#718096]">Camera</span><span className="flex items-center gap-1.5 font-semibold text-[#53647b]">{cameraOn ? <CheckCircle2 size={14} className="text-[#579675}" /> : null}{cameraOn ? 'Active locally' : 'Off'}</span></div>
          <div className="flex items-center justify-between rounded-xl bg-[#f8fafb] px-3 py-3 text-xs"><span className="text-[#718096]">Microphone</span><span className="flex items-center gap-1.5 font-semibold text-[#53647b]">{micOn ? <CheckCircle2 size={14} className="text-[#579675]" /> : null}{micOn ? 'Permission active' : 'Off'}</span></div>
          <div className="rounded-xl border border-[#e8edf2] p-3 text-xs leading-5 text-[#7f8b9b]">This is a device preview and permission check only. Gemini Live voice conversation is not connected in this version.</div>
          {error && <p role="alert" className="rounded-xl border border-[#f0d9d5] bg-[#fff8f6] p-3 text-xs leading-5 text-[#a14e42]">{error}</p>}
        </div>
      </div>
    </div>
  </section>;
};

export default PresenceLive;
