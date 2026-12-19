// =====================================
// AL-ILYAS SCIENCE ACADEMY
// PROFESSIONAL ADMIN DASHBOARD
// =====================================

const loginForm = document.getElementById("adminLoginForm");
const loginMessage = document.getElementById("loginMessage");
const dashboard = document.getElementById("adminDashboard");
const dashboardContent = document.getElementById("dashboardContent");

let currentAdmin = null;


// =====================================
// FORMAT NAIRA
// =====================================

function formatNaira(amount) {
    if (amount === null || amount === undefined || amount === "") {
        return "Not recorded";
    }

    return "₦" + Number(amount).toLocaleString("en-NG");
}


// =====================================
// SHOW MESSAGE
// =====================================

function showMessage(element, message, isError = false) {
    if (!element) return;

    element.textContent = message;
    element.style.color = isError ? "#b42318" : "#087b55";
}


// =====================================
// ADMIN LOGIN - FIXED
// =====================================

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;
    const loginButton = document.getElementById("loginButton");
    const loginSection = document.getElementById("adminLoginSection");

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";
    loginMessage.textContent = "";

    try {
        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) throw error;

        currentAdmin = data.user;

        const { data: adminRecord, error: adminError } =
            await supabaseClient
                .from("admin_users")
                .select("user_id")
                .eq("user_id", currentAdmin.id)
                .maybeSingle();

        if (adminError) throw adminError;

        if (!adminRecord) {
            await supabaseClient.auth.signOut();
            currentAdmin = null;

            throw new Error(
                "You are not authorized as an administrator."
            );
        }

        // OPEN DASHBOARD
        showAdminDashboard();

        // HIDE THE ENTIRE LOGIN SECTION
        loginSection.style.display = "none";

        dashboard.style.display = "block";

    } catch (error) {
        console.error("Admin login error:", error);

        showMessage(
            loginMessage,
            "Login failed: " + error.message,
            true
        );

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Login to Dashboard";
    }
});


// =====================================
// ADMIN DASHBOARD PROFESSIONAL STYLES
// =====================================

function addDashboardStyles() {
    if (document.getElementById("adminDashboardStyles")) return;

    const style = document.createElement("style");
    style.id = "adminDashboardStyles";

    style.textContent = `
        #adminDashboard {
            max-width: 1250px;
            margin: 20px auto;
            padding: 15px;
            font-family: Arial, sans-serif;
        }

        .admin-layout {
            display: block;
        }

        .admin-sidebar {
            background: #102b4e;
            color: white;
            padding: 26px;
            border-radius: 22px;
            margin-bottom: 22px;
        }

        .admin-sidebar h2 {
            font-size: 24px;
            margin: 10px 0;
        }

        .admin-sidebar::before {
            content: "ADMIN PORTAL";
            display: block;
            color: #b8c9dd;
            letter-spacing: 3px;
            font-size: 13px;
            margin: 12px 0 25px;
        }

        .admin-nav-button {
            display: flex;
            align-items: center;
            width: 100%;
            min-height: 65px;
            padding: 15px;
            margin: 7px 0;
            border: none;
            border-radius: 12px;
            text-align: left;
            background: transparent;
            color: white;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
        }

        .admin-nav-button:hover,
        .admin-nav-button.active {
            background: #087b55;
        }

        #adminLogoutButton {
            background: #962b35;
            margin-top: 18px;
        }

        .admin-main {
            min-width: 0;
        }

        .admin-topbar {
            background: white;
            padding: 22px;
            border-radius: 18px;
            margin-bottom: 20px;
            box-shadow: 0 2px 8px #00000010;
        }

        .admin-panel,
        .admin-record {
            background: white;
            padding: 20px;
            margin-bottom: 15px;
            border-radius: 16px;
            box-shadow: 0 2px 8px #00000010;
            overflow-wrap: anywhere;
        }

        .admin-stats {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
        }

        .admin-stat {
            background: white;
            padding: 20px;
            border-radius: 14px;
            box-shadow: 0 2px 8px #00000010;
        }

        .admin-stat h3 {
            color: #526477;
            font-size: 14px;
        }

        .admin-stat p {
            color: #102b4e;
            font-size: 26px;
            font-weight: bold;
        }

        .admin-record pre {
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            font-family: Arial, sans-serif;
        }

        .admin-status {
            font-weight: bold;
            color: #16834a;
        }

.admin-main button,
        .admin-panel button,
        .admin-record button {
            padding: 11px 15px;
            margin: 6px 5px 6px 0;
            border: none;
            border-radius: 8px;
            background: #102b4e;
            color: white;
            cursor: pointer;
        }

        .admin-main button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        .admin-panel input,
        .admin-panel select {
            display: block;
            width: 100%;
            box-sizing: border-box;
            padding: 11px;
            margin: 7px 0 15px;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
        }

        @media (min-width: 0px) {
            .admin-sidebar {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 10px;
            }

            .admin-sidebar h2,
            .admin-sidebar::before {
                grid-column: 1 / -1;
            }

            #adminLogoutButton {
                grid-column: 1 / -1;
            }
        }

        @media (max-width: 599px) {
            .admin-stats {
                grid-template-columns: 1fr;
            }
        }
    `;

    document.head.appendChild(style);
}



// =====================================
// SHOW ADMIN DASHBOARD
// =====================================

function showAdminDashboard() {
    addDashboardStyles();

    dashboard.style.display = "block";

    dashboard.innerHTML = `
        <div class="admin-layout">

            <aside class="admin-sidebar">
                <h2>AL-ILYAS ADMIN</h2>

                <button class="admin-nav-button"
                    data-page="overview">Dashboard Overview</button>

                <button class="admin-nav-button"
                    data-page="applications">Admissions</button>

                <button class="admin-nav-button"
                    data-page="students">Students</button>

                <button class="admin-nav-button"
                    data-page="teachers">Teacher Management</button>

                <button class="admin-nav-button"
                    data-page="teacherassignments">Teacher Class & Subject Assignment</button>

                <button class="admin-nav-button"
                    data-page="parents">Parent Management</button>

                <button class="admin-nav-button"
                    data-page="registrations">Submitted Registrations</button>

                <button class="admin-nav-button"
                    data-page="payments">Student Payments</button>

                <button class="admin-nav-button"
                    data-page="admissionfee">Admission Fee</button>

                <button class="admin-nav-button"
                    data-page="fees">School Fees</button>

                <button class="admin-nav-button"
                    data-page="term">Current Term</button>

                <button class="admin-nav-button"
                    data-page="assessments">Assessment Settings</button>
                    
               <button class="admin-nav-button"
data-page="results">Result Management</button>

<button class="admin-nav-button"
    data-page="attendance">Student Attendance</button>

<button class="admin-nav-button"
    id="adminLogoutButton">Logout</button>
    
            </aside>

            <main class="admin-main">

                <div class="admin-topbar">
                    <h2 id="adminPageTitle">Dashboard Overview</h2>
                    <p>Welcome to the School Administration Portal.</p>
                </div>

                <div id="adminWorkArea"></div>

            </main>
        </div>
    `;

    document.querySelectorAll(".admin-nav-button[data-page]")
        .forEach(button => {
            button.addEventListener("click", function() {
                document.querySelectorAll(".admin-nav-button")
                    .forEach(item => item.classList.remove("active"));

                this.classList.add("active");

                openAdminPage(this.dataset.page);
            });
        });

    document.getElementById("adminLogoutButton")
        .addEventListener("click", adminLogout);

    const overviewButton =
        document.querySelector('[data-page="overview"]');

    overviewButton.classList.add("active");

    openAdminPage("overview");
}

// =====================================
// OPEN ADMIN PAGE
// =====================================

function openAdminPage(page) {
    const title = document.getElementById("adminPageTitle");

    const titles = {
        overview: "Dashboard Overview",
        applications: "Admission Applications",
        students: "Student Records",
        registrations: "Submitted Registrations",
        payments: "Student Payments",
        admissionfee: "Manage Admission Fee",
        fees: "Manage School Fees",
        term: "Current Academic Term",
        teachers: "Teacher Management",
        teacherassignments: "Teacher Class & Subject Assignment",
        parents: "Parent Management",
        assessments: "Assessment Settings",
        results: "Result Management",
        attendance: "Attendance Management"
    };
    title.textContent = titles[page] || "Admin Dashboard";

    if (page === "overview") loadDashboardOverview();
    if (page === "applications") loadApplications();
    if (page === "students") loadStudentRecords();
    if (page === "registrations") loadSubmittedRegistrations();
    if (page === "payments") loadStudentPayments();
    if (page === "admissionfee") loadAdmissionFeeManagement();
    if (page === "fees") loadFeeManagement();
    if (page === "term") loadAcademicSettings();
    if (page === "teachers") loadTeacherManagement();
    if (page === "teacherassignments") loadTeacherAssignments();
    if (page === "parents") loadParentManagement();
    if (page === "assessments") loadAssessmentSettings();
    if (page === "results") loadResultManagement();
    if (page === "attendance") loadAdminAttendance();
}


// =====================================
// DASHBOARD OVERVIEW
// =====================================

async function loadDashboardOverview() {
    const area = document.getElementById("adminWorkArea");

    area.innerHTML = "<p>Loading dashboard overview...</p>";

    try {
        const results = await Promise.all([
            supabaseClient
                .from("admission_applications")
                .select("*", { count: "exact", head: true }),

            supabaseClient
                .from("admission_applications")
                .select("*", { count: "exact", head: true })
                .eq("application_status", "Approved"),

            supabaseClient
                .from("admission_applications")
                .select("*", { count: "exact", head: true })
                .eq("application_status", "Pending"),

            supabaseClient
                .from("students")
                .select("*", { count: "exact", head: true })
        ]);

        results.forEach(result => {
            if (result.error) throw result.error;
        });

        const totalApplications = results[0].count || 0;
        const approvedApplications = results[1].count || 0;
        const pendingApplications = results[2].count || 0;
        const totalStudents = results[3].count || 0;

        area.innerHTML = `
            <div class="admin-stats">

                <div class="admin-stat">
                    <h3>Total Applications</h3>
                    <p>${totalApplications}</p>
                </div>

                <div class="admin-stat">
                    <h3>Approved Applications</h3>
                    <p>${approvedApplications}</p>
                </div>

                <div class="admin-stat">
                    <h3>Pending Applications</h3>
                    <p>${pendingApplications}</p>
                </div>

                <div class="admin-stat">
                    <h3>Total Students</h3>
                    <p>${totalStudents}</p>
                </div>

            </div>
        `;

    } catch (error) {
        area.textContent =
            "Could not load dashboard overview: " + error.message;
    }
}

// =====================================
// GENERATE STUDENT REGISTRATION LINK
// =====================================

async function generateRegistrationLink(application, button) {
    const originalText = button.textContent;

    button.disabled = true;
    button.textContent = "Generating Link...";

    try {
        let { data: registration, error } = await supabaseClient
            .from("student_registrations")
            .select("id, registration_token, registration_status")
            .eq("application_id", application.id)
            .maybeSingle();

        if (error) throw error;

        if (registration &&
            registration.registration_status === "Submitted") {
            throw new Error(
                "This student has already submitted registration."
            );
        }

        if (!registration) {
            const result = await supabaseClient
                .from("student_registrations")
                .insert({
                    application_id: application.id,
                    registration_status: "Pending"
                })
                .select("id, registration_token")
                .single();

            if (result.error) throw result.error;

            registration = result.data;
        }

const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

if (
    !registration.registration_token ||
    !uuidPattern.test(registration.registration_token)
) {
    const newToken = crypto.randomUUID();

    const result = await supabaseClient
        .from("student_registrations")
        .update({
            registration_token: newToken
        })
        .eq("id", registration.id)
        .eq("registration_status", "Pending")
        .select("registration_token")
        .single();

    if (result.error) throw result.error;

    registration.registration_token =
        result.data.registration_token;
}


        const registrationURL = new URL(
            "student-registration.html",
            window.location.href
        );

        registrationURL.searchParams.set(
            "token",
            registration.registration_token
        );

        const linkArea = document.createElement("div");
        linkArea.style.marginTop = "12px";

        const linkInput = document.createElement("input");
        linkInput.type = "text";
        linkInput.readOnly = true;
        linkInput.value = registrationURL.href;
        linkInput.style.width = "100%";
        linkInput.style.padding = "10px";

        const copyButton = document.createElement("button");
        copyButton.textContent = "Copy Registration Link";

        copyButton.addEventListener("click", async function() {
            try {
                await navigator.clipboard.writeText(
                    registrationURL.href
                );

                copyButton.textContent = "Link Copied!";

            } catch (error) {
                linkInput.focus();
                linkInput.select();

                copyButton.textContent = "Select and Copy Link";
            }
        });

        linkArea.appendChild(linkInput);
        linkArea.appendChild(copyButton);

        button.parentElement.appendChild(linkArea);

        button.textContent = "Registration Link Ready";

    } catch (error) {
        alert(
            "Could not generate registration link: " +
            error.message
        );

        button.disabled = false;
        button.textContent = originalText;
    }
}

// =====================================
// LOAD ADMISSION APPLICATIONS
// =====================================

async function loadApplications() {
    const area = document.getElementById("adminWorkArea");

    area.innerHTML =
        "<p>Loading admission applications...</p>";

    try {
        const { data, error } = await supabaseClient
            .from("admission_applications")
            .select("*")
            .neq("application_status", "Rejected")
            .order("created_at", { ascending: false });

        if (error) throw error;

        area.innerHTML = "";

        const heading = document.createElement("h3");

        heading.textContent =
            "Active Admission Applications (" + data.length + ")";

        area.appendChild(heading);

        if (!data.length) {
            area.appendChild(
                document.createTextNode(
                    "No active admission applications found."
                )
            );

            return;
        }

        data.forEach(application => {
            const card = document.createElement("div");
            card.className = "admin-record";

            const details = document.createElement("pre");

            details.textContent =
                "Student: " +
                (application.student_name || "Not provided") + "\n" +
                "Parent: " +
                (application.parent_name || "Not provided") + "\n" +
                "Phone: " +
                (application.parent_phone || "Not provided") + "\n" +
                "Section: " +
                (application.school_section || "Not provided") + "\n" +
                "Class: " +
                (application.class_applying_for || "Not provided") + "\n" +
                "Admission Fee: " +
                formatNaira(application.form_fee) + "\n" +
                "School Fee Estimate: " +
                formatNaira(application.school_fee) + "\n" +
                "Total Estimate: " +
                formatNaira(application.total_fee) + "\n" +
                "Payment: " +
                (application.payment_status || "Unpaid") + "\n" +
                "Application Status: " +
                (application.application_status || "Pending");

            card.appendChild(details);

            const status = document.createElement("p");
            status.className = "admin-status";

            status.textContent =
                "Status: " +

  (application.application_status || "Pending");

            card.appendChild(status);

            // PENDING APPLICATION

            if (application.application_status === "Pending") {
                const approveButton =
                    document.createElement("button");

                approveButton.textContent = "Approve";

                approveButton.addEventListener("click", () => {
                    updateApplicationStatus(
                        application.id,
                        "Approved"
                    );
                });

                const rejectButton =
                    document.createElement("button");

                rejectButton.textContent = "Reject";
                rejectButton.style.background = "#a52a35";

                rejectButton.addEventListener("click", () => {
                    updateApplicationStatus(
                        application.id,
                        "Rejected"
                    );
                });

                card.appendChild(approveButton);
                card.appendChild(rejectButton);
            }

            // APPROVED APPLICATION

            if (application.application_status === "Approved") {
                const registrationButton =
                    document.createElement("button");

                registrationButton.textContent =
                    "Generate Registration Link";

                registrationButton.style.background = "#16834a";

                registrationButton.addEventListener("click", () => {
                    generateRegistrationLink(
                        application,
                        registrationButton
                    );
                });

                card.appendChild(registrationButton);
            }

            area.appendChild(card);
        });

    } catch (error) {
        area.innerHTML = "";

        const message = document.createElement("p");
        message.style.color = "#b42318";

        message.textContent =
            "Could not load applications: " + error.message;

        area.appendChild(message);
    }
}



