/* The walkthrough: YouTube loads only after a click. */

document.querySelector(".player").addEventListener("click", (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const player = e.currentTarget;
  const video = document.createElement("iframe");
  video.src = `https://www.youtube-nocookie.com/embed/${player.dataset.video}?rel=0`;
  video.title = "Project walkthrough";
  video.allow = "encrypted-media; fullscreen; picture-in-picture";
  video.referrerPolicy = "strict-origin-when-cross-origin";
  video.allowFullscreen = true;
  const box = document.createElement("div");
  box.className = "player";
  box.append(video);
  player.replaceWith(box);
  video.focus();
});
