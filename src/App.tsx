/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import VideoPlayer from './components/VideoPlayer';
import { Film, Play, Volume2, Sun, Subtitles, Loader2, Link2 } from 'lucide-react';

export default function App() {
  const [videoUrl, setVideoUrl] = useState('');
  const [inputUrl, setInputUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const extractVcloud = async (vcloudUrl: string) => {
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: vcloudUrl })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to extract URL");
      }
      return data.url;
    } catch (e: any) {
      throw e;
    }
  };

  const processUrl = async (urlToProcess: string) => {
    if (!urlToProcess.trim()) return;
    
    setError(null);
    if (urlToProcess.includes('vcloud.zip')) {
        setLoading(true);
        try {
            const finalUrl = await extractVcloud(urlToProcess.trim());
            console.log("Extracted URL:", finalUrl);
            setVideoUrl(finalUrl);
        } catch (err: any) {
             setError(err.message || 'Failed to extract video url from vcloud.zip');
        } finally {
            setLoading(false);
        }
    } else {
        setVideoUrl(urlToProcess);
    }
  };

  const handleLoad = async (e: React.FormEvent) => {
    e.preventDefault();
    await processUrl(inputUrl);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlParam = params.get('url');
    if (urlParam) {
      setInputUrl(urlParam);
      processUrl(urlParam);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <header className="px-6 py-4 border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-md flex flex-col md:flex-row items-center gap-4 justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3 text-emerald-400">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
            <Film className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">Pirated69 Player</h1>
        </div>
        <form onSubmit={handleLoad} className="flex flex-col md:flex-row gap-2 max-w-2xl w-full">
          <div className="relative flex-1">
             <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Link2 className="w-4 h-4 text-slate-400" />
             </div>
             <input
               type="url"
               className="w-full bg-slate-900 border border-slate-700/80 rounded-full pl-10 pr-5 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-slate-200 placeholder:text-slate-500 shadow-inner"
               placeholder="Paste video or vcloud.zip URL..."
               value={inputUrl}
               onChange={(e) => setInputUrl(e.target.value)}
             />
          </div>
          <button 
             type="submit" 
             disabled={loading}
             className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-6 py-2.5 rounded-full text-sm transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />} 
            {loading ? 'Extracting...' : 'Play'}
          </button>
        </form>
      </header>
      
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 flex flex-col items-center justify-center gap-6">
        {error && (
            <div className="w-full bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm mb-4">
               {error}
            </div>
        )}
        
        {videoUrl ? (
          <div className="w-full aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10 relative">
            <VideoPlayer key={videoUrl} src={videoUrl} />
          </div>
        ) : (
          <div className="w-full aspect-video bg-slate-900/40 border border-dashed border-slate-700/50 rounded-3xl flex flex-col items-center justify-center text-slate-400 p-4 md:p-8 text-center shadow-2xl ring-1 ring-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-blue-500/5 pointer-events-none" />
            <div className="w-16 h-16 md:w-24 md:h-24 rounded-2xl md:rounded-[2rem] bg-slate-800/80 flex items-center justify-center mb-4 md:mb-6 text-slate-300 shadow-xl border border-slate-700/50 relative">
               <div className="absolute inset-0 bg-emerald-500/10 rounded-2xl md:rounded-[2rem] blur-xl" />
               <Film className="w-8 h-8 md:w-10 md:h-10 relative z-10" />
            </div>
            <h2 className="text-xl md:text-3xl font-bold text-slate-100 mb-2 md:mb-4 tracking-tight">Ready to play your media</h2>
            <p className="max-w-lg text-slate-400 mb-4 md:mb-8 text-sm md:text-base leading-relaxed">
              Paste a direct video link (MP4, WebM, M3U8) or a <span className="text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded">vcloud.zip</span> URL into the top bar to extract and stream instantly.
            </p>
          </div>
        )}

        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 text-slate-400 text-sm">
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex items-start gap-4">
             <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
               <Sun className="w-5 h-5 text-blue-400" />
             </div>
             <div>
               <h3 className="text-slate-200 font-semibold mb-1">Brightness Control</h3>
               <p>Drag up or down on the <strong className="text-slate-300">left half</strong> of the player to adjust the screen brightness smoothly.</p>
             </div>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex items-start gap-4">
             <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
               <Volume2 className="w-5 h-5 text-emerald-400" />
             </div>
             <div>
               <h3 className="text-slate-200 font-semibold mb-1">Volume Control</h3>
               <p>Drag up or down on the <strong className="text-slate-300">right half</strong> of the player to adjust the volume precisely.</p>
             </div>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex items-start gap-4">
             <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center shrink-0">
               <Subtitles className="w-5 h-5 text-amber-400" />
             </div>
             <div>
               <h3 className="text-slate-200 font-semibold mb-1">Format Support</h3>
               <p>Supports MP4, WebM natively, advanced HLS (.m3u8) streams, and auto-extraction from vcloud.zip URLs. Supports custom VTT/SRT subtitles.</p>
             </div>
          </div>
        </div>
      </main>
    </div>
  );
}
