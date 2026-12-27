const router = require('express').Router();
const spec = require('../docs/openapi');

// Aset Swagger UI diambil dari CDN supaya tampil normal di Vercel
const CDN = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14';

const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <title>Dokumentasi BankSampah API</title>
  <link rel="stylesheet" href="${CDN}/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="${CDN}/swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({ spec: ${JSON.stringify(spec)}, dom_id: '#swagger-ui' });
  </script>
</body>
</html>`;

router.get('/', (req, res) => res.type('html').send(html));

module.exports = router;