(() => {
  const album = document.querySelector(".album");
  const filters = album.querySelector(".publication-year-rail");
  const events = [...album.querySelectorAll(".album-event")];
  const language = document.querySelector(".language-switch");
  const url = new URL(location.href);

  function filter(year) {
    if (!events.some(card => card.dataset.year === year)) year = "";
    filters.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.year === year));
    });
    events.forEach(card => {
      card.hidden = !!year && card.dataset.year !== year;
    });
    if (year) url.searchParams.set("year", year);
    else url.searchParams.delete("year");
    history.replaceState(history.state, "", url);
    if (language) language.search = year ? "?year=" + year : "";
  }

  filter(url.searchParams.get("year"));
  filters.hidden = false;
  filters.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) filter(button.dataset.year);
  });

  const dialog = album.querySelector("dialog");
  if (!dialog.showModal) return;

  const image = new Image();
  const controls = dialog.querySelector(".album-controls");
  const close = dialog.querySelector("[data-close]");
  const arrows = controls.querySelectorAll("button");
  dialog.insertBefore(image, controls);
  let photos;
  let current;

  function show(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    image.alt = photo.querySelector("img")?.alt || photo.getAttribute("aria-label");
    image.src = photo.href;
    const date = photos[0].querySelector("time").textContent;
    controls.querySelector("small").textContent = photos.length === 1
      ? date
      : date + " · " + (current + 1) + " / " + photos.length;
  }

  events.forEach(card => {
    const cover = card.querySelector(".album-photo");
    card.querySelectorAll(".album-extra").forEach(link => { link.hidden = true; });
    cover.setAttribute("aria-haspopup", "dialog");
    cover.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      photos = card.querySelectorAll(".album-photo, .album-extra");
      const story = card.querySelector(".album-story");
      controls.querySelector(".album-story")?.remove();
      if (story) controls.querySelector("#album-caption").append(story.cloneNode(true));
      controls.querySelector("span").textContent = cover.querySelector("span").textContent;
      arrows.forEach(arrow => { arrow.disabled = photos.length === 1; });
      show(0);
      dialog.showModal();
      close.focus();
    });
  });

  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  arrows.forEach(arrow => arrow.addEventListener("click", () => show(current + Number(arrow.dataset.step))));
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  let start;
  dialog.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  dialog.addEventListener("touchend", event => {
    if (!start || photos.length < 2 || window.visualViewport?.scale > 1) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) show(current + (dx < 0 ? 1 : -1));
  });
})();
