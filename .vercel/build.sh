#!/bin/bash
set -e

echo "🔧 Instalando dependências..."
npm install

echo "🏗️ Fazendo build do Astro..."
npm run build

echo "✅ Build concluído com sucesso!"
