import type { NextConfig } from 'next';

const config: NextConfig = {
    // Only the files needed to run go into the Docker image
    output: 'standalone',
    outputFileTracingRoot: import.meta.dirname,
    turbopack: { root: import.meta.dirname },
    poweredByHeader: false,
};

export default config;