// =====================================
// APPROVE OR REJECT APPLICATION
// =====================================

async function updateApplicationStatus(applicationId, newStatus) {
    const confirmed = confirm(
        "Are you sure you want to mark this application as " +
        newStatus + "?"
    );

    if (!confirmed) return;

    try {
        const { error } = await supabaseClient
            .from("admission_applications")
            .update({ application_status: newStatus })
            .eq("id", applicationId);

        if (error) throw error;

        // SEND REGISTRATION EMAIL AFTER APPROVAL
        if (newStatus === "Approved") {

            alert(
                "Application approved successfully. " +
                "Now sending registration link to parent's email..."
            );

            const { data, error: emailError } =
                await supabaseClient.functions.invoke(
                    "send-admission-registration-link",
                    {
                        body: {
                            application_id: applicationId
                        }
                    }
                );
           
if (emailError) {
    console.error("Registration email error:", emailError);

    let errorDetails = emailError.message || "Unknown error.";

    try {
        if (emailError.context) {
            const response = await emailError.context.clone().json();

            errorDetails =
                response.error ||
                response.message ||
                JSON.stringify(response);
        }
    } catch (e) {
        console.error("Could not read email error details:", e);
    }

    alert(
        "Application approved, but email could not be sent.\n\n" +
        errorDetails
    );


            } else if (data?.success) {

                alert(
                    "Application approved successfully!\n\n" +
                    "Registration link has been sent to the parent's email."
                );

            } else {

                alert(
                    "Application approved, but registration email was not sent.\n\n" +
                    (data?.error || "Unknown email error.")
                );
            }

        } else {

            alert("Application status updated successfully.");
        }

        await loadApplications();

    } catch (error) {
        alert(
            "Could not update application: " + error.message
        );
    }
}


// =====================================
// STUDENT RECORDS
// WITH STUDENT PHOTO + ACCOUNT MANAGEMENT
// =====================================

async function loadStudentRecords() {

    const area = document.getElementById("adminWorkArea");

    area.innerHTML = "<p>Loading student records...</p>";

    try {

       const { data, error } = await supabaseClient
    .from("students")
    .select(`
        id,
        student_id,
        full_name,
        school_section,
        class_name,
        parent_name,
        parent_phone,
        admission_status,
        account_status,
        auth_user_id,
        date_of_birth,
        gender,
        parent_email,
        home_address,
        created_at
    `)
    .order("created_at", { ascending: false });

        if (error) throw error;

        area.innerHTML = "";

        const heading = document.createElement("h3");

        heading.textContent =
            "Student Records (" + data.length + ")";

        area.appendChild(heading);

        if (!data.length) {
            area.textContent = "No student records found.";
            return;
        }

        // GET STUDENT PHOTOS FROM REGISTRATIONS

        let photoByStudentId = new Map();

        const studentIds = data.map(student => student.id);

        if (studentIds.length > 0) {

            const { data: registrations, error: photoError } =
                await supabaseClient
                    .from("student_registrations")
                    .select("student_record_id, student_photo_url")
                    .in("student_record_id", studentIds);

            if (photoError) {
                console.warn("Could not load student photos:", photoError);
            } else {

                (registrations || []).forEach(registration => {

                    if (
                        registration.student_record_id &&
                        registration.student_photo_url
                    ) {
                        photoByStudentId.set(
                            registration.student_record_id,
                            registration.student_photo_url
                        );
                    }

                });
            }
        }

        data.forEach(student => {

            const card = document.createElement("div");
            card.className = "admin-record";

            card.style.padding = "18px";
            card.style.marginBottom = "18px";

            // STUDENT PHOTO

            const photoUrl = photoByStudentId.get(student.id);

            if (photoUrl) {

                const photo = document.createElement("img");

                photo.src = photoUrl;
                photo.alt = "Student Photograph";

                photo.style.cssText = `
                    width:130px;
                    height:150px;
                    object-fit:cover;
                    border-radius:10px;
                    border:3px solid #087b55;
                    display:block;
                    margin:0 0 18px;
                    background:#f3f6fb;
                `;

              
photo.style.cursor = "zoom-in";
photo.title = "Click to view full student photo";

photo.onclick = function () {

    const overlay = document.createElement("div");

    overlay.style.cssText = `
        position:fixed;
        top:0;
        left:0;
        width:100%;
        height:100%;
        background:rgba(0,0,0,0.92);
        display:flex;
        justify-content:center;
        align-items:center;
        z-index:99999;
        padding:20px;
        box-sizing:border-box;
    `;

    const fullImage = document.createElement("img");

    fullImage.src = photo.src;
    fullImage.alt = "Full Student Photograph";

    fullImage.style.cssText = `
        max-width:95%;
        max-height:90%;
        object-fit:contain;
        border-radius:10px;
        background:white;
    `;

    const closeButton = document.createElement("button");

    closeButton.textContent = "✕";

    closeButton.style.cssText = `
        position:absolute;
        top:15px;
        right:20px;
        background:#ffffff;
        color:#111;
        border:none;
        border-radius:50%;
        width:42px;
        height:42px;
        font-size:22px;
        cursor:pointer;
    `;

    closeButton.onclick = function () {
        overlay.remove();
    };

    overlay.onclick = function (event) {
        if (event.target === overlay) {
            overlay.remove();
        }
    };

    overlay.appendChild(fullImage);
    overlay.appendChild(closeButton);

    document.body.appendChild(overlay);
};

photo.onerror = function () {
    this.style.display = "none";
};

card.appendChild(photo);

            } else {

                const noPhoto = document.createElement("p");

                noPhoto.textContent = "No student photo available.";
                noPhoto.style.color = "#b42318";

                card.appendChild(noPhoto);
            }

            // STUDENT DETAILS

            const details = document.createElement("pre");

            details.style.whiteSpace = "pre-wrap";
            details.style.wordBreak = "break-word";

            details.textContent =
                "Student ID: " +
                (student.student_id || "Not assigned") + "\n" +
                "Full Name: " +
                (student.full_name || "Not provided") + "\n" +
                "Section: " +
                (student.school_section || "Not provided") + "\n" +
                "Class: " +
                (student.class_name || "Not provided") + "\n" +
                "Parent: " +
                (student.parent_name || "Not provided") + "\n" +
                "Parent Phone: " +
                (student.parent_phone || "Not provided") + "\n" +
                "Admission Status: " +
                (student.admission_status || "Not provided") + "\n" +
                "Account Status: " +
                (student.account_status || "Not Created");

            card.appendChild(details);

          
            // EDIT STUDENT PROFILE BUTTON

            const editButton = document.createElement("button");
editButton.type = "button";

// SAFE TEXT FOR STUDENT DETAILS
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}
            editButton.textContent = "Edit Student Profile";

            editButton.style.cssText = `
                padding:10px 16px;
                margin:10px 0;
                background:#087b55;
                color:white;
                border:0;
                border-radius:6px;
                cursor:pointer;
                font-weight:bold;
            `;

            editButton.addEventListener("click", function () {

                const editArea = document.createElement("div");

                editArea.style.cssText = `
                    position:fixed;
                    inset:0;
                    background:rgba(0,0,0,0.7);
                    z-index:99999;
                    display:flex;
                    justify-content:center;
                    align-items:center;
                    padding:15px;
                    overflow-y:auto;
                `;

                editArea.innerHTML = `
                    <div style="
                        background:white;
                        width:100%;
                        max-width:550px;
                        max-height:90vh;
                        overflow-y:auto;
                        padding:22px;
                        border-radius:12px;
                    ">
                        <h2 style="color:#102b50;margin-bottom:18px;">
                            Edit Student Profile
                        </h2>

                        <form id="editStudentForm">

                            <label>Full Name</label>
                            <input name="full_name" required
                                value="${escapeHTML(student.full_name)}">

                            <label>Date of Birth</label>
                            <input type="date" name="date_of_birth"
                                value="${escapeHTML(student.date_of_birth)}">

                            <label>Gender</label>
                            <select name="gender">
                                <option value="Male" ${student.gender === "Male" ? "selected" : ""}>Male</option>
                                <option value="Female" ${student.gender === "Female" ? "selected" : ""}>Female</option>
                            </select>

                            <label>School Section</label>
                            <select name="school_section">
                                ${["Nursery","Primary","JSS","SSS"].map(value =>
                                    `<option value="${value}" ${student.school_section === value ? "selected" : ""}>${value}</option>`
                                ).join("")}
                            </select>

                            <label>Class</label>
                            <input name="class_name" required
                                value="${escapeHTML(student.class_name)}">

                            <label>Parent/Guardian Name</label>
                            <input name="parent_name"
                                value="${escapeHTML(student.parent_name)}">

                            <label>Parent Phone</label>
                            <input name="parent_phone"
                                value="${escapeHTML(student.parent_phone)}">

                            <label>Parent Email</label>
                            <input type="email" name="parent_email"
                                value="${escapeHTML(student.parent_email)}">

                            <label>Home Address</label>
                            <textarea name="home_address">${escapeHTML(student.home_address)}</textarea>

                            <label>Admission Status</label>
                            <select name="admission_status">
                                <option value="Pending" ${student.admission_status === "Pending" ? "selected" : ""}>Pending</option>
                                <option value="Active" ${student.admission_status === "Active" ? "selected" : ""}>Active</option>
                                <option value="Rejected" ${student.admission_status === "Rejected" ? "selected" : ""}>Rejected</option>
                            </select>

                            <div style="display:flex;gap:10px;margin-top:20px;">
                                <button type="submit" id="saveStudentProfile"
                                    style="flex:1;background:#087b55;color:white;padding:12px;border:0;border-radius:6px;">
                                    Save Changes
                                </button>

                                <button type="button" id="cancelStudentEdit"
                                    style="flex:1;background:#667085;color:white;padding:12px;border:0;border-radius:6px;">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                `;

                const form = editArea.querySelector("#editStudentForm");

                form.querySelectorAll("input, select, textarea").forEach(field => {
                    field.style.cssText = `
                        display:block;
                        width:100%;
                        padding:11px;
                        margin:6px 0 14px;
                        border:1px solid #ccd5df;
                        border-radius:6px;
                        box-sizing:border-box;
                    `;
                });

                form.querySelectorAll("label").forEach(label => {
                    label.style.cssText = "font-weight:bold;color:#26364a;";
                });

                editArea.querySelector("#cancelStudentEdit")
                    .addEventListener("click", () => editArea.remove());

                form.addEventListener("submit", async function (event) {

                    event.preventDefault();

                    const saveButton =
                        editArea.querySelector("#saveStudentProfile");

                    saveButton.disabled = true;
                    saveButton.textContent = "Saving...";

                    const formData = new FormData(form);

                    const updates = {
                        full_name: formData.get("full_name").trim(),
                        date_of_birth: formData.get("date_of_birth") || null,
                        gender: formData.get("gender"),
                        school_section: formData.get("school_section"),
                        class_name: formData.get("class_name").trim(),
                        parent_name: formData.get("parent_name").trim(),
                        parent_phone: formData.get("parent_phone").trim(),
                        parent_email: formData.get("parent_email").trim(),
                        home_address: formData.get("home_address").trim(),
                        admission_status: formData.get("admission_status")
                    };

                    try {

                        const { error } = await supabaseClient
                            .from("students")
                            .update(updates)
                            .eq("id", student.id);

                        if (error) throw error;

                        alert("Student profile updated successfully!");

                        editArea.remove();

                        await loadStudentRecords();

                    } catch (error) {

                        alert("Could not update student profile: " + error.message);

                        saveButton.disabled = false;
                        saveButton.textContent = "Save Changes";
                    }

                });

                document.body.appendChild(editArea);

            });

            card.appendChild(editButton);

            // STUDENT ACCOUNT MANAGEMENT

            const accountHeading = document.createElement("h4");

            accountHeading.textContent = "Student Account Management";
            accountHeading.style.marginTop = "15px";

            card.appendChild(accountHeading);

            const accountExists = !!student.auth_user_id;

            const createButton = document.createElement("button");

            createButton.textContent = "Create Password";

            createButton.style.cssText =
                "padding:10px 14px;margin:8px 6px 8px 0;" +
                "background:#087b55;color:white;border:0;" +
                "border-radius:6px;cursor:pointer;";

            const activationButton = document.createElement("button");

            activationButton.textContent = "Generate Activation Code";

            activationButton.style.cssText =
                "padding:10px 14px;margin:8px 0;" +
                "background:#102b50;color:white;border:0;" +
                "border-radius:6px;cursor:pointer;";

            const unavailable =
                student.admission_status !== "Active" ||
                accountExists;

            createButton.disabled = unavailable;
            activationButton.disabled = unavailable;

            if (unavailable) {
                createButton.style.opacity = "0.5";
                activationButton.style.opacity = "0.5";
                createButton.style.cursor = "not-allowed";
                activationButton.style.cursor = "not-allowed";
            }

            // CREATE PASSWORD

            createButton.addEventListener("click", async function () {

                const password = prompt(
                    "Enter a password for " +
                    student.full_name +
                    ". Minimum 8 characters:"
                );

                if (password === null) return;

                if (password.length < 8) {
                    alert("Password must contain at least 8 characters.");
                    return;
                }

                const confirmPassword = prompt(
                    "Confirm the password:"
                );

                if (confirmPassword === null) return;

                if (password !== confirmPassword) {
                    alert("Passwords do not match.");
                    return;
                }

                createButton.disabled = true;
                createButton.textContent = "Creating...";

                try {

                    const { data: result, error: functionError } =
                        await supabaseClient.functions.invoke("student-account-", {
                            body: {
                                action: "admin_create",
                                student_id: student.student_id,
                                password: password
                            }
                        });

                    if (functionError) throw functionError;

                    if (!result || !result.success) {
                        throw new Error(
                            result?.error || "Account creation failed."
                        );
                    }

                    alert(
                        "Student account created successfully!\n\n" +
                        "Student: " + result.full_name +
                        "\nStudent ID: " + result.student_id
                    );

                    await loadStudentRecords();

                } catch (error) {

                    alert(
                        "Could not create account:\n" +
                        error.message
                    );

                    createButton.disabled = false;
                    createButton.textContent = "Create Password";
                }

            });

            // GENERATE ACTIVATION CODE

            activationButton.addEventListener("click", async function () {

                const confirmed = confirm(
                    "Generate a first-time activation code for " +
                    student.full_name + "?"
                );

                if (!confirmed) return;

                activationButton.disabled = true;
                activationButton.textContent = "Generating...";

                try {

                    const { data: result, error: functionError } =
                        await supabaseClient.functions.invoke("student-account-", {
                            body: {
                                action: "issue_activation",
                                student_id: student.student_id
                            }
                        });

                    if (functionError) throw functionError;

                    if (!result || !result.success) {
                        throw new Error(
                            result?.error || "Code generation failed."
                        );
                    }

                    alert(
                        "ACTIVATION CODE GENERATED\n\n" +
                        "Student: " + student.full_name +
                        "\nStudent ID: " + result.student_id +
                        "\n\nActivation Code:\n" + result.activation_code +
                        "\n\nExpires: " + result.expires_at +
                        "\n\nSend this code securely to the student. " +
                        "It can only be used once."
                    );

                    await loadStudentRecords();

                } catch (error) {

                    let errorDetails = error.message || "Unknown error";

                    if (error.context) {
                        try {
                            const responseText =
                                await error.context.clone().text();

                            if (responseText) {
                                errorDetails += "\n\nServer Response:\n" +
                                    responseText;
                            }
                        } catch (readError) {
                            errorDetails += "\nCould not read server response.";
                        }
                    }

                    alert(
                        "ACTIVATION CODE ERROR\n\n" +
                        errorDetails
                    );

                    activationButton.disabled = false;
                    activationButton.textContent =
                        "Generate Activation Code";
                }

            });

            card.appendChild(createButton);
            card.appendChild(activationButton);

            area.appendChild(card);

        });

    } catch (error) {

        area.innerHTML = "";

        const message = document.createElement("p");

        message.style.color = "#b42318";

        message.textContent =
            "Could not load student records: " + error.message;

        area.appendChild(message);
    }
}


