import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({command})=>({
 plugins:[react(),{
  name:"local-dev-csp",
  transformIndexHtml(html){
   return command==="serve" ? html.replace("script-src 'self'; style-src 'self'","script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'") : html
  }
 }],
 server:{host:"127.0.0.1"}
}));
