// sw.js file is service worker for the using without internet

const CACHE_NAME = "park-saver-v2";
const APP_SHELL = [
  // files the app needs to open
  "./",
  "./index.html",
  "./manifest.json", // Adds the file conntaining the application's progressive web app settings
  "./css/style.css",
  "./js/app.js",
  "./js/ui.js",
  "./js/db.js",
  "./js/location.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
];

self.addEventListener("install", (event) => {
  // runs the install when service worker is installed
  event.waitUntil(
    // opens the cache and downloads the files APP_SHELL's list
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting(); // Requests that new service worker activates without waiting
});

self.addEventListener("activate", (event) => {
  // when the service worker activated this "activate" works
  event.waitUntil(
    // waits the activation until the prevoius caches deleted
    caches.keys().then((keys) =>
      Promise.all(
        // Takes the list of existing cache names in the browser
        keys
          .filter((key) => key !== CACHE_NAME) // choses tthe caches other than the current one
          .map((key) => caches.delete(key)) // deletes the previous caches of chosen
      )
    )
  );

  self.clients.claim();
});

async function saveToCache(request, response) {
  // Stores a copy of a good response then returns the response
  if (response.ok) {
    // if response is okay it adds the caches
    const cache = await caches.open(CACHE_NAME); // opens the caches of the application

    await cache.put(request, response.clone()); // a response can be read once so copy it
  }
  return response;
}

async function networkFirst(request) {
  // first try to take response from the browser but if the request fails it checks the cache
  try {
    const response = await fetch(request, {
      signal: AbortSignal.timeout(3000),
    });

    return await saveToCache(request, response); // saves the coming response to the cache
  } catch {
    // runs catch when if there is no internet or request not been successfull first search the file's copies in cache if it couldn't find it it returns the home cache's copy
    return (await caches.match(request)) || caches.match("./index.html");
  }
}

async function cacheFirst(request) {
  // cache first use the stored copy download only if missing
  return (
    (await caches.match(request)) || saveToCache(request, await fetch(request))
  );
}

function staleWhileRevalidate(event) {
  // it provides the cached file immediately while also fetching an up to date copy from the internet
  const network = fetch(event.request).then((response) =>
    saveToCache(event.request, response)
  ); // takes the request file from internet and uses that to update the response cache
  event.waitUntil(network.catch(() => {})); // ignore errors when offline
  return caches.match(event.request).then((cached) => cached || network); // first search the response in cache if there is no response in cache waits the result of the internet request
}

self.addEventListener("fetch", (event) => {
  // fetch is working when application wants to a file or a source
  const { request } = event; // takes the request from event
  if (request.method !== "GET") return; // it doesn't icnlude non get requests in the service worker's caching behavior
  if (new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    // opening the page
    event.respondWith(networkFirst(request));
  } else if (request.destination === "image") {
    // icons and images
    event.respondWith(cacheFirst(request));
  } else {
    // and these are for css, js manifest
    event.respondWith(staleWhileRevalidate(event));
  }
});
