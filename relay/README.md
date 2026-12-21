# Cloudflare pairing (Beta)

Try [local Wi-Fi pairing](../README.md#share-a-board-over-wi-fi) first. A private Worker helps if the computer cannot start the local pairing service. It exchanges encrypted connection messages for up to three minutes. Drawings travel directly over WebRTC, so the devices still need to reach each other. Keep syncing your vault as usual.

## Deploy once

Use desktop Obsidian 1.11.4+, Node.js with npm and a Cloudflare account. Unzip the [source code](https://github.com/lfu-frank/sketchleaf/archive/refs/heads/main.zip) and open a terminal in the folder containing `relay/`. Check that the Worker name `sketchleaf-signal` is available and review your Cloudflare plan limits.

Sign in, then create a private [Worker secret](https://developers.cloudflare.com/workers/configuration/secrets/) outside your vault and deploy.

```sh
npx wrangler@latest login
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

Keep `signal.json` private. If the file already exists, the script stops. To retry with your existing secret, run only the deploy command below.

```sh
npx wrangler@latest deploy --config relay/wrangler.toml --secrets-file "$HOME/.config/sketchleaf/signal.json"
```

## Pair the devices

1. Enable **Live editing** on both devices. If changing methods, submit drafts, wait for both saves, then disconnect and forget the old pairing on both devices.
2. On the computer, open **Settings → Sketchleaf → Connection options → New pairing method** and choose **Cloudflare Worker (Beta)**. Enter the deployed `https://<worker>.<account>.workers.dev` address without a trailing slash. Custom domains are unsupported.
3. Import `~/.config/sketchleaf/signal.json` using the file picker. On macOS, press `⌘⇧G` to enter the path. Verify the address and select **Save relay**.
4. Select **Show QR**, scan on iPad and confirm within three minutes. To switch back, repeat steps 1 and 2 with **Local network**, then pair again.

Obsidian stores the address and signing key in secret storage. Cloudflare can see IP addresses, hashed room IDs, tickets, timing and message sizes. If the key leaks, rotate it, update the saved settings and pair again.
