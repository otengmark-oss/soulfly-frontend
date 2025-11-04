let chunks = [];
let recorder;
let currentMsgId = null;

const loginBtn = document.getElementById("loginBtn");
const messagesDiv = document.getElementById("messagesDiv");
const msgList = document.getElementById("msgList");

loginBtn.onclick = async () => {
  const email = document.getElementById("adminEmail").value;
  const password = document.getElementById("adminPass").value;

  const res = await fetch("/admin-login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  if (res.ok) {
    document.getElementById("loginDiv").style.display = "none";
    messagesDiv.style.display = "block";
    loadMessages();
  } else {
    alert("Invalid credentials");
  }
};

async function loadMessages() {
  const res = await fetch("/messages");
  const data = await res.json();

  msgList.innerHTML = "";
  data.forEach(msg => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${msg.name}</strong> (${msg.email})<br>
      <audio controls src="/uploads/user/${msg.file}"></audio><br>
      ${
        msg.replyFile
          ? `<p>Reply sent:</p><audio controls src="/uploads/replies/${msg.replyFile}"></audio>`
          : `<button onclick="startReply(${msg.id})">🎙️ Reply</button>`
      }
      <hr>
    `;
    msgList.appendChild(li);
  });
}

window.startReply = async function (id) {
  currentMsgId = id;
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  recorder = new MediaRecorder(stream);
  chunks = [];

  recorder.ondataavailable = e => chunks.push(e.data);
  recorder.onstop = async () => {
    const blob = new Blob(chunks, { type: "audio/webm" });
    const formData = new FormData();
    formData.append("reply", blob, "reply.webm");

    await fetch(`/reply/${currentMsgId}`, {
      method: "POST",
      body: formData
    });

    alert("🦋 Reply sent!");
    loadMessages();
  };

  recorder.start();
  alert("Recording reply... click OK to stop.");
  setTimeout(() => recorder.stop(), 5000); // stop after 5 seconds
};
