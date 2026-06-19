document.addEventListener("DOMContentLoaded", () => {
  const headerAuthControls = document.getElementById("header-auth-controls"); // Родительский контейнер для кнопок

  const updateHeader = async (session) => {
    if (!headerAuthControls) return;

    if (session && session.user) {
      let userName = session.user.email; // Имя по умолчанию - email
      let isAdmin = false; // Статус админа по умолчанию

      // --- Улучшение: Кэширование профиля в sessionStorage ---
      const profileCacheKey = `profile-${session.user.id}`;
      let cachedProfile = sessionStorage.getItem(profileCacheKey);

      if (cachedProfile) {
        // 1. Если профиль есть в кэше, используем его
        const profileData = JSON.parse(cachedProfile);
        if (profileData.name) userName = profileData.name;
        isAdmin = profileData.adminStatus;
      } else {
        // 2. Если нет, запрашиваем с сервера
        // Теперь запрашиваем и имя, и роль
        const { data: profile, error } = await _supabase
          .from("profiles")
          .select("name, role")
          .eq("id", session.user.id)
          .single();

        // Если профиль успешно загружен, используем имя из него
        if (!error && profile && profile.name) {
          userName = profile.name;
        } // В противном случае userName остается email (уже установлено)

        // Определяем статус админа на основе роли из базы данных
        isAdmin = profile?.role === "admin";

        // 3. Сохраняем и имя, и статус админа в кэш для будущих загрузок
        // Сохраняем в любом случае, чтобы избежать повторных запросов
        sessionStorage.setItem(
          profileCacheKey,
          JSON.stringify({ name: userName, adminStatus: isAdmin }),
        );
      }

      // Пользователь АВТОРИЗОВАН
      headerAuthControls.innerHTML = `
        <span class="user-greeting">Привет, ${userName}</span>
        ${isAdmin ? `<a href="admin.html" class="btn btn-outline btn-admin">Админ-панель</a>` : ""}
        <button class="btn btn-outline" data-action="logout">Выйти</button>
        ${!isAdmin ? `<a href="booking.html" class="btn btn-primary">Забронировать</a>` : ""}
      `;
    } else if (headerAuthControls.querySelector(".user-greeting")) {
    } else {
      // Пользователь НЕ АВТОРИЗОВАН.
      // Просто отображаем кнопки для гостя.
      headerAuthControls.innerHTML = `
        <button class="btn btn-outline" data-action="open-auth">Войти</button>
        <a href="booking.html" class="btn btn-primary" data-action="guest-booking">Забронировать</a>
      `;
    }
  };

  // --- Делегирование событий ---
  // Один обработчик на родительском элементе для всех кликов внутри него
  headerAuthControls.addEventListener("click", async (event) => {
    const target = event.target.closest("button") || event.target.closest("a");
    if (!target) return;

    const action = target.dataset.action;

    if (action === "logout") {
      await _supabase.auth.signOut();
      // Очищаем кэш профиля при выходе
      Object.keys(sessionStorage)
        .filter((k) => k.startsWith("profile-"))
        .forEach((k) => sessionStorage.removeItem(k));
      showNotification("Вы вышли из аккаунта.", "success");
    } else if (action === "open-auth") {
      document.dispatchEvent(new CustomEvent("openAuthModal"));
    } else if (action === "guest-booking") {
      handleGuestBookingClick(event);
    }
  });

  // --- Инициализация ---
  // Немедленно проверяем сессию при загрузке, чтобы избежать "мигания"
  const initializeAuth = async () => {
    const {
      data: { session },
    } = await _supabase.auth.getSession();

    // Обновляем HTML внутри скрытого блока
    await updateHeader(session);

    // Делаем блок видимым, когда он полностью готов к отображению
    if (headerAuthControls) {
      headerAuthControls.style.visibility = "visible";
    }

    // Подписываемся на будущие изменения (когда пользователь входит или выходит)
    _supabase.auth.onAuthStateChange((_event, newSession) => {
      updateHeader(newSession);
    });
  };

  initializeAuth();
});
