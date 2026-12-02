/* FreelanceFlow - JavaScript for Live Server */

const FF = (() => {

    const keys = {
        users: "ff_users",
        projects: "ff_projects",
        deadlines: "ff_deadlines",
        payments: "ff_payments",
        messages: "ff_messages",
        session: "ff_session"
    };

    // Read saved data from localStorage
    const read = key => {
        try {
            return JSON.parse(localStorage.getItem(key) || "[]");
        } catch {
            return [];
        }
    };

    // Save data to localStorage
    const write = (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    };

    // Get currently logged-in user
    const current = () => {
        try {
            return JSON.parse(
                sessionStorage.getItem(keys.session) || "null"
            );
        } catch {
            return null;
        }
    };

    // Check whether user is logged in
    const requireLogin = () => {
        if (!current()) {
            location.href = "login.html";
            return false;
        }

        return true;
    };

    // Prevent HTML injection when displaying saved text
    const escape = value =>
        String(value ?? "").replace(/[&<>"']/g, c => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[c]));

    const statusClass = status => {
        if (status === "Completed") return "completed";
        if (status === "In Progress") return "in-progress";
        return "pending";
    };

    const date = value =>
        value ? new Date(value).toLocaleString() : "";

    // Display success or error messages
    function show(id, message, type = "success") {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = message;
            element.className = "message show " + type;
        }
    }

    // Display logged-in username
    function navUser() {

        const user = current();

        document.querySelectorAll("[data-user-name]").forEach(element => {
            element.textContent = user?.username || "Guest";
        });
    }

    function init() {

        navUser();

        // ---------------------------------
        // SIGNUP
        // ---------------------------------

        const signup = document.getElementById("signupForm");

        if (signup) {

            signup.addEventListener("submit", event => {

                event.preventDefault();

                const username = signup.username.value.trim();

                const email = signup.email.value.trim().toLowerCase();

                const password = signup.password.value;

                const confirm = signup.confirmPassword.value;

                const role = signup.role.value;

                if (password.length < 6) {
                    return show(
                        "formMessage",
                        "Password must contain at least 6 characters.",
                        "error"
                    );
                }

                if (password !== confirm) {
                    return show(
                        "formMessage",
                        "Passwords do not match.",
                        "error"
                    );
                }

                const users = read(keys.users);

                const alreadyExists = users.some(user =>
                    user.username.toLowerCase() === username.toLowerCase() ||
                    user.email === email
                );

                if (alreadyExists) {
                    return show(
                        "formMessage",
                        "That username or email is already registered.",
                        "error"
                    );
                }

                users.push({
                    id: Date.now(),
                    username: username,
                    email: email,
                    password: password,
                    role: role,
                    createdAt: new Date().toISOString()
                });

                write(keys.users, users);

                show(
                    "formMessage",
                    "Account created successfully. You can now log in."
                );

                signup.reset();

            });
        }

        // ---------------------------------
        // LOGIN
        // ---------------------------------

        const login = document.getElementById("loginForm");

        if (login) {

            login.addEventListener("submit", event => {

                event.preventDefault();

                const username = login.username.value.trim().toLowerCase();

                const password = login.password.value;

                const role = login.role.value;

                const users = read(keys.users);

                const user = users.find(u =>

                    (
                        u.username.toLowerCase() === username ||
                        u.email === username
                    ) &&
                    u.password === password &&
                    u.role === role

                );

                if (!user) {

                    return show(
                        "formMessage",
                        "Invalid username/email, password or account type.",
                        "error"
                    );

                }

                // Store login information in sessionStorage
                const session = {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role,
                    startedAt: new Date().toISOString()
                };

                sessionStorage.setItem(
                    keys.session,
                    JSON.stringify(session)
                );

                // Demonstrate cookies
                document.cookie =
                    "ff_last_user=" +
                    encodeURIComponent(user.username) +
                    "; max-age=86400; path=/; SameSite=Lax";

                location.href = "dashboard.html";

            });
        }

        // ---------------------------------
        // LOGOUT
        // ---------------------------------

        const logoutButtons =
            document.querySelectorAll("[data-logout]");

        logoutButtons.forEach(button => {

            button.addEventListener("click", () => {

                sessionStorage.removeItem(keys.session);

                location.href = "login.html";

            });

        });

        // ---------------------------------
        // PROJECT REGISTRATION
        // ---------------------------------

        const reg = document.getElementById("registerForm");

        if (reg) {

            if (!requireLogin()) return;

            const photo = reg.photo;

            const preview =
                document.getElementById("photoPreview");

            // Display photo preview
            photo.addEventListener("change", () => {

                const file = photo.files[0];

                if (!file) {

                    preview.classList.add("hidden");

                    return;
                }

                if (
                    !/^image\/(jpeg|png)$/.test(file.type) ||
                    file.size > 2 * 1024 * 1024
                ) {

                    photo.value = "";

                    preview.classList.add("hidden");

                    return show(
                        "registerMessage",
                        "Choose a JPG or PNG image smaller than 2 MB.",
                        "error"
                    );
                }

                preview.src = URL.createObjectURL(file);

                preview.classList.remove("hidden");

            });

            // Save project details
            reg.addEventListener("submit", event => {

                event.preventDefault();

                const file = photo.files[0];

                if (!file) {

                    return show(
                        "registerMessage",
                        "Please select a passport photo.",
                        "error"
                    );

                }

                if (
                    file.size > 2 * 1024 * 1024 ||
                    !/^image\/(jpeg|png)$/.test(file.type)
                ) {

                    return show(
                        "registerMessage",
                        "Photo must be JPG/PNG and no larger than 2 MB.",
                        "error"
                    );

                }

                const reader = new FileReader();

                reader.onload = () => {

                    const user = current();

                    const records = read(keys.projects);

                    records.push({

                        id: Date.now(),

                        ownerId: user.id,

                        owner: user.username,

                        name: reg.fullName.value.trim(),

                        email: reg.email.value.trim(),

                        projectName: reg.projectName.value.trim(),

                        projectEmail: reg.projectEmail.value.trim(),

                        role: reg.projectRole.value,

                        status: reg.status.value,

                        photo: reader.result,

                        photoName: file.name,

                        createdAt: new Date().toISOString()

                    });

                    write(keys.projects, records);

                    show(
                        "registerMessage",
                        "Project registered successfully!"
                    );

                    reg.reset();

                    preview.classList.add("hidden");

                    const viewButton =
                        document.getElementById("viewProjectsButton");

                    if (viewButton) {
                        viewButton.classList.remove("hidden");
                    }

                };

                reader.readAsDataURL(file);

            });

        }
        document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("registerForm");

    if (!registerForm) return;

    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const currentUser = JSON.parse(
            sessionStorage.getItem("ff_currentUser")
        );

        if (!currentUser) {
            alert("Please login before registering a project.");
            window.location.href = "login.html";
            return;
        }

        const project = {
            projectId: Date.now(),

            ownerId: currentUser.username,

            name: document.getElementById("name").value,
            email: document.getElementById("email").value,

            projectName: document.getElementById("project_name").value,
            projectEmail: document.getElementById("project_email").value,

            role: document.getElementById("role").value,

            status: document.getElementById("project_status").value,

            clientName: document.getElementById("clientName").value,

            assignedTo: document.getElementById("assignedTo").value,

            amount: Number(document.getElementById("amount").value),

            paymentStatus: "Pending",

            paymentMethod: "Not Selected"
        };

        let projects = JSON.parse(
            localStorage.getItem("ff_projects")
        ) || [];

        projects.push(project);

        localStorage.setItem(
            "ff_projects",
            JSON.stringify(projects)
        );

        alert("Project registered successfully!");

        window.location.href = "dashboard.html";
    });

});

        // ---------------------------------
        // DISPLAY REGISTERED PROJECTS
        // ---------------------------------

        if (document.getElementById("registeredTable")) {
            renderRegistrations();
        }

        if (document.getElementById("projectDashboardTable")) {
            renderProjectDashboard();
        }

        if (document.getElementById("clientTable")) {
            renderClients();
        }

        if (document.getElementById("deadlineTable")) {
            renderDeadlines();
        }

        if (document.getElementById("paymentTable")) {
            renderPayments();
        }

        // ---------------------------------
        // CONTACT FORM
        // ---------------------------------

        const contact =
            document.getElementById("contactForm");

        if (contact) {

            contact.addEventListener("submit", event => {

                event.preventDefault();

                const messages = read(keys.messages);

                messages.push({

                    id: Date.now(),

                    name: contact.querySelector("#name").value,

                    email: contact.querySelector("#email").value,

                    subject: contact.querySelector("#subject").value,

                    message: contact.querySelector("#message").value,

                    createdAt: new Date().toISOString()

                });

                write(keys.messages, messages);

                show(
                    "contactMessage",
                    "Your message has been saved in this browser. Thank you!"
                );

                contact.reset();

            });

        }

        // ---------------------------------
        // DEADLINE FORM
        // ---------------------------------

        const deadline =
            document.getElementById("deadlineForm");

        if (deadline) {

            deadline.addEventListener("submit", event => {

                event.preventDefault();

                let deadlines = read(keys.deadlines);

                deadlines.push({

                    id: Date.now(),

                    title: deadline.querySelector("#title").value,

                    due: deadline.querySelector("#due").value,

                    priority: deadline.querySelector("#priority").value,

                    done: false

                });

                write(keys.deadlines, deadlines);

                deadline.reset();

                renderDeadlines();

            });

        }

        // ---------------------------------
        // PAYMENT FORM
        // ---------------------------------

        const payment =
            document.getElementById("paymentForm");

        if (payment) {

            payment.addEventListener("submit", event => {

                event.preventDefault();

                let payments = read(keys.payments);

                payments.push({

                    id: Date.now(),

                    project: payment.project.value,

                    amount: Number(payment.amount.value),

                    status: payment.paymentStatus.value,

                    date: payment.paymentDate.value

                });

                write(keys.payments, payments);

                payment.reset();

                renderPayments();

            });

        }

        // ---------------------------------
        // CLIENT FORM
        // ---------------------------------

        const clientForm =
            document.getElementById("clientForm");

        if (clientForm) {

            clientForm.addEventListener("submit", event => {

                event.preventDefault();

                let clients = read("ff_manual_clients");

                clients.push({

                    id: Date.now(),

                    name: clientForm.clientName.value,

                    email: clientForm.clientEmail.value,

                    phone: clientForm.clientPhone.value

                });

                write("ff_manual_clients", clients);

                clientForm.reset();

                renderClients();

            });

        }

    }

    // ---------------------------------
    // PROJECTS VISIBLE TO CURRENT USER
    // ---------------------------------

    function visibleProjects() {

        const user = current();

        const allProjects = read(keys.projects);

        if (user?.role === "admin") {
            return allProjects;
        }

        return allProjects.filter(
            project => project.ownerId === user?.id
        );

    }

    // ---------------------------------
    // RENDER REGISTRATIONS
    // ---------------------------------

    function renderRegistrations() {

        const tbody =
            document.getElementById("registeredTable");

        const rows = visibleProjects();

        document.getElementById("totalCount").textContent =
            "Total Registrations: " + rows.length;

        document.getElementById("emptyMessage")
            .classList.toggle("hidden", rows.length > 0);

        tbody.innerHTML = rows.map((project, index) => `

            <tr>

                <td>${index + 1}</td>

                <td>${escape(project.name)}</td>

                <td>${escape(project.email)}</td>

                <td>${escape(project.projectName)}</td>

                <td>${escape(project.projectEmail)}</td>

                <td>${escape(project.role)}</td>

                <td>
                    <span class="status ${statusClass(project.status)}">
                        ${escape(project.status)}
                    </span>
                </td>

                <td>
                    <button class="secondary"
                        data-photo="${project.id}">
                        ${escape(project.photoName || "View photo")}
                    </button>
                </td>

                <td>${date(project.createdAt)}</td>

                <td>
                    <button class="danger"
                        data-delete="${project.id}">
                        Delete
                    </button>
                </td>

            </tr>

        `).join("");

        // Open uploaded passport photo
        tbody.querySelectorAll("[data-photo]").forEach(button => {

            button.onclick = () => {

                const project = rows.find(
                    item => item.id == button.dataset.photo
                );

                const windowPhoto = window.open("");

                if (windowPhoto) {

                    windowPhoto.document.write(`
                        <title>Passport Photo</title>

                        <img
                            style="
                                max-width:90vw;
                                max-height:90vh;
                                display:block;
                                margin:20px auto;
                            "
                            src="${project.photo}"
                        >
                    `);

                }

            };

        });

        // Delete individual project
        tbody.querySelectorAll("[data-delete]").forEach(button => {

            button.onclick = () => {

                if (confirm("Delete this registration?")) {

                    write(
                        keys.projects,
                        read(keys.projects).filter(
                            project =>
                                project.id != button.dataset.delete
                        )
                    );

                    renderRegistrations();

                }

            };

        });

        // Delete all visible projects
        const clearButton =
            document.getElementById("deleteAll");

        if (clearButton) {

            clearButton.onclick = () => {

                if (confirm("Delete all registrations visible to you?")) {

                    const ids = new Set(
                        rows.map(project => project.id)
                    );

                    write(
                        keys.projects,
                        read(keys.projects).filter(
                            project => !ids.has(project.id)
                        )
                    );

                    renderRegistrations();

                }

            };

        }

    }

    // ---------------------------------
    // PROJECT DASHBOARD
    // ---------------------------------

    function renderProjectDashboard() {

        const rows = visibleProjects();

        const body =
            document.getElementById("projectDashboardTable");

        body.innerHTML = rows.map(project => `

            <tr>

                <td>${escape(project.projectName)}</td>

                <td>${escape(project.name)}</td>

                <td>${escape(project.email)}</td>

                <td>${escape(project.role)}</td>

                <td>
                    <span class="status ${statusClass(project.status)}">
                        ${escape(project.status)}
                    </span>
                </td>

                <td>${date(project.createdAt)}</td>

            </tr>

        `).join("") || `

            <tr>
                <td colspan="6" class="empty">
                    Oops! No project data is available yet.
                    Register a project first.
                </td>
            </tr>

        `;

        const user = current();

        document.getElementById("welcomeName").textContent =
            user?.username || "Guest";

        document.getElementById("welcomeRole").textContent =
            user?.role || "";

    }

    // ---------------------------------
    // CLIENT DIRECTORY
    // ---------------------------------

    function renderClients() {

        const manualClients = read("ff_manual_clients");

        const projectClients = visibleProjects().map(project => ({

            id: project.id,

            name: project.name,

            email: project.email,

            phone: "",

            project: project.projectName

        }));

        const allClients = [
            ...manualClients,
            ...projectClients
        ];

        const body =
            document.getElementById("clientTable");

        body.innerHTML = allClients.map(client => `

            <tr>

                <td>${escape(client.name)}</td>

                <td>${escape(client.email)}</td>

                <td>${escape(client.phone || "—")}</td>

                <td>${escape(client.project || "Manual entry")}</td>

            </tr>

        `).join("") || `

            <tr>
                <td colspan="4" class="empty">
                    Oops! No client details found.
                </td>
            </tr>

        `;

    }

    // ---------------------------------
    // DEADLINE DISPLAY
    // ---------------------------------

    function renderDeadlines() {

        const deadlines = read(keys.deadlines);

        const body =
            document.getElementById("deadlineTable");

        body.innerHTML = deadlines.map(item => `

            <tr>

                <td>${escape(item.title)}</td>

                <td>${escape(item.due)}</td>

                <td>${escape(item.priority)}</td>

                <td>
                    ${item.done ? "Completed" : "Pending"}
                </td>

                <td>

                    <button class="secondary"
                        data-done="${item.id}">

                        ${item.done ? "Undo" : "Complete"}

                    </button>

                    <button class="danger"
                        data-del="${item.id}">

                        Delete

                    </button>

                </td>

            </tr>

        `).join("") || `

            <tr>
                <td colspan="5" class="empty">
                    No deadlines added yet.
                </td>
            </tr>

        `;

        // Mark deadline complete or pending
        body.querySelectorAll("[data-done]").forEach(button => {

            button.onclick = () => {

                let items = read(keys.deadlines);

                items = items.map(item =>

                    item.id == button.dataset.done

                        ? { ...item, done: !item.done }

                        : item

                );

                write(keys.deadlines, items);

                renderDeadlines();

            };

        });

        // Delete deadline
        body.querySelectorAll("[data-del]").forEach(button => {

            button.onclick = () => {

                write(
                    keys.deadlines,
                    read(keys.deadlines).filter(
                        item => item.id != button.dataset.del
                    )
                );

                renderDeadlines();

            };

        });

    }

    // ---------------------------------
    // PAYMENT DISPLAY
    // ---------------------------------

    function renderPayments() {

        const payments = read(keys.payments);

        const body =
            document.getElementById("paymentTable");

        body.innerHTML = payments.map(item => `

            <tr>

                <td>${escape(item.project)}</td>

                <td>₹${item.amount.toFixed(2)}</td>

                <td>${escape(item.status)}</td>

                <td>${escape(item.date)}</td>

            </tr>

        `).join("") || `

            <tr>
                <td colspan="4" class="empty">
                    No payment records added yet.
                </td>
            </tr>

        `;

    }

    return {
        init,
        current,
        requireLogin
    };

})();

