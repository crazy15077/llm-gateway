#!/usr/bin/env node

import { loadConfig } from "./config";
import { GatewayConfigSchema } from "./types";

const args = process.argv.slice(2);
const command = args[0];

function usage() {
  console.log(`
llm-gateway — Unified API gateway for multi-provider LLM routing

Usage:
  llm-gateway start [--port <port>] [--config <path>]
  llm-gateway validate [--config <path>]
  llm-gateway models [--config <path>]
  llm-gateway health [--config <path>]

Options:
  --port <port>      Override port (default: 3000)
  --config <path>    Path to config file
  --help             Show this help
`);
}

switch (command) {
  case "start":
    require("./server");
    break;

  case "validate": {
    try {
      const config = loadConfig();
      GatewayConfigSchema.parse(config);
      console.log("Configuration is valid");
      console.log(`  Providers: ${config.providers.length}`);
      console.log(`  Port: ${config.port}`);
      console.log(`  Strategy: ${config.routing.strategy}`);
    } catch (err: any) {
      console.error("Configuration error:", err.message);
      process.exit(1);
    }
    break;
  }

  case "models": {
    const config = loadConfig();
    for (const p of config.providers) {
      console.log(`\n${p.name} (priority: ${p.priority}):`);
      for (const m of p.models) {
        console.log(`  - ${m}`);
      }
    }
    break;
  }

  case "health": {
    const config = loadConfig();
    console.log("Provider configuration:");
    for (const p of config.providers) {
      console.log(`  ${p.name}: ${p.baseUrl} (concurrent: ${p.maxConcurrent}, rpm: ${p.rateLimitRpm})`);
    }
    break;
  }

  default:
    usage();
}
