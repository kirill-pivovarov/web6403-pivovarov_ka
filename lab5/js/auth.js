class User {
    constructor(email, password, role) {
        this.email = email;
        this.password = password;
        this.role = role;
    }

    printInfo() {
        console.log("========== ДАННЫЕ ПОЛЬЗОВАТЕЛЯ ==========");
        console.log(`Email: ${this.email}`);
        console.log(`Роль: ${this.role}`);
        console.log("Пароль: ****");
        console.log("=========================================");
    }
}

const loginForm = document.querySelector("#login-form");
const loginCard = document.querySelector(".login-card");
const successMessage = document.querySelector("#login-success");
const loginMessage = loginForm.querySelector("#login-message");
const submitButton = loginForm.querySelector('button[type="submit"]');

const emailInput = loginForm.querySelector("#email");
const emailMessage = loginForm.querySelector("#email-message");

emailInput.addEventListener("input", () => {
    if (emailInput.validity.valid) {
        emailMessage.textContent = "Email корректный.";
    } else if (emailInput.validity.valueMissing) {
        emailMessage.textContent = "Введите email.";
    } else {
        emailMessage.textContent = "Пожалуйста, введите корректный email.";
    }
    emailInput.setAttribute("aria-invalid", String(!emailInput.validity.valid));
});

const passwordInput = loginForm.querySelector("#password");
const passwordMessage = loginForm.querySelector("#password-message");

passwordInput.addEventListener("input", () => {
    if (passwordInput.validity.valid) {
        passwordMessage.textContent = "Пароль корректный.";
    } else if (passwordInput.validity.valueMissing) {
        passwordMessage.textContent = "Введите пароль.";
    } else {
        passwordMessage.textContent = "Пароль должен содержать не менее 8 символов.";
    }
    passwordInput.setAttribute("aria-invalid", String(!passwordInput.validity.valid));
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (submitButton.disabled || !loginForm.reportValidity()) {
        return;
    }

    const formData = new FormData(loginForm);
    const user = new User(
        formData.get("email"),
        formData.get("password"),
        formData.get("role")
    );

    submitButton.disabled = true;
    loginMessage.textContent = "Отправляем данные…";

    try {
        const response = await fetch("http://localhost:8000/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user),
            signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
    } catch (error) {
        console.error("Ошибка отправки формы:", error);
        loginMessage.textContent = "Не удалось отправить данные. Попробуйте ещё раз.";
        submitButton.disabled = false;
        return;
    }

    loginMessage.textContent = "";
    user.printInfo();

    if (loginForm.contains(document.activeElement)) {
        document.activeElement.blur();
    }

    // Запускаем CSS-анимацию: форма исчезает, затем появляется сообщение.
    loginForm.setAttribute("aria-hidden", "true");
    loginForm.querySelectorAll("input, select, button").forEach((field) => {
        field.disabled = true;
    });

    successMessage.hidden = false;
    loginCard.classList.add("login-card--success");

    // После завершения исчезновения убираем старые блоки из потока,
    // чтобы карточка уменьшилась до размеров сообщения об успехе.
    window.setTimeout(() => {
        loginCard.querySelector(".login-card__heading").hidden = true;
        loginForm.hidden = true;
    }, 500);
});