document.addEventListener("DOMContentLoaded", FF.init);

// =====================================
// FREELANCEFLOW USER PROJECT DASHBOARD
// =====================================

function displayUserProjects() {

    // Use the existing login session
    const currentUser = JSON.parse(
        sessionStorage.getItem("ff_session")
    );

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    const projectList = document.getElementById("projectList");

    if (!projectList) return;

    document.getElementById("welcomeMessage").textContent =
        "Welcome, " + currentUser.username + "!";

    const allProjects = JSON.parse(
        localStorage.getItem("ff_projects")
    ) || [];

    // Show only projects belonging to the logged-in user
    const userProjects = allProjects.filter(project =>
        String(project.ownerId) === String(currentUser.id)
    );

    projectList.innerHTML = "";

    if (userProjects.length === 0) {
        projectList.innerHTML = `
            <div class="empty-message">
                <h2>Oops! No Projects Found.</h2>
                <p>You have not registered any projects yet.</p>
                <a href="reg1.html">Register a Project</a>
            </div>
        `;
        return;
    }

    userProjects.forEach(project => {

        const projectName = project.projectName || project.name || "Unnamed Project";
        const clientName = project.clientName || "Not Provided";
        const assignedTo = project.assignedTo || "Not Assigned";
        const amount = Number(project.amount || 0);
        const paymentStatus = project.paymentStatus || "Pending";
        const paymentMethod = project.paymentMethod || "Not Selected";

        const card = document.createElement("div");
        card.className = "project-card";

        card.innerHTML = `
            <h3>${escapeHTML(projectName)}</h3>

            <div class="project-details">

                <div class="detail">
                    <strong>Client Name</strong>
                    <p>${escapeHTML(clientName)}</p>
                </div>

                <div class="detail">
                    <strong>Assigned To</strong>
                    <p>${escapeHTML(assignedTo)}</p>
                </div>

                <div class="detail">
                    <strong>Project Status</strong>
                    <p>${escapeHTML(project.status || "Pending")}</p>
                </div>

                <div class="detail">
                    <strong>Project Amount</strong>
                    <p>₹${amount.toLocaleString("en-IN")}</p>
                </div>

            </div>

            <div class="payment-section">

                <h3>Payment Details</h3>

                <p>
                    Payment Status:
                    <strong class="${paymentStatus === "Paid" ? "paid" : "pending"}">
                        ${escapeHTML(paymentStatus)}
                    </strong>
                </p>

                <p>
                    Payment Method:
                    ${escapeHTML(paymentMethod)}
                </p>

                ${
                    paymentStatus !== "Paid"
                    ? `
                        <p>Select a payment method:</p>

                        <button class="payment-button"
                            onclick="makeProjectPayment('${project.id}', 'GPay')">
                            Google Pay
                        </button>

                        <button class="payment-button"
                            onclick="makeProjectPayment('${project.id}', 'Card')">
                            Pay by Card
                        </button>
                    `
                    : `<p class="paid">✓ Payment Completed</p>`
                }

            </div>
        `;

        projectList.appendChild(card);
    });
}


// Demo payment confirmation
function makeProjectPayment(projectId, method) {

    const confirmPayment = confirm(
        "Confirm demo payment using " + method + "?"
    );

    if (!confirmPayment) return;

    let projects = JSON.parse(
        localStorage.getItem("ff_projects")
    ) || [];

    const index = projects.findIndex(
        project => String(project.id) === String(projectId)
    );

    if (index === -1) {
        alert("Project not found!");
        return;
    }

    projects[index].paymentStatus = "Paid";
    projects[index].paymentMethod = method;

    localStorage.setItem(
        "ff_projects",
        JSON.stringify(projects)
    );

    alert("Demo payment successfully updated!");

    displayUserProjects();
}


// Escape user-provided text before displaying it
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// Run dashboard when the page loads
document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("projectList")) {
        displayUserProjects();
    }
});
