const PREFIX="naivete-arena-"+encodeURIComponent(new URL(self.registration.scope).pathname)+"-";
const CACHE=PREFIX+"v2.8.0";
const CORE=[
  "./",
  "./index.html",
  "./rulebook.html",
  "./viewport.js",
  "./style.css",
  "./ui.css",
  "./comic-board.css",
  "./neighborhood-ambience.css",
  "./neighborhood-ambience.js",
  "./scenic-scene.js",
  "./scenic-render.js",
  "./playground-audio.js",
  "./assets/board/neighborhood-adventure-mat.png",
  "./app.js",
  "./engine.js",
  "./features.js",
  "./profile.js",
  "./cosmetics.js",
  "./saves.js",
  "./ai.js",
  "./ui.js",
  "./registration.js",
  "./registration.css",
  "./manifest.webmanifest",
  "./assets/manifest.json",
  "./assets/cyan/avatar.webp",
  "./assets/cyan/card_back.webp",
  "./assets/cyan/limb_elbow_left.webp",
  "./assets/cyan/limb_elbow_right.webp",
  "./assets/cyan/limb_horizontal.webp",
  "./assets/cyan/limb_vertical.webp",
  "./assets/cyan/rps_paper_left.webp",
  "./assets/cyan/rps_paper_right.webp",
  "./assets/cyan/rps_paper_vertical.webp",
  "./assets/cyan/rps_rock_left.webp",
  "./assets/cyan/rps_rock_right.webp",
  "./assets/cyan/rps_rock_vertical.webp",
  "./assets/cyan/rps_scissors_left.webp",
  "./assets/cyan/rps_scissors_right.webp",
  "./assets/cyan/rps_scissors_vertical.webp",
  "./assets/cyan/special_glove_left.webp",
  "./assets/cyan/special_glove_right.webp",
  "./assets/cyan/special_glove_vertical.webp",
  "./assets/pink/avatar1.webp",
  "./assets/pink/avatar2.webp",
  "./assets/pink/card_back.webp",
  "./assets/pink/limb_elbow_left.webp",
  "./assets/pink/limb_elbow_right.webp",
  "./assets/pink/limb_horizontal.webp",
  "./assets/pink/limb_vertical.webp",
  "./assets/pink/rps_paper_left.webp",
  "./assets/pink/rps_paper_right.webp",
  "./assets/pink/rps_paper_vertical.webp",
  "./assets/pink/rps_rock_left.webp",
  "./assets/pink/rps_rock_right.webp",
  "./assets/pink/rps_rock_vertical.webp",
  "./assets/pink/rps_scissors_left.webp",
  "./assets/pink/rps_scissors_right.webp",
  "./assets/pink/rps_scissors_vertical.webp",
  "./assets/pink/special_glove_left.webp",
  "./assets/pink/special_glove_right.webp",
  "./assets/pink/special_glove_vertical.webp"
];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{const res=await fetch(e.request);if(res.ok)await cache.put(e.request,res.clone());return res;}
  catch(error){const stored=await cache.match(e.request);if(stored)return stored;if(e.request.mode==='navigate')return await cache.match('./index.html');throw error;}
 })());
});
