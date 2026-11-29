import path from 'node:path'
import type { NextConfig } from 'next'

const config: NextConfig = {
  transpilePackages: ['@crumbini/core', '@crumbini/ui'],
  turbopack: { root: path.join(import.meta.dirname, '../..') },
  poweredByHeader: false,
}

export default config
