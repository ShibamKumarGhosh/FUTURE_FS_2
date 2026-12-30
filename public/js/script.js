

const STORAGE_KEY = "clientsphere_leads";

// Default Demo Leads
const defaultLeads = [
    {
        id: 1,
        name: "Rahul Kumar",
        email: "rahul@gmail.com",
        phone: "9876543210",
        source: "Website",
        status: "New",
        followUpDate: "2027-01-05",
        notes: "Interested in our services."
    },
    {
        id: 2,
        name: "Amit Sharma",
        email: "amit@gmail.com",
        phone: "9876543211",
        source: "Facebook",
        status: "Contacted",
        followUpDate: "2027-01-07",
        notes: "Follow up next week."
    },
    {
        id: 3,
        name: "Soumya Paul",
        email: "soumya@gmail.com",
        phone: "9876543212",
        source: "Referral",
        status: "Converted",
        followUpDate: "2027-01-10",
        notes: "Successfully converted."
    }
];


function getLeads() {
    const savedLeads = localStorage.getItem(STORAGE_KEY);

    if (savedLeads) {
        try {
            return JSON.parse(savedLeads);
        } catch (error) {
            console.error("Unable to load leads:", error);
        }
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultLeads));
    return [...defaultLeads];
}

let leads = getLeads();


function saveLeads() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
}


function generateId() {
    return Date.now();
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


function formatDate(date) {
    if (!date) return "-";

    const parts = date.split("-");
    if (parts.length !== 3) return escapeHTML(date);

    return `${parts[2]}-${parts[1]}-${parts[0]}`;
}


const currentDateElement = document.getElementById("currentDate");

if (currentDateElement) {
    currentDateElement.textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
}


const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");

if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });
}


const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        const confirmLogout = confirm("Are you sure you want to logout?");

        if (confirmLogout) {
            alert("Logout functionality will be connected later.");
        }
    });
}


function updateStatistics() {
    const totalLeads = document.getElementById("totalLeads");
    const newLeads = document.getElementById("newLeads");
    const contactedLeads = document.getElementById("contactedLeads");
    const convertedLeads = document.getElementById("convertedLeads");

    const newCount = leads.filter(
        lead => lead.status === "New"
    ).length;

    const contactedCount = leads.filter(
        lead => lead.status === "Contacted"
    ).length;

    const convertedCount = leads.filter(
        lead => lead.status === "Converted"
    ).length;

    if (totalLeads) totalLeads.textContent = leads.length;
    if (newLeads) newLeads.textContent = newCount;
    if (contactedLeads) contactedLeads.textContent = contactedCount;
    if (convertedLeads) convertedLeads.textContent = convertedCount;
}

// =========================================
// Status Badge
// =========================================

function getStatusBadge(status) {
    const safeStatus = escapeHTML(status);

    const statusClass = {
        "New": "new",
        "Contacted": "contacted",
        "Converted": "converted"
    }[status] || "new";

    return `<span class="status-badge ${statusClass}">
        ${safeStatus}
    </span>`;
}


function renderRecentLeads() {
    const recentLeads = document.getElementById("recentLeads");

    if (!recentLeads) return;

    const latestLeads = [...leads]
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 5);

    if (latestLeads.length === 0) {
        recentLeads.innerHTML = `
            <tr>
                <td colspan="5">No leads available.</td>
            </tr>
        `;
        return;
    }

    recentLeads.innerHTML = latestLeads.map(lead => `
        <tr>
            <td>${escapeHTML(lead.name)}</td>
            <td>${escapeHTML(lead.email)}</td>
            <td>${escapeHTML(lead.source)}</td>
            <td>${getStatusBadge(lead.status)}</td>
            <td>${formatDate(lead.followUpDate)}</td>
        </tr>
    `).join("");
}



