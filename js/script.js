const RESTAURANT_WHATSAPP = "256748761709";

// Shared navigation and footer behaviour.
document.querySelectorAll(".year").forEach((item) => {
  item.textContent = new Date().getFullYear();
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

// Menu filtering feature.
const categoryFilter = document.querySelector("#category-filter");
if (categoryFilter) {
  categoryFilter.addEventListener("change", () => {
    const chosenCategory = categoryFilter.value;
    document.querySelectorAll(".menu-item").forEach((item) => {
      const matches = chosenCategory === "all" || item.dataset.category === chosenCategory;
      item.hidden = !matches;
    });
  });
}

// Shopping cart feature: add items, calculate quantities and update the page.
const cart = [];
const cartList = document.querySelector("#cart-list");
const cartTotal = document.querySelector("#cart-total");
const cartEmpty = document.querySelector("#cart-empty");

function formatUGX(amount) {
  return "UGX " + amount.toLocaleString("en-UG");
}

function updateCartDisplay() {
  if (!cartList || !cartTotal) return;
  cartList.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    total += item.price * item.quantity;
    const row = document.createElement("li");
    row.textContent = `${item.name} × ${item.quantity} => ${formatUGX(item.price * item.quantity)}`;
    cartList.appendChild(row);
  });

  cartTotal.textContent = formatUGX(total);
  if (cartEmpty) cartEmpty.hidden = cart.length > 0;
}

document.querySelectorAll(".add-order").forEach((button) => {
  button.addEventListener("click", () => {
    const mealName = button.dataset.meal;
    const mealPrice = Number(button.dataset.price);
    const existingItem = cart.find((item) => item.name === mealName);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ name: mealName, price: mealPrice, quantity: 1 });
    }
    updateCartDisplay();
    button.textContent = "Added!";
    window.setTimeout(() => { button.textContent = "Add to order"; }, 900);
  });
});

const sendOrderButton = document.querySelector("#send-order");
if (sendOrderButton) {
  sendOrderButton.addEventListener("click", () => {
    if (cart.length === 0) {
      alert("Please add at least one meal to your order.");
      return;
    }
    if (RESTAURANT_WHATSAPP === "256700000000") {
      alert("Demo mode: replace the placeholder WhatsApp number in js/script.js with the restaurant owner's approved number.");
      return;
    }
    const lines = cart.map((item) => `${item.name} x ${item.quantity}: ${formatUGX(item.price * item.quantity)}`);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const message = `Hello Naris House. I would like to order:\n${lines.join("\n")}\nTotal: ${formatUGX(total)}`;
    window.open(`https://wa.me/${RESTAURANT_WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank");
  });
}

// Reservation form: validates fields and prepares a WhatsApp message.
const reservationForm = document.querySelector("#reservation-form");
if (reservationForm) {
  const dateInput = document.querySelector("#booking-date");
  dateInput.min = new Date().toISOString().split("T")[0];

  reservationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!reservationForm.reportValidity()) return;
    const data = new FormData(reservationForm);
    const message = `Reservation request for Naris House\nName: ${data.get("name")}\nPhone: ${data.get("phone")}\nDate: ${data.get("date")}\nTime: ${data.get("time")}\nGuests: ${data.get("guests")}\nAdditional request: ${data.get("note") || "None"}`;
    const feedback = document.querySelector("#reservation-feedback");

    if (RESTAURANT_WHATSAPP === "256700000000") {
      feedback.textContent = "Demo mode: form validated. Add the real restaurant WhatsApp number in js/script.js to send this request.";
      return;
    }
    feedback.textContent = "Opening WhatsApp with your reservation request.";
    window.open(`https://wa.me/${RESTAURANT_WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank");
  });
}

// Contact form: checks the visitor's details and opens a pre-filled WhatsApp message.
const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const data = new FormData(contactForm);
    const message = `Website enquiry for Naris House\nName: ${data.get("name")}\nEmail: ${data.get("email")}\nSubject: ${data.get("subject")}\nMessage: ${data.get("message")}`;
    const feedback = document.querySelector("#contact-feedback");

    if (RESTAURANT_WHATSAPP === "256700000000") {
      feedback.textContent = "Demo mode: form validated. Add the real restaurant WhatsApp number in js/script.js to deliver messages.";
      return;
    }
    feedback.textContent = "Opening WhatsApp with your message.";
    window.open(`https://wa.me/${RESTAURANT_WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank");
  });
}

// ========================================
// Dynamic time-of-day + weather greeting (homepage)
// ========================================
(function () {
  const timeEl = document.getElementById("time-message");
  const weatherEl = document.getElementById("weather-message");
  if (!timeEl && !weatherEl) return;

  // --- Time-based message ---
  function getTimeMessage() {
    const hour = new Date().getHours(); // local browser time
    if (hour >= 5 && hour < 11) {
      return "Good morning! Start your day with a warm African breakfast at Naris House.";
    }
    if (hour >= 11 && hour < 15) {
      return "Good afternoon! Our lunch plates are ready. Come share a delicious meal with us.";
    }
    if (hour >= 15 && hour < 17) {
      return "Good afternoon! Perfect time for a late lunch or an early evening bite at Naris House.";
    }
    if (hour >= 17 && hour < 19) {
      return "Evening breeze is here. Unwind with us and enjoy a relaxed dinner as the day softens.";
    }
    // Night (19:00 – 04:59)
    return "Good evening / night! Treat yourself to a super special late meal or a comforting hot drink at Naris House.";
  }

  if (timeEl) {
    timeEl.textContent = getTimeMessage();
  }

  // --- Weather-based recommendation (Nkozi, Uganda) ---
  // Uses free Open-Meteo API – no key required
  function setWeatherMessage(tempC, weatherCode) {
    if (!weatherEl) return;

    // WMO weather codes: 0-3 clear/partly, 51-67 drizzle/rain, 71-77 snow, 80-82 rain showers, 95-99 thunderstorm
    const isRainy = weatherCode >= 51 && weatherCode <= 99;
    const isCold = tempC <= 18;
    const isHot = tempC >= 28;

    let msg = "";
    if (isHot && !isRainy) {
      msg = `It's ${Math.round(tempC)}°C and warm in Nkozi: Cool down with a Fresh Passion Juice, Iced Lemon Refresher or Mango Cooler Smoothie.`;
    } else if (isCold || isRainy) {
      const rainNote = isRainy ? " and likely rainy" : "";
      msg = `It's ${Math.round(tempC)}°C${rainNote}: Perfect weather for a House Filter Coffee, Spiced African Tea or Rich Hot Chocolate.`;
    } else {
      msg = `Currently ${Math.round(tempC)}°C in Nkozi. Whether you prefer something hot or cold, we have drinks ready for you.`;
    }
    weatherEl.textContent = msg;
  }

  // Approximate coordinates for Nkozi, Mpigi District, Uganda
  const lat = 0.003;
  const lon = 32.0;

  fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=Africa%2FKampala`)
    .then((res) => res.json())
    .then((data) => {
      if (data && data.current) {
        setWeatherMessage(data.current.temperature_2m, data.current.weather_code);
      } else if (weatherEl) {
        weatherEl.textContent = "Explore our hot & cold drinks on the menu - something for every mood.";
      }
    })
    .catch(() => {
      if (weatherEl) {
        weatherEl.textContent = "Explore our hot & cold drinks on the menu - something for every mood.";
      }
    });
})();
