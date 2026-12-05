// ======================================
// AL-ILYAS SCIENCE ACADEMY
// PUBLIC STUDENT VERIFICATION
// ======================================

document.addEventListener("DOMContentLoaded", async function () {

    const content = document.getElementById(
        "verificationContent"
    );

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

    function showMessage(message) {
        content.innerHTML = `
            <div class="message">
                ${escapeHTML(message)}
            </div>
        `;
    }

    function getSafePhotoUrl(photoUrl) {
        if (!photoUrl) return "";

        try {
            const photo = new URL(photoUrl);
            const allowedOrigin = new URL(SUPABASE_URL).origin;

            if (
                photo.protocol !== "https:" ||
                photo.origin !== allowedOrigin ||
                !photo.pathname.startsWith(
                    "/storage/v1/object/public/student-photos/"
                )
            ) {
                return "";
            }

            return photo.href;

        } catch (error) {
            return "";
        }
    }

    try {

        // GET STUDENT ID FROM QR LINK

        const params = new URLSearchParams(
            window.location.search
        );

        const studentId = params.get("student_id");

        if (!studentId || studentId.length > 100) {
            showMessage(
                "No valid Student ID was provided. Please scan a valid school verification QR Code."
            );
            return;
        }

        content.innerHTML = `
            <div class="loading">
                Verifying student record...
            </div>
        `;

        // REQUEST SECURE VERIFICATION FROM SUPABASE EDGE FUNCTION

        const {
            data,
            error
        } = await supabaseClient.functions.invoke(
            "verify-student-profile",
            {
                body: {
                    student_id: studentId
                }
            }
        );

        if (error) {
            throw error;
        }

        if (!data || data.verified !== true || !data.student) {
            showMessage(
                "This student record could not be verified. Please contact AL-ILYAS SCIENCE ACADEMY."
            );
            return;
        }

        const student = data.student;

        const photoUrl = getSafePhotoUrl(
            student.student_photo_url
        );

        content.innerHTML = `

            <div class="status">
                ✓ VERIFIED STUDENT RECORD
            </div>

            ${
                photoUrl
                ? `
                    <img
                        class="student-photo"
                        src="${escapeHTML(photoUrl)}"
                        alt="Student Photograph"
                    >
                `
                : `
                    <div class="message">
                        Student photograph is not available.
                    </div>
                `
            }

            <h2 class="student-name">
                ${escapeHTML(student.full_name)}
            </h2>

            <div class="details">

                <p>
                    <strong>Student ID:</strong>
                    ${escapeHTML(student.student_id)}
                </p>

                <p>
                    <strong>School Section:</strong>
                    ${escapeHTML(student.school_section)}
                </p>

                <p>
                    <strong>Class:</strong>
                    ${escapeHTML(student.class_name)}
                </p>

                <p>
                    <strong>Admission Status:</strong>
                    ${escapeHTML(student.admission_status)}
                </p>

                <p>
                    <strong>Registration Status:</strong>
                    ${escapeHTML(student.registration_status)}
                </p>

            </div>

            <div class="verification-number">

                <strong>Verification Reference</strong>

                <p style="margin-top:8px;">
                    ${escapeHTML(student.student_id)}
                </p>

            </div>

            <p style="
                text-align:center;
                color:#087b55;
                margin-top:20px;
                font-size:13px;
            ">
                This record was verified through the
                AL-ILYAS SCIENCE ACADEMY portal.
            </p>

        `;

    } catch (error) {

        console.error(
            "Student Verification Error:",
            error
        );

        showMessage(
            "Unable to verify this student at the moment. Please try again later."
        );

    }

});
