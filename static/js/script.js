
/* ===== PhishGuard Page Navigation ===== */

const welcomePage = document.getElementById("welcome-page");
const authPage = document.getElementById("auth-page");

const signinForm = document.getElementById("signin");
const signupForm = document.getElementById("signup");

const enterButton = document.getElementById("enter-button");
const navSignin = document.getElementById("nav-signin");
const backHome = document.getElementById("back-home");


/* ===== Open Login Page ===== */

function openAuth() {
    welcomePage.classList.add("hidden");
    authPage.classList.remove("hidden");

    signinForm.classList.remove("hidden");
    signupForm.classList.add("hidden");
}

enterButton.addEventListener("click", openAuth);
navSignin.addEventListener("click", openAuth);


/* ===== Return to Welcome Page ===== */

backHome.addEventListener("click", function(event) {
    event.preventDefault();

    authPage.classList.add("hidden");
    welcomePage.classList.remove("hidden");
});


/* ===== Switch to Sign Up ===== */

document.getElementById("show-signup")
    .addEventListener("click", function(event) {
        event.preventDefault();

        signinForm.classList.add("hidden");
        signupForm.classList.remove("hidden");
    });


/* ===== Switch to Sign In ===== */

document.getElementById("show-signin")
    .addEventListener("click", function(event) {
        event.preventDefault();

        signupForm.classList.add("hidden");
        signinForm.classList.remove("hidden");
    });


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

        character.classList.add("looking-away");
    });

    field.addEventListener("blur", function() {
        const character = document.getElementById("auth-character");

        character.classList.remove("looking-away");
    });

});



