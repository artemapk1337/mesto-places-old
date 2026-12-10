// Mesto — профиль, карточки мест, поиск, лайки и диалоги

const STORAGE_KEY = "mesto-state-v2";

const DEFAULT_STATE = {
  name: "Елизавета",
  about: "Учусь вёрстке и собираю места рядом с домом",
  cards: [
    { id: "c1", title: "Набережная городского пруда", link: "place-pond.svg", liked: false },
    { id: "c2", title: "Дом купца Севастьянова", link: "place-house.svg", liked: true },
    { id: "c3", title: "Парк у стадиона", link: "place-park.svg", liked: false },
  ],
};

const el = {
  name: document.getElementById("profile-name"),
  about: document.getElementById("profile-about"),
  avatar: document.getElementById("profile-avatar"),
  grid: document.getElementById("cards-grid"),
  empty: document.getElementById("cards-empty"),
  template: document.getElementById("card-template"),
  placesCount: document.getElementById("places-count"),
  likesCount: document.getElementById("likes-count"),
  search: document.getElementById("search"),
  profileDialog: document.getElementById("profile-dialog"),
  profileForm: document.getElementById("profile-form"),
  nameInput: document.getElementById("name-input"),
  aboutInput: document.getElementById("about-input"),
  nameError: document.getElementById("name-error"),
  aboutError: document.getElementById("about-error"),
  cardDialog: document.getElementById("card-dialog"),
  cardForm: document.getElementById("card-form"),
  placeInput: document.getElementById("place-input"),
  linkInput: document.getElementById("link-input"),
  placeError: document.getElementById("place-error"),
  linkError: document.getElementById("link-error"),
  lightbox: document.getElementById("lightbox"),
  lightboxImage: document.getElementById("lightbox-image"),
  lightboxCaption: document.getElementById("lightbox-caption"),
};

let state = load();
let query = "";

/* Хранилище */

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.cards)) {
      return structuredClone(DEFAULT_STATE);
    }
    return {
      name: typeof raw.name === "string" ? raw.name : DEFAULT_STATE.name,
      about: typeof raw.about === "string" ? raw.about : DEFAULT_STATE.about,
      cards: raw.cards
        .filter((card) => card && typeof card.title === "string" && typeof card.link === "string")
        .map((card) => ({
          id: String(card.id ?? crypto.randomUUID()),
          title: card.title,
          link: card.link,
          liked: Boolean(card.liked),
        })),
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* приватный режим */
  }
}

/* Профиль */

function renderProfile() {
  el.name.textContent = state.name;
  el.about.textContent = state.about;
  el.avatar.alt = `Аватар пользователя ${state.name}`;
}

function renderStats() {
  el.placesCount.textContent = String(state.cards.length);
  el.likesCount.textContent = String(state.cards.filter((card) => card.liked).length);
}

/* Карточки */

function createCard(card) {
  const node = el.template.content.firstElementChild.cloneNode(true);
  const image = node.querySelector(".card__image");
  const remove = node.querySelector(".card__remove");
  const like = node.querySelector(".card__like");
  const title = node.querySelector(".card__title");

  node.dataset.id = card.id;
  title.textContent = card.title;
  image.src = card.link;
  image.alt = card.title;

  image.addEventListener("error", () => {
    image.src = "place-placeholder.svg";
  });

  like.setAttribute("aria-pressed", String(card.liked));
  updateLikeLabel(like, card);

  like.addEventListener("click", () => {
    card.liked = !card.liked;
    like.setAttribute("aria-pressed", String(card.liked));
    updateLikeLabel(like, card);
    save();
    renderStats();
  });

  remove.addEventListener("click", () => {
    state.cards = state.cards.filter((item) => item.id !== card.id);
    save();
    renderCards();
  });

  image.addEventListener("click", () => {
    el.lightboxImage.src = card.link;
    el.lightboxImage.alt = card.title;
    el.lightboxCaption.textContent = card.title;
    el.lightbox.showModal();
  });

  return node;
}

