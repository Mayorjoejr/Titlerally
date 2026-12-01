/* Public contact settings. Set an HTTPS endpoint that accepts JSON and returns
   a successful HTTP status only after accepting the enquiry. Never put secrets here. */
window.TITLE_RALLY_CONTACT = Object.assign({
  email: "support@titlerally.online", phone: "", bookingUrl: "", enquiryEndpoint: "", social: {}
}, window.TITLE_RALLY_CONTACT);

(() => {
  const config = window.TITLE_RALLY_CONTACT;
  const key = "title-rally:requested-form-transfer";

  const labels = {
    name: "Full name", email: "Email", phone: "Phone", country: "Country", title: "Book title",
    stage: "Publishing stage", genre: "Genre", services: "Support requested", goal: "Primary goal",
    timeline: "Ideal timeline", budget: "Budget", description: "Project", consent: "Permission to reply"
  };
  function values(form) {
    const data = new FormData(form);
    return {...Object.fromEntries(data), services: data.getAll("services")};
  }
  function brief(data) {
    return Object.entries(labels).filter(([k]) => data[k]?.length)
      .map(([k, label]) => label + ": " + (Array.isArray(data[k]) ? data[k].join(", ") : data[k])).join("\n");
  }
  function save(name, body) {
    const url = URL.createObjectURL(new Blob([body], {type:"text/plain;charset=utf-8"}));
    const a = document.createElement("a");
    a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function valid(container, message) {
    message.textContent = "";
    const services = container.querySelectorAll('[name="services"]');
    if (services.length) {
      services[0].setCustomValidity(Array.from(services).some(c => c.checked) ? "" : "Choose at least one service.");
    }
    const first = [...container.querySelectorAll("input,select,textarea")].find(el => !el.checkValidity());
    if (first) {
      message.textContent = first.validationMessage; first.focus(); first.reportValidity(); return false;
    }
    return true;
  }
  function roadmap(data) {
    const starts = {
      "I have a book idea": "Write a one-page premise naming the reader, the central promise and three chapters you could write now.",
      "I’m currently writing": "Map your draft chapter by chapter. Mark the gaps and choose a manageable writing schedule.",
      "My manuscript is complete": "Start with an editorial assessment. Resolve structural changes before copyediting, cover design and interior proofs.",
      "My book is already published": "Review the current edition, cover thumbnail, sales description and sample together to identify where reader interest drops.",
      "My published book needs more visibility": "Audit your listing and write a clear reader profile before allocating a promotional budget."
    };
    const goals = {
      "Finish a compelling manuscript": "Reserve a revision pass for structure, then test a sample chapter with readers in your genre.",
      "Publish a professional edition": "Agree the formats, editorial checks and proof approvals for your release checklist.",
      "Prepare for launch": "Work backwards from your release date to schedule proofs, retailer listings and reader outreach.",
      "Reach more readers": "Select one discovery channel and a measure of reader interest, then compare the response across two campaign messages.",
      "Build an author platform": "Give readers a destination with a clear author biography, a book page and an invitation to hear about the next release."
    };
    const services = data.services.includes("Help me choose") && data.services.length === 1 ? "Discuss the largest gap with a publishing specialist and agree one priority." : "Scope your requested support (" + data.services.filter(x => x !== "Help me choose").join(", ") + ") against one sample chapter or current listing.";
    return [starts[data.stage], services, goals[data.goal], "Use your " + data.genre.toLowerCase() + " readership as the test for each creative choice. " + (data.timeline === "My timeline is flexible" ? "Set the first review date after assessing the scope." : "Check your preferred timing (" + data.timeline.toLowerCase() + ") against editorial and proofing lead times.")];
  }
  function fill(form, data) {
    for (const [name, value] of Object.entries(data)) {
      const inputs = [...form.elements].filter(el => el.name === name);
      inputs.forEach(el => {
        if (el.type === "checkbox" || el.type === "radio") el.checked = [].concat(value).includes(el.value);
        else el.value = value;
      });
    }
    if (data.goal && !form.elements.description.value) form.elements.description.value = "My main goal is to " + data.goal.toLowerCase() + ".";
  }
  function init() {
    document.querySelectorAll("[data-assessment]").forEach(root => {
      const form = root.querySelector("form"), steps = [...form.querySelectorAll("[data-step]")];
      const next = form.querySelector("[data-next]"), back = form.querySelector("[data-back]"), error = form.querySelector("[data-error]"), result = root.querySelector("[data-roadmap]");
      let step = 0, data, recommendations;
      function display(focus) {
        steps.forEach((el,i) => { el.hidden = i !== step; el.disabled = i !== step; });
        form.querySelector("[data-count]").textContent = "Step " + (step + 1) + " of " + steps.length;
        form.querySelector("progress").value = step + 1;
        next.textContent = step === steps.length - 1 ? "Discover my book’s next step" : "Continue";
        back.hidden = !step; error.textContent = "";
        if (focus) { const legend = steps[step].querySelector("legend"); legend.tabIndex = -1; legend.focus(); }
      }
      display(false);
      back.onclick = () => { step--; display(true); };
      form.onsubmit = event => {
        event.preventDefault();
        if (!valid(steps[step], error)) return;
        if (step < steps.length - 1) { step++; display(true); return; }
        steps.forEach(el => el.disabled = false); data = values(form); recommendations = roadmap(data);
        root.querySelector("[data-result-title]").textContent = data.name.trim() ? data.name.trim() + ", here’s your next chapter." : "Here’s your next chapter.";
        const list = root.querySelector("[data-result-list]"); list.replaceChildren();
        recommendations.forEach(t => { const li = document.createElement("li"); li.textContent = t; list.append(li); });
        form.hidden = true; result.hidden = false; result.focus();
      };
      root.querySelector("[data-edit]").onclick = () => { step = 0; result.hidden = true; form.hidden = false; display(true); };
      root.querySelector("[data-save]").onclick = () => save("Title-Rally-roadmap.txt", "TITLE RALLY\nYour publishing roadmap\n\n" + brief(data) + "\n\n" + recommendations.map((t,i) => (i+1) + ". " + t).join("\n\n"));
      root.querySelector("[data-handoff]").addEventListener("click", () => {
        const target = document.querySelector("[data-enquiry] form");
        if (target) { fill(target,data); return; }
        try { sessionStorage.setItem(key, JSON.stringify(data)); } catch {}
      });
    });
    document.querySelectorAll("[data-enquiry]").forEach(root => {
      const form = root.querySelector("form"), button = root.querySelector("[data-submit]");
      const status = root.querySelector("[data-status]"), error = root.querySelector("[data-error]");
      const mode = config.enquiryEndpoint ? "endpoint" : config.email ? "email" : "local";
      if (mode !== "local") {
        const copy = root.querySelector("[data-copy-brief]");
        copy.hidden = false;
        copy.onclick = () => save("Title-Rally-project-brief.txt", "TITLE RALLY\nPublishing enquiry\n\n" + brief(values(form)));
        root.querySelector("[data-consent]").hidden = false;
        form.elements.consent.required = true;
        button.textContent = mode === "email" ? "Open email draft" : "Send my enquiry";
        root.querySelector("[data-mode]").textContent = mode === "email" ? "Your email app will prepare a message to " + config.email + ". Review it and press Send to deliver your enquiry." : "Your details will be sent to Title Rally so the team can respond to this project.";
      } else {
        root.querySelector("[data-mode]").textContent = "Download a private copy to share with the team. This form currently saves your brief on your device.";
      }
      if (config.bookingUrl) { const a = root.querySelector("[data-booking]"); a.href = config.bookingUrl; a.hidden = false; }
      try {
        const stored = sessionStorage.getItem(key);
        if (stored) { sessionStorage.removeItem(key); fill(form, JSON.parse(stored)); }
      } catch {}
      form.onsubmit = async event => {
        event.preventDefault(); status.textContent = "";
        if (button.disabled || !valid(form,error)) return;
        const data = values(form), content = "TITLE RALLY\nPublishing enquiry\n\n" + brief(data);
        if (mode === "local") { save("Title-Rally-project-brief.txt", content); status.textContent = "Your project brief is ready to download. You can share the saved file when you’re ready."; return; }
        if (mode === "email") { location.href = "mailto:" + encodeURIComponent(config.email) + "?subject=" + encodeURIComponent("Publishing enquiry from " + data.name) + "&body=" + encodeURIComponent(content); status.textContent = "Send the prepared message from your email app to complete your enquiry."; return; }
        button.disabled = true; status.textContent = "Sending your enquiry…";
        const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 15000);
        try {
          const response = await fetch(config.enquiryEndpoint, {method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:JSON.stringify(data),signal:controller.signal});
          if (!response.ok) throw Error("Delivery failed");
          status.textContent = "Thank you. Title Rally received your enquiry and can reply using the details you provided."; form.reset();
        } catch {status.textContent = ""; error.textContent = "Delivery could not be confirmed. Your answers are still here. Please check your connection before trying again.";}
        finally { clearTimeout(timeout); button.disabled = false; }
      };
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
