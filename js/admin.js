document.addEventListener("DOMContentLoaded", async () => {
  const mainContent = document.querySelector("main");
  const spinnerOverlay = document.getElementById("global-spinner-overlay");

  // Создаем локальный экземпляр клиента Supabase
  const _supabase = supabase.createClient(
    "https://bimdhkjomfmajymqktjd.supabase.co",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJpbWRoa2pvbWZtYWp5bXFrdGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc4MDE2ODksImV4cCI6MjA5MzM3NzY4OX0.Y9RVhufF6c_Y8gvAj0-sc-Cm1e_osCG9mgcdHhcstpo",
  );

  // 1. Проверка авторизации и прав доступа
  const {
    data: { session },
    error: sessionError,
  } = await _supabase.auth.getSession();

  // Если нет сессии или произошла ошибка, сразу перенаправляем
  if (sessionError || !session) {
    window.location.replace("index.html");
    return;
  }

  // Проверяем роль пользователя в таблице profiles
  const { data: profile, error: profileError } = await _supabase
    .from("profiles")
    .select("role")
    .eq("id", session.user.id)
    .single();

  // Если произошла ошибка при загрузке профиля или роль не 'admin',
  // перенаправляем на главную.
  if (profileError || !profile || profile.role !== "admin") {
    window.location.replace("index.html");
    return;
  }

  // Если все проверки пройдены, скрываем спиннер и показываем основной контент.
  if (spinnerOverlay) spinnerOverlay.style.display = "none";
  if (mainContent) mainContent.style.visibility = "visible";

  // 2. Логика вкладок
  const tabs = document.querySelectorAll(".admin-tab");
  const contents = document.querySelectorAll(".admin-content");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      // Убираем активность у всех
      tabs.forEach((t) => t.classList.remove("active"));
      contents.forEach((c) => c.classList.remove("active"));

      // Добавляем активность текущей вкладке и контенту
      tab.classList.add("active");
      const targetContentId = tab.dataset.tab + "-content";
      document.getElementById(targetContentId).classList.add("active");
    });
  });

  // 3. Загрузка и отображение данных
  const bookingsList = document.getElementById("bookings-list");
  const messagesList = document.getElementById("messages-list");

  /**
   * Загружает и отображает бронирования
   */
  async function loadBookings() {
    const { data, error } = await _supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      bookingsList.innerHTML =
        '<div class="no-data">Ошибка загрузки бронирований.</div>';
      console.error("Ошибка загрузки бронирований:", error);
      return;
    }

    if (data.length === 0) {
      bookingsList.innerHTML =
        '<div class="no-data">Пока нет ни одного бронирования.</div>';
      return;
    }

    bookingsList.innerHTML = data
      .map(
        (booking) => `
      <div class="data-card">
        <div class="card-header">
          <h3>Круиз: ${booking.cruise_title}</h3>
          <span class="timestamp">${new Date(booking.created_at).toLocaleString("ru-RU")}</span>
        </div>
        <div class="card-body">
          <div class="info-item"><strong>Email:</strong> <span>${booking.user_email}</span></div>
          <div class="info-item"><strong>Каюта:</strong> <span>${booking.cabin_type}</span></div>
          <div class="info-item"><strong>Дата:</strong> <span>${new Date(booking.departure_date).toLocaleDateString("ru-RU")}</span></div>
          <div class="info-item"><strong>Пассажиры:</strong> <span>${booking.adults || 0} взр. ${booking.children > 0 ? `+ ${booking.children} дет.` : ""}</span></div>
          <div class="info-item"><strong>Итого:</strong> <span>${formatPrice(booking.total_price)}</span></div>
        </div>
      </div>
    `,
      )
      .join("");
  }

  /**
   * Загружает и отображает сообщения
   */
  async function loadMessages() {
    const { data, error } = await _supabase
      .from("messages")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      messagesList.innerHTML =
        '<div class="no-data">Ошибка загрузки сообщений.</div>';
      console.error("Ошибка загрузки сообщений:", error);
      return;
    }

    if (data.length === 0) {
      messagesList.innerHTML =
        '<div class="no-data">Новых сообщений нет.</div>';
      return;
    }

    messagesList.innerHTML = data
      .map(
        (msg) => `
      <div class="data-card">
        <div class="card-header">
          <h3>От: ${msg.name}</h3>
          <span class="timestamp">${new Date(msg.created_at).toLocaleString("ru-RU")}</span>
        </div>
        <div class="card-body">
          <div class="info-item"><strong>Email:</strong> <span>${msg.email}</span></div>
          <div class="info-item"><strong>Телефон:</strong> <span>${msg.phone || "Не указан"}</span></div>
          <div class="message-text">${msg.message}</div>
        </div>
      </div>
    `,
      )
      .join("");
  }

  // Первоначальная загрузка данных
  loadBookings();
  loadMessages();
});
