const importance = {
  GREEN: "green",
  BLUE: "blue",
  RED: "red",
  YELLOW: "yellow",
  PURPLE: "purple",
};

const model = {
  notes: JSON.parse(localStorage.getItem("notes")) || [],
  isShowOnlyFavorite: false,

  saveToLocalStorage() {
    localStorage.setItem("notes", JSON.stringify(this.notes));
  },

  addNote(title, content, color) {
    // 1. создадим новую заметку
    const newNote = {
      id: crypto.randomUUID(),
      title: title,
      content: content,
      color: color,
      isFavorite: false,
    };
    // 2. добавим заметку в начало списка
    // this.notes.unshift(newNote);
    this.notes = [newNote, ...this.notes];
    this.saveToLocalStorage(); // <--- Сохраняем в localStorage
    // 3. обновим view
    this.updateNotesView();
  },

  deleteNote(noteId) {
    this.notes = this.notes.filter((note) => note.id !== noteId);
    this.saveToLocalStorage(); // <--- Обновляем localStorage
    this.updateNotesView();
  },

  toggleFavorite(noteId) {
    this.notes = this.notes.map((note) =>
      note.id === noteId ? { ...note, isFavorite: !note.isFavorite } : note,
    );
    this.updateNotesView();
  },

  // Включение/выключение фильтра
  toggleShowOnlyFavorite(isShowOnlyFavorite) {
    this.isShowOnlyFavorite = isShowOnlyFavorite;
    this.saveToLocalStorage(); // <--- Обновляем localStorage
    this.updateNotesView();
  },

  updateNotesView() {
    const notesToRender = this.isShowOnlyFavorite // используем метод filter для фильтрации заметок
      ? this.notes.filter((note) => note.isFavorite)
      : this.notes;

    // 1. рендерит список заметок (вызывает метод view.renderNotes и передает в него notesToRender)
    view.renderNotes(notesToRender, this.isShowOnlyFavorite, this.notes.length);
    // 2. рендерит количество заметок (вызывает метод view.renderNotesCount)
    view.renderNotesCount(this.notes.length);
  },
};

