//
// const loginURL = "http://localhost:3000/login";
const loginURL = "https://todoapp-kpvc.onrender.com/login";

document.getElementById("loginForm").addEventListener("submit", login);

async function login(e) {
  e.preventDefault();
  const btn = document.getElementById("loginBtn");
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  btn.disabled = true;
  btn.textContent = "Logging in...";
  try {
    const creds = { username, password };
    const submit = await fetch(loginURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(creds),
    });
    if (submit.status === 401) {
      alert("Username or Password Incorrect - Please try again");
      return;
    } else if (!submit.ok) {
      alert("error trying to login");
      return;
    }
    const data = await submit.json();
    localStorage.setItem("code", data.code);
    window.location.href = data.message;
  } catch (error) {
    console.log(error);
  } finally {
    btn.disabled = false;
    btn.textContent = "Login";
  }
}
