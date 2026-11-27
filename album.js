(() => {
  const album = document.querySelector("#album-dialog");
  const viewer = document.querySelector("#album-viewer");
  const book = album.querySelector(".album-book");
  const leftLeaf = book.querySelector(".album-leaf-left");
  const rightLeaf = book.querySelector(".album-leaf-right");
  const pages = album.querySelector("select");
  const enlargedPhoto = viewer.querySelector(".album-full-photo");
  const fullError = viewer.querySelector(".album-full-error");
  const pageButtons = [...album.querySelectorAll("[data-album-step]")];
  const photoButtons = [...viewer.querySelectorAll("[data-photo-step]")];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const photos = globalThis.albumPhotos;
  const thumbnails = globalThis.albumThumbnails;
  const photosPerSpread = 4;
  const pageCount = Math.ceil(photos.length / photosPerSpread);
  let pageIndex = 0;
  let currentPhoto = 0;
  let pageAnimation;

  function setButtons(buttons, index, count) {
    buttons[0].disabled = index === 0;
    buttons[1].disabled = index === count - 1;
  }

  function createPrint(index) {
    const slot = document.createElement("div");
    slot.className = "album-slot";
    const print = document.createElement("button");
    print.type = "button";
    print.className = "album-print";
    print.dataset.photoIndex = index;
    print.setAttribute("aria-label", `查看第 ${index + 1} 张照片`);

    const photo = new Image();
    photo.alt = "";
    photo.className = "album-photo";
    photo.decoding = "async";
    photo.addEventListener("load", () => {
      const ratio = photo.naturalWidth / photo.naturalHeight;
      print.style.setProperty("--photo-ratio", ratio);
      print.classList.toggle("portrait-print", ratio < 1);
    });
    photo.addEventListener("error", () => {
      const message = document.createElement("span");
      message.className = "album-photo-error";
      message.textContent = "照片未能载入";
      photo.replaceWith(message);
    });
    photo.src = thumbnails[index];
    print.append(photo);
    slot.append(print);
    return slot;
  }

  function showPage(index) {
    if (index < 0 || index >= pageCount) return;

    const direction = Math.sign(index - pageIndex);
    const focusedButton = document.activeElement;
    pageIndex = index;
    pages.value = String(index);
    setButtons(pageButtons, index, pageCount);

    const first = index * photosPerSpread;
    const last = Math.min(first + photosPerSpread, photos.length);
    const prints = photos.slice(first, last).map((_, offset) => createPrint(first + offset));
    const [feature, ...others] = prints;
    leftLeaf.replaceChildren(feature);
    rightLeaf.replaceChildren(...others);

    if (pageButtons.includes(focusedButton) && focusedButton.disabled) pages.focus();
    if (direction && !reducedMotion.matches) {
      const leaf = direction > 0 ? rightLeaf : leftLeaf;
      const turningSheet = getComputedStyle(leaf).display === "contents" ? book : leaf;
      pageAnimation?.cancel();
      pageAnimation = turningSheet.animate(
        [
          { transform: `rotateY(${direction * 18}deg)`, opacity: 0.62 },
          { transform: "rotateY(0deg)", opacity: 1 }
        ],
        { duration: 320, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" }
      );
    }
  }

  function showPhoto(index) {
    if (index < 0 || index >= photos.length) return;

    const focusedButton = document.activeElement;
    currentPhoto = index;
    viewer.querySelector(".album-image-count").textContent = `第 ${index + 1} 张 / 共 ${photos.length} 张`;
    setButtons(photoButtons, index, photos.length);
    enlargedPhoto.alt = `相册照片 ${index + 1}`;
    fullError.hidden = true;
    enlargedPhoto.hidden = false;
    enlargedPhoto.style.backgroundImage = `url("${thumbnails[index]}")`;
    enlargedPhoto.src = photos[index];

    if (!viewer.open) viewer.showModal();
    if (photoButtons.includes(focusedButton) && focusedButton.disabled) {
      viewer.querySelector(".album-close").focus();
    }
  }

  function addSwipe(surface, move, tap) {
    let start;
    surface.addEventListener("touchstart", event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    surface.addEventListener("touchcancel", () => { start = null; });
    surface.addEventListener("touchend", event => {
      if (!start) return;
      const end = event.changedTouches[0];
      const horizontal = end.clientX - start.clientX;
      const vertical = end.clientY - start.clientY;
      start = null;
      if (Math.abs(horizontal) > 54 && Math.abs(horizontal) > Math.abs(vertical) * 1.4) {
        event.preventDefault();
        move(horizontal < 0 ? 1 : -1);
      } else if (tap && Math.hypot(horizontal, vertical) < 10) {
        const print = event.target.closest(".album-print");
        if (print) {
          event.preventDefault();
          tap(Number(print.dataset.photoIndex));
        }
      }
    }, { passive: false });
  }

  function addArrowKeys(dialog, move) {
    dialog.addEventListener("keydown", event => {
      if (event.target === pages) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    });
  }

  const turnPage = step => showPage(pageIndex + step);
  const stepPhoto = step => showPhoto(currentPhoto + step);
  for (const button of pageButtons) {
    button.addEventListener("click", () => turnPage(Number(button.dataset.albumStep)));
  }
  for (const button of photoButtons) {
    button.addEventListener("click", () => stepPhoto(Number(button.dataset.photoStep)));
  }

  album.querySelector(".album-total").textContent = `${photos.length} 张照片`;
  album.querySelector(".album-page-count").textContent = `/ ${pageCount} 页`;
  for (let index = 0; index < pageCount; index++) {
    pages.add(new Option(`第 ${index + 1} 页`, String(index)));
  }
  pages.addEventListener("change", () => showPage(Number(pages.value)));
  book.addEventListener("click", event => {
    const print = event.target.closest(".album-print");
    if (print) showPhoto(Number(print.dataset.photoIndex));
  });
  addArrowKeys(album, turnPage);
  addArrowKeys(viewer, stepPhoto);
  viewer.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      viewer.close();
    }
  });
  album.addEventListener("cancel", event => {
    if (viewer.open) event.preventDefault();
  });
  addSwipe(book, turnPage, showPhoto);
  addSwipe(viewer.querySelector(".album-image-stage"), stepPhoto);

  enlargedPhoto.addEventListener("load", () => { enlargedPhoto.style.backgroundImage = ""; });
  enlargedPhoto.addEventListener("error", () => {
    enlargedPhoto.hidden = true;
    fullError.hidden = false;
  });
  viewer.addEventListener("close", () => {
    const photoPage = Math.floor(currentPhoto / photosPerSpread);
    if (pageIndex !== photoPage) showPage(photoPage);
    book.querySelector(`[data-photo-index="${currentPhoto}"]`)?.focus({ preventScroll: true });
  });

  showPage(0);
})();
