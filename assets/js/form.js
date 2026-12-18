document.addEventListener("input", (event) => {
  const form = event.target.closest(".submit-email-form");
  if (form) form.querySelector('[role="status"]').textContent = "";
});

document.addEventListener("submit", async (event) => {
  const form = event.target;
  if (!form.matches(".submit-email-form")) return;
  event.preventDefault();

  const button = form.querySelector('button[type="submit"]');
  if (button.disabled) return;
  const input = form.elements.email;
  const status = form.querySelector('[role="status"]');
  const retry = "Invites are temporarily unavailable. Please try again later.";
  button.disabled = true;
  input.readOnly = true;
  status.textContent = "Requesting your invitation...";

  try {
    const response = await fetch("https://60jg71nvag.execute-api.us-east-1.amazonaws.com/prod/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: input.value.trim() }),
      signal: AbortSignal.timeout(15000),
    });
    const { message } = await response.json();
    if (response.status === 400) {
      status.textContent = message === "Invalid email address"
        ? "Enter a valid email address."
        : "We couldn't send an invite for this request.";
    } else if (response.ok && ["Invitation sent.", "Invitation pending.", "Invitation already."].includes(message)) {
      status.textContent = "Check your email for a Slack invitation.";
    } else {
      status.textContent = retry;
    }
  } catch {
    status.textContent = retry;
  } finally {
    input.readOnly = false;
    button.disabled = false;
  }
});
