<h3 align="center">
<img src="https://raw.githubusercontent.com/codebam/cf-workers-telegram-bot/master/assets/logo.png" width="100" />
<br/>
CF Workers Telegram Bot
<br/>
</h3>

<h6 align="center">
  <a href="https://codebam.github.io/cf-workers-telegram-bot/">Docs</a>
  <a href="https://github.com/codebam/cf-workers-telegram-bot/wiki">Wiki</a>
</h6>

<p align="center">
<a href="https://github.com/codebam/cf-workers-telegram-bot/stargazers">  <img src="https://img.shields.io/github/stars/codebam/cf-workers-telegram-bot?style=for-the-badge&logo=starship&color=111111&logoColor=ffffff&labelColor=000000" alt="GitHub stars"/></a>
<a href="https://github.com/codebam/cf-workers-telegram-bot/issues">
  <img src="https://img.shields.io/github/issues/codebam/cf-workers-telegram-bot?style=for-the-badge&logo=gitbook&color=111111&logoColor=ffffff&labelColor=000000" alt="GitHub issues"/></a>
<a href="https://github.com/codebam/cf-workers-telegram-bot">  <img src="https://img.shields.io/github/forks/codebam/cf-workers-telegram-bot?style=for-the-badge&logo=git&color=111111&logoColor=ffffff&labelColor=000000" alt="GitHub forks"/></a>
<a href="https://www.npmjs.com/package/@codebam/cf-workers-telegram-bot">  <img src="https://img.shields.io/npm/v/@codebam/cf-workers-telegram-bot?style=for-the-badge&logo=npm&color=111111&logoColor=ffffff&labelColor=000000" alt="npm version" /></a>
</p>

![screenshot of cf-workers-telegram-bot](https://raw.githubusercontent.com/codebam/cf-workers-telegram-bot/master/assets/screenshot.png)

```sh
npm i @codebam/cf-workers-telegram-bot
```

See [cwtb-consumer](https://github.com/codebam/cwtb-consumer) for an example of what a bot might look like. Just import from `@codebam/cf-workers-telegram-bot`.

See [my blog post](https://seanbehan.ca/posts/cf-workers-telegram-bot) for a more in-depth guide for how to set up a bot.

- `npm create cloudflare@latest`
- `npx wrangler login`
- `npx wrangler secret put SECRET_TELEGRAM_API_TOKEN`, set it to your telegram bot token that you got from `@BotFather`

### Database Setup (D1)

1. **Create D1 database:**
   ```sh
   npx wrangler d1 create llama2
   ```
   This will output a `database_id`. Copy it.

2. **Update `wrangler.toml`:**
   Replace the `database_id` in the `[[d1_databases]]` section with the ID you got from step 1:
   ```toml
   [[d1_databases]]
   binding = "DB"
   database_name = "llama2"
   database_id = "YOUR_DATABASE_ID_HERE"
   ```

3. **Run migrations:**
   ```sh
   npx wrangler d1 execute llama2 --remote --file=schema.sql
   ```

### Optional: R2 Storage Setup

If you want to use file uploads and photo generation features, add R2 bucket:

1. **Create R2 bucket** in Cloudflare Dashboard
2. **Add to `wrangler.toml`:**
   ```toml
   [[r2_buckets]]
   binding = "R2"
   bucket_name = "your-bucket-name"
   ```
   Note: R2 is optional - the bot will work without it, but file upload and photo generation features will be disabled.

### Deploy and Setup

- `npx wrangler deploy`
- **Set webhook:** Open this url in your browser to set your webhook:
  ```
  https://your-worker.username.workers.dev/SECRET_TELEGRAM_API_TOKEN?command=set
  ```

### Agree to Llama Model License

Before using the bot, you need to agree to Meta's Llama 3.2 license:

1. **Update the secret hash** in `packages/worker/src/index.ts` (line ~144):
   ```typescript
   const expectedHash = 'your-secret-hash-here'; // Change this to your own secret
   ```

2. **Open the agree endpoint** in your browser:
   ```
  https://your-worker.username.workers.dev/agree/your-secret-hash-here
  ```
  
  You should see `{"success":true,"message":"Agreement sent successfully..."}` if successful.

To set up GitHub actions to deploy when you push, see https://github.com/cloudflare/wrangler-action

---

These instructions are for if you want to deploy a copy of the bot along with
the library. Such as if you need extra API requests that haven't been
implemented yet.

[![Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/codebam/cf-workers-telegram-bot)

- Click the deploy button
- Navigate to your new **GitHub repository &gt; Settings &gt; Secrets** and add the following secrets:

  ```yaml
  - Name: CLOUDFLARE_API_TOKEN  (should be added automatically)
  - Name: CLOUDFLARE_ACCOUNT_ID (should be added automatically)

  - Name: SECRET_TELEGRAM_API_TOKEN
  - Value: your-telegram-bot-token
  ```

- Push to `master` to trigger a deploy
