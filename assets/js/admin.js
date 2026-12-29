document.addEventListener("DOMContentLoaded", () => {
  const statusNode = document.getElementById("admin-status");
  const rowsNode = document.getElementById("enquiry-rows");
  const statusFilter = document.getElementById("status-filter");
  const categoryFilter = document.getElementById("category-filter");
  const refreshButton = document.getElementById("refresh-button");

  const setStatus = message => { statusNode.textContent = message; };
  const makeCell = value => {
    const cell = document.createElement("td");
    cell.textContent = value || "—";
    return cell;
  };

  async function api(path, options = {}) {
    const response = await fetch(path, {
      ...options,
      headers: { "content-type": "application/json", ...(options.headers || {}) },
      credentials: "same-origin"
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "Request failed (" + response.status + ")");
    return payload;
  }

  async function load() {
    setStatus("Loading dashboard data…");
    try {
      const summary = await api("/api/admin/summary");
      document.getElementById("total-enquiries").textContent = summary.enquiries;
      document.getElementById("new-enquiries").textContent = summary.newEnquiries;
      document.getElementById("total-bookings").textContent = summary.bookings;

      const params = new URLSearchParams();
      if (statusFilter.value) params.set("status", statusFilter.value);
      if (categoryFilter.value) params.set("category", categoryFilter.value);
      const result = await api("/api/admin/enquiries?" + params.toString());
      rowsNode.replaceChildren();
      if (!result.items.length) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.className = "admin-empty";
        cell.textContent = "No enquiries match these filters.";
        row.append(cell);
        rowsNode.append(row);
      }

      for (const item of result.items) {
        const row = document.createElement("tr");
        row.append(
          makeCell(new Date(item.created_at).toLocaleString()),
          makeCell(item.customer_name + "\n" + item.customer_email),
          makeCell(item.category + (item.destination ? "\n" + item.destination : "")),
          makeCell(item.details)
        );
        const statusCell = document.createElement("td");
        const select = document.createElement("select");
        select.setAttribute("aria-label", "Status for enquiry " + item.id);
        for (const [value, label] of [["new","New"],["in_progress","In progress"],["awaiting_customer","Awaiting customer"],["resolved","Resolved"],["closed","Closed"]]) {
          const option = document.createElement("option");
          option.value = value;
          option.textContent = label;
          select.append(option);
        }
        select.value = item.status;
        select.addEventListener("change", async () => {
          select.disabled = true;
          try {
            await api("/api/admin/enquiries/" + item.id + "/status", {
              method: "PATCH",
              body: JSON.stringify({ status: select.value })
            });
            setStatus("Enquiry status updated.");
          } catch (error) {
            setStatus(error.message);
            select.value = item.status;
          } finally {
            select.disabled = false;
          }
        });
        statusCell.append(select);
        row.append(statusCell);
        rowsNode.append(row);
      }
      setStatus("Dashboard updated. " + result.items.length + " enquiry record(s) shown.");
    } catch (error) {
      setStatus(error.message + " Check that the D1 database and Cloudflare Access settings have been configured.");
      rowsNode.replaceChildren();
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 5;
      cell.className = "admin-empty";
      cell.textContent = "Dashboard data is not available.";
      row.append(cell);
      rowsNode.append(row);
    }
  }

  refreshButton.addEventListener("click", load);
  statusFilter.addEventListener("change", load);
  categoryFilter.addEventListener("change", load);
  load();
});