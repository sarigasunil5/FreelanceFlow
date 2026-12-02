
document.addEventListener("DOMContentLoaded", function() {

    const loggedIn = sessionStorage.getItem("loggedIn");
    const userRole = sessionStorage.getItem("userRole");
    const username = sessionStorage.getItem("username");
    const userEmail = sessionStorage.getItem("userEmail");

    if (loggedIn !== "true" || userRole !== "user" || !userEmail) {
        alert("Please login as a user first.");
        window.location.href = "login.html";
        return;
    }

    document.getElementById("welcomeMessage").textContent =
        "Welcome, " + username + "!";

    displayProjects();

});


function displayProjects() {

    const userEmail = sessionStorage.getItem("userEmail");

    const allProjects = JSON.parse(
        localStorage.getItem("ff_projects") || "[]"
    );

    // Display only the projects belonging to this user
    const userProjects = allProjects.filter(function(project) {
        return (project.ownerEmail || "").toLowerCase() ===
               userEmail.toLowerCase();
    });

    const projectList = document.getElementById("projectList");

    projectList.innerHTML = "";

    if (userProjects.length === 0) {

        projectList.innerHTML = `
            <div class="empty">
                <h2>Oops! No Projects Found.</h2>
                <p>You have not registered any projects yet.</p>
                <a href="reg1.html">Register a Project</a>
            </div>
        `;

        return;
    }

    userProjects.forEach(function(project) {

        const card = document.createElement("div");

        card.className = "project-card";

        const status = project.paymentStatus || "Pending";
        const method = project.paymentMethod || "Not Selected";

        card.innerHTML = `
            <h2>${escapeHTML(project.projectName)}</h2>

            <div class="details">

                <div class="detail">
                    <strong>Client Name</strong>
                    <p>${escapeHTML(project.clientName || "Not Provided")}</p>
                </div>

                <div class="detail">
                    <strong>Assigned Person</strong>
                    <p>${escapeHTML(project.assignedTo || "Not Assigned")}</p>
                </div>

                <div class="detail">
                    <strong>Project Status</strong>
                    <p>${escapeHTML(project.status || "Pending")}</p>
                </div>

                <div class="detail">
                    <strong>Project Amount</strong>
                    <p>₹${Number(project.amount || 0).toLocaleString("en-IN")}</p>
                </div>

            </div>

            <div class="payment">

                <h3>Payment Details</h3>

                <p>
                    Payment Status:
                    <span class="${status === "Paid" ? "paid" : "pending"}">
                        ${escapeHTML(status)}
                    </span>
                </p>

                <p>
                    Payment Method: ${escapeHTML(method)}
                </p>

                ${
                    status !== "Paid"
                    ? `
                        <h4>Select Payment Method</h4>

                        <button onclick="makePayment(${Number(project.projectId)}, 'GPay')">
                            Google Pay
                        </button>

                        <button onclick="makePayment(${Number(project.projectId)}, 'Card')">
                            Pay by Card
                        </button>
                    `
                    : `
                        <p class="paid">✓ Payment Completed</p>
                    `
                }

            </div>
        `;

        projectList.appendChild(card);

    });

}


function makePayment(projectId, method) {

    const confirmation = confirm(
        "This is a demo payment. Mark payment as Paid using " +
        method + "?"
    );

    if (!confirmation) return;

    let projects = JSON.parse(
        localStorage.getItem("ff_projects") || "[]"
    );

    const currentUserEmail = sessionStorage.getItem("userEmail");

    const project = projects.find(function(item) {
        return Number(item.projectId) === Number(projectId) &&
            (item.ownerEmail || "").toLowerCase() ===
            currentUserEmail.toLowerCase();
    });

    if (!project) {
        alert("Project not found!");
        return;
    }

    project.paymentStatus = "Paid";
    project.paymentMethod = method;

    localStorage.setItem(
        "ff_projects",
        JSON.stringify(projects)
    );

    alert("Demo payment updated successfully!");

    displayProjects();

}


function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}


function logoutUser() {

    sessionStorage.clear();

    window.location.href = "login.html";

}
