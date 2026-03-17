(function () {
  function getAuth() {
    return window.NexGoAuth;
  }

  function getUserRides() {
    const auth = getAuth();
    const user = auth.getCurrentUser();

    if (!user) {
      return [];
    }

    return auth.getRides().filter(function (ride) {
      return ride.userEmail.toLowerCase() === user.email.toLowerCase();
    });
  }

  function updateDashboardStats() {
    const rides = getUserRides();
    const total = rides.length;
    const completed = rides.filter(function (ride) { return ride.status === "Completed"; }).length;
    const active = rides.filter(function (ride) { return ride.status === "Upcoming" || ride.status === "Active"; }).length;

    const totalNode = document.getElementById("totalRidesCard");
    const completedNode = document.getElementById("completedRidesCard");
    const activeNode = document.getElementById("activeBookingsCard");

    if (totalNode) totalNode.textContent = String(total);
    if (completedNode) completedNode.textContent = String(completed);
    if (activeNode) activeNode.textContent = String(active);
  }

  function renderRecentRides() {
    const auth = getAuth();
    const rides = getUserRides()
      .slice()
      .sort(function (a, b) { return new Date(b.datetime) - new Date(a.datetime); })
      .slice(0, 4);
    const container = document.getElementById("recentRideList");

    if (!container) {
      return;
    }

    if (!rides.length) {
      container.innerHTML = '<div class="empty-state">No rides available yet. Create your first booking.</div>';
      return;
    }

    container.innerHTML = rides.map(function (ride) {
      const statusClass = ride.status.toLowerCase();
      return [
        '<article class="recent-ride-card">',
        '<strong>' + escapeHtml(ride.pickup) + ' to ' + escapeHtml(ride.drop) + "</strong>",
        '<span>' + auth.formatDateTime(ride.datetime) + "</span>",
        '<div class="recent-ride-meta">',
        '<span class="meta-chip">' + escapeHtml(ride.type) + "</span>",
        '<span class="status-badge ' + statusClass + '">' + escapeHtml(ride.status) + "</span>",
        "</div>",
        "</article>"
      ].join("");
    }).join("");
  }

  function initBookingForm() {
    const auth = getAuth();
    const form = document.getElementById("bookingForm");
    if (!form) {
      return;
    }

    const message = document.getElementById("bookingMessage");
    const submitButton = form.querySelector(".primary-btn");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      auth.clearFieldErrors(form);
      auth.clearMessage(message);

      const pickup = form.elements["pickup"].value.trim();
      const drop = form.elements["drop"].value.trim();
      const type = form.elements["type"].value;
      const datetime = form.elements["datetime"].value;
      let hasError = false;

      if (!pickup) {
        auth.showFieldError(form, "pickup", "Pickup location is required.");
        hasError = true;
      }

      if (!drop) {
        auth.showFieldError(form, "drop", "Drop location is required.");
        hasError = true;
      }

      if (!type) {
        auth.showFieldError(form, "type", "Please choose a ride type.");
        hasError = true;
      }

      if (!datetime) {
        auth.showFieldError(form, "datetime", "Date and time are required.");
        hasError = true;
      }

      if (hasError) {
        auth.showMessage(message, "error", "Please complete all ride details.");
        return;
      }

      auth.setButtonLoading(submitButton, true);

      window.setTimeout(function () {
        const user = auth.getCurrentUser();
        const rides = auth.getRides();

        rides.unshift({
          id: "ride_" + Date.now(),
          userEmail: user.email,
          pickup: pickup,
          drop: drop,
          type: type,
          datetime: datetime,
          status: "Upcoming"
        });

        auth.saveRides(rides);
        auth.setButtonLoading(submitButton, false);
        form.reset();
        auth.showMessage(message, "success", "Ride booked successfully. Check My Rides for details.");
        updateDashboardStats();
        renderRecentRides();
      }, 700);
    });
  }

  function renderRidesTable(filterValue) {
    const auth = getAuth();
    const tbody = document.getElementById("ridesTableBody");
    const emptyState = document.getElementById("ridesEmptyState");

    if (!tbody) {
      return;
    }

    const query = String(filterValue || "").trim().toLowerCase();
    const rides = getUserRides()
      .slice()
      .sort(function (a, b) { return new Date(b.datetime) - new Date(a.datetime); })
      .filter(function (ride) {
        if (!query) {
          return true;
        }

        return [ride.pickup, ride.drop, ride.type, ride.status, auth.formatDateTime(ride.datetime)]
          .join(" ")
          .toLowerCase()
          .includes(query);
      });

    tbody.innerHTML = rides.map(function (ride) {
      const statusClass = ride.status.toLowerCase();
      return [
        "<tr>",
        "<td>" + escapeHtml(ride.pickup) + "</td>",
        "<td>" + escapeHtml(ride.drop) + "</td>",
        "<td>" + escapeHtml(ride.type) + "</td>",
        "<td>" + escapeHtml(auth.formatDateTime(ride.datetime)) + "</td>",
        '<td><span class="status-badge ' + statusClass + '">' + escapeHtml(ride.status) + "</span></td>",
        "</tr>"
      ].join("");
    }).join("");

    emptyState.classList.toggle("hidden", rides.length > 0);
  }

  function initRidesPage() {
    const searchInput = document.getElementById("rideSearch");
    if (!searchInput) {
      return;
    }

    renderRidesTable("");
    searchInput.addEventListener("input", function () {
      renderRidesTable(searchInput.value);
    });
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  window.NexGoDashboard = {
    updateDashboardStats: updateDashboardStats,
    renderRecentRides: renderRecentRides,
    initBookingForm: initBookingForm,
    initRidesPage: initRidesPage
  };
})();
