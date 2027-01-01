import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react(), {
    name:'team-library',
    apply:'build',
    buildStart(){ this.emitFile({type:'chunk',id:process.cwd()+'/src/teamLibrary.js',fileName:'team-library.js'}) },
  }, {
    name:'team-library-dev',
    apply:'serve',
    configureServer(server){server.middlewares.use((req,res,next)=>{if(req.url==='/team-library.js')req.url='/src/teamLibrary.js';next()})},
  }],
  base: '/',

  /*
   * Vite 8 uses Rolldown for production bundling.
   *
   * In this application, Rolldown's default tree-shaking removed reachable
   * React Router pages from the final production bundle, including
   * Deployment Health. Disabling tree-shaking preserves the complete,
   * explicitly imported application route graph.
   *
   * Do not remove this setting unless a future Vite/Rolldown version has been
   * tested against scripts/verify_build_features.mjs.
   */
  build: {
    rolldownOptions: {
      treeshake: false,
    },
  },
});