const view = {
  // Находим элементы DOM
  form: document.querySelector(".form-note"),
  titleInput: document.getElementById("note-title"),
  contentInput: document.getElementById("note-description"),
  notesGrid: document.querySelector(".notes-grid"),
  counterValue: document.querySelector(".counter-value"),
  filterCheckbox: document.querySelector(".filter-checkbox"),
  toastContainer: document.getElementById("toast-container"),

  init() {
    // Установка слушателя на отправку формы
    this.form.addEventListener("submit", (event) => {
      event.preventDefault();

      // Получаем данные из полей формы
      const title = this.titleInput.value;
      const content = this.contentInput.value;
      const checkedColorRadio = this.form.querySelector(
        'input[name="color"]:checked',
      );
      const color = checkedColorRadio
        ? checkedColorRadio.value
        : importance.YELLOW;

      // Передаем данные в контроллер
      controller.addNote(title, content, color);
    });

    // Установка слушателя на чекбокс фильтрации
    this.filterCheckbox.addEventListener("change", (event) => {
      controller.toggleFilter(event.target.checked);
    });

    // Делегирование кликов на кнопки "Удалить" и "В избранное" внутри списка
    this.notesGrid.addEventListener("click", (event) => {
      const button = event.target.closest(".action-button");
      if (!button) return;

      const noteId = button.dataset.id;
      const action = button.dataset.action;

      if (action === "favorite") {
        controller.toggleFavorite(noteId);
      } else if (action === "delete") {
        controller.deleteNote(noteId);
      }
    });
  },

  // Отрисовка списка карточек на экране
  renderNotes(notes, isShowOnlyFavorite, totalNotesCount) {
    // находим контейнер для заметок и рендерим заметки в него (если заметок нет, отображаем соответствующий текст)
    this.notesGrid.innerHTML = "";

    const filterControls = document.querySelector(".filter-controls");

    // Если заметок нет (с учетом фильтрации) — показываем сообщение заглушку
    if (filterControls) {
      filterControls.classList.toggle("visually-hidden", totalNotesCount === 0);
    }
    if (notes.length === 0) {
      const message = isShowOnlyFavorite
        ? "У вас еще нет избранных заметок."
        : "У вас нет еще ни одной заметки. <br /> Заполните поля выше и создайте свою первую заметку!";

      const emptyLi = document.createElement("li");
      const emptyMessage = document.createElement("div");
      emptyMessage.classList.add("empty-message");
      emptyMessage.innerHTML = message;

      emptyLi.append(emptyMessage);
      this.notesGrid.appendChild(emptyLi);
      return;
    }

    // Рендерим каждую заметку в контейнер
    notes.forEach((note) => {
      const li = document.createElement("li");
      const favoriteClass = note.isFavorite ? "active" : "";
      const svgFill = note.isFavorite ? "currentColor" : "none";

      li.innerHTML = `
        <article class="note-card note-${note.color}">
          <header class="note-header">
            <h3 class="note-card-title">${note.title}</h3>
            <div class="note-actions">
              <button
                type="button"
                class="action-button ${favoriteClass}"
                aria-label="${note.isFavorite ? "Убрать из избранного" : "Добавить в избранное"}"
                data-id="${note.id}"
                data-action="favorite"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="${svgFill}" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M22 8.86222C22 10.4087 21.4062 11.8941 20.3458 12.9929C17.9049 15.523 15.5374 18.1613 13.0053 20.5997C12.4249 21.1505 11.5042 21.1304 10.9488 20.5547L3.65376 12.9929C1.44875 10.7072 1.44875 7.01723 3.65376 4.73157C5.88044 2.42345 9.50794 2.42345 11.7346 4.73157L11.9998 5.00642L12.2648 4.73173C13.3324 3.6245 14.7864 3 16.3053 3C17.8242 3 19.2781 3.62444 20.3458 4.73157C21.4063 5.83045 22 7.31577 22 8.86222Z"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                class="action-button"
                aria-label="Удалить заметку"
                data-id="${note.id}"
                data-action="delete"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 11V20.4C19 20.7314 18.7314 21 18.4 21H5.6C5.26863 21 5 20.7314 5 20.4V11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M10 17V11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M14 17V11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M21 7H3M16 7L14.7 4.4C14.5 4 14.1 3.7 13.6 3.7H10.4C9.9 3.7 9.5 4 9.3 4.4L8 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          </header>
          <div class="note-body">
            <p>${note.content}</p>
          </div>
        </article>
      `;
      // this.notesGrid.appendChild(li);
      this.notesGrid.append(li);
    });
  },

  // Обновление счетчика в шапке
  renderNotesCount(count) {
    if (this.counterValue) {
      this.counterValue.textContent = count;
    }
  },

  // Сброс формы добавления на начальные значения
  clearForm() {
    this.form.reset();
    const defaultRadio = this.form.querySelector(
      'input[name="color"][value="yellow"]',
    );
    if (defaultRadio) defaultRadio.checked = true;
  },

  // Создание и анимация всплывающих сообщений (Toasts)
  showMessage(text, isError = false) {
    const toast = document.createElement("div");
    toast.className = `toast ${isError ? "toast-error" : "toast-success"}`;

    // Выбираем нужную SVG-иконку в зависимости от типа сообщения
    const iconSvg = isError
      ? `<svg class="toast-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 8V12" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 16.01L12.01 15.9989" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
      : `<svg class="toast-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M7 12.5L10 15.5L17 8.5" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;

    toast.innerHTML = `
    ${iconSvg}
    <span class="toast-text">${text}</span>
  `;

    this.toastContainer.appendChild(toast);

    setTimeout(() => toast.classList.add("toast-show"), 10);

    setTimeout(() => {
      toast.classList.remove("toast-show");
      toast.addEventListener("transitionend", () => toast.remove());
    }, 3000);
  },
};

const controller = {
  addNote(title, content, color) {
    const trimmedTitle = title ? title.trim() : "";
    const trimmedContent = content ? content.trim() : "";

    // Правило ТЗ: Если поля не заполнены — ошибка (цвет сообщения красный)
    if (!trimmedTitle || !trimmedContent) {
      view.showMessage("Заполните все поля", true);
      return;
    }

    // Валидация на максимальную длину заголовка
    if (trimmedTitle.length > 50) {
      view.showMessage("Максимальная длина заголовка - 50 символов", true);
      return;
    }

    model.addNote(trimmedTitle, trimmedContent, color);

    view.clearForm();
    view.showMessage("Заметка добавлена");
  },

  deleteNote(noteId) {
    model.deleteNote(noteId);
    view.showMessage("Заметка удалена");
  },

  toggleFavorite(noteId) {
    model.toggleFavorite(noteId);
  },

  toggleFilter(isChecked) {
    model.toggleShowOnlyFavorite(isChecked);
  },
};

// Глобальная инициализация приложения
function init() {
  view.init();
  model.updateNotesView();
}
init();
