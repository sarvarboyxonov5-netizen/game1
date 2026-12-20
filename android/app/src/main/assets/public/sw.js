/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "13f694a2ea90fdcb8d407f760dd8b360"
  }, {
    "url": "pwa-512x512.png",
    "revision": "ad5d24e8775ce6ab7e6e74831e9ecacf"
  }, {
    "url": "pwa-192x192.png",
    "revision": "30f39b6c7ed171abecad240ce71500fe"
  }, {
    "url": "index.html",
    "revision": "e7346827ab4bb584c003a9c5256661b2"
  }, {
    "url": "icon.svg",
    "revision": "2b3c5ee3de4ee6049e229da15dda9984"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "ba4bada9da0aa6abc2db1b5cb993b1db"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/index-t3rFOlfj.css",
    "revision": null
  }, {
    "url": "assets/index-C5DHYmMO.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "ba4bada9da0aa6abc2db1b5cb993b1db"
  }, {
    "url": "icon.svg",
    "revision": "2b3c5ee3de4ee6049e229da15dda9984"
  }, {
    "url": "pwa-192x192.png",
    "revision": "30f39b6c7ed171abecad240ce71500fe"
  }, {
    "url": "pwa-512x512.png",
    "revision": "ad5d24e8775ce6ab7e6e74831e9ecacf"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "13f694a2ea90fdcb8d407f760dd8b360"
  }, {
    "url": "manifest.webmanifest",
    "revision": "cd39c8a6b5fd904e7e0666ed96c6a080"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
