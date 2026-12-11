const RE_FIO = /^[А-ЯЁа-яё ]+$/;
const RE_PHONE = /^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/;
const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function formatPhoneBySpec(rawValue) {
  let digits = String(rawValue || "").replace(/\D/g, "");
  if (!digits) {
    return "";
  }

  if (digits[0] === "8") {
    digits = "7" + digits.slice(1);
  } else if (digits[0] !== "7") {
    digits = "7" + digits;
  }

  digits = digits.slice(0, 11);

  let result = "+7";
  if (digits.length > 1) {
    result += "(" + digits.slice(1, 4);
  }
  if (digits.length >= 4) {
    result += ")";
  }
  if (digits.length > 4) {
    result += "-" + digits.slice(4, 7);
  }
  if (digits.length > 7) {
    result += "-" + digits.slice(7, 9);
  }
  if (digits.length > 9) {
    result += "-" + digits.slice(9, 11);
  }

  return result;
}

document.addEventListener("DOMContentLoaded", () => {
  initReviewsSlider();
  initCalculator();
  initPhoneMask();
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

  const basePriceByDuration = {
    45: 1100,
    60: 1400,
    90: 1900
  };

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
    } catch (_) {}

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

function initPhoneMask() {
  const phoneInput = document.getElementById("phone") || document.querySelector('input[type="tel"]');
  if (!phoneInput) {
    return;
  }

  function applyMask(event) {
    const input = event.target;
    const raw = input.value;

    if (event.inputType === "deleteContentBackward") {
      const digitsOnly = raw.replace(/\D/g, "");
      if (digitsOnly.length <= 1) {
        input.value = "";
        return;
      }
    }

    input.value = formatPhoneBySpec(raw);
  }

  phoneInput.addEventListener("input", applyMask);

  phoneInput.addEventListener("keydown", (event) => {
    if (event.key !== "Backspace") {
      return;
    }

    const pos = phoneInput.selectionStart ?? phoneInput.value.length;
    const end = phoneInput.selectionEnd ?? pos;
    if (pos !== end || pos === 0) {
      return;
    }

    const charBefore = phoneInput.value[pos - 1];
    if (charBefore === ")" || charBefore === "-") {
      event.preventDefault();
      const digits = phoneInput.value.replace(/\D/g, "");
      phoneInput.value = digits.length > 2 ? formatPhoneBySpec(digits.slice(0, -1)) : "";
    }
  });

  phoneInput.addEventListener("focus", () => {
    if (!phoneInput.value.trim()) {
      phoneInput.value = "+7(";
    }
  });

  phoneInput.addEventListener("blur", () => {
    if (phoneInput.value === "+7(" || phoneInput.value === "+7") {
      phoneInput.value = "";
    }
  });
}

function initSignupForm() {
  const form = document.getElementById("signupForm");
  if (!form) {
    return;
  }

  const fioInput = document.getElementById("fio");
  const phoneInput = document.getElementById("phone");
  const emailInput = document.getElementById("email");
  const courseSelect = document.getElementById("course");
  const consentInput = document.getElementById("consent");
  const submitBtn = form.querySelector('button[type="submit"]');
  const alertBox = document.getElementById("formAlert");
  const summaryBox = document.getElementById("signupSummary");

  const errorEls = {
    fio: document.getElementById("fioError"),
    phone: document.getElementById("phoneError"),
    email: document.getElementById("emailError"),
    course: document.getElementById("courseError"),
    consent: document.getElementById("consentError")
  };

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

  function setFieldState(fieldName, message) {
    const group = form.querySelector(`[data-field="${fieldName}"]`);
    const errEl = errorEls[fieldName];
    const control = {
      fio: fioInput,
      phone: phoneInput,
      email: emailInput,
      course: courseSelect,
      consent: consentInput
    }[fieldName];

    if (errEl) {
      errEl.textContent = message || "";
    }

    if (group) {
      group.classList.toggle("is-invalid", Boolean(message));
      group.classList.toggle("is-valid", !message);
    }

    if (control && control.type !== "checkbox") {
      control.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }

  function validateField(fieldName) {
    if (fieldName === "fio") {
      const value = fioInput?.value.trim().replace(/\s+/g, " ") || "";
      if (!value) {
        setFieldState("fio", "Поле ФИО обязательно для заполнения.");
        return false;
      }
      if (!RE_FIO.test(value)) {
        setFieldState("fio", "ФИО должно содержать только буквы кириллицы и пробелы.");
        return false;
      }
      setFieldState("fio", "");
      return true;
    }

    if (fieldName === "phone") {
      const value = phoneInput?.value.trim() || "";
      if (!value) {
        setFieldState("phone", "Поле телефона обязательно для заполнения.");
        return false;
      }
      if (!RE_PHONE.test(value)) {
        setFieldState("phone", "Введите номер в формате +7(XXX)-XXX-XX-XX.");
        return false;
      }
      setFieldState("phone", "");
      return true;
    }

    if (fieldName === "email") {
      const value = emailInput?.value.trim() || "";
      if (!value) {
        setFieldState("email", "Поле Email обязательно для заполнения.");
        return false;
      }
      if (!RE_EMAIL.test(value)) {
        setFieldState("email", "Введите корректный Email (например, example@mail.ru).");
        return false;
      }
      setFieldState("email", "");
      return true;
    }

    if (fieldName === "course") {
      const value = courseSelect?.value || "";
      if (!value) {
        setFieldState("course", "Выберите курс из списка — поле обязательно.");
        return false;
      }
      setFieldState("course", "");
      return true;
    }

    if (fieldName === "consent") {
      if (!consentInput?.checked) {
        setFieldState("consent", "Необходимо подтвердить согласие на обработку данных.");
        return false;
      }
      setFieldState("consent", "");
      return true;
    }

    return true;
  }

  function showAlert(type, message) {
    if (!alertBox) return;
    alertBox.className = `signup-alert signup-alert--${type}`;
    alertBox.textContent = message;
    alertBox.hidden = false;
    alertBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function sendToServer(payload) {
    const res = await fetch("../server/save.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    let data = null;
    try {
      data = await res.json();
    } catch (_) {
      throw new Error("Сервер вернул некорректный ответ.");
    }

    if (!res.ok || !data?.ok) {
      if (data?.errors && typeof data.errors === "object") {
        Object.entries(data.errors).forEach(([field, msg]) => {
          setFieldState(field, msg);
        });
      }
      throw new Error(data?.message || "Ошибка сохранения заявки.");
    }

    return data;
  }

  ["fio", "email", "course"].forEach((name) => {
    const el = { fio: fioInput, email: emailInput, course: courseSelect }[name];
    el?.addEventListener("blur", () => validateField(name));
    el?.addEventListener("input", () => {
      if (form.querySelector(`[data-field="${name}"]`)?.classList.contains("is-invalid")) {
        validateField(name);
      }
    });
  });

  phoneInput?.addEventListener("blur", () => validateField("phone"));
  phoneInput?.addEventListener("input", () => {
    if (form.querySelector('[data-field="phone"]')?.classList.contains("is-invalid")) {
      validateField("phone");
    }
  });

  courseSelect?.addEventListener("change", () => validateField("course"));
  consentInput?.addEventListener("change", () => validateField("consent"));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fields = ["fio", "phone", "email", "course", "consent"];
    const results = fields.map((name) => validateField(name));
    const allValid = results.every(Boolean);

    if (!allValid) {
      showAlert("error", "Проверьте выделенные поля на форме — исправьте ошибки и повторите отправку.");
      const firstInvalid = form.querySelector(".signup-group.is-invalid input, .signup-group.is-invalid select");
      firstInvalid?.focus();
      return;
    }

    const cleanFio = fioInput.value.trim().replace(/\s+/g, " ");
    const cleanEmail = emailInput.value.trim();
    const cleanPhone = phoneInput.value.trim();
    const chosenCourseValue = courseSelect.value;

    if (submitBtn) {
      submitBtn.disabled = true;
    }

    try {
      const serverData = await sendToServer({
        fio: cleanFio,
        phone: cleanPhone,
        email: cleanEmail,
        course: chosenCourseValue,
        consent: Boolean(consentInput.checked)
      });

      const extraInfo = total ? ` (стоимость по расчёту: ${total} ₽)` : "";
      const idInfo = serverData?.id ? ` №${serverData.id}` : "";

      showAlert(
        "success",
        `Заявка${idInfo} оформлена и сохранена: ${cleanFio}, курс «${chosenCourseValue}», телефон ${cleanPhone}, почта ${cleanEmail}${extraInfo}.`
      );

      form.reset();
      form.querySelectorAll(".signup-group").forEach((grp) => {
        grp.classList.remove("is-valid", "is-invalid");
      });
    } catch (err) {
      showAlert("error", err?.message || "Не удалось отправить заявку на сервер.");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
      }
    }
  });
}