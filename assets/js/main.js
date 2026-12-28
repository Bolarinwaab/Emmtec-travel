document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "×" : "☰";
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "☰";
    }));
  }

  const params = new URLSearchParams(window.location.search);
  const enquiryForm = document.getElementById("enquiry-form");
  if (enquiryForm) {
    const interest = params.get("interest");
    const destination = params.get("destination");
    const message = params.get("message");
    if (interest) {
      const select = enquiryForm.querySelector('[name="interest"]');
      if (select) {
        const option = [...select.options].find(item => item.text.toLowerCase() === interest.toLowerCase());
        if (option) select.value = option.value;
      }
    }
    if (destination) {
      const field = enquiryForm.querySelector('[name="destination"]');
      if (field) field.value = destination;
    }
    if (message) {
      const field = enquiryForm.querySelector('[name="message"]');
      if (field) field.value = message;
    }

    enquiryForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!enquiryForm.reportValidity()) return;
      const data = new FormData(enquiryForm);
      const subject = "EMMTEC website enquiry — " + (data.get("interest") || "General enquiry");
      const body = [
        "New enquiry for EMMTEC Global Travel & Study",
        "",
        "Name: " + data.get("name"),
        "Customer email: " + data.get("email"),
        "Interest: " + data.get("interest"),
        "Destination / university / route: " + (data.get("destination") || "Not specified"),
        "",
        "Enquiry details:",
        data.get("message")
      ].join("\n");
      const recipient = "emmtecsystemsinternational@gmail.com";
      const mailto = "mailto:" + recipient + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      const status = document.getElementById("form-status");
      if (status) status.textContent = "Opening your email application. Review the message and press Send to submit your enquiry.";
      window.location.href = mailto;
    });
  }

  const studyForm = document.getElementById("study-search-form");
  if (studyForm) {
    studyForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!studyForm.reportValidity()) return;
      const data = new FormData(studyForm);
      const details = [
        "Study opportunity search request",
        "Destination: " + (data.get("destination") || "Any destination"),
        "Qualification: " + (data.get("level") || "Any level"),
        "Course / subject: " + (data.get("subject") || "Not specified"),
        "Funding preference: " + (data.get("funding") || "Any funding option"),
        "Preferred intake: " + (data.get("intake") || "Flexible"),
        "English requirement: " + (data.get("english") || "Open to options"),
        "",
        "Please help me identify suitable universities, admission routes and scholarship opportunities. Please share official source links and current deadlines where available."
      ].join("\n");
      const destination = data.get("destination") || "";
      const query = new URLSearchParams({interest:"Study abroad", destination, message:details});
      window.location.href = "contact.html?" + query.toString();
    });
  }

  const flightForm = document.getElementById("flight-search-form");
  if (flightForm) {
    const depart = flightForm.querySelector('[name="departure"]');
    const returnDate = flightForm.querySelector('[name="returnDate"]');
    const tripInputs = flightForm.querySelectorAll('[name="trip"]');
    const syncTrip = () => {
      const selected = flightForm.querySelector('[name="trip"]:checked');
      const oneWay = selected && selected.value === "One way";
      if (returnDate) {
        returnDate.disabled = Boolean(oneWay);
        if (oneWay) returnDate.value = "";
        returnDate.required = !oneWay;
      }
    };
    tripInputs.forEach(input => input.addEventListener("change", syncTrip));
    syncTrip();
    if (depart) {
      const today = new Date();
      const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
      depart.min = localToday;
      if (returnDate) returnDate.min = localToday;
      depart.addEventListener("change", () => {
        if (returnDate) {
          returnDate.min = depart.value || localToday;
          if (returnDate.value && returnDate.value < returnDate.min) returnDate.value = "";
        }
      });
    }
    flightForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!flightForm.reportValidity()) return;
      const data = new FormData(flightForm);
      if (data.get("trip") === "Return" && data.get("returnDate") < data.get("departure")) {
        if (returnDate) returnDate.setCustomValidity("Return date must be on or after the departure date.");
        if (returnDate) returnDate.reportValidity();
        if (returnDate) returnDate.setCustomValidity("");
        return;
      }
      const details = [
        "Flight options request",
        "Trip type: " + data.get("trip"),
        "From: " + data.get("origin"),
        "To: " + data.get("destination"),
        "Departure: " + data.get("departure"),
        "Return: " + (data.get("returnDate") || "Not applicable"),
        "Passengers: " + data.get("passengers"),
        "Cabin: " + data.get("cabin"),
        "",
        "Please advise on available flight options and the full fare breakdown. I understand this is an enquiry only and no seat has been reserved."
      ].join("\n");
      const query = new URLSearchParams({
        interest:"Travel support",
        destination:data.get("origin") + " to " + data.get("destination"),
        message:details
      });
      window.location.href = "contact.html?" + query.toString();
    });
  }
});