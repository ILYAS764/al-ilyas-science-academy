const admissionForm = document.getElementById("admissionForm");
const reviewButton = document.getElementById("reviewButton");
const message = document.getElementById("formMessage");

const feeDisplay = document.getElementById("admissionFeeDisplay");
const schoolFeeDisplay = document.getElementById("schoolFeeDisplay");
const estimatedTotalDisplay = document.getElementById("estimatedTotal");

const sectionInput = document.getElementById("schoolSection");

let currentAdmissionFee = null;
let currentSchoolFee = null;

let academicSession = null;
let currentTerm = null;


// ==============================
// FORMAT NAIRA
// ==============================

function formatNaira(amount) {
    return "₦" + Number(amount).toLocaleString("en-NG");
}


// ==============================
// LOAD CURRENT ACADEMIC SETTINGS
// ==============================

async function loadAcademicSettings() {

    reviewButton.disabled = true;

    try {

        const { data, error } = await supabaseClient
            .from("academic_settings")
            .select("academic_session, current_term")
            .eq("id", 1)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            throw new Error("Current academic session and term not found.");
        }

        academicSession = data.academic_session;
        currentTerm = data.current_term;

        return true;

    } catch (error) {

        academicSession = null;
        currentTerm = null;

        message.textContent =
            "Unable to load current school term: " + error.message;

        return false;
    }
}


// ==============================
// LOAD ADMISSION FORM FEE
// ==============================

