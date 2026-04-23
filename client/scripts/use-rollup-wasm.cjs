const fs = require('node:fs')
const path = require('node:path')

const nativePath = path.join(__dirname, '..', 'node_modules', 'rollup', 'dist', 'native.js')

if (fs.existsSync(nativePath)) {
  const source = fs.readFileSync(nativePath, 'utf8')
  const pattern = /const \{ parse, parseAsync, xxhashBase64Url, xxhashBase36, xxhashBase16 \} = requireWithFriendlyError\([\s\S]*?\);\r?\n/
  const replacement = "const { parse, parseAsync, xxhashBase64Url, xxhashBase36, xxhashBase16 } = require('@rollup/wasm-node/dist/native.js');\n"
  if (pattern.test(source) && !source.includes("@rollup/wasm-node/dist/native.js")) {
    fs.writeFileSync(nativePath, source.replace(pattern, replacement))
    console.log('Patched Rollup to use wasm-node bindings for this Windows environment.')
  }
}
