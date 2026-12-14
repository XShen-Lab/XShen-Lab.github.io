(() => {
  const album = document.querySelector(".album");
  const filters = album.querySelector(".publication-year-rail");
  const photos = [...album.querySelectorAll(".album-photo")];
  const language = document.querySelector(".language-switch");
  const url = new URL(location.href);
  let visible;

  function filter(year) {
    if (!photos.some(photo => photo.dataset.year === year)) year = "";
    filters.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.year === year));
    });
    visible = photos.filter(photo => {
      photo.hidden = !!year && photo.dataset.year !== year;
      return !photo.hidden;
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
  let current;

  function show(index) {
    current = (index + visible.length) % visible.length;
    const photo = visible[current];
    image.src = photo.href;
    image.alt = photo.querySelector("img").alt;
    controls.querySelector("small").textContent =
      photo.querySelector("time").textContent + "   ·   " + (current + 1) + " / " + visible.length;
    controls.querySelector("span").textContent = photo.querySelector("span").textContent;
    arrows.forEach(arrow => { arrow.disabled = visible.length === 1; });
  }

  photos.forEach(photo => photo.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(visible.indexOf(photo));
    dialog.showModal();
    close.focus();
  }));

  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  arrows.forEach(arrow => arrow.addEventListener("click", () => show(current + Number(arrow.dataset.step))));
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });
})();
