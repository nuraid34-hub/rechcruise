/**
 * Этот файл содержит глобальные действия, которые должны работать на всех страницах.
 */

/**
 * Обрабатывает клик по кнопке "Забронировать", когда пользователь не авторизован.
 * Показывает уведомление и открывает модальное окно входа.
 * @param {Event} event - Событие клика.
 */
async function handleGuestBookingClick(event) {
  event.preventDefault();
  event.stopPropagation();

  // Используем глобальный клиент Supabase
  const {
    data: { session },
  } = await _supabase.auth.getSession();

  if (session) {
    // Если пользователь авторизован, отправляем его на бронирование
    window.location.href = "booking.html";
  } else {
    showNotification(
      "Пожалуйста, войдите в аккаунт, чтобы продолжить",
      "error",
    );
    // Модальное окно теперь доступно на всех страницах,
    // поэтому просто вызываем событие для его открытия.
    setTimeout(
      () => document.dispatchEvent(new CustomEvent("openAuthModal")),
      500,
    );
  }
}