function renderLeads() {
    const tableBody = document.getElementById("leadsTableBody");

    if (!tableBody) return;

    const searchInput = document.getElementById("searchLead");
    const statusFilter = document.getElementById("statusFilter");

    const searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    const selectedStatus = statusFilter
        ? statusFilter.value
        : "all";

    const filteredLeads = leads.filter(lead => {
        const matchesSearch =
            String(lead.name).toLowerCase().includes(searchText) ||
            String(lead.email).toLowerCase().includes(searchText) ||
            String(lead.phone).toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "all" ||
            lead.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    if (filteredLeads.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">No leads found.</td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = filteredLeads.map(lead => `
        <tr>
            <td>${escapeHTML(lead.name)}</td>
            <td>${escapeHTML(lead.email)}</td>
            <td>${escapeHTML(lead.phone)}</td>
            <td>${escapeHTML(lead.source)}</td>
            <td>${getStatusBadge(lead.status)}</td>
            <td>${formatDate(lead.followUpDate)}</td>
            <td>
                <button class="action-btn view-btn"
                    onclick="viewLead(${Number(lead.id)})"
                    title="View">
                    <i class="fas fa-eye"></i>
                </button>

                <button class="action-btn edit-btn"
                    onclick="editLead(${Number(lead.id)})"
                    title="Edit">
                    <i class="fas fa-edit"></i>
                </button>

                <button class="action-btn delete-btn"
                    onclick="deleteLead(${Number(lead.id)})"
                    title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join("");
}



const searchLead = document.getElementById("searchLead");

if (searchLead) {
    searchLead.addEventListener("input", renderLeads);
}



const statusFilter = document.getElementById("statusFilter");

if (statusFilter) {
    statusFilter.addEventListener("change", renderLeads);
}



const leadForm = document.getElementById("leadForm");

if (leadForm) {
    const editingId = sessionStorage.getItem("editingLeadId");

    if (editingId) {
        const existingLead = leads.find(
            lead => String(lead.id) === editingId
        );

        if (existingLead) {
            document.getElementById("clientName").value =
                existingLead.name;

            document.getElementById("clientEmail").value =
                existingLead.email;

            document.getElementById("clientPhone").value =
                existingLead.phone;

            document.getElementById("leadSource").value =
                existingLead.source;

            document.getElementById("leadStatus").value =
                existingLead.status;

            document.getElementById("followUpDate").value =
                existingLead.followUpDate;

            document.getElementById("leadNotes").value =
                existingLead.notes;
        }
    }

    leadForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("clientName").value.trim();
        const email = document.getElementById("clientEmail").value.trim();
        const phone = document.getElementById("clientPhone").value.trim();
        const source = document.getElementById("leadSource").value;
        const status = document.getElementById("leadStatus").value;
        const followUpDate = document.getElementById("followUpDate").value;
        const notes = document.getElementById("leadNotes").value.trim();

        if (!name || !email || !phone) {
            alert("Please fill in all required fields.");
            return;
        }

        const leadData = {
            name,
            email,
            phone,
            source,
            status,
            followUpDate,
            notes
        };

        const currentEditingId = sessionStorage.getItem("editingLeadId");

        if (currentEditingId) {
            const index = leads.findIndex(
                lead => String(lead.id) === currentEditingId
            );

            if (index !== -1) {
                leads[index] = {
                    ...leads[index],
                    ...leadData
                };

                alert("Lead updated successfully!");
            }

            sessionStorage.removeItem("editingLeadId");

        } else {
            leads.push({
                id: generateId(),
                ...leadData
            });

            alert("New lead added successfully!");
        }

        saveLeads();
        leadForm.reset();

        updateStatistics();
        renderLeads();
        renderRecentLeads();
    });
}



function viewLead(id) {
    const lead = leads.find(
        item => Number(item.id) === Number(id)
    );

    if (!lead) return;

    alert(
        `CLIENT DETAILS\n\n` +
        `Name: ${lead.name}\n` +
        `Email: ${lead.email}\n` +
        `Phone: ${lead.phone}\n` +
        `Source: ${lead.source}\n` +
        `Status: ${lead.status}\n` +
        `Follow-up: ${lead.followUpDate || "-"}\n` +
        `Notes: ${lead.notes || "-"}`
    );
}



function editLead(id) {
    const lead = leads.find(
        item => Number(item.id) === Number(id)
    );

    if (!lead) return;

    sessionStorage.setItem("editingLeadId", String(id));

    window.location.href = "leads.html#leadForm";
}



function deleteLead(id) {
    const lead = leads.find(
        item => Number(item.id) === Number(id)
    );

    if (!lead) return;

    const confirmDelete = confirm(
        `Are you sure you want to delete ${lead.name}?`
    );

    if (!confirmDelete) return;

    leads = leads.filter(
        item => Number(item.id) !== Number(id)
    );

    saveLeads();

    updateStatistics();
    renderLeads();
    renderRecentLeads();

    alert("Lead deleted successfully!");
}



function initializeApp() {
    updateStatistics();
    renderLeads();
    renderRecentLeads();
}

initializeApp();
