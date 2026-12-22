#!/usr/bin/env node
/**
 * Inject CivSwitch over LDN, then restore Wi-Fi.
 *
 * Usage: npm start -- [options]
 *   --keys <file>       Your prod.keys file (default: ./prod.keys)
 *   --phy <radio>       Wi-Fi radio (auto-detected if there is only one)
 *   --ifname <name>     Temporary LDN interface (default: civ7-ldn)
 *   --host <mac>        LDN host MAC when more than one network is found
 *   --chat-delay <ms>   Delay between chat messages in ms (default: 10)
 *   --handshake-scale <n> Multiply handshake delays by n (default: 1.0)
 *   --verbose           Show LDN packet and diagnostic logs
 *   --help              Show a short usage summary
 */
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const compress = require("./compress");

const PAYLOAD_PATH = path.join(__dirname, "payloads", "core.js");
const PYTHON = path.join(__dirname, "ldn", ".venv", "bin", "python-ldn");

async function main(args = process.argv.slice(2)) {
  const opts = parseArgs(args);
  if (opts.help) {
    console.log("Usage: npm start -- [--keys path] [--phy radio] [--ifname name] [--host ldn-host-mac] [--chat-delay ms] [--handshake-scale n] [--verbose]");
    return;
  }

  await injectViaLDN(opts);
  console.log("Done.");
}

async function injectViaLDN(opts) {
  if (!fs.existsSync(opts.keys)) {
    throw new Error(`Place your own prod.keys, dumped from your Switch, at ${opts.keys}.`);
  }
  const phy = selectPhy(opts.phy);
  opts.phy = phy;
  console.log("Preparing the payload...");

  const source = fs.readFileSync(PAYLOAD_PATH, "utf8");
  const lines = await compress(source);
  console.log(`Payload ready (${lines.length} chat messages).`);
  const args = [
    path.join(__dirname, "bash", "network.sh"), "--phy", phy,
    PYTHON, path.join(__dirname, "ldn", "main.py"),
    "--keys", path.resolve(opts.keys), "--phy", phy, "--ifname", opts.ifname,
  ];
  if (opts.host) args.push("--host", opts.host);
  if (opts.chatDelay != null) args.push("--chat-delay", String(opts.chatDelay));
  if (opts.handshakeScale != null) args.push("--handshake-scale", String(opts.handshakeScale));
  if (opts.verbose) args.push("--verbose");
  await runCommand("bash", args, lines.join("\n") + "\n");
}

function parseArgs(args) {
  const opts = { keys: path.join(__dirname, "prod.keys"), ifname: "civ7-ldn" };
  const values = {
    "--keys": "keys", "--phy": "phy", "--ifname": "ifname",
    "--host": "host", "--chat-delay": "chatDelay", "--handshake-scale": "handshakeScale",
  };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (values[arg]) {
      if (!args[i + 1] || args[i + 1].startsWith("--")) {
        throw new Error(`Missing value for ${arg}`);
      }
      opts[values[arg]] = args[++i];
    } else if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--verbose") {
      opts.verbose = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function selectPhy(phy) {
  if (phy) return phy;
  const directory = "/sys/class/ieee80211";
  if (!fs.existsSync(directory)) throw new Error("No Wi-Fi radio found. LDN requires Linux with direct Wi-Fi access.");
  const radios = fs.readdirSync(directory);
  if (radios.length !== 1) {
    throw new Error(`Available Wi-Fi radios: ${radios.join(", ") || "none"}. Select one with --phy.`);
  }
  return radios[0];
}

function runCommand(command, args, input) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: __dirname,
      stdio: [input === undefined ? "inherit" : "pipe", "inherit", "inherit"],
    });
    // Keep Node alive until bash/network.sh has restored networking on interruption.
    const interrupt = () => child.kill("SIGTERM");
    process.on("SIGINT", interrupt);
    process.on("SIGTERM", interrupt);
    const cleanup = () => {
      process.off("SIGINT", interrupt);
      process.off("SIGTERM", interrupt);
    };
    child.once("error", (error) => { cleanup(); reject(error); });
    child.once("close", (code, signal) => {
      cleanup();
      if (code === 0) resolve();
      else reject(new Error(`${path.basename(command)} exited with ${signal || `code ${code}`}`));
    });
    if (input !== undefined) {
      child.stdin.on("error", (error) => {
        if (error.code !== "EPIPE") reject(error);
      });
      child.stdin.end(input);
    }
  });
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`Error: ${err.message || err}`);
    process.exitCode = 1;
  });
}
