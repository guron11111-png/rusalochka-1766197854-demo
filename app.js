(() => {
  const form = document.querySelector("#booking-form");
  if (form) {
    const daysBox = form.querySelector("[data-days]");
    const timesBox = form.querySelector("[data-times]");
    const messageEl = form.querySelector("[data-message]");
    const statusEl = form.querySelector("[data-status]");
    const viberBtn = form.querySelector("[data-viber]");
    const callLink = form.querySelector("[data-call]");
    const services = [...form.querySelectorAll('input[name="service"]')];
    const weekdays = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
    const months = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
    const slots = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];
    const today = new Date();
    const currentHour = today.getHours();

    // Если сегодня уже поздно, предлагаем завтра
    const firstDay = currentHour >= 21 ? 1 : 0;

    // 7 дней вперёд
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const label = i === 0 ? "Сегодня" : i === 1 ? "Завтра" : `${weekdays[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
      daysBox.insertAdjacentHTML(
        "beforeend",
        `<label class="chip"><input type="radio" name="day" value="${i}" data-label="${label}"${i === firstDay ? " checked" : ""}><span>${label}</span></label>`
      );
    }

    // Окна с 08:00 до 22:00; для сегодняшнего дня по умолчанию – ближайшее будущее
    let defaultTime = "10:00";
    if (firstDay === 0) {
      const next = slots.find((t) => Number(t.slice(0, 2)) >= currentHour + 1);
      if (next) defaultTime = next;
    }
    slots.forEach((t) => {
      timesBox.insertAdjacentHTML(
        "beforeend",
        `<label class="chip"><input type="radio" name="time" value="${t}"${t === defaultTime ? " checked" : ""}><span>${t}</span></label>`
      );
    });

    const buildMessage = () => {
      const service = form.querySelector('input[name="service"]:checked');
      const day = form.querySelector('input[name="day"]:checked');
      const time = form.querySelector('input[name="time"]:checked');
      const serviceName = service ? service.value.toLowerCase() : "услуга";
      const dayName = day ? day.dataset.label.toLowerCase() : "день";
      const timeName = time ? time.value : "время уточню";
      messageEl.textContent = `Здравствуйте! Хочу записаться в «Русалочку»: ${serviceName}, ${dayName} в ${timeName}. Подскажите, пожалуйста, свободно ли это время.`;
    };

    form.addEventListener("change", () => {
      buildMessage();
      statusEl.hidden = true;
    });
    buildMessage();

    // Ссылки из карточек услуг: выбрать услугу и перейти к окнам записи
    document.querySelectorAll("[data-service-link]").forEach((link) => {
      link.addEventListener("click", () => {
        const input = services.find((item) => item.value === link.dataset.serviceLink);
        if (input) {
          input.checked = true;
          buildMessage();
        }
      });
    });

    const copyText = async () => {
      try {
        await navigator.clipboard.writeText(messageEl.textContent);
        return true;
      } catch (_) {
        const range = document.createRange();
        range.selectNodeContents(messageEl);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        let ok = false;
        try { ok = document.execCommand("copy"); } catch (_) {}
        selection.removeAllRanges();
        return ok;
      }
    };

    // Звонок: копируем текст заявки, чтобы продиктовать или вставить в Viber
    if (callLink) {
      callLink.addEventListener("click", async () => {
        const copied = await copyText();
        statusEl.hidden = false;
        statusEl.textContent = copied
          ? "Текст заявки скопирован. Продиктуйте его по телефону или вставьте в Viber."
          : "Текст заявки – в блоке выше: продиктуйте его по телефону или вставьте в Viber.";
      });
    }

    // Viber: копируем текст заявки и открываем чат
    viberBtn.addEventListener("click", async () => {
      const copied = await copyText();
      statusEl.hidden = false;
      statusEl.textContent = copied
        ? "Текст заявки скопирован. Открываю Viber – вставьте его в чат."
        : "Скопируйте текст заявки из блока выше и вставьте его в Viber.";
      window.open("https://viber.click/83822421494", "_blank", "noopener");
    });
  }

  // Тень у шапки после прокрутки
  const topbar = document.querySelector("[data-topbar]");
  const onScroll = () => topbar && topbar.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
