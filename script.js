let chunks = [];
let recorder;
let audioBlob;

const recordBtn = document.getElementById("recordBtn");
const sendBtn = document.getElementById("sendBtn");
const status = document.getElementById("status");

recordBtn.onclick = async () => {
  if (!recorder || recorder.state === "inactive") {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recorder = new MediaRecorder(stream);
    chunks = [];

    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = () => {
      audioBlob = new Blob(chunks, { type: "audio/webm" });
      status.textContent = "Recording finished!";
      sendBtn.disabled = false;
    };

    recorder.start();
    status.textContent = "Recording... click again to stop.";
  } else {
    recorder.stop();
  }
};

sendBtn.onclick = async () => {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  if (!audioBlob || !name || !email) {
    alert("Please fill in your info and record a message first.");
    return;
  }

  const formData = new FormData();
  formData.append("audio", audioBlob, "voice.webm");
  formData.append("name", name);
  formData.append("email", email);

  const res = await fetch("/upload", { method: "POST", body: formData });
  const data = await res.json();

  status.textContent = "🦋 Message sent! Come back later to hear my reply.";
  sendBtn.disabled = true;
};

// --- Check for replies ---
document.getElementById("checkBtn").onclick = async () => {
  const email = document.getElementById("email").value;
  if (!email) return alert("Enter your email first!");
  const res = await fetch(`/check-reply?email=${email}`);
  const data = await res.json();

  const replySection = document.getElementById("replySection");
  replySection.innerHTML = "";

  if (data.length === 0) {
    replySection.textContent = "No replies yet 🦋";
  } else {
    data.forEach(msg => {
      const div = document.createElement("div");
      div.innerHTML = `
        <p>Reply to your message from ${new Date(msg.date).toLocaleString()}:</p>
        <audio controls src="/uploads/replies/${msg.replyFile}"></audio>
        <hr>
      `;
      replySection.appendChild(div);
    });
  }
};
