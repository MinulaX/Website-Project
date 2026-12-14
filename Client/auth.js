const code = localStorage.getItem("code");
if (!code || code !== "54321") {
  window.location.href = "/";
}
