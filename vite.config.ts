import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { PROFILE, PROJECTS, EXPERIENCE, CONTACT } from './src/data'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const link = (href: string, text: string) => `<a href="${esc(href)}">${esc(text)}</a>`

// La web es una SPA: sin JavaScript (buscadores y rastreadores de IA que no lo ejecutan) #root salía vacío.
// Se escribe dentro de #root una versión en texto de los mismos datos; React la sustituye al montar.
// Con JS se oculta para que no parpadee, y reaparece a los 5 s si la app no llegó a cargar.
function textVersion(): Plugin {
  const html = `<div class="seo-txt">
<script>document.documentElement.classList.add('seo-js')</script>
<style>.seo-txt{max-width:860px;margin:0 auto;padding:48px 20px;color:#e8eefc;background:#05070c;font:16px/1.6 Inter,system-ui,sans-serif}.seo-txt a{color:#ffcf2e}.seo-txt h2{margin-top:40px}.seo-js .seo-txt{visibility:hidden;animation:seo-txt 0s 5s forwards}@keyframes seo-txt{to{visibility:visible}}</style>
<header><h1>${esc(PROFILE.name)} · ${esc(PROFILE.role)}</h1><p>${esc(PROFILE.tagline)}</p><p>${esc(PROFILE.location)} · ${esc(PROFILE.status.join(' · '))}</p></header>
<section><h2>Proyectos</h2>${PROJECTS.map(p => `<article><h3>${esc(p.name)}</h3><p><strong>${esc(p.title)}.</strong> ${esc(p.desc)}</p><p>${esc(p.tag)} · ${esc(p.year)} · ${esc(p.role)} · ${esc(p.tech.join(', '))}</p>${[p.caseUrl && link(p.caseUrl, 'Caso de estudio'), p.live && link(p.live, p.liveLabel ?? 'Ver en vivo')].filter(Boolean).join(' · ')}</article>`).join('')}</section>
<section><h2>Trayectoria</h2>${EXPERIENCE.map(e => `<article><h3>${esc(e.role)}</h3><p>${esc(e.org)} · ${esc(e.when)}</p><p>${esc(e.desc)}</p></article>`).join('')}</section>
<section><h2>Contacto</h2><p>${link(CONTACT.linkedin, 'LinkedIn')} · ${link(CONTACT.cv, 'CV')} · ${link(CONTACT.web, 'rodrigonegrete.es')} · ${link(CONTACT.github, 'GitHub')}</p></section>
</div>`
  return {
    name: 'text-version',
    transformIndexHtml: (page) => {
      if (!page.includes('<div id="root"></div>')) throw new Error('text-version: no encuentro <div id="root"></div> en index.html')
      return page.replace('<div id="root"></div>', `<div id="root">${html}</div>`)
    },
  }
}

export default defineConfig({
  plugins: [react(), textVersion()],
  build: {
    rollupOptions: {
      output: {
        // librerías de terceros en trozos propios: se cachean entre despliegues y se descargan en paralelo
        manualChunks: {
          react: ['react', 'react-dom'],
          motion: ['framer-motion'],
          anim: ['gsap', 'lenis', 'howler'],
        },
      },
    },
  },
})