async function loadAdmissionFee() {

    reviewButton.disabled = true;
    feeDisplay.textContent = "Loading Admission Form Fee...";

    try {

        const { data, error } = await supabaseClient
            .from("admission_form_fees")
            .select("amount")
            .eq("is_active", true)
            .order("updated_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (error) throw error;
        if (!data) throw new Error("Admission fee not found.");

        currentAdmissionFee = Number(data.amount);

        feeDisplay.textContent =
            "Admission Form Fee: " + formatNaira(currentAdmissionFee);

        updateEstimatedTotal();

    } catch (error) {

        currentAdmissionFee = null;

        feeDisplay.textContent =
            "Unable to load Admission Form Fee.";

        message.textContent =
            "ERROR: " + error.message;
    }
}


// ==============================
// LOAD SCHOOL FEE
// ==============================

async function loadSchoolFee() {

    const section = sectionInput.value;

    currentSchoolFee = null;

    schoolFeeDisplay.textContent = "Loading school fee...";
    estimatedTotalDisplay.textContent = "";
    reviewButton.disabled = true;

    if (!section) {

        schoolFeeDisplay.textContent =
            "Select a school section to see school fees.";

        return;
    }

    if (!academicSession || !currentTerm) {

        schoolFeeDisplay.textContent =
            "Current academic term is not available.";

        return;
    }

    try {

        const { data, error } = await supabaseClient
            .from("school_fees")
            .select("amount, academic_session, term")
            .eq("school_section", section)
            .eq("academic_session", academicSession)
            .eq("term", currentTerm)
            .eq("is_active", true)
            .maybeSingle();

        if (error) throw error;

        if (!data) {

            throw new Error(
                "No school fee has been set for " +
                section + " - " + currentTerm +
                " (" + academicSession + ")."
            );
        }

        currentSchoolFee = Number(data.amount);

        schoolFeeDisplay.textContent =
            section + " School Fee (" +
            data.academic_session + " - " +
            data.term + "): " +
            formatNaira(currentSchoolFee);

        updateEstimatedTotal();

    } catch (error) {

        schoolFeeDisplay.textContent =
            "Unable to load school fee.";

        message.textContent =
            "ERROR: " + error.message;

        updateEstimatedTotal();
    }
}


// ==============================
// CALCULATE ESTIMATED TOTAL
// ==============================

function updateEstimatedTotal() {

    if (
        currentAdmissionFee !== null &&
        currentSchoolFee !== null
    ) {

        const total =
            currentAdmissionFee + currentSchoolFee;

        estimatedTotalDisplay.textContent =
            "Estimated Total: " + formatNaira(total);

        reviewButton.disabled = false;

    } else {

        estimatedTotalDisplay.textContent =
            "Select a school section to calculate total.";

        reviewButton.disabled = true;
    }
}


// ==============================
// SECTION CHANGE
// ==============================

sectionInput.addEventListener("change", function() {

    message.textContent = "";

    loadSchoolFee();
});


// ==============================
// INITIAL LOADING
// ==============================

async function initializeAdmissionForm() {

    reviewButton.disabled = true;

    message.textContent = "Loading school information...";

    const settingsLoaded = await loadAcademicSettings();

    if (!settingsLoaded) {
        return;
    }

    message.textContent = "";

    await loadAdmissionFee();

    if (sectionInput.value) {
        await loadSchoolFee();
    }

}

initializeAdmissionForm();


// ==============================
// REVIEW AND SUBMIT APPLICATION
// ==============================

reviewButton.addEventListener("click", async function() {

    if (
        currentAdmissionFee === null ||
        currentSchoolFee === null ||
        !academicSession ||
        !currentTerm
    ) {

        message.textContent =
            "Please wait until all school information and fees have loaded.";

        return;
    }

    if (!admissionForm.checkValidity()) {

        admissionForm.reportValidity();

        return;
    }

    const application = {

        student_name:
            document.getElementById("studentName").value.trim(),

        date_of_birth:
            document.getElementById("dateOfBirth").value || null,

        gender:
            document.getElementById("gender").value,

        school_section:
            sectionInput.value,

        class_applying_for:
            document.getElementById("classApplyingFor").value,

        parent_name:
            document.getElementById("parentName").value.trim(),

        parent_phone:
            document.getElementById("parentPhone").value.trim(),

        parent_email:
            document.getElementById("parentEmail").value.trim() || null,

        home_address:
            document.getElementById("homeAddress").value.trim(),

        form_fee: currentAdmissionFee,

        school_fee: currentSchoolFee,

        total_fee:
            currentAdmissionFee + currentSchoolFee,

        fee_academic_session: academicSession,

        fee_term: currentTerm
    };


    const reviewDetails =

        "PLEASE REVIEW YOUR APPLICATION\n\n" +

        "Student Name: " + application.student_name + "\n" +

        "Date of Birth: " +
        (application.date_of_birth || "Not provided") + "\n" +

        "Gender: " + application.gender + "\n" +

        "School Section: " + application.school_section + "\n" +

        "Class: " + application.class_applying_for + "\n" +

        "Parent Name: " + application.parent_name + "\n" +

        "Parent Phone: " + application.parent_phone + "\n" +

        "Parent Email: " +
        (application.parent_email || "Not provided") + "\n\n" +

        "Academic Session: " + academicSession + "\n" +

        "Term: " + currentTerm + "\n\n" +

        "Admission Form Fee: " +
        formatNaira(currentAdmissionFee) + "\n" +

        "School Fee: " +
        formatNaira(currentSchoolFee) + "\n\n" +

        "ESTIMATED TOTAL: " +
        formatNaira(application.total_fee) + "\n\n" +

        "Press OK to confirm and submit.\n" +
        "Press CANCEL to edit your application.";


    if (!window.confirm(reviewDetails)) {

        message.textContent =
            "You can review and edit your application.";

        return;
    }


    reviewButton.disabled = true;

    message.textContent = "Submitting application...";


    try {

        const { error } = await supabaseClient
            .from("admission_applications")
            .insert([application]);

        if (error) throw error;


        message.textContent =
            "SUCCESS! Your application has been submitted successfully.";


        admissionForm.reset();

        currentSchoolFee = null;

        schoolFeeDisplay.textContent =
            "Select a school section to see school fees.";

        estimatedTotalDisplay.textContent = "";

        updateEstimatedTotal();

    } catch (error) {

        message.textContent =
            "ERROR: " + error.message;

        reviewButton.disabled = false;
    }

});

