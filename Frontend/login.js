const API = "/api";

function showTab(tab) {
    const isLogin = tab === "login";
    document.getElementById("loginForm").hidden = !isLogin;
    document.getElementById("registerForm").hidden = isLogin;
    document.getElementById("tabLogin").classList.toggle("active", isLogin);
    document.getElementById("tabRegister").classList.toggle("active", !isLogin);
    setMessage("");
}

function setMessage(text) {
    document.getElementById("authMessage").textContent = text;
}

async function sendAuth(path, body) {
    try {
        const res = await fetch(API + "/auth/" + path, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        const data = await res.json();
        if (!res.ok) return setMessage(data.error || "Xatolik");

        localStorage.setItem("token", data.token);
        window.location.href = "index.html";
    } catch {
        setMessage("Serverga ulanib bo'lmadi");
    }
}

function login() {
    sendAuth("login", {
        email: document.getElementById("loginEmail").value.trim(),
        password: document.getElementById("loginPassword").value
    });
}

function register() {
    sendAuth("register", {
        name: document.getElementById("regName").value.trim(),
        email: document.getElementById("regEmail").value.trim(),
        password: document.getElementById("regPassword").value,
        role: document.getElementById("regRole").value
    });
}