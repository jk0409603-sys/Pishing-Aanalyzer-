
/* ==================================================
   PHISHGUARD - COMPLETE FRONTEND CONNECTION
   Page Navigation + Character Animation
   Signup + Login + Logout
================================================== */


/* ===== Page Elements ===== */

const welcomePage = document.getElementById("welcome-page");
const authPage = document.getElementById("auth-page");

const signinForm = document.getElementById("signin");
const signupForm = document.getElementById("signup");

const enterButton = document.getElementById("enter-button");
const navSignin = document.getElementById("nav-signin");
const backHome = document.getElementById("back-home");

const signinHTMLForm = document.getElementById("signin-form");
const signupHTMLForm = document.getElementById("signup-form");


/* ===== Dynamic Status Message ===== */

function showMessage(form, message, success = false) {
    if (!form) return;

    let messageBox = form.querySelector(".form-message");

    if (!messageBox) {
        messageBox = document.createElement("p");
        messageBox.className = "form-message";
        messageBox.setAttribute("role", "status");
        messageBox.setAttribute("aria-live", "polite");

        form.appendChild(messageBox);
    }

    messageBox.textContent = message;
    messageBox.style.color = success ? "#72e6a5" : "#ff8585";
}


/* ===== Open Login Page ===== */

function openAuth() {
    welcomePage.classList.add("hidden");
    authPage.classList.remove("hidden");

    signinForm.classList.remove("hidden");
    signupForm.classList.add("hidden");
}

enterButton?.addEventListener("click", openAuth);
navSignin?.addEventListener("click", openAuth);


/* ===== Return to Welcome Page ===== */

backHome?.addEventListener("click", function(event) {
    event.preventDefault();

    authPage.classList.add("hidden");
    welcomePage.classList.remove("hidden");
});


/* ===== Switch to Sign Up ===== */

document.getElementById("show-signup")
    ?.addEventListener("click", function(event) {
        event.preventDefault();

        signinForm.classList.add("hidden");
        signupForm.classList.remove("hidden");
    });


/* ===== Switch to Sign In ===== */

document.getElementById("show-signin")
    ?.addEventListener("click", function(event) {
        event.preventDefault();

        signupForm.classList.add("hidden");
        signinForm.classList.remove("hidden");
    });


/* ==================================================
   BACKEND CONNECTION
================================================== */


/* ===== Send Data to Flask ===== */

async function sendRequest(endpoint, formData) {
    const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || result.error || "Request failed.");
    }

    return result;
}


/* ===== Signup ===== */

signupHTMLForm?.addEventListener("submit", async function(event) {
    event.preventDefault();

    const formData = new FormData(signupHTMLForm);

    const userData = {
        name: formData.get("name")?.trim(),
        email: formData.get("email")?.trim(),
        password: formData.get("password")
    };

    const submitButton = signupHTMLForm.querySelector(
        'button[type="submit"]'
    );

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Creating Account...";
    }

    try {
        const result = await sendRequest("/signup", userData);

        showMessage(
            signupHTMLForm,
            result.message || "Account created successfully!",
            true
        );

        if (result.user) {
            showUserArea(result.user);
        }

    } catch (error) {
        showMessage(signupHTMLForm, error.message);

    } finally {
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Sign Up";
        }
    }
});


/* ===== Login ===== */

signinHTMLForm?.addEventListener("submit", async function(event) {
    event.preventDefault();

    const formData = new FormData(signinHTMLForm);

    const userData = {
        email: formData.get("email")?.trim(),
        password: formData.get("password")
    };

    const submitButton = signinHTMLForm.querySelector(
        'button[type="submit"]'
    );

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Signing In...";
    }

    try {
        const result = await sendRequest("/login", userData);

        showMessage(
            signinHTMLForm,
            result.message || "Login successful!",
            true
        );

        if (result.user) {
            showUserArea(result.user);
        }

    } catch (error) {
        showMessage(signinHTMLForm, error.message);

    } finally {
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Sign In";
        }
    }
});


/* ===== Logged-In User Area ===== */

function showUserArea(user) {
    let userArea = document.getElementById("user-area");

    if (!userArea) {
        userArea = document.createElement("section");
        userArea.id = "user-area";
        userArea.style.marginTop = "25px";
        userArea.style.textAlign = "center";

        authPage.appendChild(userArea);
    }

    userArea.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = `Welcome, ${user.name}!`;

    const message = document.createElement("p");
    message.textContent =
        "You are now signed in to PhishGuard.";

    const logoutButton = document.createElement("button");
    logoutButton.type = "button";
    logoutButton.textContent = "Log Out";

    logoutButton.addEventListener("click", logoutUser);

    userArea.appendChild(heading);
    userArea.appendChild(message);
    userArea.appendChild(logoutButton);

    signinForm.classList.add("hidden");
    signupForm.classList.add("hidden");
}


/* ===== Logout ===== */

async function logoutUser() {
    try {
        const response = await fetch("/logout", {
            method: "POST"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Logout failed.");
        }

        const userArea = document.getElementById("user-area");

        userArea?.remove();

        signinForm.classList.remove("hidden");
        signupForm.classList.add("hidden");

        signinHTMLForm?.reset();
        signupHTMLForm?.reset();

        showMessage(
            signinHTMLForm,
            result.message || "Logged out successfully.",
            true
        );

    } catch (error) {
        alert(error.message);
    }
}


/* ==================================================
   CHARACTER ANIMATION
================================================== */


/* ===== Character Mouse Follow ===== */

const characters = document.querySelectorAll(".character");

document.addEventListener("mousemove", function(event) {
    const mouseX = event.clientX / window.innerWidth;
    const mouseY = event.clientY / window.innerHeight;

    characters.forEach(function(character) {
        if (character.classList.contains("looking-away")) {
            return;
        }

        const pupils = character.querySelectorAll(".pupil");

        pupils.forEach(function(pupil) {
            const x = (mouseX - 0.5) * 12;
            const y = (mouseY - 0.5) * 10;

            pupil.style.transform = `translate(${x}px, ${y}px)`;
        });
    });
});


/* ===== Character Looks Away on Password ===== */

const passwordFields = document.querySelectorAll(
    'input[type="password"]'
);

passwordFields.forEach(function(field) {
    field.addEventListener("focus", function() {
        const character = document.getElementById("auth-character");

        character?.classList.add("looking-away");
    });

    field.addEventListener("blur", function() {
        const character = document.getElementById("auth-character");

        character?.classList.remove("looking-away");
    });
});
