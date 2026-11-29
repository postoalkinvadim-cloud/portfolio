# Пересборка firebase-bundle.js (нужна только при обновлении SDK)

    npm init -y
    npm i firebase esbuild
    npx esbuild tools/firebase-entry.js --bundle --minify --format=iife --target=es2019 --outfile=firebase-bundle.js
