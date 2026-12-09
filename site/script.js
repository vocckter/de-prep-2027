document.addEventListener("DOMContentLoaded", () => {
  initReviewsSlider();
  initCalculator();
  initSignupForm();
});

function initReviewsSlider() {
  const reviewsSection = document.querySelector(".reviews");
  if (!reviewsSection) {
    return;
  }

  const reviews = [
    {
      author: "Анна — Английский B1",
      quote: "Очень качественная школа с умными преподавателями"
    },
    {
      author: "Дмитрий — Немецкий A2",
      quote: "Чёткая структура занятий и много разговорной практики с первых уроков"
    },
    {
      author: "Мария — Испанский B1",
      quote: "Живые обсуждения и понятная грамматика без зубрёжки"
    },
    {
      author: "Илья — Французский A1",
      quote: "Удобное расписание и внимательный подход к произношению"
    }
  ];

  const authorEl =
    reviewsSection.querySelector(".review-author") ||
    reviewsSection.querySelector("h3, strong");
  const quoteEl =
    reviewsSection.querySelector(".review-text, .review-quote") ||
    reviewsSection.querySelector("p");

  const prevBtn =
    reviewsSection.querySelector(".review-arrow--prev, .prev-btn, [data-slide='prev']") ||
    reviewsSection.querySelectorAll("button")[0];
  const nextBtn =
    reviewsSection.querySelector(".review-arrow--next, .next-btn, [data-slide='next']") ||
    reviewsSection.querySelectorAll("button")[1];

  if (!authorEl || !quoteEl) {
    return;
  }

  let currentIndex = 0;
  let autoPlayTimer = null;
  const autoPlayIntervalMs = 4000;

  function renderSlide(index) {
    currentIndex = (index + reviews.length) % reviews.length;
    const item = reviews[currentIndex];
    authorEl.textContent = item.author;
    quoteEl.textContent = item.quote;
  }

  function stopAutoPlay() {
    if (autoPlayTimer !== null) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function startAutoPlay() {
    stopAutoPlay();
    autoPlayTimer = setInterval(() => {
      renderSlide(currentIndex + 1);
    }, autoPlayIntervalMs);
  }

  prevBtn?.addEventListener("click", () => {
    renderSlide(currentIndex - 1);
    startAutoPlay();
  });

  nextBtn?.addEventListener("click", () => {
    renderSlide(currentIndex + 1);
    startAutoPlay();
  });

  reviewsSection.addEventListener("mouseenter", stopAutoPlay);
  reviewsSection.addEventListener("mouseleave", startAutoPlay);
  reviewsSection.addEventListener("focusin", stopAutoPlay);
  reviewsSection.addEventListener("focusout", startAutoPlay);

  renderSlide(0);
  startAutoPlay();
}

function initCalculator() {
  const totalPriceEl = document.getElementById("totalPrice");
  const lessonsCountEl = document.getElementById("lessonsCount");
  const decreaseBtn = document.getElementById("decreaseLessons");
  const increaseBtn = document.getElementById("increaseLessons");
  const durationButtons = Array.from(document.querySelectorAll(".duration-btn"));
  const tariffButtons = Array.from(document.querySelectorAll(".tariff-btn"));
  const courseCards = Array.from(document.querySelectorAll(".course-card"));
  const signupLink = document.querySelector(".btn-calc-signup");

  if (!totalPriceEl || !lessonsCountEl) {
    return;
  }

  // Базовая цена одного занятия (₽) по длительности:
  // 45 мин -> 1100 ₽, 60 мин -> 1400 ₽, 90 мин -> 1900 ₽
  const basePriceByDuration = {
    45: 1100,
    60: 1400,
    90: 1900
  };

  // Коэффициенты тарифов:
  // Выгодный -> 1.0, Комфортный -> 1.35, Усиленный -> 1.8
  const tariffFactors = {
    economy: 1,
    comfort: 1.35,
    intensive: 1.8
  };

  const tariffNames = {
    economy: "Выгодный",
    comfort: "Комфортный",
    intensive: "Усиленный"
  };

  const minLessons = 1;
  const maxLessons = 40;

  const state = {
    course: courseCards[0]?.dataset.course || "Английский язык",
    duration: Number(document.querySelector(".duration-btn.is-active")?.dataset.duration || 60),
    lessons: Math.min(maxLessons, Math.max(minLessons, Number(lessonsCountEl.textContent) || 8)),
    tariff: document.querySelector(".tariff-btn.is-active")?.dataset.tariff || "economy"
  };

  function formatRubles(value) {
    return Math.round(value)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function calculateTotal() {
    const baseRate = basePriceByDuration[state.duration] ?? 1400;
    const tFactor = tariffFactors[state.tariff] ?? 1;
    return Math.round(baseRate * state.lessons * tFactor);
  }

  function syncSignupLink(total) {
    const payload = {
      course: state.course,
      duration: state.duration,
      lessons: state.lessons,
      tariff: state.tariff,
      tariffName: tariffNames[state.tariff] || state.tariff,
      total
    };

    try {
      localStorage.setItem("portalSelection", JSON.stringify(payload));
    } catch (_) {
      // Игнорируем недоступность localStorage
    }

    if (signupLink) {
      const params = new URLSearchParams({
        course: state.course,
        duration: String(state.duration),
        lessons: String(state.lessons),
        tariff: state.tariff,
        tariffName: payload.tariffName,
        total: String(total)
      });
      signupLink.href = `signup.html?${params.toString()}`;
    }
  }

  function renderCalculator() {
    const total = calculateTotal();

    lessonsCountEl.textContent = String(state.lessons);
    totalPriceEl.textContent = formatRubles(total);

    durationButtons.forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.duration) === state.duration);
    });

    tariffButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tariff === state.tariff);
    });

    courseCards.forEach((card) => {
      card.classList.toggle("is-selected", card.dataset.course === state.course);
    });

    syncSignupLink(total);
  }

  durationButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextDuration = Number(btn.dataset.duration);
      if (basePriceByDuration[nextDuration] !== undefined) {
        state.duration = nextDuration;
        renderCalculator();
      }
    });
  });

  tariffButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextTariff = btn.dataset.tariff;
      if (nextTariff && tariffFactors[nextTariff] !== undefined) {
        state.tariff = nextTariff;
        renderCalculator();
      }
    });
  });

  decreaseBtn?.addEventListener("click", () => {
    if (state.lessons > minLessons) {
      state.lessons -= 1;
      renderCalculator();
    }
  });

  increaseBtn?.addEventListener("click", () => {
    if (state.lessons < maxLessons) {
      state.lessons += 1;
      renderCalculator();
    }
  });

  courseCards.forEach((card) => {
    card.addEventListener("click", () => {
      if (card.dataset.course) {
        state.course = card.dataset.course;
        renderCalculator();
      }
    });
  });

  renderCalculator();
}