// =====================================
// SCHOOL FEES MANAGEMENT
// =====================================

async function loadFeeManagement() {
    const area = document.getElementById("adminWorkArea");

    area.innerHTML = "<p>Loading school fees...</p>";

    try {
        const { data, error } = await supabaseClient
            .from("academic_settings")
            .select("*")
            .eq("id", 1)
            .single();

        if (error) throw error;

        const session = data.academic_session;
        const term = data.current_term;

        area.innerHTML = `
            <div class="admin-panel">
                <h3>Manage School Fees</h3>

                <p>Academic Session:
                    <strong>${session}</strong>
                </p>

                <p>Current Term:
                    <strong>${term}</strong>
                </p>

                <hr>

                <label>Nursery Fee (₦)</label>
                <input type="number" id="nurseryFee" min="0">

                <label>Primary Fee (₦)</label>
                <input type="number" id="primaryFee" min="0">

                <label>JSS Fee (₦)</label>
                <input type="number" id="jssFee" min="0">

                <label>SSS Fee (₦)</label>
                <input type="number" id="sssFee" min="0">

                <button id="loadFeesButton">
                    Load Existing Fees
                </button>

                <button id="saveFeesButton">
                    Save School Fees
                </button>

                <p id="feeMessage"></p>
            </div>
        `;

    document.getElementById("loadFeesButton")
            .addEventListener("click", loadExistingFees);

        document.getElementById("saveFeesButton")
            .addEventListener("click", saveAllSchoolFees);

        await loadExistingFees();

    } catch (error) {
        area.textContent =
            "Could not load fee settings: " + error.message;
    }
}

// =====================================
// LOAD EXISTING SCHOOL FEES
// =====================================

async function loadExistingFees() {
    const message = document.getElementById("feeMessage");

    message.textContent = "Loading existing fees...";

    try {
        const { data: settings, error: settingsError } =
            await supabaseClient
                .from("academic_settings")
                .select("academic_session, current_term")
                .eq("id", 1)
                .single();

        if (settingsError) throw settingsError;

        const { data, error } = await supabaseClient
            .from("school_fees")
            .select("*")
            .eq("academic_session", settings.academic_session)
            .eq("term", settings.current_term)
            .eq("is_active", true);

        if (error) throw error;

        const fields = {
            Nursery: "nurseryFee",
            Primary: "primaryFee",
            JSS: "jssFee",
            SSS: "sssFee"
        };

        data.forEach(fee => {
            const field =
                document.getElementById(fields[fee.school_section]);

            if (field) field.value = fee.amount;
        });

        message.textContent = "Existing fees loaded.";

    } catch (error) {
        message.textContent =
            "Error loading fees: " + error.message;
    }
}

// =====================================
// SAVE ALL SCHOOL FEES
// =====================================

async function saveAllSchoolFees() {
    const message = document.getElementById("feeMessage");
    const button = document.getElementById("saveFeesButton");

    const fees = [
        { section: "Nursery", field: "nurseryFee" },
        { section: "Primary", field: "primaryFee" },
        { section: "JSS", field: "jssFee" },
        { section: "SSS", field: "sssFee" }
    ];

    const feeValues = fees.map(item => ({
        school_section: item.section,
        amount: Number(
            document.getElementById(item.field).value
        )
    }));

    if (feeValues.some(item =>
        !Number.isFinite(item.amount) ||
        item.amount < 0 ||
        document.getElementById(
            fees.find(f => f.section === item.school_section).field
        ).value.trim() === ""
    )) {
        message.textContent =
            "Please enter a valid fee for all sections.";

        return;
    }

    button.disabled = true;
    message.textContent = "Saving school fees...";

    try {
        const { data: settings, error: settingsError } =
            await supabaseClient
                .from("academic_settings")
                .select("academic_session, current_term")
                .eq("id", 1)
                .single();

        if (settingsError) throw settingsError;

        const rows = feeValues.map(item => ({
            academic_session: settings.academic_session,
            term: settings.current_term,
            school_section: item.school_section,
            amount: item.amount,
            is_active: true
        }));

        const { error } = await supabaseClient
            .from("school_fees")
            .upsert(rows, {
                onConflict: "academic_session,term,school_section"
            });

        if (error) throw error;

        message.textContent =
            "School fees saved successfully.";

    } catch (error) {
        message.textContent =
            "Could not save fees: " + error.message;

    } finally {
        button.disabled = false;
    }
}

// =====================================
// ADMISSION FORM FEE MANAGEMENT
// =====================================

async function loadAdmissionFeeManagement() {
    const area = document.getElementById("adminWorkArea");

    area.innerHTML = "<p>Loading admission fee...</p>";

    try {
        const { data, error } = await supabaseClient
            .from("admission_form_fees")
            .select("*")
            .eq("is_active", true)
            .limit(1)
            .single();

        if (error) throw error;

        area.innerHTML = `
            <div class="admin-panel">
                <h3>Manage Admission Form Fee</h3>

                <label>Admission Form Fee (₦)</label>

                <input
                    type="number"
                    id="admissionFeeInput"
                    min="0"
                    value="${Number(data.amount)}"
                >

                <button id="saveAdmissionFeeButton">
                    Save Admission Fee
                </button>

                <p id="admissionFeeMessage"></p>
            </div>
        `;

        document.getElementById("saveAdmissionFeeButton")
            .addEventListener("click", saveAdmissionFee);

    } catch (error) {
        area.textContent =
            "Could not load admission fee: " + error.message;
    }
}


// =====================================
// SAVE ADMISSION FORM FEE
// =====================================

async function saveAdmissionFee() {
    const input = document.getElementById("admissionFeeInput");
    const message = document.getElementById("admissionFeeMessage");
    const button = document.getElementById("saveAdmissionFeeButton");

    const amount = Number(input.value);

    if (
        input.value.trim() === "" ||
        !Number.isFinite(amount) ||
        amount < 0
    ) {
        message.textContent = "Enter a valid admission fee.";
        return;
    }

    button.disabled = true;
    message.textContent = "Saving...";

    try {
        const { data, error } = await supabaseClient
            .from("admission_form_fees")
            .select("id")
            .eq("is_active", true)
            .limit(1)
            .single();

        if (error) throw error;

        const { error: updateError } = await supabaseClient
            .from("admission_form_fees")
            .update({ amount: amount })
            .eq("id", data.id);

        if (updateError) throw updateError;

        message.textContent =
            "Admission fee updated successfully.";

    } catch (error) {
        message.textContent =
            "Could not save fee: " + error.message;

    } finally {
        button.disabled = false;
    }
}

// =====================================
// ACADEMIC SESSION AND CURRENT TERM
// =====================================

async function loadAcademicSettings() {
    const area = document.getElementById("adminWorkArea");

    area.innerHTML = "<p>Loading academic settings...</p>";

    try {
        const { data, error } = await supabaseClient
            .from("academic_settings")
            .select("*")
            .eq("id", 1)
            .single();

        if (error) throw error;

        area.innerHTML = `
            <div class="admin-panel">
                <h3>Academic Settings</h3>

                <label>Academic Session</label>

                <input
                    type="text"
                    id="academicSessionInput"
                    value="${data.academic_session}"
                >

                <label>Current Term</label>

                <select id="currentTermInput">
                    <option value="First Term">First Term</option>
                    <option value="Second Term">Second Term</option>
                    <option value="Third Term">Third Term</option>
                </select>

                <button id="saveAcademicSettingsButton">
                    Save Academic Settings
                </button>

                <p id="academicSettingsMessage"></p>
            </div>
        `;

        document.getElementById("currentTermInput").value =
            data.current_term;

        document.getElementById("saveAcademicSettingsButton")
            .addEventListener("click", saveAcademicSettings);

    } catch (error) {
        area.textContent =
            "Could not load academic settings: " + error.message;
    }
}

// =====================================
// SAVE ACADEMIC SETTINGS
// =====================================

async function saveAcademicSettings() {
    const session =
        document.getElementById("academicSessionInput").value.trim();

    const term =
        document.getElementById("currentTermInput").value;

    const message =
        document.getElementById("academicSettingsMessage");

    const button =
        document.getElementById("saveAcademicSettingsButton");

    if (!session) {
        message.textContent =
            "Please enter an academic session.";

        return;
    }

    button.disabled = true;
    message.textContent = "Saving settings...";

    try {
        const { error } = await supabaseClient
            .from("academic_settings")
            .update({
                academic_session: session,
                current_term: term
            })
            .eq("id", 1);

        if (error) throw error;

        message.textContent =
            "Academic settings saved successfully.";

    } catch (error) {
        message.textContent =
            "Could not save settings: " + error.message;

    } finally {
        button.disabled = false;
    }
}

async function loadSubmittedRegistrations() {
    const area = document.getElementById("adminWorkArea");

    area.innerHTML = "<p>Loading submitted registrations...</p>";

    try {
        const { data, error } = await supabaseClient
            .from("student_registrations")
            .select("*")
            .eq("registration_status", "Submitted")
            .order("created_at", { ascending: false });

        if (error) throw error;

        area.innerHTML = "";

        const heading = document.createElement("div");
        heading.className = "admin-panel";

        const headingTitle = document.createElement("h3");
        headingTitle.textContent = "Submitted Registrations";

        const total = document.createElement("p");
        total.textContent = "Total: " + data.length;

        heading.appendChild(headingTitle);
        heading.appendChild(total);
        area.appendChild(heading);

        if (!data || data.length === 0) {
            const empty = document.createElement("div");
            empty.className = "admin-panel";
            empty.textContent = "No submitted registrations found.";
            area.appendChild(empty);
            return;
        }

        data.forEach((student, index) => {
            const card = document.createElement("div");
            card.className = "admin-record";

            // STUDENT NAME
            const title = document.createElement("h3");
            title.textContent =
                `${index + 1}. ${student.student_name || "Name not recorded"}`;

            card.appendChild(title);

            // STUDENT PHOTO
            if (student.student_photo_url) {
                const photo = document.createElement("img");

                photo.src = student.student_photo_url;
                photo.alt = "Student Photograph";

                photo.style.cssText = `
                    width:130px;
                    height:150px;
                    object-fit:cover;
                    border-radius:10px;
                    border:3px solid #087b55;
                    display:block;
                    margin:12px 0 18px;
                    background:#f3f6fb;
                `;

                photo.onerror = function () {
                    this.style.display = "none";
                };

                card.appendChild(photo);
            } else {
                const noPhoto = document.createElement("p");
                noPhoto.textContent = "No student photo available.";
                noPhoto.style.color = "#b42318";
                card.appendChild(noPhoto);
            }

            // REGISTRATION DETAILS
            const fields = [
                ["Date of Birth", student.date_of_birth],
                ["Gender", student.gender],
                ["School Section", student.school_section],
                ["Class", student.class_name],
                ["Parent Name", student.parent_name],
                ["Parent Phone", student.parent_phone],
                ["Parent Email", student.parent_email],
                ["Home Address", student.home_address],
                ["Previous School", student.previous_school],
                ["Emergency Contact", student.emergency_contact_name],
                ["Emergency Phone", student.emergency_contact_phone],
                ["Registration Type", student.registration_type],
                ["Registration Status", student.registration_status],
                ["Date Submitted", student.created_at
                    ? new Date(student.created_at).toLocaleString()
                    : "Not recorded"]
            ];

            fields.forEach(([label, value]) => {
                const paragraph = document.createElement("p");
                paragraph.textContent =
                    `${label}: ${value || "Not recorded"}`;
                card.appendChild(paragraph);
            });

            // MARK REGISTRATION AS COMPLETED
            const completeButton = document.createElement("button");

            completeButton.textContent =
                "Mark Registration as Completed";

            completeButton.className = "admin-nav-button";

            completeButton.addEventListener("click", async function () {
                const confirmed = confirm(
                    "Have you checked and confirmed that this student's registration is complete?"
                );

                if (!confirmed) return;

                completeButton.disabled = true;
                completeButton.textContent = "Updating...";

                try {
                    const { error } = await supabaseClient
                        .from("student_registrations")
                        .update({
                            registration_status: "Completed",
                            registration_completed_at:
                                new Date().toISOString()
                        })
                        .eq("id", student.id)
                        .eq("registration_status", "Submitted");

                    if (error) throw error;

                    alert(
                        "Registration marked as Completed successfully."
                    );

                    await loadSubmittedRegistrations();

                } catch (error) {
                    alert(
                        "Could not complete registration: " + error.message
                    );

                    completeButton.disabled = false;
                    completeButton.textContent =
                        "Mark Registration as Completed";
                }
            });

            card.appendChild(completeButton);
            area.appendChild(card);
        });

    } catch (error) {
        console.error("Registration loading error:", error);

        area.textContent =
            "Could not load submitted registrations: " + error.message;
    }
}

// =====================================
// STUDENT PAYMENT MANAGEMENT
// =====================================

