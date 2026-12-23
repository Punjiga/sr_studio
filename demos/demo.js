(() => {
  const form = document.querySelector("[data-demo]");
  if (!form) return;

  const isEnglish = document.documentElement.lang.toLowerCase().startsWith("en");
  const result = form.querySelector(".demo-result");
  if (form.dataset.demo === "dental") {
    const service = form.elements.servicio;
    document.querySelectorAll("[data-option]").forEach(link => {
      link.addEventListener("click", () => {
        service.value = link.dataset.option;
        result.textContent = "";
      });
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      result.textContent = isEnglish
        ? `Sample message: Hello, I'd like to enquire about ${service.value.toLowerCase()}. Could you let me know your availability?`
        : `Mensaje de muestra: Hola, me gustaría consultar sobre ${service.value.toLowerCase()}. ¿Podrían indicarme su disponibilidad?`;
    });
  }

  if (form.dataset.demo === "glamping") {
    const arrival = form.elements.llegada;
    const departure = form.elements.salida;
    const guests = form.elements.huespedes;
    const formatDate = new Intl.DateTimeFormat(isEnglish ? "en-US" : "es-CR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    });
    const dateToday = new Date();
    const localToday = new Date(Date.UTC(dateToday.getFullYear(), dateToday.getMonth(), dateToday.getDate()));
    arrival.min = localToday.toISOString().slice(0, 10);

    function updateDeparture() {
      const earliest = new Date((arrival.value || arrival.min) + "T00:00:00Z");
      earliest.setUTCDate(earliest.getUTCDate() + 1);
      departure.min = earliest.toISOString().slice(0, 10);
      const invalidDeparture = departure.value && departure.value < departure.min;
      const departureMessage = isEnglish
        ? "Choose a check-out date after your check-in date."
        : "Elegí una fecha de salida posterior a la llegada.";
      departure.setCustomValidity(invalidDeparture ? departureMessage : "");
    }

    updateDeparture();
    arrival.addEventListener("change", updateDeparture);
    departure.addEventListener("change", updateDeparture);
    form.addEventListener("submit", event => {
      event.preventDefault();
      updateDeparture();
      if (!form.reportValidity()) return;
      const start = formatDate.format(new Date(arrival.value + "T00:00:00Z"));
      const end = formatDate.format(new Date(departure.value + "T00:00:00Z"));
      result.textContent = isEnglish
        ? `Sample message: Hello, I'd like to check availability for ${guests.value}, from ${start} to ${end}. Could you please share your rates and direct booking terms?`
        : `Mensaje de muestra: Hola, quisiera consultar disponibilidad para ${guests.value}, del ${start} al ${end}. ¿Podrían indicarme el precio y las condiciones de reserva directa?`;
    });
  }

  form.addEventListener("input", () => { result.textContent = ""; });

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
  }
})();
