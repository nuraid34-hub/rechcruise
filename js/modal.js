// --- Логика управления модальным окном авторизации ---
document.addEventListener("DOMContentLoaded", function () {
  const modalOverlay = document.getElementById("auth-modal-overlay");
  // Если на странице нет модального окна, ничего не делаем
  if (!modalOverlay) return;

  const closeModalBtn = document.getElementById("auth-modal-close");
  const authTabs = document.querySelectorAll(".auth-tab");
  const authContents = document.querySelectorAll(".auth-content");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");

  const openModal = () => modalOverlay.classList.add("visible");
  const closeModal = () => modalOverlay.classList.remove("visible");

  const showInputError = (input, message) => {
    const formGroup = input.parentElement;
    const errorDiv = formGroup.querySelector(".error-message");
    input.classList.add("error");
    errorDiv.textContent = message;
  };

  const clearAllErrors = () => {
    document.querySelectorAll(".auth-form-group input").forEach((input) => {
      const formGroup = input.parentElement;
      const errorDiv = formGroup.querySelector(".error-message");
      input.classList.remove("error");
      if (errorDiv) {
        errorDiv.textContent = "";
      }
    });
  };

  const toggleButtonLoading = (button, isLoading) => {
    if (isLoading) {
      button.classList.add("loading");
      button.disabled = true;
    } else {
      button.classList.remove("loading");
      button.disabled = false;
    }
  };

  // Обработчики событий для модального окна
  closeModalBtn.addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // Переключение вкладок
  authTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      authTabs.forEach((t) => t.classList.remove("active"));
      authContents.forEach((c) => c.classList.remove("active"));
      tab.classList.add("active");
      document
        .getElementById(tab.dataset.tab + "-content")
        .classList.add("active");
      clearAllErrors();
    });
  });

  // Проверяем, нужно ли открыть модалку при загрузке (если пришли с другой страницы с хешем)
  if (window.location.hash === "#login") {
    openModal();
    // Очищаем хэш, чтобы при перезагрузке окно не открывалось снова
    history.pushState(
      "",
      document.title,
      window.location.pathname + window.location.search,
    );
  }

  // Слушаем кастомное событие, чтобы открыть модалку без перезагрузки
  document.addEventListener("openAuthModal", openModal);

  // Обработка формы регистрации
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAllErrors();
    const name = document.getElementById("register-name").value;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;
    const submitBtn = registerForm.querySelector(".auth-submit-btn");
    toggleButtonLoading(submitBtn, true);

    const { error } = await _supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });

    if (error) {
      showInputError(document.getElementById("register-email"), error.message);
    } else {
      showNotification(
        "Регистрация успешна! Пожалуйста, подтвердите ваш email.",
        "success",
      );
      closeModal();
    }
    toggleButtonLoading(submitBtn, false);
  });

  // Обработка формы входа
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAllErrors();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    const submitBtn = loginForm.querySelector(".auth-submit-btn");
    toggleButtonLoading(submitBtn, true);

    const { error } = await _supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      showInputError(
        document.getElementById("login-email"),
        "Неверный email или пароль.",
      );
    } else {
      showNotification("Вы успешно вошли в аккаунт!", "success");
      closeModal();
    }
    toggleButtonLoading(submitBtn, false);
  });
});
