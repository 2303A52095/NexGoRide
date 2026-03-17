(function () {
  const USERS_KEY = "nexgo_users";
  const SESSION_KEY = "nexgo_session";
  const RIDES_KEY = "nexgo_rides";

  const defaultUsers = [
    {
      id: "user_demo_1",
      name: "Alex Morgan",
      email: "alex@nexgoride.com",
      password: "DemoPass123"
    }
  ];

  const defaultRides = [
    {
      id: "ride_demo_1",
      userEmail: "alex@nexgoride.com",
      pickup: "Airport Terminal 2",
      drop: "Downtown Tech Park",
      type: "Car",
      datetime: "2026-03-18T09:30",
      status: "Upcoming"
    },
    {
      id: "ride_demo_2",
      userEmail: "alex@nexgoride.com",
      pickup: "Metro Central",
      drop: "Riverside Residency",
      type: "Auto",
      datetime: "2026-03-12T19:15",
      status: "Completed"
    },
    {
      id: "ride_demo_3",
      userEmail: "alex@nexgoride.com",
      pickup: "City Mall",
      drop: "Innovation Hub",
      type: "Bike",
      datetime: "2026-03-17T14:00",
      status: "Active"
    }
  ];

  function initStorage() {
    if (!readJson(USERS_KEY)) {
      localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
    }

    if (!readJson(RIDES_KEY)) {
      localStorage.setItem(RIDES_KEY, JSON.stringify(defaultRides));
    }
  }

  function readJson(key) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      return null;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getUsers() {
    return readJson(USERS_KEY) || [];
  }

  function saveUsers(users) {
    writeJson(USERS_KEY, users);
  }

  function getRides() {
    return readJson(RIDES_KEY) || [];
  }

  function saveRides(rides) {
    writeJson(RIDES_KEY, rides);
  }

  function getSessionStorage(rememberMe) {
    return rememberMe ? localStorage : sessionStorage;
  }

  function setSession(user, rememberMe) {
    const payload = {
      isLoggedIn: true,
      userEmail: user.email,
      userName: user.name
    };

    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    getSessionStorage(rememberMe).setItem(SESSION_KEY, JSON.stringify(payload));
  }

  function getSession() {
    const localSession = localStorage.getItem(SESSION_KEY);
    const sessionValue = sessionStorage.getItem(SESSION_KEY);
    const raw = localSession || sessionValue;
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  }

  function isLoggedIn() {
    const session = getSession();
    return Boolean(session && session.isLoggedIn);
  }

  function getCurrentUser() {
    const session = getSession();
    if (!session) {
      return null;
    }

    const user = getUsers().find(function (item) {
      return item.email.toLowerCase() === session.userEmail.toLowerCase();
    });

    return user || null;
  }

  function requireAuth() {
    if (!isLoggedIn()) {
      window.location.href = "index.html";
      return false;
    }

    return true;
  }

  function redirectIfAuthenticated() {
    if (isLoggedIn()) {
      window.location.href = "dashboard.html";
    }
  }

  function logout() {
    clearSession();
    window.location.href = "index.html";
  }

  function findUserByEmail(email) {
    return getUsers().find(function (user) {
      return user.email.toLowerCase() === email.toLowerCase();
    });
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
  }

  function showFieldError(form, field, message) {
    const target = form.querySelector('[data-error-for="' + field + '"]');
    if (target) {
      target.textContent = message || "";
    }
  }

  function clearFieldErrors(form) {
    form.querySelectorAll(".field-error").forEach(function (node) {
      node.textContent = "";
    });
  }

  function showMessage(target, type, text) {
    if (!target) {
      return;
    }

    target.className = "form-message show " + type;
    target.textContent = text;
  }

  function clearMessage(target) {
    if (!target) {
      return;
    }

    target.className = "form-message";
    target.textContent = "";
  }

  function setButtonLoading(button, isLoading) {
    if (!button) {
      return;
    }

    button.classList.toggle("loading", isLoading);
    button.disabled = isLoading;
  }

  function scorePassword(password) {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  }

  function getPasswordStrength(password) {
    const score = scorePassword(password);

    if (!password) {
      return { label: "Waiting for password", width: "0%", color: "transparent" };
    }

    if (score <= 2) {
      return { label: "Weak", width: "33%", color: "#d64545" };
    }

    if (score <= 4) {
      return { label: "Medium", width: "66%", color: "#d19a18" };
    }

    return { label: "Strong", width: "100%", color: "#1d8f5d" };
  }

  function formatDateTime(datetime) {
    if (!datetime) {
      return "-";
    }

    const date = new Date(datetime);
    if (Number.isNaN(date.getTime())) {
      return datetime;
    }

    return date.toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  }

  function initLoginPage() {
    redirectIfAuthenticated();

    const form = document.getElementById("loginForm");
    if (!form) {
      return;
    }

    const message = document.getElementById("loginMessage");
    const submitButton = document.getElementById("loginButton");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFieldErrors(form);
      clearMessage(message);

      const email = form.elements["email"].value.trim();
      const password = form.elements["password"].value.trim();
      const rememberMe = form.elements["rememberMe"].checked;
      let hasError = false;

      if (!email) {
        showFieldError(form, "email", "Email is required.");
        hasError = true;
      } else if (!validateEmail(email)) {
        showFieldError(form, "email", "Enter a valid email address.");
        hasError = true;
      }

      if (!password) {
        showFieldError(form, "password", "Password is required.");
        hasError = true;
      }

      if (hasError) {
        showMessage(message, "error", "Please fix the errors and try again.");
        return;
      }

      setButtonLoading(submitButton, true);

      window.setTimeout(function () {
        const user = findUserByEmail(email);

        if (!user || user.password !== password) {
          setButtonLoading(submitButton, false);
          showMessage(message, "error", "Invalid email or password.");
          return;
        }

        setSession(user, rememberMe);
        window.location.href = "dashboard.html";
      }, 900);
    });
  }

  function initRegisterPage() {
    redirectIfAuthenticated();

    const form = document.getElementById("registerForm");
    if (!form) {
      return;
    }

    const message = document.getElementById("registerMessage");
    const passwordInput = document.getElementById("registerPassword");
    const strengthBar = document.getElementById("strengthBar");
    const strengthText = document.getElementById("strengthText");
    const submitButton = form.querySelector(".primary-btn");

    passwordInput.addEventListener("input", function () {
      const strength = getPasswordStrength(passwordInput.value);
      strengthBar.style.width = strength.width;
      strengthBar.style.backgroundColor = strength.color;
      strengthText.textContent = "Strength: " + strength.label;
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFieldErrors(form);
      clearMessage(message);

      const name = form.elements["name"].value.trim();
      const email = form.elements["email"].value.trim();
      const password = form.elements["password"].value;
      const confirmPassword = form.elements["confirmPassword"].value;
      let hasError = false;

      if (!name) {
        showFieldError(form, "name", "Name is required.");
        hasError = true;
      }

      if (!email) {
        showFieldError(form, "email", "Email is required.");
        hasError = true;
      } else if (!validateEmail(email)) {
        showFieldError(form, "email", "Enter a valid email address.");
        hasError = true;
      } else if (findUserByEmail(email)) {
        showFieldError(form, "email", "An account with this email already exists.");
        hasError = true;
      }

      if (!password) {
        showFieldError(form, "password", "Password is required.");
        hasError = true;
      } else if (password.length < 8) {
        showFieldError(form, "password", "Password must be at least 8 characters.");
        hasError = true;
      }

      if (!confirmPassword) {
        showFieldError(form, "confirmPassword", "Please confirm your password.");
        hasError = true;
      } else if (password !== confirmPassword) {
        showFieldError(form, "confirmPassword", "Passwords do not match.");
        hasError = true;
      }

      if (hasError) {
        showMessage(message, "error", "Review the highlighted fields and try again.");
        return;
      }

      setButtonLoading(submitButton, true);

      window.setTimeout(function () {
        const users = getUsers();
        users.push({
          id: "user_" + Date.now(),
          name: name,
          email: email,
          password: password
        });
        saveUsers(users);
        setButtonLoading(submitButton, false);
        form.reset();
        strengthBar.style.width = "0%";
        strengthText.textContent = "Strength: Waiting for password";
        showMessage(message, "success", "Registration successful. Redirecting to login...");
        window.setTimeout(function () {
          window.location.href = "index.html";
        }, 1200);
      }, 700);
    });
  }

  function updateProfile(data) {
    const users = getUsers();
    const currentUser = getCurrentUser();

    if (!currentUser) {
      return { ok: false, message: "User session not found." };
    }

    const emailTaken = users.some(function (user) {
      return user.email.toLowerCase() === data.email.toLowerCase() && user.id !== currentUser.id;
    });

    if (emailTaken) {
      return { ok: false, field: "email", message: "Email is already in use." };
    }

    const updatedUsers = users.map(function (user) {
      if (user.id === currentUser.id) {
        return {
          id: user.id,
          name: data.name,
          email: data.email,
          password: user.password
        };
      }

      return user;
    });

    const rides = getRides().map(function (ride) {
      if (ride.userEmail.toLowerCase() === currentUser.email.toLowerCase()) {
        return Object.assign({}, ride, { userEmail: data.email });
      }

      return ride;
    });

    saveUsers(updatedUsers);
    saveRides(rides);
    setSession({ name: data.name, email: data.email }, Boolean(localStorage.getItem(SESSION_KEY)));
    return { ok: true };
  }

  initStorage();

  window.NexGoAuth = {
    getUsers: getUsers,
    saveUsers: saveUsers,
    getRides: getRides,
    saveRides: saveRides,
    getSession: getSession,
    getCurrentUser: getCurrentUser,
    isLoggedIn: isLoggedIn,
    requireAuth: requireAuth,
    redirectIfAuthenticated: redirectIfAuthenticated,
    logout: logout,
    validateEmail: validateEmail,
    showFieldError: showFieldError,
    clearFieldErrors: clearFieldErrors,
    showMessage: showMessage,
    clearMessage: clearMessage,
    setButtonLoading: setButtonLoading,
    getPasswordStrength: getPasswordStrength,
    formatDateTime: formatDateTime,
    updateProfile: updateProfile,
    initLoginPage: initLoginPage,
    initRegisterPage: initRegisterPage
  };
})();
