document.addEventListener("DOMContentLoaded", () => {

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const navItems = document.querySelectorAll(".nav-link");

    const contactForm = document.getElementById("contactForm");
    const formMessage = document.getElementById("formMessage");

    // Mobile navigation
    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("open");

            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navItems.forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    // Contact form validation
    if (contactForm && formMessage) {

        contactForm.addEventListener("submit", (event) => {

            event.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const message = document.getElementById("message").value.trim();

            formMessage.textContent = "";
            formMessage.className = "form-message";

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (name.length < 2) {
                showMessage("Please enter your name (at least 2 characters).", "error");
                return;
            }

            if (!emailPattern.test(email)) {
                showMessage("Please enter a valid email address.", "error");
                return;
            }

            if (message.length < 10) {
                showMessage("Your message should contain at least 10 characters.", "error");
                return;
            }

            showMessage(
                "Your details look valid! This demo form does not send messages yet.",
                "success"
            );

        });
    }

    function showMessage(message, type) {
        formMessage.textContent = message;
        formMessage.classList.add(type);
    }

    // Footer year
    const yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // About page scroll reveal
    const revealElements = document.querySelectorAll("[data-reveal]");

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver((entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {
                    entry.target.classList.add("revealed");
                    observer.unobserve(entry.target);
                }

            });

        }, { threshold: 0.12 });

        revealElements.forEach(element => revealObserver.observe(element));

    } else {
        revealElements.forEach(element => element.classList.add("revealed"));
    }

});

document.querySelectorAll(".back-top").forEach((button) => {
    button.addEventListener("click", function (event) {
        event.preventDefault();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
});

document.querySelectorAll(".back-top").forEach((link) => {
    link.addEventListener("click", function (event) {
        event.preventDefault();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
});