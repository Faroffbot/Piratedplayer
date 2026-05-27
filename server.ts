import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Extract logic
  async function extractVcloudUrl(url: string) {
    // Step 1: fetch initial page
    const response1 = await fetch(url, {
      headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36"
      }
    });
    if (!response1.ok) {
        throw new Error(`Failed to fetch initial vcloud page: ${response1.statusText}`);
    }
    const text1 = await response1.text();

    const tokenMatch = text1.match(/var\s+url\s*=\s*'([^']+)'/);
    if (!tokenMatch) throw new Error("Could not find token URL in vcloud page");
    
    let tokenUrl = tokenMatch[1];
    if (!tokenUrl.startsWith('http')) {
      tokenUrl = new URL(tokenUrl, url).toString();
    }

    // Step 2: fetch token page
    const response2 = await fetch(tokenUrl, {
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36"
        }
    });
    if (!response2.ok) {
        throw new Error(`Failed to fetch token page: ${response2.statusText}`);
    }
    const text2 = await response2.text();

    // Look for the fsl button
    const fslMatch = text2.match(/href="([^"]+)"[^>]*id="fsl"/i);
    if (fslMatch) {
       let dlUrl = fslMatch[1];
       dlUrl += '1' + new Date().getMinutes();
       return dlUrl;
    }
    
    // Fallback: look for other direct server links
    const otherMatch = text2.match(/href="([^"]+)"[^>]*>.*?Download \[Server.*\]/i);
    if (otherMatch) {
        return otherMatch[1];
    }
    
    throw new Error("Could not find any stream servers on the page.");
  }

  // API route for extracting vcloud link (supports GET and POST)
  app.all("/api/extract", async (req, res) => {
    try {
      const url = req.method === 'GET' ? req.query.url : req.body.url;
      if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: "URL is required" });
      }

      const dlUrl = await extractVcloudUrl(url);
      return res.json({ url: dlUrl });
    } catch (error: any) {
      console.error(error);
      return res.status(error.message?.includes("Could not find any stream servers") ? 404 : 500)
                .json({ error: error.message || "Failed to extract URL" });
    }
  });

  // Direct redirect API endpoint
  app.get(["/api/url", "/api/url/*"], async (req, res) => {
    try {
      let url = req.query.url as string;
      if (!url && req.params[0]) {
         url = req.params[0];
      }
      
      if (!url || typeof url !== 'string') {
        return res.status(400).send("URL parameter or path is required (e.g. /api/url?url=... or /api/url/https://...)");
      }

      const dlUrl = await extractVcloudUrl(url);
      return res.redirect(dlUrl);
    } catch (error: any) {
      console.error(error);
      return res.status(500).send(error.message || "Failed to extract URL");
    }
  });

  // Plain text API endpoint for raw link
  app.get("/api/link", async (req, res) => {
    try {
      const url = req.query.url as string;
      if (!url || typeof url !== 'string') {
        return res.status(400).send("URL parameter is required (e.g. /api/link?url=...)");
      }

      const dlUrl = await extractVcloudUrl(url);
      return res.type('text/plain').send(dlUrl);
    } catch (error: any) {
      console.error(error);
      return res.status(error.message?.includes("Could not find any stream servers") ? 404 : 500)
                .send(error.message || "Failed to extract URL");
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
