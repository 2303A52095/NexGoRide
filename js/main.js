document.addEventListener("DOMContentLoaded", function () {
  const page = document.body.dataset.page;
  const auth = window.NexGoAuth;

  if (!auth) {
    return;
  }

  bindLogoutActions(auth);

  if (page === "login") {
    auth.initLoginPage();
    return;
  }

  if (page === "register") {
    auth.initRegisterPage();
    return;
  }

  if (!auth.requireAuth()) {
    return;
  }

  populateUserName(auth);

  if (page === "dashboard" && window.NexGoDashboard) {
    window.NexGoDashboard.updateDashboardStats();
    window.NexGoDashboard.renderRecentRides();
    window.NexGoDashboard.initBookingForm();
  }

  if (page === "rides" && window.NexGoDashboard) {
    window.NexGoDashboard.initRidesPage();
  }

  if (page === "profile") {
    initProfilePage(auth);
  }
});

function bindLogoutActions(auth) {
  document.querySelectorAll("[data-logout]").forEach(function (button) {
    button.addEventListener("click", function () {
      auth.logout();
    });
  });
}

function populateUserName(auth) {
  const user = auth.getCurrentUser();
  if (!user) {
    return;
  }

  document.querySelectorAll("[data-user-name]").forEach(function (node) {
    node.textContent = user.name;
  });
}

function initProfilePage(auth) {
  const user = auth.getCurrentUser();
  if (!user) {
    return;
  }

  const form = document.getElementById("profileForm");
  const message = document.getElementById("profileMessage");
  const submitButton = form.querySelector(".primary-btn");
  const nameLabel = document.getElementById("profileName");
  const emailLabel = document.getElementById("profileEmail");
  const avatar = document.getElementById("profileAvatar");

  function syncProfileView(currentUser) {
    nameLabel.textContent = currentUser.name;
    emailLabel.textContent = currentUser.email;
    avatar.textContent = currentUser.name.charAt(0).toUpperCase();
    form.elements["name"].value = currentUser.name;
    form.elements["email"].value = currentUser.email;
    document.querySelectorAll("[data-user-name]").forEach(function (node) {
      node.textContent = currentUser.name;
    });
  }

  syncProfileView(user);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    auth.clearFieldErrors(form);
    auth.clearMessage(message);

    const name = form.elements["name"].value.trim();
    const email = form.elements["email"].value.trim();
    let hasError = false;

    if (!name) {
      auth.showFieldError(form, "name", "Name is required.");
      hasError = true;
    }

    if (!email) {
      auth.showFieldError(form, "email", "Email is required.");
      hasError = true;
    } else if (!auth.validateEmail(email)) {
      auth.showFieldError(form, "email", "Enter a valid email address.");
      hasError = true;
    }

    if (hasError) {
      auth.showMessage(message, "error", "Please fix the highlighted fields.");
      return;
    }

    auth.setButtonLoading(submitButton, true);

    window.setTimeout(function () {
      const result = auth.updateProfile({ name: name, email: email });
      auth.setButtonLoading(submitButton, false);

      if (!result.ok) {
        if (result.field) {
          auth.showFieldError(form, result.field, result.message);
        }
        auth.showMessage(message, "error", result.message || "Unable to update profile.");
        return;
      }

      syncProfileView(auth.getCurrentUser());
      auth.showMessage(message, "success", "Profile updated successfully.");
    }, 500);
  });
}
