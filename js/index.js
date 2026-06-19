// js/index.js - Логика, специфичная для главной страницы
document.addEventListener("DOMContentLoaded", function () {
  // Загрузка популярных круизов
  const featuredCruisesContainer = document.getElementById("featured-cruises");
  if (featuredCruisesContainer) {
    // Используем данные из data.js
    const featuredCruises = cruises.slice(0, 4);
    featuredCruises.forEach((cruise) => {
      featuredCruisesContainer.innerHTML += `
        <div data-cruise-id="${cruise.id}" class="cruise-card" onclick="goToCruise('${cruise.id}')">
            <div class="cruise-image">
                <img src="${cruise.image}" alt="${cruise.title}">
                <div class="cruise-badge">${cruise.duration} дней</div>
            </div>
            <div class="cruise-content">
                <h3>${cruise.title}</h3>
                <p class="subtitle">${cruise.subtitle}</p>
                <div class="cruise-info">
                    <span>📍 ${cruise.departure}</span>
                </div>
                <div class="cruise-info">
                    <span>🌊 ${cruise.river}</span>
                </div>
                <div class="cruise-footer">
                    <div class="price">
                        <span class="price-label">от</span>
                        <span class="price-amount">${formatPrice(cruise.price)}</span>
                    </div>
                    <a href="cruise-detail.html?id=${cruise.id}" class="btn btn-primary">Подробнее</a>
                </div>
            </div>
        </div>
      `;
    });
  }

  // Загрузка отзывов
  const reviewsContainer = document.getElementById("reviews-container");
  if (reviewsContainer) {
    // Используем данные из data.js
    reviews.forEach((review) => {
      reviewsContainer.innerHTML += `
        <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            <div style="color: #fbbf24; margin-bottom: 15px;">${"⭐".repeat(review.rating)}</div>
            <p style="color: #4b5563; margin-bottom: 20px;">${review.text}</p>
            <div style="border-top: 1px solid #e5e7eb; padding-top: 15px;">
                <div style="font-weight: 600; margin-bottom: 5px;">${review.name}</div>
                <div style="font-size: 14px; color: #6b7280;">${review.route}</div>
                <div style="font-size: 12px; color: #9ca3af;">${review.date}</div>
            </div>
        </div>
      `;
    });
  }
});
