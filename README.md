# CivSwitchLDN

[English](README.md) | [Français](README.fr.md)

> [!IMPORTANT]
> **[CivSwitch](https://github.com/Gezine/CivSwitch) is an exploit by [Gezine](https://github.com/Gezine).** This project delivers it through local wireless (LDN) :heart:.

> [!NOTE]
> Minimal flow: network switch + LDN injection + delivery in the Civilization VII lobby. No persistent installer, no UDP installer transfer, no loader discovery/waiting.

[3efc1c95-2acc-4a99-997a-a4df7ef4fe9f.mp4
](https://github.com/Loki491/CivSwitchLDN/blob/main/3efc1c95-2acc-4a99-997a-a4df7ef4fe9f.mp4)
## Requirements

- The **physical Switch 1 edition of Civilization VII, version 1.0.0**. See [CivSwitch](https://github.com/Gezine/CivSwitch#readme) for console firmware compatibility.
- A real Linux system (*WSL isn't supported yet*).
- Node.js 18+, Python 3.12+ with `venv`, and `setcap` (`libcap2-bin` on Debian/Ubuntu).
- A Switch 2, **on the same Wi-Fi network as the Linux system**.
- **Your own `prod.keys`, dumped from your own Switch 1.** Place it at the repository root before running.

## Usage

### 1. Install dependencies once.

```sh
npm install
```

Setup may ask for `sudo` to grant the Python helper its network permissions.

### 2. Setup the game

On the Switch, open Civilization VII and
1. Go to "MULTIPLAYER"
2. Choose "WIRELESS"
3. Create a game *(R stick press)*
4. Host a lobby *(+ button)*

### 3. Run the thing

> [!IMPORTANT]
> NetworkManager temporarily disables all managed network connections while the payload travels over LDN. When delivery finishes, the script closes LDN and restores the previous Wi-Fi connection. Reconnect Wi-Fi manually if it does not return.

Leave the lobby open, then run:

```sh
npm start
```

You may be asked for your sudo password to control NetworkManager if your sudo session has expired.

The output shows connection and delivery steps, with warnings and errors when needed. For packet traces and diagnostics, run `npm start -- --verbose`.

### Send JS payloads (optional)

Once the Remote JS Loader is running on the console (`Awaiting payload` shown on screen, TCP port `9026`), you can send a JS file to the IP displayed by the console:

```sh
node send_payload.js <console-ip> payloads/helloworld.js
```

The JS file is optional (default: `payloads/helloworld.js`), as is a third port argument (default: `9026`).

## How it works

[run.js](run.js) handles the sequence:

1. Compress [payloads/core.js](payloads/core.js) into chat messages via [compress.js](compress.js).
2. Temporarily release Wi-Fi for LDN, scan nearby LDN networks, connect to the selected host, join its Civilization VII lobby and send the messages.
3. Close LDN and restore networking.

## Options

```text
--keys <file>          Your prod.keys file (default: ./prod.keys)
--phy <radio>          Wi-Fi radio (auto-detected if there is only one)
--ifname <name>        Temporary LDN interface (default: civ7-ldn)
--host <mac>           LDN host MAC when more than one network is found
--chat-delay <ms>      Delay between chat messages in ms (default: 10)
--handshake-scale <n>  Multiply handshake delays by n (default: 1.0)
--verbose              Show LDN packet and diagnostic logs
--help                 Show a short usage summary
```

## Troubleshooting

Use `--verbose` to see a timestamped trace of all packets exchanged with the lobby.

```sh
npm start -- --verbose
```

If the exploit fails on your hardware, try slowing down the handshake with `--handshake-scale` (default: 1.0). For example, `3` triples the delays between registration messages:

```sh
npm start -- --handshake-scale 3
```

You can adjust the delay between chat messages (default: 10 ms):

```sh
npm start -- --chat-delay 50
```

## Project structure

```text
run.js                   # Main flow (prepare payload, network switch, LDN injection)
compress.js              # Payload compression for chat delivery
send_payload.js          # Optional manual JS payload sender
bash/                    # Linux scripts (setup, network stuff...)
payloads/                # Gezine's exploit and an example payload
ldn/                     # LDN client, game protocol and transport
LICENSES/                # Original licenses for the upstream components
THIRD_PARTY_NOTICES.md   # Reused files, sources and license scope
```

## Licenses

CivSwitchLDN as a combined application, and the original code contributed by ItsNerisma, are licensed under the **GNU GPL version 3 only (`GPL-3.0-only`)**. See [LICENSE](LICENSE). Copyright (c) 2026 ItsNerisma.

The reused CivSwitch files retain **Gezine's MIT license and copyright**; they remain available separately under MIT. The **LDN library by Kinnay (Yannik Marchand)** is a GPLv3 dependency. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for file origins, adaptations and the preserved upstream notices.

When redistributing the application, include its license and third-party notices. Binary or bundled releases must also provide access to the complete corresponding source under the GPLv3 terms, including any included GPL dependencies and the scripts needed to build and install them. The software is provided without warranty; see the license texts for the full terms.

## Credits

- **[Gezine](https://github.com/Gezine)** for [CivSwitch](https://github.com/Gezine/CivSwitch), the exploit and Remote JS Loader. Reused files link to [their source version](https://github.com/Gezine/CivSwitch/tree/3238a3e3340fd19a9dbd5cde56f3b50f9bc5d97f).
- **[Kinnay](https://github.com/kinnay)** for the [LDN library](https://github.com/kinnay/LDN), used as a Python dependency under GPL-3.0.
