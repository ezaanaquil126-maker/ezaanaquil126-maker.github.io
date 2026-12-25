const button = document.getElementById("copyBtn"), mail = document.getElementById("mail");
button.onclick = async () => {
  try { await navigator.clipboard.writeText(mail.textContent); button.textContent = "Copied"; }
  catch { getSelection().selectAllChildren(mail); button.textContent = "Selected, now copy"; }
};
