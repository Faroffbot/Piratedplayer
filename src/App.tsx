/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import VideoPlayer from './components/VideoPlayer';
import { Film, Play, Volume2, Sun, Subtitles, Loader2, Link2, Download, Globe, Bell } from 'lucide-react';

export default function App() {
  const [videoUrl, setVideoUrl] = useState('');
  const [inputUrl, setInputUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mainWebsiteUrl = import.meta.env.VITE_MAIN_WEBSITE_URL;
  const mainWebsiteText = import.meta.env.VITE_MAIN_WEBSITE_TEXT || "Main Website";
  const notificationText = import.meta.env.VITE_NOTIFICATION_TEXT;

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
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-emerald-400">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
              <Film className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white hidden sm:block">Pirated69 Player</h1>
          </div>
          <div className="h-6 w-px bg-slate-700 hidden sm:block" />
          <a href="/docs" className="text-sm font-medium text-slate-400 hover:text-emerald-400 transition-colors">API Docs</a>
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
        {notificationText && (
          <div className="w-full bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 flex items-start gap-4 text-blue-200">
            <Bell className="w-6 h-6 shrink-0 mt-0.5 text-blue-400" />
            <div>
              <h3 className="font-semibold text-blue-300 mb-1">Notice</h3>
              <p className="text-sm opacity-90 leading-relaxed">{notificationText}</p>
            </div>
          </div>
        )}

        {error && (
            <div className="w-full bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm mb-4">
               {error}
            </div>
        )}
        
        {videoUrl ? (
          <div className="w-full bg-black rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10 relative flex flex-col">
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

        {videoUrl && (
          <div className="w-full flex flex-col items-center gap-4 mt-2">
             <a 
               href={videoUrl}
               target="_blank"
               rel="noopener noreferrer"
               download
               className="group relative w-full md:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 font-bold text-white transition-all duration-300 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:scale-[1.02] active:scale-[0.98] shadow-xl"
             >
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-600 opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
                <div className="absolute -inset-[2px] bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-600 rounded-2xl opacity-40 group-hover:opacity-100 transition-opacity duration-500 blur-md -z-10 animate-pulse" />
                <Download className="w-6 h-6 relative z-10" />
                <span className="relative z-10 text-lg">Download Stream</span>
             </a>
             
             {mainWebsiteUrl && (
               <a
                 href={mainWebsiteUrl}
                 target="_blank"
                 rel="noopener noreferrer"
                 className="group relative w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold text-slate-300 transition-all duration-300 bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 rounded-xl hover:scale-[1.02] active:scale-[0.98]"
               >
                  <Globe className="w-5 h-5 text-emerald-400 group-hover:text-emerald-300 transition-colors" />
                  <span>{mainWebsiteText}</span>
               </a>
             )}
          </div>
        )}
      </main>
    </div>
  );
}
