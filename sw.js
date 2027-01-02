// Giúp game mở được khi mất mạng: có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu.
const CACHE = "ting-ting";
const FILES = ["./", "index.html", "css/style.css", "lib/three.min.js", "js/content/en.js", "js/content/content.js", "js/content/hai.js", "js/content/history.js", "js/content/cases.js", "js/content/story.js", "js/content/fairs.js", "js/content/stages.js", "js/content/jobs.js", "js/content/places.js", "js/content/tro.js", "js/game/rules.js", "js/game/sound.js", "js/world/faces.js", "js/world/people.js", "js/world/dog.js", "js/world/lens.js", "js/world/scenery.js", "js/world/print.js", "js/world/goods.js", "js/world/marks.js", "js/world/vehicles.js", "js/world/nest.js", "js/world/stages.js", "js/world/alley.js", "js/world/houses.js", "js/world/town.js", "js/world/skyline.js", "js/world/props.js", "js/world/rooms.js", "js/world/park.js", "js/world/backyard.js", "js/world/campus.js", "js/world/dodac.js", "js/world/gamcau.js", "js/world/cho.js", "js/world/bobac.js", "js/world/benghe.js", "js/world/moves.js", "js/world/life.js", "js/world/street.js", "js/world/gags.js", "js/world/passers.js", "js/world/shape.js", "js/world/world.js", "js/game/film.js", "js/game/shift.js", "js/game/practice.js", "js/game/ward.js", "js/game/lessons.js", "js/game/story.js", "js/game/photos.js", "js/game/apps.js", "js/game/play.js", "js/game/guide.js", "js/game/fun.js", "js/game/fairs.js", "js/game/stages.js", "js/game/jobs.js", "js/game/places.js", "js/game/north.js", "js/game/tro.js", "js/world/toys.js", "js/game/minigames.js", "js/game/games.js", "js/game/games2.js", "js/game/game.js", "manifest.webmanifest", "img/icon-192.png", "img/icon-512.png", "img/hem.jpg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })))));
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }) // hỏi lại máy chủ từng file, để không bị lẫn file cũ với file mới sau mỗi lần cập nhật
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then((cache) => cache.put(e.request, copy)));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
