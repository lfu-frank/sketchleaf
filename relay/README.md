# Optional Cloudflare pairing (Beta)

**Start with [local network pairing](../README.md#use-a-mac-and-ipad-without-cloudflare).** Use a Worker if you cannot open a local listener. Both methods require direct WebRTC connectivity.

| What moves | How it travels |
| --- | --- |
| Encrypted connection messages | Local network by default or your private Worker |
| Live drawing edits | Directly between devices over WebRTC on the same network |
| Notes and saved SVGs | Your usual vault sync |

Sketchleaf currently accepts only `https://<worker>.<account>.workers.dev` addresses for private relays. Custom domains and other server URLs are unsupported.

## Set up once on your Mac

Use desktop Obsidian **1.11.4 or later**, Node.js with npm, and a Cloudflare account. Download and extract the [source code](https://github.com/lfu-frank/sketchleaf/archive/refs/heads/main.zip). Open Terminal in the extracted folder containing `relay/`. Check your account limits and make sure the Worker name `sketchleaf-signal` is unused in your account.

### 1. Sign in

```sh
npx wrangler@latest login
```

### 2. Create a private key and deploy

Paste this block once. It creates a private key file outside your vault and sends the key to Cloudflare as a [Worker secret](https://developers.cloudflare.com/workers/configuration/secrets/). It stops if the file already exists.

```sh
(
  set -eC
  umask 077
  mkdir -p "$HOME/.config/sketchleaf"
  file="$HOME/.config/sketchleaf/signal.json"
  key=$(openssl rand -hex 32)
  printf '{"SIGNAL_KEY":"%s"}\n' "$key" > "$file"
  npx wrangler@latest deploy --config relay/wrangler.toml --secrets-file "$file"
)
```

Copy the printed HTTPS address without a trailing slash. Keep `signal.json` private. Never commit or sync it. If deployment fails after creating the file, retry only the deploy command below.

<details>
<summary>Retry with the existing key</summary>

```sh
npx wrangler@latest deploy --config relay/wrangler.toml --secrets-file "$HOME/.config/sketchleaf/signal.json"
```

</details>

### 3. Connect Sketchleaf

1. Enable **Live editing**. If switching from an existing local network pairing, confirm all edits are saved on both devices before choosing **Disconnect → Change device → Forget** on each.
2. On the Mac, open **Settings → Sketchleaf → Connection options → New pairing method → Cloudflare Worker (Beta)**. Paste the HTTPS address. Choose **Import files**, press `⌘⇧G` in the file picker, enter `~/.config/sketchleaf/` and select `signal.json`. Verify the address and select **Save relay**.
3. Select **Show QR** and scan with the iPad camera. Confirm within three minutes. Look for **Connected** on both devices. Keep the QR private.

To switch back, save all edits, forget the pairing on both devices and select **Local network** before showing a new QR.

<details>
<summary>Privacy, existing installations and testing</summary>

The Worker exchanges encrypted offers and answers. Each slot expires after three minutes. Cloudflare sees IP addresses, hashed room IDs, authorization tickets, timing and message sizes. Drawings and the drawing encryption key stay off the Worker. Requests are authorized before Durable Object storage and limited to 240 per minute per IP at each Cloudflare location.

Obsidian stores the address and signing key under `sketchleaf-signal` in secret storage. Import reads only files you select. You can also select an existing `origin` file alongside `signal.json` or enter both values manually. To restore a Worker pairing, disconnect, save the same address and key, then select **Connect**.

Tickets are scoped to a room and role. Forgetting a device clears the local pairing. If credentials leak, rotate the Worker signing key, update the Mac and pair again.

Run `node relay/test.mjs` for local handler tests. The optional `SKETCHLEAF_LIVE=1 npm test` uses synthetic data against the deployed Worker and reads both `signal.json` and `origin` from `~/.config/sketchleaf/`. For that test, save the HTTPS address in the plain-text file `origin`.

</details>
