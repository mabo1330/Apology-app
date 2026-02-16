import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Heart, Mic, RefreshCw, ChevronDown, Check } from 'lucide-react';

export default function App() {
  const [reason, setReason] = useState('');
  const [intensity, setIntensity] = useState(50);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);

  const synth = useRef(window.speechSynthesis);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = synth.current.getVoices();
      const jaVoices = availableVoices.filter(v => v.lang.includes('ja'));
      setVoices(jaVoices.length > 0 ? jaVoices : availableVoices);
      if (jaVoices.length > 0 && !selectedVoice) {
        setSelectedVoice(jaVoices[0]);
      }
    };
    loadVoices();
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, [selectedVoice]);

  const getApologyPhrase = () => {
    if (intensity < 20) return "ごめんね。";
    if (intensity < 40) return "本当にごめん。";
    if (intensity < 60) return "ごめんなさい。反省しています。";
    if (intensity < 80) return "本当に申し訳ありませんでした。";
    return "心より深くお詫び申し上げます。もう二度としません。";
  };

  const getFullText = () => {
    const mainPhrase = getApologyPhrase();
    if (!reason) return mainPhrase;
    return `${reason}、${mainPhrase}`;
  };

  const handleSpeak = () => {
    if (synth.current.speaking) synth.current.cancel();
    const text = getFullText();
    const utterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) utterance.voice = selectedVoice;
    
    const normalizedIntensity = intensity / 100;
    utterance.rate = 1.1 - (normalizedIntensity * 0.4); 
    utterance.pitch = 1.1 - (normalizedIntensity * 0.3);
    
    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    synth.current.speak(utterance);
  };

  const getThemeColor = () => {
    if (intensity < 40) return 'bg-sky-500';
    if (intensity < 70) return 'bg-indigo-600';
    return 'bg-slate-900';
  };

  const reasonPresets = [
    "勝手なことをして",
    "言われたことを守らなくて",
    "ひどい態度を取って",
    "言いすぎて"
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-md mb-8 flex flex-col items-center">
        <div className={`transition-all duration-700 w-24 h-24 rounded-full flex items-center justify-center shadow-xl mb-6 ${getThemeColor()}`}>
          {isPlaying ? <Volume2 className="w-10 h-10 text-white animate-pulse" /> : <Heart className="w-10 h-10 text-white" />}
        </div>
        <h1 className="text-2xl font-light tracking-widest text-slate-900 uppercase">Sincerity</h1>
        <p className="text-xs text-slate-400 mt-1 tracking-wider">APOLOGY GENERATOR</p>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 space-y-8">
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Reason (理由)</label>
            <div className="flex flex-wrap gap-2">
              {reasonPresets.map((r) => (
                <button key={r} onClick={() => setReason(r)} className={`px-3 py-1.5 text-sm rounded-full transition-all border ${reason === r ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200'}`}>{r}</button>
              ))}
            </div>
            <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="その他の理由を入力..." className="w-full mt-2 p-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none text-sm" />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Depth (誠意レベル)</label>
              <span className="text-xs font-mono text-slate-500">{intensity}%</span>
            </div>
            <input type="range" min="0" max="100" value={intensity} onChange={(e) => setIntensity(Number(e.target.value))} className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-800" />
            <div className="text-center h-6">
              <span className={`text-sm font-medium ${intensity > 70 ? 'text-red-500' : 'text-slate-600'}`}>
                {intensity < 20 ? "Light" : intensity < 60 ? "Sincere" : intensity < 80 ? "Deep" : "Critical"}
              </span>
            </div>
          </div>

          <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 min-h-[100px] flex items-center justify-center text-center">
            <p className="text-lg font-serif text-slate-700 leading-relaxed">"{getFullText()}"</p>
          </div>

          <button onClick={handleSpeak} disabled={isPlaying} className={`w-full py-4 rounded-xl text-white font-medium shadow-lg transition-all flex items-center justify-center gap-2 ${getThemeColor()}`}>
            {isPlaying ? <><RefreshCw className="w-5 h-5 animate-spin" /> 謝罪中...</> : <><Mic className="w-5 h-5" /> 謝罪する (Voice)</>}
          </button>
        </div>

        <div className="bg-slate-50 p-4 border-t border-slate-100">
          <button onClick={() => setShowVoiceSettings(!showVoiceSettings)} className="flex items-center gap-2 text-xs text-slate-500 mx-auto">
            <span>音声設定</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${showVoiceSettings ? 'rotate-180' : ''}`} />
          </button>
          {showVoiceSettings && (
            <div className="mt-4 space-y-2">
              {voices.map(v => (
                <button key={v.name} onClick={() => setSelectedVoice(v)} className={`w-full text-left px-3 py-2 text-xs rounded-md flex justify-between items-center ${selectedVoice?.name === v.name ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>
                  <span className="truncate">{v.name}</span>
                  {selectedVoice?.name === v.name && <Check className="w-3 h-3" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="mt-12 text-center opacity-40">
        <p className="text-[10px] text-slate-500 font-mono">※ 誠意を行動で示すことをお勧めします。</p>
      </div>
    </div>
  );
}
