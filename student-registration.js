
document.addEventListener("DOMContentLoaded", function () {

    const registrationForm =
        document.getElementById("studentRegistrationForm");

    const registrationMessage =
        document.getElementById("registrationMessage");

    const registrationButton =
        document.getElementById("registrationButton");

    const studentPhoto =
        document.getElementById("studentPhoto");

    const photoPreview =
        document.getElementById("studentPhotoPreview");

    const urlParams = new URLSearchParams(window.location.search);
    const registrationToken = urlParams.get("token");

    const MAX_PHOTO_SIZE = 2 * 1024 * 1024;

    const ALLOWED_PHOTO_TYPES = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    let previewUrl = null;

    if (
        !registrationForm ||
        !registrationMessage ||
        !registrationButton ||
        !studentPhoto ||
        !photoPreview
    ) {
        console.error("Registration form elements not found.");
        return;
    }

    registrationForm.style.display = "none";

    function showMessage(message, color) {
        registrationMessage.textContent = message;
        registrationMessage.style.color = color;
    }

    function resetPhotoPreview() {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            previewUrl = null;
        }

        photoPreview.removeAttribute("src");
        photoPreview.style.display = "none";
    }

    // PHOTO PREVIEW AND VALIDATION
    studentPhoto.addEventListener("change", function () {

        resetPhotoPreview();

        const photo = studentPhoto.files[0];

        if (!photo) return;

        if (!ALLOWED_PHOTO_TYPES.includes(photo.type)) {
            studentPhoto.value = "";
            showMessage(
                "Please select a JPG, PNG or WEBP photo.",
                "red"
            );
            return;
        }

        if (photo.size > MAX_PHOTO_SIZE) {
            studentPhoto.value = "";
            showMessage(
                "Photo must not exceed 2MB.",
                "red"
            );
            return;
        }

        previewUrl = URL.createObjectURL(photo);
       photoPreview.src = previewUrl;
photoPreview.style.display = "block";
photoPreview.style.visibility = "visible";
photoPreview.style.width = "150px";
photoPreview.style.height = "150px";
photoPreview.style.objectFit = "cover";
        photoPreview.style.display = "block";

        showMessage(
            "Photo selected successfully.",
            "green"
        );
    });

    // VERIFY REGISTRATION TOKEN
    async function verifyRegistrationToken() {

        if (!registrationToken) {
            showMessage(
                "Invalid registration link. Please contact the school.",
                "red"
            );
            return;
        }

        try {
            const { data, error } =
                await supabaseClient.functions.invoke(
                    "verify-registration-token",
                    {
                        body: {
                            token: registrationToken
                        }
                    }
                );

            if (error) throw error;

            if (!data || data.valid !== true) {
                throw new Error(
                    data?.error || "Invalid registration token."
                );
            }

            registrationForm.style.display = "block";

            showMessage(
                "Registration link verified successfully.",
                "green"
            );

        } catch (error) {

            console.error("Token verification error:", error);

            showMessage(
                error.message || "Unable to verify registration link.",
                "red"
            );

            registrationForm.style.display = "none";
        }
    }

    // SUBMIT REGISTRATION
    registrationForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (!registrationToken) return;

        const photo = studentPhoto.files[0];

        // PHOTO IS REQUIRED
        if (!photo) {
            showMessage(
                "Please select the student's passport photograph.",
                "red"
            );
            studentPhoto.focus();
            return;
        }

        if (!ALLOWED_PHOTO_TYPES.includes(photo.type)) {
            showMessage(
                "Only JPG, PNG and WEBP photos are allowed.",
                "red"
            );
            return;
        }

        if (photo.size > MAX_PHOTO_SIZE) {
            showMessage(
                "Photo must not exceed 2MB.",
                "red"
            );
            return;
        }

        registrationButton.disabled = true;
        registrationButton.textContent = "Submitting...";

        showMessage("Please wait. Submitting registration...", "blue");

        // SEND DATA AS MULTIPART FORM DATA
        const registrationData = new FormData();

        registrationData.append("token", registrationToken);
        registrationData.append(
            "student_name",
            document.getElementById("studentName").value.trim()
        );
        registrationData.append(
            "date_of_birth",
            document.getElementById("dateOfBirth").value
        );
        registrationData.append(
            "gender",
            document.getElementById("gender").value
        );
        registrationData.append(
            "school_section",
            document.getElementById("schoolSection").value
        );
        registrationData.append(
            "class_name",
            document.getElementById("className").value.trim()
        );
        registrationData.append(
            "parent_name",
            document.getElementById("parentName").value.trim()
        );
        registrationData.append(
            "parent_phone",
            document.getElementById("parentPhone").value.trim()
        );
        registrationData.append(
            "parent_email",
            document.getElementById("parentEmail").value.trim()
        );
        registrationData.append(
            "home_address",
            document.getElementById("homeAddress").value.trim()
        );
        registrationData.append(
            "previous_school",
            document.getElementById("previousSchool").value.trim()
        );
        registrationData.append(
            "medical_information",
            document.getElementById("medicalInformation").value.trim()
        );
        registrationData.append(
            "emergency_contact_name",
            document.getElementById("emergencyContactName").value.trim()
        );
        registrationData.append(
            "emergency_contact_phone",
            document.getElementById("emergencyContactPhone").value.trim()
        );

        registrationData.append("photo", photo);

        try {

            const response = await fetch(
                `${SUPABASE_URL}/functions/v1/student-registration`,
                {
                    method: "POST",
                    headers: {
                        "apikey": SUPABASE_ANON_KEY
                    },
                    body: registrationData
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data?.error || "Unable to submit registration."
                );
            }

            showMessage(
                "Registration and student photo submitted successfully. Thank you!",
                "green"
            );

            registrationForm.reset();
            resetPhotoPreview();
            registrationForm.style.display = "none";

        } catch (error) {

            console.error("Registration error:", error);

            showMessage(
                error.message || "Unable to submit registration.",
                "red"
            );

            registrationButton.disabled = false;
            registrationButton.textContent = "Submit Registration";
        }
    });

    verifyRegistrationToken();

});
