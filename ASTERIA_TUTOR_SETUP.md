# ASTERIA remote tutor setup

The Learning Intelligence workspace works locally without an AI service. When the remote tutor is connected, it can also generate personalised learning pathways with lesson content and embedded knowledge checks. To enable generative tutoring, deploy this separate Cloudflare Worker. It is intentionally independent of the AERIS Worker and keeps the model binding and access secret on the server.

## Deploy

1. Install Wrangler locally or run it with `npx wrangler`.
2. From the repository root, authenticate with the Cloudflare account that will host the Worker:
   `npx wrangler login`
3. Set a long, random access token as a Worker secret:
   `npx wrangler secret put ASTERIA_ACCESS_TOKEN --config wrangler.asteria-tutor.jsonc`
4. Deploy:
   `npx wrangler deploy --config wrangler.asteria-tutor.jsonc`
5. Copy the deployed Worker URL. In ASTERIA, open **Learning Intelligence → Tutor Studio → settings**, paste the Worker URL, enter the same access token for this browser session, and test the connection.

## Security and privacy

- The model provider binding is server-side; no provider API key is committed or sent to the browser.
- The browser sends the Worker access token as a Bearer header. ASTERIA holds it in component memory only; reloading the page clears it. It is still a browser-held credential, so use a dedicated, revocable token and do not reuse account passwords or provider API keys.
- The Worker only accepts the ASTERIA GitHub Pages origin, checks the token, caps request size and conversation length, and returns no-store responses.
- CORS is not authentication. The Bearer token is the access control.
- Course and lesson text is sent to the Worker when a remote tutor is configured. Do not enable the remote tutor for material you are not comfortable sending to that service.
- Cloudflare AI availability, model access, usage limits and billing depend on the Cloudflare account and current plan.
- This Worker does not provide user accounts, per-user data isolation, cloud sync, or a persistent learner profile. ASTERIA's learning records remain in the user's browser.

## API contract

POST JSON to the deployed Worker URL:

```json
{
  "messages": [
    { "role": "user", "content": "Explain this concept with an example." }
  ],
  "context": {
    "course": { "title": "Course", "subject": "Science", "level": "Beginner" },
    "lesson": { "title": "Lesson", "summary": "Short lesson summary", "objectives": [], "content": "Lesson content" },
    "learner": { "masteryPercent": 35, "assessmentAccuracy": 70 }
  }
}
```

Header: `Authorization: Bearer <ASTERIA_ACCESS_TOKEN>`

Successful response: `{ "reply": "...", "model": "@cf/meta/llama-3.1-8b-instruct" }`
