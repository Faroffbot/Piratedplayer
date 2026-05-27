import React from 'react';
import { Terminal, ArrowLeft, Code2, Link2, Download, Zap } from 'lucide-react';

export default function ApiDocs() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <header className="px-6 py-4 border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-md flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3 text-emerald-400">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
            <Terminal className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">API Documentation</h1>
        </div>
        <a 
          href="/" 
          className="flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors bg-slate-800/50 hover:bg-slate-700/50 px-4 py-2 rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Player
        </a>
      </header>
      
      <main className="max-w-4xl mx-auto p-4 md:p-8 flex flex-col gap-8 pb-20">
        <div className="space-y-4">
          <h2 className="text-3xl tracking-tight font-bold text-white">VCloud Extractor APIs</h2>
          <p className="text-slate-400 text-lg">
            Integrate direct stream links directly into your application using these API modules. Simply pass a <code>vcloud.zip</code> URL as input.
          </p>
        </div>

        <div className="space-y-6">
          {/* Plain Text Direct Link Endpoint */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl ring-1 ring-white/5">
            <div className="bg-slate-800/40 p-4 border-b border-slate-700/50 flex items-center gap-3">
               <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-md text-sm font-mono font-bold tracking-wider">GET</span>
               <code className="text-slate-200 text-sm font-mono">/api/link?url=&lt;VCLOUD_URL&gt;</code>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Link2 className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold text-slate-200 text-lg">Raw Download Link <span className="ml-2 text-xs font-normal bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/20">New</span></h3>
                  <p className="text-slate-400 text-sm mt-1">Returns the direct <code>.mp4</code> or <code>.m3u8</code> stream URL in plain text.</p>
                </div>
              </div>
              <div className="bg-black/50 p-4 rounded-xl border border-slate-800 font-mono text-sm overflow-x-auto text-slate-300">
                <p className="text-slate-500 mb-2"># Request</p>
                <p>GET /api/link?url=https://vcloud.zip/vvw6v6jsvrv3czm</p>
                <div className="my-4 border-b border-slate-800" />
                <p className="text-slate-500 mb-2"># Response (text/plain)</p>
                <p className="text-emerald-400 break-all">https://d1.streamx.example/video.mp4?token=...</p>
              </div>
            </div>
          </div>

          {/* Direct Redirect Endpoint */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl ring-1 ring-white/5">
            <div className="bg-slate-800/40 p-4 border-b border-slate-700/50 flex items-center gap-3 flex-wrap">
               <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-md text-sm font-mono font-bold tracking-wider">GET</span>
               <code className="text-slate-200 text-sm font-mono break-all">/api/url?url=&lt;VCLOUD_URL&gt;</code>
               <span className="text-slate-500 text-sm">or</span>
               <code className="text-slate-200 text-sm font-mono break-all">/api/url/&lt;VCLOUD_URL&gt;</code>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Zap className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold text-slate-200 text-lg">Direct Stream Redirect</h3>
                  <p className="text-slate-400 text-sm mt-1">Returns an HTTP 302 Redirect directly to the streaming file. Perfect for embedding directly as a <code>src</code> attribute in video tags.</p>
                </div>
              </div>
              <div className="bg-black/50 p-4 rounded-xl border border-slate-800 font-mono text-sm overflow-x-auto text-slate-300">
                <p className="text-slate-500 mb-2">&lt;!-- Example usage --&gt;</p>
                <p className="text-emerald-300">&lt;video</p>
                <p className="text-blue-300 ml-4">controls</p>
                <p className="text-blue-300 ml-4">src=<span className="text-slate-300">"https://your-domain.com/api/url/https://vcloud.zip/vvw6v6jsvrv3czm"</span></p>
                <p className="text-emerald-300">&gt;&lt;/video&gt;</p>
              </div>
            </div>
          </div>

          {/* JSON Extract Endpoint */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl ring-1 ring-white/5">
            <div className="bg-slate-800/40 p-4 border-b border-slate-700/50 flex items-center gap-3 flex-wrap">
               <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-md text-sm font-mono font-bold tracking-wider">GET / POST</span>
               <code className="text-slate-200 text-sm font-mono hidden sm:block">/api/extract</code>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Code2 className="w-5 h-5 text-fuchsia-400 mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold text-slate-200 text-lg">JSON Data Extraction</h3>
                  <p className="text-slate-400 text-sm mt-1">Programmatically extract video links structured as JSON. Ideal for frontend fetching.</p>
                </div>
              </div>
              <div className="bg-black/50 p-4 rounded-xl border border-slate-800 font-mono text-sm overflow-x-auto text-slate-300 space-y-4">
                <div>
                  <p className="text-slate-500 mb-2"># Request (GET)</p>
                  <p>GET /api/extract?url=https://vcloud.zip/vvw6v6jsvrv3czm</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-2"># Request (POST)</p>
                  <p>POST /api/extract</p>
                  <p>Content-Type: application/json</p>
                  <br />
                  <p>&#123;</p>
                  <p className="ml-4">"url": "https://vcloud.zip/vvw6v6jsvrv3czm"</p>
                  <p>&#125;</p>
                </div>
                <div className="border-b border-slate-800 pt-2" />
                <div>
                  <p className="text-slate-500 mb-2"># Response (application/json)</p>
                  <p>&#123;</p>
                  <p className="ml-4">"url": <span className="text-emerald-400">"https://d1.streamx.example/video.mp4?token=..."</span></p>
                  <p>&#125;</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
