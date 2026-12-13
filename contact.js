import { isLiveConfigured, submitEnquiry } from "./data.js";

const form = document.getElementById("enquiry-form");
const submitButton = form.querySelector('button[type="submit"]');
const statusMessage = document.getElementById("enquiry-status");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const endpoint = form.dataset.endpoint?.trim();
  if (!endpoint && !isLiveConfigured) {
    statusMessage.textContent = "Online enquiries are currently unavailable. Please email our team below.";
    return;
  }

  const fields = new URLSearchParams(new FormData(form));
  submitButton.disabled = true;
  submitButton.setAttribute("aria-busy", "true");
  statusMessage.textContent = "Sending your enquiry…";

  try {
    await submitEnquiry(fields, endpoint);

    const currentFields = new URLSearchParams(new FormData(form));
    if (currentFields.toString() === fields.toString()) form.reset();
    statusMessage.textContent = "Your enquiry was sent.";
  } catch {
    statusMessage.textContent = "We couldn’t confirm delivery. Please email our team below.";
  } finally {
    submitButton.disabled = false;
    submitButton.removeAttribute("aria-busy");
  }
});

submitButton.disabled = false;