async function loadStudentPayments() {
    const area = document.getElementById("adminWorkArea");

    area.innerHTML = "<p>Loading student payment records...</p>";

    try {
        // LOAD SUBMITTED REGISTRATIONS
        const { data: students, error: studentError } =
            await supabaseClient
                .from("student_registrations")
                .select(`
                    id,
                    student_name,
                    school_section,
                    class_name,
                    registration_status,
                    application_id,
                    admission_applications (
                        student_name,
                        form_fee,
                        payment_status,
                        school_fee,
                        total_fee,
                        fee_academic_session,
                        fee_term
                    )
                `)
                .in("registration_status", ["Submitted", "Completed"])
                .order("created_at", { ascending: false });

        if (studentError) throw studentError;

        area.innerHTML = "";

        const heading = document.createElement("div");
        heading.className = "admin-panel";
        heading.innerHTML = `
            <h3>Student Payment Management</h3>
            <p>Manage full and installment payments.</p>
            <p>Total Registered Students: ${students.length}</p>
        `;
        area.appendChild(heading);

        if (!students || students.length === 0) {
            area.innerHTML += `
                <div class="admin-panel">
                    No submitted registrations found.
                </div>
            `;
            return;
        }

// LOAD ALL PAYMENT RECORDS
        const registrationIds = students.map(student => student.id);

        const { data: payments, error: paymentError } =
            await supabaseClient
                .from("student_payments")
                .select("*")
                .in("registration_id", registrationIds)
                .order("created_at", { ascending: false });

        if (paymentError) throw paymentError;

        // DISPLAY EACH STUDENT
        students.forEach((student, index) => {
            const admission = student.admission_applications || {};

            const studentPayments = payments.filter(
                payment => payment.registration_id === student.id
            );

            const admissionFee = Number(admission.form_fee || 0);
            const schoolFee = Number(admission.school_fee || 0);

            const verifiedAdmission = studentPayments
                .filter(p =>
                    p.payment_status === "Verified" &&
                    p.payment_purpose === "Admission Fee"
                )
                .reduce((sum, p) => sum + Number(p.amount), 0);

            const verifiedSchool = studentPayments
                .filter(p =>
                    p.payment_status === "Verified" &&
                    p.payment_purpose === "School Fees"
                )
                .reduce((sum, p) => sum + Number(p.amount), 0);

            const pendingAdmission = studentPayments
                .filter(p =>
                    p.payment_status === "Pending" &&
                    p.payment_purpose === "Admission Fee"
                )
                .reduce((sum, p) => sum + Number(p.amount), 0);

            const pendingSchool = studentPayments
                .filter(p =>
                    p.payment_status === "Pending" &&
                    p.payment_purpose === "School Fees"
                )
                .reduce((sum, p) => sum + Number(p.amount), 0);

            const admissionBalance = Math.max(
                0, admissionFee - verifiedAdmission
            );

            const schoolBalance = Math.max(
                0, schoolFee - verifiedSchool
            );

            const admissionAvailable = Math.max(
                0, admissionFee - verifiedAdmission - pendingAdmission
            );

            const schoolAvailable = Math.max(
                0, schoolFee - verifiedSchool - pendingSchool
            );

            const card = document.createElement("div");
            card.className = "admin-record";

            const title = document.createElement("h3");
            title.textContent =
                `${index + 1}. ${student.student_name || "Name not recorded"}`;
            card.appendChild(title);

            const details = document.createElement("div");

            const fields = [
                ["School Section", student.school_section],
                ["Class", student.class_name],
                ["Academic Session", admission.fee_academic_session],
                ["Term", admission.fee_term],
                ["Admission Fee", admissionFee],
                ["School Fee", schoolFee],
                ["Total Fee", admission.total_fee],
                ["Admission Balance", admissionBalance],
                ["School Fee Balance", schoolBalance],
                ["Admission Pending", pendingAdmission],
                ["School Fee Pending", pendingSchool]
            ];

            fields.forEach(([label, value]) => {
                const p = document.createElement("p");

                if (
                      [
                        "Admission Fee",
                        "School Fee",
                        "Total Fee",
                        "Admission Balance",
                        "School Fee Balance",
                        "Admission Pending",
                        "School Fee Pending"
                    ].includes(label)
                ) {
                    p.textContent = `${label}: ₦${Number(value || 0).toLocaleString("en-NG")}`;
                } else {
                    p.textContent = `${label}: ${value || "Not recorded"}`;
                }

                details.appendChild(p);
            });

            card.appendChild(details);

      // PAYMENT ENTRY FORM
            const formTitle = document.createElement("h4");
            formTitle.textContent = "Record New Payment";
            card.appendChild(formTitle);

            const paymentForm = document.createElement("form");

            paymentForm.innerHTML = `
                <label>Payment Purpose</label>
                <select class="payment-purpose" required>
                    <option value="">Select Payment Purpose</option>
                    <option value="Admission Fee">Admission Fee</option>
                    <option value="School Fees">School Fees</option>
                </select>

                <label>Amount Paid (₦)</label>
                <input
                    type="number"
                    class="payment-amount"
                    min="0.01"
                    step="0.01"
                    placeholder="Enter amount paid"
                    required
                >

                <label>Payment Method</label>
                <select class="payment-method" required>
                    <option value="">Select Method</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                </select>

                <label>Payment Reference</label>
                <input
                    type="text"
                    class="payment-reference"
                    placeholder="Transaction reference (optional)"
                >

                <label>Admin Note</label>
                <textarea
                    class="payment-note"
                    placeholder="Optional payment note"
                ></textarea>

                <button type="submit" class="admin-nav-button">
                    Record Payment
                </button>

                <p class="payment-message"></p>
            `;

            card.appendChild(paymentForm);

            const purposeInput =
                paymentForm.querySelector(".payment-purpose");

            const amountInput =
                paymentForm.querySelector(".payment-amount");

            const methodInput =
                paymentForm.querySelector(".payment-method");

            const referenceInput =
                paymentForm.querySelector(".payment-reference");

            const noteInput =
                paymentForm.querySelector(".payment-note");

            const message =
                paymentForm.querySelector(".payment-message");

            purposeInput.addEventListener("change", function () {
                let available = 0;

                if (this.value === "Admission Fee") {
                    available = admissionAvailable;
                }

                if (this.value === "School Fees") {
                    available = schoolAvailable;
                }

                amountInput.max = available;
                amountInput.value = "";

                message.textContent =
                    `Maximum available amount: ₦${available.toLocaleString("en-NG")}`;
            });

            paymentForm.addEventListener("submit", async function (event) {
                event.preventDefault();

                const purpose = purposeInput.value;
                const amount = Number(amountInput.value);
                const method = methodInput.value;

                const available =
                    purpose === "Admission Fee"
                        ? admissionAvailable
                        : schoolAvailable;

                if (!purpose || !method || amount <= 0) {
                    message.textContent = "Please complete all required fields.";
                    return;
                }

                if (amount > available) {
                    message.textContent =
                        "Amount is greater than the available balance.";
                    return;
                }

                if (available <= 0) {
                    message.textContent =
                        "No outstanding amount is available for this payment.";
                    return;
                }

                const submitButton =
                    paymentForm.querySelector("button[type='submit']");

                submitButton.disabled = true;
                submitButton.textContent = "Saving Payment...";

try {
                    const { error } = await supabaseClient
                        .from("student_payments")
                        .insert({
                            registration_id: student.id,
                            amount: amount,
                            payment_method: method,
                            payment_reference: referenceInput.value.trim() || null,
                            payment_purpose: purpose,
                            academic_session:
                                admission.fee_academic_session || null,
                            term: admission.fee_term || null,
                            admin_note: noteInput.value.trim() || null,
                            payment_status: "Pending"
                        });

                    if (error) throw error;

                    alert(
                        "Payment recorded successfully. It is now Pending verification."
                    );

                    await loadStudentPayments();

                } catch (error) {
                    console.error("Payment entry error:", error);

                    message.textContent =
                        "Could not record payment: " + error.message;

                    submitButton.disabled = false;
                    submitButton.textContent = "Record Payment";
                }
            });


    // =====================================
            // PAYMENT HISTORY
            // =====================================

            const historyTitle = document.createElement("h4");
            historyTitle.textContent = "Payment History";
            card.appendChild(historyTitle);

            if (studentPayments.length === 0) {
                const emptyMessage = document.createElement("p");
                emptyMessage.textContent = "No payment records found.";
                card.appendChild(emptyMessage);
            }

            studentPayments.forEach(payment => {
                const record = document.createElement("div");
                record.className = "admin-record";

                const paymentDetails = document.createElement("p");

                paymentDetails.textContent =
                    `Amount: ₦${Number(payment.amount).toLocaleString("en-NG")}
Purpose: ${payment.payment_purpose}
Method: ${payment.payment_method}
Reference: ${payment.payment_reference || "Not provided"}
Status: ${payment.payment_status}
Date: ${payment.created_at ? new Date(payment.created_at).toLocaleString("en-NG") : "Not recorded"}
Admin Note: ${payment.admin_note || "None"}`;

                paymentDetails.style.whiteSpace = "pre-line";
                record.appendChild(paymentDetails);

                if (payment.payment_status === "Pending") {

                    const verifyButton =
                        document.createElement("button");

                    verifyButton.textContent = "Verify Payment";
                    verifyButton.className = "admin-nav-button";

                    verifyButton.addEventListener("click", async function () {

                        if (!confirm(
                            "Are you sure you want to verify this payment?"
                        )) return;

                        verifyButton.disabled = true;

                        try {
                            const { data: userData } =
                                await supabaseClient.auth.getUser();

                            const { error } = await supabaseClient
                                .from("student_payments")
                                .update({
                                    payment_status: "Verified",
                                    verified_by: userData.user.id,
                                    verified_at: new Date().toISOString()
                                })
                                .eq("id", payment.id);

                            if (error) throw error;

                            
alert("Payment verified successfully. Checking student eligibility...");

// Reload payment data and check balances
const { data: latestPayments, error: latestPaymentError } =
    await supabaseClient
        .from("student_payments")
        .select("*")
        .eq("registration_id", student.id);

if (latestPaymentError) throw latestPaymentError;

const latestVerifiedAdmission = latestPayments
    .filter(p =>
        p.payment_status === "Verified" &&
        p.payment_purpose === "Admission Fee"
    )
    .reduce((sum, p) => sum + Number(p.amount), 0);

const latestVerifiedSchool = latestPayments
    .filter(p =>
        p.payment_status === "Verified" &&
        p.payment_purpose === "School Fees"
    )
    .reduce((sum, p) => sum + Number(p.amount), 0);

const latestAdmissionBalance = Math.max(
    0,
    Number(admission.form_fee || 0) - latestVerifiedAdmission
);

const latestSchoolBalance = Math.max(
    0,
    Number(admission.school_fee || 0) - latestVerifiedSchool
);

// Check registration completion and full payment
if (
    student.registration_status === "Completed" &&
    latestAdmissionBalance <= 0 &&
    latestSchoolBalance <= 0
) {
    const { data: idData, error: idError } =
        await supabaseClient.functions.invoke(
            "issue-student-id",
            {
                body: {
                    registration_id: student.id
                }
            }
        );

    if (idError) throw idError;

    if (!idData || !idData.success) {
        throw new Error(
            idData?.error || "Automatic Student ID generation failed."
        );
    }

    alert(
        "Payment verified successfully!\nStudent ID generated: " +
        idData.student_id
    );
} else {
    alert(
        "Payment verified successfully. Student ID will be generated automatically when registration and all fees are completed."
    );
}

await loadStudentPayments();

                            
                        } catch (error) {
                            alert("Verification failed: " + error.message);
                            verifyButton.disabled = false;
                        }
                    });

                    record.appendChild(verifyButton);

                    
                    const rejectButton =
                        document.createElement("button");

                    rejectButton.textContent = "Reject Payment";
                    rejectButton.className = "admin-nav-button";

                    rejectButton.addEventListener("click", async function () {

                        if (!confirm(
                            "Are you sure you want to reject this payment?"
                        )) return;

                        rejectButton.disabled = true;

                        try {
                            const { error } = await supabaseClient
                                .from("student_payments")
                                .update({
                                    payment_status: "Rejected"
                                })
                                .eq("id", payment.id);

                            if (error) throw error;

                            alert("Payment rejected successfully.");

                            await loadStudentPayments();

                        } catch (error) {
                            alert("Rejection failed: " + error.message);
                            rejectButton.disabled = false;
                        }
                    });

                    record.appendChild(rejectButton);
                }

                card.appendChild(record);
            });

// GENERATE STUDENT ID
            if (
                student.registration_status === "Completed" &&
                admissionBalance <= 0 &&
                schoolBalance <= 0
            ) {
                const generateButton = document.createElement("button");

                generateButton.textContent = "Generate Student ID";
                generateButton.className = "admin-nav-button";

                generateButton.addEventListener("click", async function () {
                    if (!confirm(
                        "All fees are fully verified. Generate Student ID now?"
                    )) {
                        return;
                    }

                    generateButton.disabled = true;
                    generateButton.textContent = "Generating Student ID...";

                    try {
                        const { data, error } =
                            await supabaseClient.functions.invoke(
                                "issue-student-id",
                                {
                                    body: {
                                        registration_id: student.id
                                    }
                                }
                            );

                        if (error) throw error;

                        if (!data || !data.success) {
                            throw new Error(
                                data?.error || "Student ID generation failed."
                            );
                        }

                        alert(
                            "Student ID generated successfully: " +
                            data.student_id
                        );

                        await loadStudentPayments();

                    } catch (error) {
                        alert("Student ID error: " + error.message);

                        generateButton.disabled = false;
                        generateButton.textContent = "Generate Student ID";
                    }
                });

                card.appendChild(generateButton);
            }

            area.appendChild(card);
        });
    } catch (error) {
        console.error("Student payment loading error:", error);

        area.textContent =
            "Could not load student payments: " + error.message;
    }
}

// =====================================
// ADMIN LOGOUT - FIXED
// =====================================