function initSignupForm() {
  const form = document.getElementById("signupForm");
  if (!form) {
    return;
  }

  const fioInput = document.getElementById("fio");
  const emailInput = document.getElementById("email");
  const phoneInput = document.getElementById("phone");
  const courseSelect = document.getElementById("course");
  const consentInput = document.getElementById("consent");
  const alertBox = document.getElementById("formAlert");
  const summaryBox = document.getElementById("signupSummary");

  const urlParams = new URLSearchParams(window.location.search);
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem("portalSelection") || "null");
  } catch (_) {
    saved = null;
  }

  const chosenCourse = urlParams.get("course") || saved?.course;
  if (chosenCourse && courseSelect) {
    const hasOption = Array.from(courseSelect.options).some((opt) => opt.value === chosenCourse);
    if (hasOption) {
      courseSelect.value = chosenCourse;
    }
  }

  const duration = urlParams.get("duration") || saved?.duration;
  const lessons = urlParams.get("lessons") || saved?.lessons;
  const tariffName = urlParams.get("tariffName") || saved?.tariffName;
  const total = urlParams.get("total") || saved?.total;

  if (summaryBox && (duration || lessons || tariffName || total)) {
    const parts = [];
    if (duration) parts.push(`длительность: ${duration} мин`);
    if (lessons) parts.push(`занятий: ${lessons}`);
    if (tariffName) parts.push(`тариф: ${tariffName}`);
    if (total) parts.push(`итоговая стоимость: ${total} ₽`);
    summaryBox.textContent = `Параметры из калькулятора — ${parts.join(", ")}.`;
    summaryBox.hidden = false;
  }

  function showAlert(type, message) {
    if (!alertBox) return;
    alertBox.className = `signup-alert signup-alert--${type}`;
    alertBox.textContent = message;
    alertBox.hidden = false;
    alertBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const fio = fioInput?.value.trim() || "";
    const email = emailInput?.value.trim() || "";
    const phone = phoneInput?.value.trim() || "";
    const course = courseSelect?.value || "";
    const hasConsent = Boolean(consentInput?.checked);

    if (!fio || !email || !phone) {
      showAlert("error", "Заполните обязательные поля: ФИО, Email и номер телефона.");
      return;
    }

    if (fioInput && !fioInput.checkValidity()) {
      showAlert("error", fioInput.title || "Введите корректное ФИО.");
      fioInput.focus();
      return;
    }

    if (emailInput && !emailInput.checkValidity()) {
      showAlert("error", emailInput.title || "Введите корректный Email.");
      emailInput.focus();
      return;
    }

    if (phoneInput && !phoneInput.checkValidity()) {
      showAlert("error", phoneInput.title || "Введите корректный номер телефона.");
      phoneInput.focus();
      return;
    }

    if (!hasConsent) {
      showAlert(
        "error",
        "Ошибка записи, подтвердите согласие на обработку персональных данных."
      );
      return;
    }

    const extraInfo = total ? ` (стоимость по расчёту: ${total} ₽)` : "";
    showAlert(
      "success",
      `Успешно, запись на курс «${course}»${extraInfo} подтверждена. Для уточнения любых вопросов обратитесь по контактному телефону.`
    );
  });
}