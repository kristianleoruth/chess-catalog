import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const CSP = [
  "default-src 'self'" , "script-src 'self'" ,
  "style-src 'self' 'unsafe-inline'" ,
  "img-src 'self' data:" ,
  "connect-src 'self'" , "object-src 'none'" ,
  "base-uri 'none'" , "form-action 'none'" ,
].join("; ");

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), injectCsp()],
  base: './',
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
})


function injectCsp(): Plugin {
  return {
    name: "inject-csp" , apply: "build",
    transformIndexHtml(html) {
      return html.replace( "<!--CSP-->" ,
        `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`
      );
    },
  };
}