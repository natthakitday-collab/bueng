#!/bin/sh
# สร้าง cloud.js ใหม่จาก cloud.mjs (ใช้เมื่ออัปเดต Firebase หรือแก้ cloud.mjs)
cd "$(dirname "$0")" && npm install --no-save firebase@13.5.1 esbuild@0.28.2 && npx esbuild cloud.mjs --bundle --minify --format=iife --target=es2020 --outfile=../cloud.js
