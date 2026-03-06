#!/bin/bash

# Mobile Build & Sync Helper Script
# Usage: ./scripts/mobile-build.sh [android|ios]

PLATFORM=${1:-android}

echo "Building web assets..."
npm run build

if [ $? -ne 0 ]; then
  echo "Build failed!"
  exit 1
fi

echo "Syncing with Capacitor..."
npm run cap:sync

if [ $? -ne 0 ]; then
  echo "Sync failed!"
  exit 1
fi

echo "Opening $PLATFORM project..."
npx cap open $PLATFORM

echo "Done! Build and run from your IDE."
