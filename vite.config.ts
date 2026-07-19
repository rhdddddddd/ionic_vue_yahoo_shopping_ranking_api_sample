/// <reference types="vitest" />

import fs from 'fs'
import legacy from '@vitejs/plugin-legacy'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { defineConfig } from 'vite'

// https://vitejs.dev/config/
function loadYahooEnv(): Record<string, string> {
  const envPath = path.resolve(__dirname, '../yahoo-api.env')

  if (!fs.existsSync(envPath)) {
    return {}
  }

  const content = fs.readFileSync(envPath, 'utf8')
  const env: Record<string, string> = {}

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim()

    if (line.length === 0 || line.startsWith('#')) {
      continue
    }

    const equalsIndex = line.indexOf('=')

    if (equalsIndex === -1) {
      continue
    }

    const key = line.slice(0, equalsIndex).trim()
    const value = line.slice(equalsIndex + 1).trim()

    env[key] = value.replace(/^['"]|['"]$/g, '')
  }

  return env
}

const yahooEnv = loadYahooEnv()
const yahooAppId =
  yahooEnv.VITE_YAHOO_APP_ID ??
  yahooEnv.appId ??
  yahooEnv.APP_ID ??
  yahooEnv.appid ??
  process.env.VITE_YAHOO_APP_ID ??
  process.env.appId ??
  process.env.APP_ID ??
  process.env.appid ??
  ''

export default defineConfig({
  plugins: [
    vue(),
    legacy()
  ],
  define: {
    'import.meta.env.VITE_YAHOO_APP_ID': JSON.stringify(yahooAppId),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom'
  }
})
