# Pirated69 Player & VCloud Extractor API

Pirated69 Player is a modern, responsive video player supporting MP4, WebM, and HLS streams. It also provides an API service to seamlessly extract direct stream links from vcloud.zip URLs.

## Features
- **Video Player**: Native MP4/WebM support + Advanced HLS (.m3u8), gesture-based brightness and volume controls, subtitle and audio track switching.
- **Link Extractor API**: A dedicated API to extract direct `.mkv` or `.mp4` server links from a `vcloud.zip` share URL.

---

## 🚀 API Documentation

The VCloud Extractor API allows external applications and websites to retrieve the direct video streaming URL by passing a vcloud.zip page link. It is open to Cross-Origin Resource Sharing (CORS).

### Endpoint
`ANY /api/extract`

Supported methods: `GET`, `POST`

---

### Request via GET

Provide the URL as a query parameter.

**Endpoint:**
```http
GET /api/extract?url=https://vcloud.zip/vvw6v6jsvrv3czm
```

**Example (cURL):**
```bash
curl "http://localhost:3000/api/extract?url=https://vcloud.zip/vvw6v6jsvrv3czm"
```

---

### Request via POST

Provide the URL inside a JSON body.

**Endpoint:**
```http
POST /api/extract
Content-Type: application/json
```

**Payload:**
```json
{
  "url": "https://vcloud.zip/vvw6v6jsvrv3czm"
}
```

**Example (cURL):**
```bash
curl -X POST http://localhost:3000/api/extract \
     -H "Content-Type: application/json" \
     -d '{"url":"https://vcloud.zip/vvw6v6jsvrv3czm"}'
```

### Endpoint: Direct Stream Redirect

If you want a link that directly redirects to the raw video `.mp4` file or `.m3u8` playlist in the browser, you can use the direct redirect endpoint.

**Endpoints:**
```http
GET /api/url?url=https://vcloud.zip/vvw6v6jsvrv3czm
GET /api/url/https://vcloud.zip/vvw6v6jsvrv3czm
```

This endpoint returns an `HTTP 302 Redirect` to the direct streaming file. This is useful for passing into simple `<video>` containers on other sites.

---

### Frontend Auto-Play

You can also use the player frontend to automatically load and play a vcloud link (or direct MP4/M3U8 link) by passing the `url` parameter.

**Web App URL:**
```http
GET /?url=https://vcloud.zip/vvw6v6jsvrv3czm
```

When a user visits this URL, Pirated69 Player will automatically extract the link and start playing immediately on the page.

---

### Response (Success)

Returns `200 OK` with the direct streaming link string in the `url` field.

```json
{
  "url": "https://pub-67769310809f40c4ba5a.r2.dev/dc557...312bb4d?token=...113"
}
```

### Response (Error)

Returns `400 Bad Request`, `404 Not Found`, or `500 Internal Server Error` depending on the reason.

```json
{
  "error": "URL is required"
}
```
```json
{
  "error": "Could not find any stream servers on the page."
}
```
