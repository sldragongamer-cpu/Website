# AI shopping helper setup

The helper sends chat messages to Together AI only after a visitor submits a message. The API key stays on the server.

## Local development

In PowerShell, from the project folder, set your Together AI key and start the backend:

```powershell
$env:TOGETHER_API_KEY = "your-key"
Set-Location .\unet-solutions-backend
npm start
```

Open the site at `http://localhost:5000`. If you use a separate local preview server, the helper will also try the backend on port 5000.

## Vercel

In the Vercel project, open **Settings → Environment Variables** and add `TOGETHER_API_KEY`. Optionally add `TOGETHER_CHAT_MODEL` to choose another supported chat model. Redeploy after saving the environment variables.

The API route is `/api/assistant`. Together's chat completions API is documented at https://docs.together.ai/reference/chat-completions.