async function adminLogout() {

    const confirmed = confirm(
        "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    const logoutButton =
        document.getElementById("adminLogoutButton");

    if (logoutButton) {
        logoutButton.disabled = true;
        logoutButton.textContent = "Logging out...";
    }

    try {

        const { error } =
            await supabaseClient.auth.signOut();

        if (error) throw error;

        currentAdmin = null;

        // HIDE DASHBOARD
        dashboard.style.display = "none";

        // SHOW ENTIRE LOGIN SECTION
        const loginSection =
            document.getElementById("adminLoginSection");

        if (loginSection) {
            loginSection.style.display = "flex";
        }

        // RESET LOGIN FORM
        if (loginForm) {
            loginForm.reset();
            loginForm.style.display = "block";
        }

        // RESET LOGIN BUTTON
        const loginButton =
            document.getElementById("loginButton");

        if (loginButton) {
            loginButton.disabled = false;
            loginButton.textContent = "Login to Dashboard";
        }

        showMessage(
            loginMessage,
            "You have logged out successfully."
        );

    } catch (error) {

        alert("Logout failed: " + error.message);

        if (logoutButton) {
            logoutButton.disabled = false;
            logoutButton.textContent = "Logout";
        }
    }
}

// =====================================
// TEACHER MANAGEMENT
// AL-ILYAS SCIENCE ACADEMY
// =====================================

async function loadTeacherManagement() {

    const area =
        document.getElementById("adminWorkArea");

    area.innerHTML = `
        <div class="admin-panel">
            <h3>Add New Teacher</h3>

            <form id="addTeacherForm">

                <label>Teacher Full Name</label>
                <input
                    type="text"
                    id="teacherFullName"
                    required
                >

                <label>Email Address</label>
                <input
                    type="email"
                    id="teacherEmail"
                    required
                >

                <label>Phone Number</label>
                <input
                    type="text"
                    id="teacherPhone"
                >

                <label>Gender</label>
                <select id="teacherGender">
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                </select>

                <label>Qualification</label>
                <input
                    type="text"
                    id="teacherQualification"
                >

                <label>Specialization</label>
                <input
                    type="text"
                    id="teacherSpecialization"
                >

                <button type="submit">
                    Add Teacher
                </button>

                <p id="teacherMessage"></p>

            </form>
        </div>

        <div class="admin-panel">
            <h3>Registered Teachers</h3>
            <div id="teacherRecords">
                Loading teachers...
            </div>
        </div>
    `;

    document.getElementById("addTeacherForm")
        .addEventListener("submit", addNewTeacher);

    await loadTeacherRecords();
}


// =====================================
// ADD NEW TEACHER
// =====================================

async function addNewTeacher(event) {

    event.preventDefault();

    const button =
        event.target.querySelector("button[type='submit']");

    const message =
        document.getElementById("teacherMessage");

    const teacher = {

        full_name:
            document.getElementById("teacherFullName")
                .value.trim(),

        email:
            document.getElementById("teacherEmail")
                .value.trim(),

        phone:
            document.getElementById("teacherPhone")
                .value.trim() || null,

        gender:
            document.getElementById("teacherGender").value || null,

        qualification:
            document.getElementById("teacherQualification")
                .value.trim() || null,

        specialization:
            document.getElementById("teacherSpecialization")
                .value.trim() || null,

        employment_status: "Active"

    };

    if (!teacher.full_name || !teacher.email) {

        message.textContent =
            "Please enter teacher name and email.";

        return;
    }

    button.disabled = true;
    button.textContent = "Saving Teacher...";

    try {

        const { error } = await supabaseClient
            .from("teacher_profiles")
            .insert(teacher);

        if (error) throw error;

        message.textContent =
            "Teacher profile created successfully.";

        event.target.reset();

        await loadTeacherRecords();

    } catch (error) {

        console.error("Teacher creation error:", error);

        message.textContent =
            "Could not add teacher: " + error.message;

    } finally {

        button.disabled = false;
        button.textContent = "Add Teacher";

    }
}



// =====================================
// LOAD TEACHER RECORDS
// WITH TEACHER LOGIN CREATION
// =====================================

async function loadTeacherRecords() {

    const records = document.getElementById("teacherRecords");

    if (!records) return;

    records.innerHTML = "Loading teachers...";

    try {

        const { data, error } = await supabaseClient
            .from("teacher_profiles")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        records.innerHTML = "";

        if (!data || data.length === 0) {
            records.textContent =
                "No teachers have been registered yet.";
            return;
        }

        data.forEach((teacher) => {

            const card = document.createElement("div");
            card.className = "admin-record";

            const details = document.createElement("pre");

            details.textContent =
                "Teacher: " + teacher.full_name + "\n" +
                "Staff ID: " + teacher.staff_id + "\n" +
                "Email: " + teacher.email + "\n" +
                "Phone: " + (teacher.phone || "Not provided") + "\n" +
                "Gender: " + (teacher.gender || "Not provided") + "\n" +
                "Qualification: " + (teacher.qualification || "Not provided") + "\n" +
                "Specialization: " + (teacher.specialization || "Not provided") + "\n" +
                "Employment Status: " + teacher.employment_status + "\n" +
                "Login Account: " +
                (teacher.user_id ? "Created" : "Not Created");

            card.appendChild(details);

            // CREATE TEACHER LOGIN BUTTON

            const loginButton = document.createElement("button");

            loginButton.type = "button";

            if (teacher.user_id) {

                loginButton.textContent = "Login Already Created";
                loginButton.disabled = true;
                loginButton.style.background = "#16834a";

            } else if (teacher.employment_status !== "Active") {

                loginButton.textContent = "Teacher Inactive";
                loginButton.disabled = true;

            } else {

                loginButton.textContent = "Create Teacher Login";
                loginButton.style.background = "#087b55";

                loginButton.addEventListener("click", async function () {

                    const confirmed = confirm(
                        "Create a login account for " +
                        teacher.full_name +
                        "?\n\nAn invitation email will be sent to:\n" +
                        teacher.email
                    );

                    if (!confirmed) return;

                    loginButton.disabled = true;
                    loginButton.textContent = "Creating Account...";

                    try {

                        const { data: result, error: functionError } =
                            await supabaseClient.functions.invoke(
                                "teacher-account",
                                {
                                    body: {
                                        teacher_id: teacher.id
                                    }
                                }
                            );

                        if (functionError) throw functionError;

                        if (!result || !result.success) {
                            throw new Error(
                                result?.error ||
                                "Teacher account creation failed."
                            );
                        }

                        alert(
                            "TEACHER LOGIN CREATED SUCCESSFULLY!\n\n" +
                            "Teacher: " + result.teacher_name +
                            "\nEmail: " + result.teacher_email +
                            "\n\nAn invitation email has been sent."
                        );

                        await loadTeacherRecords();

                    } catch (error) {

                        console.error(
                            "Teacher account error:",
                            error
                        );

                        alert(
                            "Could not create teacher login:\n\n" +
                            error.message
                        );

                        loginButton.disabled = false;
                        loginButton.textContent =
                            "Create Teacher Login";
                    }

                });

            }

            card.appendChild(loginButton);

            records.appendChild(card);

        });

    } catch (error) {

        console.error("Teacher records error:", error);

        records.textContent =
            "Could not load teachers: " + error.message;

    }
}

// =====================================
// PARENT MANAGEMENT
// =====================================

async function loadParentManagement() {
    const area = document.getElementById("adminWorkArea");

 area.innerHTML = `
    <div class="admin-card">
        <h2>Create Parent Account</h2>

        <form id="createParentForm">

            <label>Parent Full Name</label>
            <input type="text" id="parentFullName"
                placeholder="Enter parent full name" required>

            <label>Email Address</label>
            <input type="email" id="parentEmail"
                placeholder="Enter parent email" required>

            <label>Phone Number</label>
            <input type="tel" id="parentPhone"
                placeholder="Enter phone number">

            <h3>Select Student(s)</h3>

            <div id="parentStudentList">
                Loading students...
            </div>

            <button type="submit" id="createParentButton">
                Create Parent Account
            </button>

            <p id="parentMessage"></p>
        </form>
    </div>

    <div class="admin-card">
        <h2>Add Student to Existing Parent</h2>

        <p>
            Link new students to an existing parent account
            without sending another invitation.
        </p>

        <form id="linkExistingParentForm">

            <label>Select Existing Parent</label>
            <select id="existingParentSelect" required>
                <option value="">Loading parents...</option>
            </select>

            <label>Select Student(s)</label>

            <div id="existingParentStudentList">
                Loading students...
            </div>

            <button type="submit" id="linkExistingParentButton">
                Link Student(s) to Parent
            </button>

            <p id="linkExistingParentMessage"></p>

        </form>
    </div>

    <div class="admin-card">
        <h2>Registered Parents</h2>

        <div id="registeredParentsList">
            Loading parents...
        </div>
    </div>
`;

    const studentList = document.getElementById("parentStudentList");

    // LOAD STUDENTS
    const { data: students, error: studentsError } =
        await supabaseClient
            .from("students")
            .select("id, student_id, full_name, school_section, class_name")
            .order("full_name");

   if (studentsError) {
    studentList.innerHTML = "Unable to load students.";
    console.error(studentsError);

} else if (!students || students.length === 0) {
    studentList.innerHTML = "No students found.";

} else {
    studentList.innerHTML = students.map(student => `
        <label style="
            display:flex;
            align-items:center;
            gap:10px;
            padding:12px;
            margin-bottom:8px;
            background:#f5f7fa;
            border-radius:8px;
        ">
            <input
                type="checkbox"
                class="parentStudentCheckbox"
                value="${escapeParentHTML(student.id)}"
            >

            <span>
                <strong>${escapeParentHTML(student.full_name)}</strong><br>
                <small>
                    ${escapeParentHTML(student.student_id || "No Student ID")}
                    |
                    ${escapeParentHTML(student.school_section || "")}
                    |
                    ${escapeParentHTML(student.class_name || "")}
                </small>
            </span>
        </label>
    `).join("");
}
        
    // CREATE PARENT ACCOUNT
    document.getElementById("createParentForm")
        .addEventListener("submit", async function(event) {
            event.preventDefault();

            const button =
                document.getElementById("createParentButton");

            const message =
                document.getElementById("parentMessage");

            const fullName =
                document.getElementById("parentFullName").value.trim();

            const email =
                document.getElementById("parentEmail").value.trim();

            const phone =
                document.getElementById("parentPhone").value.trim();

            const selectedStudents = [
                ...document.querySelectorAll(
                    ".parentStudentCheckbox:checked"
                )
            ].map(input => input.value);

            if (selectedStudents.length === 0) {
                message.style.color = "red";
                message.textContent =
                    "Please select at least one student.";
                return;
            }

            if (!confirm(
                "Create this parent account and send an invitation email?"
            )) {
                return;
            }

            button.disabled = true;
            button.textContent = "Creating Account...";

            message.textContent = "";

            try {
                const { data, error } =
                    await supabaseClient.functions.invoke(
                        "parent-account",
                        {
                            body: {
                                full_name: fullName,
                                email: email,
                                phone: phone,
                                student_ids: selectedStudents
                            }
                        }
                    );

                if (error) throw error;

                if (!data || !data.success) {
                    throw new Error(
                        data?.error || "Parent account creation failed."
                    );
                }

                message.style.color = "green";
                message.textContent =
                    "Parent account created successfully. Invitation email sent.";

                alert(
                    "Parent account created successfully!\n" +
                    "Students linked: " + data.students_linked
                );

                document.getElementById("createParentForm").reset();

                await loadParentManagement();

            } catch (error) {
                console.error("Parent Account Error:", error);

                message.style.color = "red";
                message.textContent =
                    error.message || "Unable to create parent account.";

            } finally {
                button.disabled = false;
                button.textContent = "Create Parent Account";
            }
        });

  // LOAD REGISTERED PARENTS
await loadRegisteredParents();

// LOAD EXISTING PARENT LINKING TOOLS
await loadExistingParentLinkTools();

setupExistingParentLinkForm();
}


// =====================================
// LOAD REGISTERED PARENTS
// =====================================

async function loadRegisteredParents() {
    const container =
        document.getElementById("registeredParentsList");

    if (!container) return;

    const { data: parents, error } =
        await supabaseClient
            .from("parent_profiles")
            .select(`
                id,
                full_name,
                email,
                phone,
                account_status,
                parent_student_links (
                    students (
                        student_id,
                        full_name,
                        school_section,
                        class_name
                    )
                )
            `)
            .order("created_at", { ascending: false });

    if (error) {
        console.error("Load Parents Error:", error);
        container.innerHTML = "Unable to load parent records.";
        return;
    }

    if (!parents || parents.length === 0) {
        container.innerHTML = "No parent accounts created yet.";
        return;
    }

    container.innerHTML = parents.map(parent => {
        const linkedStudents =
            (parent.parent_student_links || [])
                .map(link => {
                    const student = link.students;

                    if (!student) return "";

                    return `
                        <li>
                            ${escapeParentHTML(student.full_name)}
                            (${escapeParentHTML(student.student_id || "No ID")})
                            - ${escapeParentHTML(student.school_section || "")}
                            ${escapeParentHTML(student.class_name || "")}
                        </li>
                    `;
                }).join("");

        return `
            <div style="
                background:#f5f7fa;
                padding:15px;
                margin-bottom:12px;
                border-radius:10px;
            ">
                <h3>${escapeParentHTML(parent.full_name)}</h3>

                <p>Email: ${escapeParentHTML(parent.email)}</p>
                <p>Phone: ${escapeParentHTML(parent.phone || "Not provided")}</p>

                <p>
                    Status:
                    <strong>${escapeParentHTML(parent.account_status)}</strong>
                </p>

                <h4>Linked Students</h4>

                <ul>
                    ${linkedStudents || "<li>No linked students</li>"}
                </ul>
            </div>
        `;
    }).join("");
}

// =====================================
// LOAD EXISTING PARENTS FOR STUDENT LINKING
// =====================================

async function loadExistingParentLinkTools() {

    const parentSelect =
        document.getElementById("existingParentSelect");

    const studentContainer =
        document.getElementById("existingParentStudentList");

    if (!parentSelect || !studentContainer) return;

    // LOAD EXISTING PARENTS
    const { data: parents, error: parentsError } =
        await supabaseClient
            .from("parent_profiles")
            .select("id, full_name, email, account_status")
            .eq("account_status", "Active")
            .order("full_name");

    if (parentsError) {
        console.error("Existing Parents Error:", parentsError);
        parentSelect.innerHTML =
            '<option value="">Unable to load parents</option>';
    } else if (!parents || parents.length === 0) {
        parentSelect.innerHTML =
            '<option value="">No active parent accounts found</option>';
    } else {
        parentSelect.innerHTML =
            '<option value="">Select an existing parent</option>' +
            parents.map(parent => `
                <option value="${escapeParentHTML(parent.id)}">
                    ${escapeParentHTML(parent.full_name)}
                    (${escapeParentHTML(parent.email)})
                </option>
            `).join("");
    }

    // LOAD STUDENTS
    const { data: students, error: studentsError } =
        await supabaseClient
            .from("students")
            .select("id, student_id, full_name, school_section, class_name")
            .order("full_name");

    if (studentsError) {
        console.error("Link Students Error:", studentsError);
        studentContainer.textContent = "Unable to load students.";
        return;
    }

    if (!students || students.length === 0) {
        studentContainer.textContent = "No students available yet.";
        return;
    }

    studentContainer.innerHTML = students.map(student => `
        <label style="
            display:flex;
            align-items:center;
            gap:10px;
            padding:10px;
            margin-bottom:8px;
            background:#f5f7fa;
            border-radius:8px;
        ">
            <input
                type="checkbox"
                class="existingParentStudentCheckbox"
                value="${escapeParentHTML(student.id)}"
            >

            <span>
                <strong>${escapeParentHTML(student.full_name)}</strong><br>
                <small>
                    ${escapeParentHTML(student.student_id || "No Student ID")}
                    |
                    ${escapeParentHTML(student.school_section || "")}
                    |
                    ${escapeParentHTML(student.class_name || "")}
                </small>
            </span>
        </label>
    `).join("");
}


// =====================================
// ESCAPE PARENT DATA
// =====================================

function escapeParentHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// =============================================
// GLOBAL HTML ESCAPE
// =============================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// =============================================
// TEACHER CLASS & SUBJECT ASSIGNMENT
// =============================================

async function loadTeacherAssignments() {
    const area = document.getElementById("adminWorkArea");

    area.innerHTML = "<p>Loading teacher assignments...</p>";

    try {
        const [teachersResult, settingsResult, assignmentsResult] =
            await Promise.all([
                supabaseClient
                    .from("teacher_profiles")
                    .select("id, full_name, staff_id")
                    .eq("employment_status", "Active")
                    .order("full_name"),

                supabaseClient
                    .from("academic_settings")
                    .select("academic_session")
                    .eq("id", 1)
                    .single(),

                supabaseClient
                    .from("teacher_class_assignments")
                    .select("*")
                    .order("created_at", { ascending: false })
            ]);

        if (teachersResult.error) throw teachersResult.error;
        if (settingsResult.error) throw settingsResult.error;
        if (assignmentsResult.error) throw assignmentsResult.error;

        const teachers = teachersResult.data || [];
        const assignments = assignmentsResult.data || [];
        const currentSession = settingsResult.data.academic_session;

        const sessions = [...new Set([
            currentSession,
            ...assignments.map(item => item.academic_session)
        ].filter(Boolean))].sort().reverse();

        area.innerHTML = `
            <div class="admin-card">
                <h3>Teacher Class & Subject Assignment</h3>

                <form id="teacherAssignmentForm">

                    <label>Select Teacher</label>
                    <select id="assignmentTeacher" required>
                        <option value="">Choose Teacher</option>
                        ${teachers.map(teacher => `
                            <option value="${teacher.id}">
                                ${escapeHTML(teacher.full_name)}
                                (${escapeHTML(teacher.staff_id || "")})
                            </option>
                        `).join("")}
                    </select>

                    <label>School Section</label>
                    <select id="assignmentSection" required>
                        <option value="">Choose Section</option>
                        <option value="Nursery">Nursery</option>
                        <option value="Primary">Primary</option>
                        <option value="JSS">JSS</option>
                        <option value="SSS">SSS</option>
                    </select>

                    <label>Class</label>
                    <select id="assignmentClass" required disabled>
                        <option value="">Choose Class</option>
                    </select>

                    <label>Subject</label>
                    <select id="assignmentSubject" required disabled>
                        <option value="">Choose Subject</option>
                    </select>

                    <label>Academic Session</label>
                    <input
                        type="text"
                        value="${escapeHTML(currentSession)}"
                        readonly
                    >

                    <button type="submit" id="assignTeacherButton">
                        Assign Subject
                    </button>

                    <p id="assignmentMessage"></p>
                </form>
            </div>

            <div class="admin-card">
                <h3>Teacher Assignments</h3>

                <label>View Academic Session</label>
                <select id="assignmentSessionFilter">
                    ${sessions.map(session => `
                        <option value="${escapeHTML(session)}"
                            ${session === currentSession ? "selected" : ""}>
                            ${escapeHTML(session)}
                            ${session === currentSession ? "(Current)" : ""}
                        </option>
                    `).join("")}
                </select>

                <div id="teacherAssignmentList">
                    Loading assignments...
                </div>
            </div>
        `;

        const sectionSelect =
            document.getElementById("assignmentSection");

        const classSelect =
            document.getElementById("assignmentClass");

        const subjectSelect =
            document.getElementById("assignmentSubject");

        // LOAD CLASSES
        sectionSelect.addEventListener("change", async function() {
            classSelect.disabled = true;
            subjectSelect.disabled = true;

            classSelect.innerHTML =
                '<option value="">Loading classes...</option>';

            subjectSelect.innerHTML =
                '<option value="">Choose Subject</option>';

            if (!this.value) {
                classSelect.innerHTML =
                    '<option value="">Choose Class</option>';
                return;
            }

            try {
                const { data, error } = await supabaseClient
                    .from("school_subjects")
                    .select("class_name")
                    .eq("school_section", this.value)
                    .eq("is_active", true);

                if (error) throw error;

                const classes = [...new Set(
                    (data || []).map(item => item.class_name)
                )].sort();

                classSelect.innerHTML =
                    '<option value="">Choose Class</option>' +
                    classes.map(name => `
                        <option value="${escapeHTML(name)}">
                            ${escapeHTML(name)}
                        </option>
                    `).join("");

                classSelect.disabled = false;

            } catch (error) {
                console.error("Class loading error:", error);
                classSelect.innerHTML =
                    '<option value="">Error loading classes</option>';
            }
        });

        // LOAD SUBJECTS
        classSelect.addEventListener("change", async function() {
            subjectSelect.disabled = true;

            subjectSelect.innerHTML =
                '<option value="">Loading subjects...</option>';

            if (!this.value) {
                subjectSelect.innerHTML =
                    '<option value="">Choose Subject</option>';
                return;
            }

            try {
                const { data, error } = await supabaseClient
                    .from("school_subjects")
                    .select("id, subject_name")
                    .eq("school_section", sectionSelect.value)
                    .eq("class_name", this.value)
                    .eq("is_active", true)
                    .order("subject_name");

                if (error) throw error;

                subjectSelect.innerHTML =
                    '<option value="">Choose Subject</option>' +
                    (data || []).map(subject => `
                        <option value="${subject.id}">
                            ${escapeHTML(subject.subject_name)}
                        </option>
                    `).join("");

                subjectSelect.disabled = false;

            } catch (error) {
                console.error("Subject loading error:", error);
                subjectSelect.innerHTML =
                    '<option value="">Error loading subjects</option>';
            }
        });

        // ASSIGN SUBJECT
        document.getElementById("teacherAssignmentForm")
            .addEventListener("submit", async function(event) {

                event.preventDefault();

                const button =
                    document.getElementById("assignTeacherButton");

                const message =
                    document.getElementById("assignmentMessage");

                const teacherId =
                    document.getElementById("assignmentTeacher").value;

                const subjectId = subjectSelect.value;

                button.disabled = true;
                button.textContent = "Assigning...";
                message.textContent = "";

                try {
                    const { data: existing, error: checkError } =
                        await supabaseClient
                            .from("teacher_class_assignments")
                            .select("id")
                            .eq("teacher_id", teacherId)
                            .eq("subject_id", subjectId)
                            .eq("academic_session", currentSession)
                            .eq("is_active", true);

                    if (checkError) throw checkError;

                    if (existing && existing.length > 0) {
                        throw new Error(
                            "This teacher already has this subject assignment for this session."
                        );
                    }

                    const { error } = await supabaseClient
                        .from("teacher_class_assignments")
                        .insert({
                            teacher_id: teacherId,
                            subject_id: subjectId,
                            academic_session: currentSession,
                            is_active: true
                        });

                    if (error) throw error;

                    alert("Teacher assignment saved successfully.");

                    await loadTeacherAssignments();

                } catch (error) {
                    console.error("Assignment error:", error);

                    message.style.color = "red";
                    message.textContent = error.message;

                    button.disabled = false;
                    button.textContent = "Assign Subject";
                }
            });

        // SESSION FILTER
        document.getElementById("assignmentSessionFilter")
            .addEventListener("change", function() {
                renderTeacherAssignmentList(
                    assignments,
                    this.value
                );
            });

        renderTeacherAssignmentList(assignments, currentSession);

    } catch (error) {
        console.error("Teacher Assignment Error:", error);

        area.innerHTML = `
            <div class="admin-card">
                <h3>Unable to Load Teacher Assignments</h3>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;
    }
}


// =============================================
// RENDER TEACHER ASSIGNMENT LIST
// =============================================

async function renderTeacherAssignmentList(assignments, session) {
    const container =
        document.getElementById("teacherAssignmentList");

    if (!container) return;

    const sessionAssignments = assignments.filter(
        item => item.academic_session === session
    );

    if (sessionAssignments.length === 0) {
        container.innerHTML =
            "<p>No teacher assignments found for this academic session.</p>";
        return;
    }

    container.innerHTML = "<p>Loading assignment details...</p>";

    try {
        const teacherIds = [...new Set(
            sessionAssignments.map(item => item.teacher_id)
        )];

        const subjectIds = [...new Set(
            sessionAssignments.map(item => item.subject_id)
        )];

        const [teachersResult, subjectsResult] = await Promise.all([
            supabaseClient
                .from("teacher_profiles")
                .select("id, full_name, staff_id")
                .in("id", teacherIds),

            supabaseClient
                .from("school_subjects")
                .select("id, school_section, class_name, subject_name")
                .in("id", subjectIds)
        ]);

        if (teachersResult.error) throw teachersResult.error;
        if (subjectsResult.error) throw subjectsResult.error;

        const teacherMap = {};
        (teachersResult.data || []).forEach(teacher => {
            teacherMap[teacher.id] = teacher;
        });

        const subjectMap = {};
        (subjectsResult.data || []).forEach(subject => {
            subjectMap[subject.id] = subject;
        });

        container.innerHTML = "";

        sessionAssignments.forEach((assignment, index) => {
            const teacher = teacherMap[assignment.teacher_id] || {};
            const subject = subjectMap[assignment.subject_id] || {};

            const card = document.createElement("div");
            card.className = "admin-record";

            const details = document.createElement("p");

            details.textContent =
                `${index + 1}. ${teacher.full_name || "Teacher not found"}\n` +
                `Staff ID: ${teacher.staff_id || "Not recorded"}\n` +
                `Section: ${subject.school_section || "Not recorded"}\n` +
                `Class: ${subject.class_name || "Not recorded"}\n` +
                `Subject: ${subject.subject_name || "Not recorded"}\n` +
                `Academic Session: ${assignment.academic_session}\n` +
                `Status: ${assignment.is_active ? "Active" : "Inactive"}`;

            details.style.whiteSpace = "pre-line";
            card.appendChild(details);

            if (assignment.is_active) {
                const button = document.createElement("button");

                button.type = "button";
                button.className = "admin-nav-button";
                button.textContent = "Deactivate Assignment";

                button.addEventListener("click", async function() {
                    await deactivateTeacherAssignment(assignment.id);
                });

                card.appendChild(button);
            }

            container.appendChild(card);
        });

    } catch (error) {
        console.error("Assignment display error:", error);
        container.textContent =
            "Could not load assignment details: " + error.message;
    }
}


// =============================================
// DEACTIVATE TEACHER ASSIGNMENT
// =============================================

async function deactivateTeacherAssignment(id) {
    if (!confirm(
        "Are you sure you want to deactivate this teacher assignment?"
    )) return;

    try {
        const { error } = await supabaseClient
            .from("teacher_class_assignments")
            .update({ is_active: false })
            .eq("id", id);

        if (error) throw error;

        alert("Assignment deactivated successfully.");

        await loadTeacherAssignments();

    } catch (error) {
        console.error("Deactivate assignment error:", error);
        alert("Could not deactivate assignment: " + error.message);
    }
}


// =============================================
// ASSESSMENT SETTINGS
// AL-ILYAS SCIENCE ACADEMY
// =============================================

async function loadAssessmentSettings() {
    const area = document.getElementById("adminWorkArea");

    area.innerHTML = "<p>Loading assessment settings...</p>";

    try {
        const [settingsResult, subjectsResult, assessmentsResult] =
            await Promise.all([
                supabaseClient
                    .from("academic_settings")
                    .select("academic_session, current_term")
                    .eq("id", 1)
                    .single(),

                supabaseClient
                    .from("school_subjects")
                    .select("school_section, class_name")
                    .eq("is_active", true),

                supabaseClient
                    .from("exam_assessments")
                    .select("*")
                    .order("created_at", { ascending: false })
            ]);

        if (settingsResult.error) throw settingsResult.error;
        if (subjectsResult.error) throw subjectsResult.error;
        if (assessmentsResult.error) throw assessmentsResult.error;

        const currentSession =
            settingsResult.data.academic_session;

        const currentTerm =
            settingsResult.data.current_term || "First Term";

        const assessments = assessmentsResult.data || [];

        const sections = [
            "Nursery",
            "Primary",
            "JSS",
            "SSS"
        ];

        const terms = [
            "First Term",
            "Second Term",
            "Third Term"
        ];

        const sessions = [...new Set([
            currentSession,
            ...assessments.map(item => item.academic_session)
        ].filter(Boolean))].sort().reverse();

        const classes = {};

        (subjectsResult.data || []).forEach(item => {
            if (!classes[item.school_section]) {
                classes[item.school_section] = [];
            }

            if (!classes[item.school_section].includes(item.class_name)) {
                classes[item.school_section].push(item.class_name);
            }
        });

        Object.keys(classes).forEach(section => {
            classes[section].sort();
        });

        area.innerHTML = `
            <div class="admin-card">

                <h2>Assessment Settings</h2>

                <p>
                    Configure CA1, CA2 and Examination maximum scores
                    for each class, term and academic session.
                </p>

                <form id="assessmentSettingsForm">

                    <input
                        type="hidden"
                        id="assessmentRecordId"
                    >

                    <label>Academic Session</label>
                    <select id="assessmentSession" required>
                        ${sessions.map(session => `
                            <option value="${escapeHTML(session)}"
                                ${session === currentSession ? "selected" : ""}>
                                ${escapeHTML(session)}
                                ${session === currentSession ? "(Current)" : ""}
                            </option>
                        `).join("")}
                    </select>

                    <label>Term</label>
                    <select id="assessmentTerm" required>
                        ${terms.map(term => `
                            <option value="${term}"
                                ${term === currentTerm ? "selected" : ""}>
                                ${term}
                            </option>
                        `).join("")}
                    </select>

                    <label>School Section</label>
                    <select id="assessmentSection" required>
                        <option value="">Choose Section</option>
                        ${sections.map(section => `
                            <option value="${section}">
                                ${section}
                            </option>
                        `).join("")}
                    </select>

                    <label>Class</label>
                    <select id="assessmentClass" required disabled>
                        <option value="">Choose Class</option>
                    </select>

                    <hr>

                    <h3>Maximum Assessment Scores</h3>

                    <label>CA1 Maximum Score</label>
                    <input
                        type="number"
                        id="assessmentCA1"
                        value="10"
                        min="0"
                        step="0.01"
                        required
                    >

                    <label>CA2 Maximum Score</label>
                    <input
                        type="number"
                        id="assessmentCA2"
                        value="10"
                        min="0"
                        step="0.01"
                        required
                    >

                    <label>Examination Maximum Score</label>
                    <input
                        type="number"
                        id="assessmentExam"
                        value="80"
                        min="0"
                        step="0.01"
                        required
                    >

                    <h3 id="assessmentTotal">
                        Total Maximum Score: 100
                    </h3>

                    <button type="submit" id="saveAssessmentButton">
                        Save Assessment Settings
                    </button>

                    <button
                        type="button"
                        id="cancelAssessmentEdit"
                        style="display:none;"
                    >
                        Cancel Editing
                    </button>

                    <p id="assessmentMessage"></p>

                </form>
            </div>

            <div class="admin-card">

                <h3>Saved Assessment Settings</h3>

                <div id="assessmentRecords">
                    Loading saved settings...
                </div>

            </div>
        `;

        const sessionInput =
            document.getElementById("assessmentSession");

        const termInput =
            document.getElementById("assessmentTerm");

        const sectionInput =
            document.getElementById("assessmentSection");

        const classInput =
            document.getElementById("assessmentClass");

        const ca1Input =
            document.getElementById("assessmentCA1");

        const ca2Input =
            document.getElementById("assessmentCA2");

        const examInput =
            document.getElementById("assessmentExam");

        const totalDisplay =
            document.getElementById("assessmentTotal");

        const message =
            document.getElementById("assessmentMessage");

        // UPDATE TOTAL SCORE DISPLAY
        function updateAssessmentTotal() {
            const total =
                Number(ca1Input.value || 0) +
                Number(ca2Input.value || 0) +
                Number(examInput.value || 0);

            totalDisplay.textContent =
                "Total Maximum Score: " + total;
        }

        ca1Input.addEventListener("input", updateAssessmentTotal);
        ca2Input.addEventListener("input", updateAssessmentTotal);
        examInput.addEventListener("input", updateAssessmentTotal);

        // LOAD CLASSES WHEN SECTION CHANGES
        sectionInput.addEventListener("change", function() {
            const selectedSection = this.value;

            classInput.innerHTML =
                '<option value="">Choose Class</option>';

            classInput.disabled = true;

            if (!selectedSection || !classes[selectedSection]) {
                return;
            }

            classInput.innerHTML +=
                classes[selectedSection].map(className => `
                    <option value="${escapeHTML(className)}">
                        ${escapeHTML(className)}
                    </option>
                `).join("");

            classInput.disabled = false;
        });

        // RESET FORM
        function resetAssessmentForm() {
            document.getElementById("assessmentRecordId").value = "";

            sectionInput.value = "";

            classInput.innerHTML =
                '<option value="">Choose Class</option>';

            classInput.disabled = true;

            ca1Input.value = 10;
            ca2Input.value = 10;
            examInput.value = 80;

            document.getElementById("saveAssessmentButton").textContent =
                "Save Assessment Settings";

            document.getElementById("cancelAssessmentEdit").style.display =
                "none";

            message.textContent = "";

            updateAssessmentTotal();
        }

        document.getElementById("cancelAssessmentEdit")
            .addEventListener("click", resetAssessmentForm);

        // SAVE OR UPDATE ASSESSMENT SETTINGS
        document.getElementById("assessmentSettingsForm")
            .addEventListener("submit", async function(event) {

                event.preventDefault();

                const button =
                    document.getElementById("saveAssessmentButton");

                const recordId =
                    document.getElementById("assessmentRecordId").value;

                const session = sessionInput.value;
                const term = termInput.value;
                const section = sectionInput.value;
                const className = classInput.value;

                const ca1 = Number(ca1Input.value);
                const ca2 = Number(ca2Input.value);
                const exam = Number(examInput.value);

                if (!session || !term || !section || !className) {
                    message.style.color = "red";
                    message.textContent =
                        "Please select session, term, section and class.";
                    return;
                }

                if (
                    !Number.isFinite(ca1) ||
                    !Number.isFinite(ca2) ||
                    !Number.isFinite(exam) ||
                    ca1 < 0 ||
                    ca2 < 0 ||
                    exam < 0
                ) {
                    message.style.color = "red";
                    message.textContent =
                        "Please enter valid maximum scores.";
                    return;
                }

                const record = {
                    academic_session: session,
                    term: term,
                    school_section: section,
                    class_name: className,
                    ca1_max: ca1,
                    ca2_max: ca2,
                    exam_max: exam,
                    is_active: true
                };

                button.disabled = true;
                button.textContent = "Saving Settings...";

                message.textContent = "";

                try {
                    if (recordId) {
                        // UPDATE EXISTING RECORD
                        const { error } = await supabaseClient
                            .from("exam_assessments")
                            .update(record)
                            .eq("id", recordId);

                        if (error) throw error;

                        alert("Assessment settings updated successfully.");

                    } else {
                        // CHECK EXISTING CLASS SETTINGS
                        const { data: existing, error: checkError } =
                            await supabaseClient
                                .from("exam_assessments")
                                .select("id")
                                .eq("academic_session", session)
                                .eq("term", term)
                                .eq("school_section", section)
                                .eq("class_name", className);

                        if (checkError) throw checkError;

                        if (existing && existing.length > 1) {
                            throw new Error(
                                "Multiple settings already exist for this class, session and term. Please contact support."
                            );
                        }

                        if (existing && existing.length === 1) {
                            const { error } = await supabaseClient
                                .from("exam_assessments")
                                .update(record)
                                .eq("id", existing[0].id);

                            if (error) throw error;

                            alert("Existing assessment settings updated.");

                        } else {
                            const { error } = await supabaseClient
                                .from("exam_assessments")
                                .insert(record);

                            if (error) throw error;

                            alert("Assessment settings saved successfully.");
                        }
                    }

                    await loadAssessmentSettings();

                } catch (error) {
                    console.error("Assessment Save Error:", error);

                    message.style.color = "red";
                    message.textContent =
                        "Could not save settings: " + error.message;

                    button.disabled = false;
                    button.textContent = recordId
                        ? "Update Assessment Settings"
                        : "Save Assessment Settings";
                }
            });

        // SESSION AND TERM FILTERS
        sessionInput.addEventListener("change", renderAssessmentRecords);
        termInput.addEventListener("change", renderAssessmentRecords);

        // DISPLAY SAVED RECORDS
        function renderAssessmentRecords() {
            const container =
                document.getElementById("assessmentRecords");

            const selectedSession = sessionInput.value;
            const selectedTerm = termInput.value;

            const filtered = assessments.filter(item =>
                item.academic_session === selectedSession &&
                item.term === selectedTerm
            );

            container.innerHTML = "";

            if (filtered.length === 0) {
                container.innerHTML =
                    "<p>No assessment settings found for this session and term.</p>";
                return;
            }

            filtered.forEach(item => {
                const card = document.createElement("div");
                card.className = "admin-record";

                const details = document.createElement("p");

                details.textContent =
                    `${item.school_section} - ${item.class_name}\n` +
                    `Session: ${item.academic_session}\n` +
                    `Term: ${item.term}\n` +
                    `CA1 Maximum: ${item.ca1_max}\n` +
                    `CA2 Maximum: ${item.ca2_max}\n` +
                    `Exam Maximum: ${item.exam_max}\n` +
                    `Total: ${Number(item.ca1_max) + Number(item.ca2_max) + Number(item.exam_max)}\n` +
                    `Status: ${item.is_active ? "Active" : "Inactive"}`;

                details.style.whiteSpace = "pre-line";
                card.appendChild(details);

                const editButton = document.createElement("button");

                editButton.type = "button";
                editButton.textContent = "Edit Settings";
                editButton.className = "admin-nav-button";

                editButton.addEventListener("click", function() {
                    document.getElementById("assessmentRecordId").value =
                        item.id;

                    sessionInput.value = item.academic_session;
                    termInput.value = item.term;

                    sectionInput.value = item.school_section;
                    sectionInput.dispatchEvent(new Event("change"));

                    classInput.value = item.class_name;

                    ca1Input.value = item.ca1_max;
                    ca2Input.value = item.ca2_max;
                    examInput.value = item.exam_max;

                    updateAssessmentTotal();

                    document.getElementById("saveAssessmentButton").textContent =
                        "Update Assessment Settings";

                    document.getElementById("cancelAssessmentEdit").style.display =
                        "inline-block";

                    message.textContent =
                        "Editing assessment settings for " +
                        item.class_name;

                    document.getElementById("assessmentSettingsForm")
                        .scrollIntoView({ behavior: "smooth" });
                });

                card.appendChild(editButton);

                const statusButton = document.createElement("button");

                statusButton.type = "button";
                statusButton.className = "admin-nav-button";

                statusButton.textContent = item.is_active
                    ? "Deactivate Assessment"
                    : "Activate Assessment";

                statusButton.addEventListener("click", async function() {
                    const newStatus = !item.is_active;

                    if (!confirm(
                        `Are you sure you want to ${newStatus ? "activate" : "deactivate"} this assessment?`
                    )) return;

                    statusButton.disabled = true;

                    try {
                        const { error } = await supabaseClient
                            .from("exam_assessments")
                            .update({ is_active: newStatus })
                            .eq("id", item.id);

                        if (error) throw error;

                        alert("Assessment status updated successfully.");

                        await loadAssessmentSettings();

                    } catch (error) {
                        alert("Could not update status: " + error.message);
                        statusButton.disabled = false;
                    }
                });

                card.appendChild(statusButton);

                container.appendChild(card);
            });
        }

        renderAssessmentRecords();

    } catch (error) {
        console.error("Assessment Settings Error:", error);

        area.innerHTML = `
            <div class="admin-card">
                <h3>Unable to Load Assessment Settings</h3>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;
    }
}


// =============================================
// ADMIN RESULT MANAGEMENT
// AL-ILYAS SCIENCE ACADEMY
// =============================================

async function loadResultManagement() {
    const area = document.getElementById("adminWorkArea");

    if (!area) return;

    area.innerHTML = `
        <div class="admin-card">
            <p>Loading student results...</p>
        </div>
    `;

    try {
        // LOAD RESULTS WITH RELATED STUDENT, SUBJECT,
        // ASSESSMENT AND TEACHER INFORMATION

        const { data: results, error } = await supabaseClient
            .from("student_results")
            .select(`
                id,
                student_id,
                subject_id,
                assessment_id,
                teacher_id,
                ca1_score,
                ca2_score,
                exam_score,
                total_score,
                grade,
                remark,
                result_status,
                admin_note,
                approved_by,
                approved_at,
                published_at,
                created_at,
                students (
                    full_name,
                    student_id,
                    school_section,
                    class_name
                ),
                school_subjects (
                    subject_name
                ),
                exam_assessments (
                    academic_session,
                    term,
                    school_section,
                    class_name,
                    ca1_max,
                    ca2_max,
                    exam_max
                ),
                teacher_profiles (
                    full_name,
                    staff_id
                )
            `)
            .order("created_at", { ascending: false });

        if (error) throw error;

        const allResults = results || [];

        // HELPER: ESCAPE HTML
        function escapeResultHTML(value) {
            return String(value ?? "").replace(/[&<>"']/g, character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]);
        }

        // HELPER: HANDLE EMBEDDED RECORDS
        function getRelated(record) {
            if (Array.isArray(record)) {
                return record[0] || {};
            }

            return record || {};
        }

        // GET UNIQUE FILTER VALUES
        function uniqueValues(values) {
            return [...new Set(values.filter(Boolean))]
                .sort((a, b) => String(a).localeCompare(String(b)));
        }

        const sessions = uniqueValues(
            allResults.map(item =>
                getRelated(item.exam_assessments).academic_session
            )
        );

        const terms = uniqueValues(
            allResults.map(item =>
                getRelated(item.exam_assessments).term
            )
        );

        const sections = uniqueValues(
            allResults.map(item =>
                getRelated(item.exam_assessments).school_section
            )
        );

        const classes = uniqueValues(
            allResults.map(item =>
                getRelated(item.exam_assessments).class_name
            )
        );

        const subjects = [];

        allResults.forEach(item => {
            const subject = getRelated(item.school_subjects);

            if (
                item.subject_id &&
                subject.subject_name &&
                !subjects.some(s => s.id === item.subject_id)
            ) {
                subjects.push({
                    id: item.subject_id,
                    name: subject.subject_name
                });
            }
        });

        subjects.sort((a, b) =>
            a.name.localeCompare(b.name)
        );

        // BUILD FILTER OPTIONS
        function buildOptions(values) {
            return values.map(value => `
                <option value="${escapeResultHTML(value)}">
                    ${escapeResultHTML(value)}
                </option>
            `).join("");
        }

        area.innerHTML = `
            <div class="admin-card">

                <h2>Student Result Management</h2>

                <p>
                    Review, approve, reject and publish
                    results submitted by teachers.
                </p>

                <div id="resultSummary"
                    style="
                        display:flex;
                        flex-wrap:wrap;
                        gap:12px;
                        margin:15px 0;
                    ">
                </div>

                <hr>

                <h3>Filter Results</h3>

                <div style="
                    display:grid;
                    grid-template-columns:repeat(auto-fit,minmax(170px,1fr));
                    gap:12px;
                    margin-bottom:20px;
                ">

                    <div>
                        <label>Academic Session</label>
                        <select id="resultSessionFilter">
                            <option value="">All Sessions</option>
                            ${buildOptions(sessions)}
                        </select>
                    </div>

                    <div>
                        <label>Term</label>
                        <select id="resultTermFilter">
                            <option value="">All Terms</option>
                            ${buildOptions(terms)}
                        </select>
                    </div>

                    <div>
                        <label>School Section</label>
                        <select id="resultSectionFilter">
                            <option value="">All Sections</option>
                            ${buildOptions(sections)}
                        </select>
                    </div>

                    <div>
                        <label>Class</label>
                        <select id="resultClassFilter">
                            <option value="">All Classes</option>
                            ${buildOptions(classes)}
                        </select>
                    </div>

                    <div>
                        <label>Subject</label>
                        <select id="resultSubjectFilter">
                            <option value="">All Subjects</option>
                            ${subjects.map(subject => `
                                <option value="${escapeResultHTML(subject.id)}">
                                    ${escapeResultHTML(subject.name)}
                                </option>
                            `).join("")}
                        </select>
                    </div>

                    <div>
                        <label>Result Status</label>
                        <select id="resultStatusFilter">
                            <option value="">All Statuses</option>
                            <option value="Submitted" selected>Submitted</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Published">Published</option>
                        </select>
                    </div>

                </div>

                <button
                    type="button"
                    id="refreshResultsButton"
                    class="admin-nav-button">
                    Refresh Results
                </button>

                <hr>

                <h3>Student Results</h3>

                <div id="resultTableContainer"
                    style="overflow-x:auto;">
                </div>

            </div>
        `;

        // GET FILTER ELEMENTS
        const sessionFilter =
            document.getElementById("resultSessionFilter");

        const termFilter =
            document.getElementById("resultTermFilter");

        const sectionFilter =
            document.getElementById("resultSectionFilter");

        const classFilter =
            document.getElementById("resultClassFilter");

        const subjectFilter =
            document.getElementById("resultSubjectFilter");

        const statusFilter =
            document.getElementById("resultStatusFilter");

        const tableContainer =
            document.getElementById("resultTableContainer");

        const summary =
            document.getElementById("resultSummary");

        // SUMMARY COUNTS
        function renderSummary() {
            const submitted = allResults.filter(
                item => item.result_status === "Submitted"
            ).length;

            const approved = allResults.filter(
                item => item.result_status === "Approved"
            ).length;

            const rejected = allResults.filter(
                item => item.result_status === "Rejected"
            ).length;

            const published = allResults.filter(
                item => item.result_status === "Published"
            ).length;

            const total = allResults.length;

            summary.innerHTML = `
                <div class="admin-record">
                    <strong>Total Results</strong>
                    <h2>${total}</h2>
                </div>

                <div class="admin-record">
                    <strong>Submitted</strong>
                    <h2>${submitted}</h2>
                </div>

                <div class="admin-record">
                    <strong>Approved</strong>
                    <h2>${approved}</h2>
                </div>

                <div class="admin-record">
                    <strong>Rejected</strong>
                    <h2>${rejected}</h2>
                </div>

                <div class="admin-record">
                    <strong>Published</strong>
                    <h2>${published}</h2>
                </div>
            `;
        }

        // FILTER AND DISPLAY RESULTS
        function renderResults() {
            const filtered = allResults.filter(item => {
                const assessment =
                    getRelated(item.exam_assessments);

                return (
                    (!sessionFilter.value ||
                        assessment.academic_session === sessionFilter.value) &&

                    (!termFilter.value ||
                        assessment.term === termFilter.value) &&

                    (!sectionFilter.value ||
                        assessment.school_section === sectionFilter.value) &&

                    (!classFilter.value ||
                        assessment.class_name === classFilter.value) &&

                    (!subjectFilter.value ||
                        item.subject_id === subjectFilter.value) &&

                    (!statusFilter.value ||
                        item.result_status === statusFilter.value)
                );
            });

            if (filtered.length === 0) {
                tableContainer.innerHTML = `
                    <p>
                        No results found for the selected filters.
                    </p>
                `;
                return;
            }

            tableContainer.innerHTML = `
                <table style="
                    width:100%;
                    min-width:1200px;
                    border-collapse:collapse;
                ">

                    <thead>
                        <tr>
                            <th>Student Name</th>
                            <th>Student ID</th>
                            <th>Section</th>
                            <th>Class</th>
                            <th>Subject</th>
                            <th>Teacher</th>
                            <th>CA1</th>
                            <th>CA2</th>
                            <th>Exam</th>
                            <th>Total</th>
                            <th>Grade</th>
                            <th>Remark</th>
                            <th>Status</th>
                            <th>Admin Note</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${filtered.map(item => {
                            const student =
                                getRelated(item.students);

                            const subject =
                                getRelated(item.school_subjects);

                            const assessment =
                                getRelated(item.exam_assessments);

                            const teacher =
                                getRelated(item.teacher_profiles);

                            let actionButtons = "";

                            if (item.result_status === "Submitted") {
                                actionButtons = `
                                    <button
                                        type="button"
                                        class="admin-nav-button"
                                        data-result-action="approve"
                                        data-result-id="${escapeResultHTML(item.id)}">
                                        Approve
                                    </button>

                                    <button
                                        type="button"
                                        class="admin-nav-button"
                                        data-result-action="reject"
                                        data-result-id="${escapeResultHTML(item.id)}">
                                        Reject
                                    </button>
                                `;
                            }

                            if (item.result_status === "Approved") {
                                actionButtons = `
                                    <button
                                        type="button"
                                        class="admin-nav-button"
                                        data-result-action="publish"
                                        data-result-id="${escapeResultHTML(item.id)}">
                                        Publish
                                    </button>
                                `;
                            }

                            if (!actionButtons) {
                                actionButtons = `
                                    <span>No action available</span>
                                `;
                            }

                            return `
                                <tr style="border-bottom:1px solid #ddd;">

                                    <td>
                                        ${escapeResultHTML(student.full_name)}
                                    </td>

                                    <td>
                                        ${escapeResultHTML(student.student_id)}
                                    </td>

                                    <td>
                                        ${escapeResultHTML(assessment.school_section)}
                                    </td>

                                    <td>
                                        ${escapeResultHTML(assessment.class_name)}
                                    </td>

                                    <td>
                                        ${escapeResultHTML(subject.subject_name)}
                                    </td>

                                    <td>
                                        ${escapeResultHTML(teacher.full_name || "N/A")}
                                    </td>

                                    <td>${escapeResultHTML(item.ca1_score)}</td>

                                    <td>${escapeResultHTML(item.ca2_score)}</td>

                                    <td>${escapeResultHTML(item.exam_score)}</td>

                                    <td><strong>${escapeResultHTML(item.total_score)}</strong></td>

                                    <td>${escapeResultHTML(item.grade)}</td>

                                    <td>${escapeResultHTML(item.remark)}</td>

                                    <td>
                                        <strong>
                                            ${escapeResultHTML(item.result_status)}
                                        </strong>
                                    </td>

                                    <td>
                                        ${escapeResultHTML(item.admin_note || "-")}
                                    </td>

                                    <td>
                                        <div style="
                                            display:flex;
                                            flex-direction:column;
                                            gap:6px;
                                        ">
                                            ${actionButtons}
                                        </div>
                                    </td>

                                </tr>
                            `;
                        }).join("")}
                    </tbody>

                </table>

                <p style="margin-top:12px;">
                    Showing ${filtered.length} of ${allResults.length} results.
                </p>
            `;

            // CONNECT APPROVE, REJECT AND PUBLISH BUTTONS
            tableContainer
                .querySelectorAll("[data-result-action]")
                .forEach(button => {

                    button.addEventListener("click", async function() {
                        const action = this.dataset.resultAction;
                        const resultId = this.dataset.resultId;

                        const selectedResult = allResults.find(
                            item => item.id === resultId
                        );

                        if (!selectedResult) {
                            alert("Result record not found.");
                            return;
                        }

                        await handleResultAction(
                            selectedResult,
                            action,
                            this
                        );
                    });
                });
        }

        // HANDLE ADMIN ACTIONS
        
async function handleResultAction(result, action, button) {
    let updateData = {};
    let expectedStatus = result.result_status;

    if (action === "approve") {
        if (expectedStatus !== "Submitted") return;

        if (!confirm(
            "Are you sure you want to approve this result?"
        )) return;

        updateData = {
            result_status: "Approved",
            approved_by: currentAdmin.id,
            approved_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
    }

    else if (action === "reject") {
        if (expectedStatus !== "Submitted") return;

        const note = prompt(
            "Enter the reason for rejecting this result:"
        );

        if (note === null) return;

        if (!note.trim()) {
            alert("Admin Note is required when rejecting a result.");
            return;
        }

        if (!confirm(
            "Are you sure you want to reject this result?"
        )) return;

        updateData = {
            result_status: "Rejected",
            admin_note: note.trim(),
            updated_at: new Date().toISOString()
        };
    }

    else if (action === "publish") {
        if (expectedStatus !== "Approved") return;

        if (!confirm(
            "Are you sure you want to publish this result? Parents and students will be able to view it."
        )) return;

        const assessment = Array.isArray(result.exam_assessments)
            ? result.exam_assessments[0]
            : result.exam_assessments;

        if (
            !assessment ||
            !assessment.academic_session ||
            !assessment.term ||
            !assessment.school_section ||
            !assessment.class_name
        ) {
            alert("Assessment information is incomplete. Result cannot be published.");
            return;
        }

        const now = new Date().toISOString();

        // CREATE OR UPDATE CLASS PUBLICATION RECORD
        const { error: publicationError } = await supabaseClient
            .from("result_publications")
            .upsert({
                academic_session: assessment.academic_session,
                term: assessment.term,
                school_section: assessment.school_section,
                class_name: assessment.class_name,
                publication_status: "Published",
                published_by: currentAdmin.id,
                published_at: now,
                updated_at: now
            }, {
                onConflict: "academic_session,term,school_section,class_name"
            });

        if (publicationError) {
            console.error("Publication Error:", publicationError);
            alert("Could not create publication record: " + publicationError.message);
            return;
        }

        updateData = {
            result_status: "Published",
            published_at: now,
            updated_at: now
        };
    }

    else {
        return;
    }

    button.disabled = true;
    button.textContent = "Processing...";

    try {
        const { data, error } = await supabaseClient
            .from("student_results")
            .update(updateData)
            .eq("id", result.id)
            .eq("result_status", expectedStatus)
            .select("id");

        if (error) throw error;

        if (!data || data.length === 0) {
            throw new Error(
                "This result may have already been updated. Refresh and try again."
            );
        }

        alert(
            action === "approve"
                ? "Result approved successfully."
                : action === "reject"
                    ? "Result rejected successfully."
                    : "Result published successfully. Students and parents can now view published results."
        );

        await loadResultManagement();

    } catch (error) {
        console.error("Result Management Error:", error);

        alert("Could not update result: " + error.message);

        button.disabled = false;
        button.textContent =
            action.charAt(0).toUpperCase() + action.slice(1);
    }
}


        // CONNECT RESULT FILTERS
        [
            sessionFilter,
            termFilter,
            sectionFilter,
            classFilter,
            subjectFilter,
            statusFilter
        ].forEach(filter => {
            filter.addEventListener("change", renderResults);
        });

        // REFRESH RESULTS
        document.getElementById("refreshResultsButton")
            .addEventListener("click", loadResultManagement);

        // INITIAL DISPLAY
        renderSummary();
        renderResults();

    } catch (error) {
        console.error("Result Management Error:", error);

        area.innerHTML = "";

        const message = document.createElement("p");
        message.style.color = "#b42318";
        message.textContent =
            "Could not load student results: " + error.message;

        area.appendChild(message);
    }
}

// ==========================================
// ADMIN ATTENDANCE MANAGEMENT
// ==========================================

async function loadAdminAttendance() {
    const area = document.getElementById("adminWorkArea");

    area.innerHTML = "<p>Loading attendance records...</p>";

    try {
        // GET CURRENT ACADEMIC SETTINGS
        const { data: settings, error: settingsError } =
            await supabaseClient
                .from("academic_settings")
                .select("academic_session, current_term")
                .eq("id", 1)
                .maybeSingle();

        if (settingsError) throw settingsError;

        // GET ATTENDANCE RECORDS
        const { data: records, error } = await supabaseClient
            .from("student_attendance")
            .select(`
                id,
                student_id,
                school_section,
                class_name,
                attendance_date,
                academic_session,
                term,
                attendance_status,
                remarks,
                students (
                    full_name,
                    student_id
                )
            `)
            .order("attendance_date", { ascending: false });

        if (error) throw error;

        const attendanceRecords = records || [];

        area.innerHTML = `
            <div class="admin-panel">
                <h3>Student Attendance Management</h3>

                <p>View and monitor student attendance records.</p>

                <label>Academic Session</label>
                <select id="adminAttendanceSession">
                    <option value="">All Sessions</option>
                </select>

                <label>School Section</label>
                <select id="adminAttendanceSection">
                    <option value="">All Sections</option>
                </select>

                <label>Class</label>
                <select id="adminAttendanceClass">
                    <option value="">All Classes</option>
                </select>

                <label>Term</label>
                <select id="adminAttendanceTerm">
                    <option value="">All Terms</option>
                </select>

                <label>Attendance Date</label>
                <input type="date" id="adminAttendanceDate">

                <label>Search Student</label>
                <input
                    type="search"
                    id="adminAttendanceSearch"
                    placeholder="Search by student name or ID..."
                >
            </div>

            <div class="admin-stats">
                <div class="admin-stat">
                    <h3>Present</h3>
                    <p id="adminAttendancePresent">0</p>
                </div>

                <div class="admin-stat">
                    <h3>Absent</h3>
                    <p id="adminAttendanceAbsent">0</p>
                </div>

                <div class="admin-stat">
                    <h3>Late</h3>
                    <p id="adminAttendanceLate">0</p>
                </div>

                <div class="admin-stat">
                    <h3>Total Records</h3>
                    <p id="adminAttendanceTotal">0</p>
                </div>
            </div>

            <div class="admin-panel">
                <h3>Attendance Records</h3>
                <div id="adminAttendanceResults"></div>
            </div>
        `;

        const sessionSelect =
            document.getElementById("adminAttendanceSession");

        const sectionSelect =
            document.getElementById("adminAttendanceSection");

        const classSelect =
            document.getElementById("adminAttendanceClass");

        const termSelect =
            document.getElementById("adminAttendanceTerm");

        const dateInput =
            document.getElementById("adminAttendanceDate");

        const searchInput =
            document.getElementById("adminAttendanceSearch");

        const resultsArea =
            document.getElementById("adminAttendanceResults");

        // ADD FILTER OPTIONS SAFELY
        function addOptions(select, values) {
            [...new Set(values.filter(Boolean))]
                .sort()
                .forEach(value => {
                    const option = document.createElement("option");
                    option.value = value;
                    option.textContent = value;
                    select.appendChild(option);
                });
        }

        addOptions(
            sessionSelect,
            attendanceRecords.map(record => record.academic_session)
        );

        addOptions(
            sectionSelect,
            attendanceRecords.map(record => record.school_section)
        );

        addOptions(
            classSelect,
            attendanceRecords.map(record => record.class_name)
        );

        addOptions(
            termSelect,
            attendanceRecords.map(record => record.term)
        );

        // DEFAULT FILTERS
        if (settings?.academic_session) {
            sessionSelect.value = settings.academic_session;
        }

        if (settings?.current_term) {
            termSelect.value = settings.current_term;
        }

        // FILTER AND DISPLAY RECORDS
        function displayAttendance() {
            const session = sessionSelect.value;
            const section = sectionSelect.value;
            const className = classSelect.value;
            const term = termSelect.value;
            const date = dateInput.value;
            const search = searchInput.value.trim().toLowerCase();

            const filtered = attendanceRecords.filter(record => {
                const studentName =
                    record.students?.full_name || "";

                const studentNumber =
                    record.students?.student_id || "";

                return (
                    (!session || record.academic_session === session) &&
                    (!section || record.school_section === section) &&
                    (!className || record.class_name === className) &&
                    (!term || record.term === term) &&
                    (!date || record.attendance_date === date) &&
                    (
                        !search ||
                        studentName.toLowerCase().includes(search) ||
                        studentNumber.toLowerCase().includes(search)
                    )
                );
            });

            // UPDATE SUMMARY COUNTS
            document.getElementById("adminAttendancePresent")
                .textContent = filtered.filter(
                    r => r.attendance_status === "Present"
                ).length;

            document.getElementById("adminAttendanceAbsent")
                .textContent = filtered.filter(
                    r => r.attendance_status === "Absent"
                ).length;

            document.getElementById("adminAttendanceLate")
                .textContent = filtered.filter(
                    r => r.attendance_status === "Late"
                ).length;

            document.getElementById("adminAttendanceTotal")
                .textContent = filtered.length;

            // DISPLAY TABLE
            resultsArea.innerHTML = "";

            if (!filtered.length) {
                resultsArea.textContent =
                    "No attendance records found for the selected filters.";
                return;
            }

            const table = document.createElement("table");
            table.style.width = "100%";
            table.style.borderCollapse = "collapse";

            const headers = [
                "Student ID",
                "Student Name",
                "Section",
                "Class",
                "Date",
                "Term",
                "Status",
                "Remarks"
            ];

            const thead = document.createElement("thead");
            const headerRow = document.createElement("tr");

            headers.forEach(label => {
                const th = document.createElement("th");
                th.textContent = label;
                th.style.padding = "10px";
                th.style.borderBottom = "2px solid #ddd";
                th.style.textAlign = "left";
                headerRow.appendChild(th);
            });

            thead.appendChild(headerRow);
            table.appendChild(thead);

            const tbody = document.createElement("tbody");

            filtered.forEach(record => {
                const row = document.createElement("tr");

                const values = [
                    record.students?.student_id || "N/A",
                    record.students?.full_name || "Unknown Student",
                    record.school_section,
                    record.class_name,
                    record.attendance_date,
                    record.term,
                    record.attendance_status,
                    record.remarks || "-"
                ];

                values.forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = value || "-";
                    cell.style.padding = "10px";
                    cell.style.borderBottom = "1px solid #ddd";
                    row.appendChild(cell);
                });

                tbody.appendChild(row);
            });

            table.appendChild(tbody);

            const wrapper = document.createElement("div");
            wrapper.style.overflowX = "auto";
            wrapper.appendChild(table);

            resultsArea.appendChild(wrapper);
        }

        // FILTER EVENTS
        [
            sessionSelect,
            sectionSelect,
            classSelect,
            termSelect,
            dateInput
        ].forEach(element => {
            element.addEventListener("change", displayAttendance);
        });

        searchInput.addEventListener("input", displayAttendance);

        // INITIAL DISPLAY
        displayAttendance();

  
} catch (error) {
    console.error("Admin attendance error:", error);

    area.innerHTML = "";

    const panel = document.createElement("div");
    panel.className = "admin-panel";

    const message = document.createElement("p");
    message.style.color = "#b42318";
    message.textContent =
        "Could not load attendance records. Please try again.";

    panel.appendChild(message);
    area.appendChild(panel);
}
}
  

function setupExistingParentLinkForm() {

    const form = document.getElementById("linkExistingParentForm");

    if (!form) return;

    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const parentId =
            document.getElementById("existingParentSelect").value;

        const message =
            document.getElementById("linkExistingParentMessage");

        const button =
            document.getElementById("linkExistingParentButton");

        const selectedStudents = [
            ...document.querySelectorAll(
                ".existingParentStudentCheckbox:checked"
            )
        ].map(input => input.value);

        if (!parentId) {
            message.textContent = "Please select an existing parent.";
            message.style.color = "red";
            return;
        }

        if (!selectedStudents.length) {
            message.textContent = "Please select at least one student.";
            message.style.color = "red";
            return;
        }

        if (!confirm("Link selected students to this parent account?")) {
            return;
        }

        button.disabled = true;
        button.textContent = "Linking Students...";

        try {
            const { data, error } =
                await supabaseClient.functions.invoke("parent-account", {
                    body: {
                        action: "link_existing",
                        parent_id: parentId,
                        student_ids: selectedStudents
                    }
                });

            if (error) throw error;

            if (!data || !data.success) {
                throw new Error(data?.error || "Student linking failed.");
            }

            message.style.color = "green";
            message.textContent = "Students linked successfully.";

            alert(
                "Students linked successfully!\nNew links: " +
                (data.students_linked || 0) +
                "\nAlready linked: " +
                (data.already_linked || 0)
            );

            form.reset();

            await loadRegisteredParents();
            await loadExistingParentLinkTools();

        } catch (error) {
            console.error("Parent linking error:", error);
            message.style.color = "red";
            message.textContent = error.message;

        } finally {
            button.disabled = false;
            button.textContent = "Link Student(s) to Parent";
        }
    });
}