function updateLikeLabel(button, card) {
  button.setAttribute(
    "aria-label",
    `${card.liked ? "Убрать отметку" : "Поставить отметку"} «нравится»: ${card.title}`
  );
}

function renderCards() {
  const cards = state.cards.filter((card) =>
    card.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  el.grid.replaceChildren(...cards.map(createCard));
  el.empty.hidden = cards.length > 0;

  if (cards.length === 0) {
    el.empty.querySelector("p").textContent =
      state.cards.length === 0
        ? "Пока нет мест. Добавьте первое — набережную, парк или любимую кофейню."
        : "По запросу ничего не нашлось. Попробуйте другое название.";
  }

  renderStats();
}

/* Ошибки формы */

function setError(input, errorEl, message) {
  errorEl.textContent = message;
  input.classList.toggle("form__input--invalid", Boolean(message));
  input.setAttribute("aria-invalid", String(Boolean(message)));
}

/* Редактирование профиля */

document.getElementById("edit-profile").addEventListener("click", () => {
  el.nameInput.value = state.name;
  el.aboutInput.value = state.about;
  setError(el.nameInput, el.nameError, "");
  setError(el.aboutInput, el.aboutError, "");
  el.profileDialog.showModal();
  el.nameInput.focus();
});

el.profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = el.nameInput.value.trim();
  const about = el.aboutInput.value.trim();
  let valid = true;

  if (name.length < 2) {
    setError(el.nameInput, el.nameError, "Имя должно быть не короче 2 символов.");
    valid = false;
  } else {
    setError(el.nameInput, el.nameError, "");
  }

  if (about.length < 2) {
    setError(el.aboutInput, el.aboutError, "Расскажите о себе хотя бы двумя символами.");
    valid = false;
  } else {
    setError(el.aboutInput, el.aboutError, "");
  }

  if (!valid) return;

  state.name = name;
  state.about = about;
  save();
  renderProfile();
  el.profileDialog.close();
});

/* Добавление места */

document.getElementById("add-card").addEventListener("click", () => {
  el.cardForm.reset();
  setError(el.placeInput, el.placeError, "");
  setError(el.linkInput, el.linkError, "");
  el.cardDialog.showModal();
  el.placeInput.focus();
});

document.querySelectorAll(".preset").forEach((button) => {
  button.addEventListener("click", () => {
    el.linkInput.value = button.dataset.src;
    setError(el.linkInput, el.linkError, "");
    el.linkInput.focus();
  });
});

el.cardForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = el.placeInput.value.trim();
  const link = el.linkInput.value.trim();
  let valid = true;

  if (title.length < 2) {
    setError(el.placeInput, el.placeError, "Название должно быть не короче 2 символов.");
    valid = false;
  } else {
    setError(el.placeInput, el.placeError, "");
  }

  const isRelativeSvg = /^place-[a-z0-9-]+\.svg$/i.test(link);
  let isValidLink = isRelativeSvg;

  if (!isValidLink) {
    try {
      const url = new URL(link);
      isValidLink = /^https?:$/.test(url.protocol);
    } catch {
      isValidLink = false;
    }
  }

  if (!isValidLink) {
    setError(el.linkInput, el.linkError, "Нужна ссылка http(s):// или готовое изображение.");
    valid = false;
  } else {
    setError(el.linkInput, el.linkError, "");
  }

  if (!valid) return;

  state.cards.unshift({ id: crypto.randomUUID(), title, link, liked: false });
  save();
  renderCards();
  el.cardDialog.close();
});

/* Общие обработчики */

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => {
    button.closest("dialog").close();
  });
});

[el.profileDialog, el.cardDialog, el.lightbox].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

document.getElementById("lightbox-close").addEventListener("click", () => {
  el.lightbox.close();
});

el.lightboxImage.addEventListener("error", () => {
  el.lightboxImage.src = "place-placeholder.svg";
});

/* Поиск */

el.search.addEventListener("input", () => {
  query = el.search.value;
  renderCards();
});

renderProfile();
renderCards();
