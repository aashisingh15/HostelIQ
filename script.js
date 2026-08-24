const SUPABASE_URL = "https://qlxzfivcwgwyxyugwbnh.supabase.co";
const SUPABASE_KEY = "sb_publishable_LpbmU8_U_KV51YJntzzoDw_jcHsb5mR";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// ===============================
// PAGE NAVIGATION
// ===============================

function studentLogin() {
    window.location.href = "student-login.html";
}

function adminLogin() {
    window.location.href = "admin-login.html";
}


// ===============================
// STUDENT LOGIN
// ===============================

async function loginStudent(event) {

    event.preventDefault();

    const studentId =
        document.getElementById("student-id").value.trim();

    const password =
        document.getElementById("student-password").value;

    if (studentId === "" || password === "") {
        alert("Please enter your Student ID and password.");
        return;
    }

    // Convert Student ID into the email used by Supabase Auth
    const email = `${studentId}@hosteliq.com`;

    const { data, error } =
        await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

    if (error) {

        console.error("Login error:", error);

        alert("Invalid Student ID or password.");

        return;
    }

    console.log("Login successful:", data.user);

    window.location.href = "student-dashboard.html";
}


// ===============================
// COMPLAINT FORM
// ===============================

function showComplaintForm() {

    const form =
        document.getElementById("complaint-form");

    if (form) {
        form.classList.remove("hidden");
    }
}


function hideComplaintForm() {

    const form =
        document.getElementById("complaint-form");

    if (form) {
        form.classList.add("hidden");
    }
}


// ===============================
// SUBMIT COMPLAINT
// ===============================

async function submitComplaint(event) {

    event.preventDefault();

    const category =
        document.getElementById("category").value;

    const room =
        document.getElementById("room").value;

    const priority =
        document.getElementById("priority").value;

    const issue =
        document.getElementById("issue").value;


    const { data, error } =
        await supabaseClient
            .from("complaints")
            .insert([
                {
                    student_id: "STUDENT001",
                    category: category,
                    room: room,
                    priority: priority,
                    issue: issue,
                    status: "Pending"
                }
            ])
            .select();


    if (error) {

        console.error("Database error:", error);
        console.error("Message:", error.message);
        console.error("Details:", error.details);
        console.error("Hint:", error.hint);
        console.error("Code:", error.code);

        alert(
            "Could not submit complaint. Please try again."
        );

        return;
    }


    const form =
        document.querySelector(".form-card form");

    if (form) {
        form.reset();
    }


    hideComplaintForm();

    await displayComplaints();

    alert("Complaint submitted successfully!");
}


// ===============================
// DISPLAY COMPLAINTS
// ===============================

async function displayComplaints() {

    const complaintsList =
        document.getElementById("complaints-list");

    if (!complaintsList) {
        return;
    }


    const { data: complaints, error } =
        await supabaseClient
            .from("complaints")
            .select("*")
            .order("created_at", {
                ascending: false
            });


    if (error) {

        console.error("Database error:", error);
        console.error("Message:", error.message);
        console.error("Details:", error.details);
        console.error("Hint:", error.hint);
        console.error("Code:", error.code);

        complaintsList.innerHTML = `
            <div class="empty-state">
                <p>Unable to load complaints.</p>
                <span>Please try again later.</span>
            </div>
        `;

        return;
    }


    updateStats(complaints);


    if (complaints.length === 0) {

        complaintsList.innerHTML = `
            <div class="empty-state">
                <p>No complaints submitted yet.</p>
                <span>
                    Click "+ New Complaint" to report an issue.
                </span>
            </div>
        `;

        return;
    }


    complaintsList.innerHTML = "";


    complaints.forEach(complaint => {

        let statusClass = "status-pending";


        if (complaint.status === "In Progress") {
            statusClass = "status-progress";
        }


        if (complaint.status === "Resolved") {
            statusClass = "status-resolved";
        }


        complaintsList.innerHTML += `
            <div class="complaint-card">

                <div class="complaint-top">

                    <h3>${complaint.category}</h3>

                    <span class="complaint-status ${statusClass}">
                        ${complaint.status}
                    </span>

                </div>


                <div class="complaint-meta">

                    <span>
                        Room: ${complaint.room}
                    </span>

                    <span>
                        Priority: ${complaint.priority}
                    </span>

                </div>


                <p class="complaint-description">
                    ${complaint.issue}
                </p>

            </div>
        `;
    });
}


// ===============================
// UPDATE DASHBOARD STATISTICS
// ===============================

function updateStats(complaints) {

    const totalCount =
        document.getElementById("total-count");

    const pendingCount =
        document.getElementById("pending-count");

    const progressCount =
        document.getElementById("progress-count");

    const resolvedCount =
        document.getElementById("resolved-count");


    if (totalCount) {
        totalCount.textContent = complaints.length;
    }


    if (pendingCount) {
        pendingCount.textContent =
            complaints.filter(
                c => c.status === "Pending"
            ).length;
    }


    if (progressCount) {
        progressCount.textContent =
            complaints.filter(
                c => c.status === "In Progress"
            ).length;
    }


    if (resolvedCount) {
        resolvedCount.textContent =
            complaints.filter(
                c => c.status === "Resolved"
            ).length;
    }
}


// ===============================
// CHECK STUDENT SESSION
// ===============================

async function checkStudentSession() {

    const { data, error } =
        await supabaseClient.auth.getSession();


    if (error) {

        console.error("Session error:", error);

        window.location.href = "student-login.html";

        return;
    }


    const session = data.session;


    if (!session) {

        window.location.href = "student-login.html";

        return;
    }


    console.log(
        "Logged-in student:",
        session.user
    );


    await displayComplaints();
}


// ===============================
// LOGOUT
// ===============================

async function logout() {

    const { error } =
        await supabaseClient.auth.signOut();


    if (error) {

        console.error("Logout error:", error);

        return;
    }


    window.location.href = "index.html";
}


// ===============================
// DASHBOARD INITIALIZATION
// ===============================

if (
    document.getElementById("complaints-list")
) {

    checkStudentSession();
}