const helpButton = document.getElementById("helpButton");
const contactInput = document.getElementById("contactInput");
const saveButton = document.getElementById("saveContact");

const helpTab = document.getElementById("helpTab");
const settingsTab = document.getElementById("settingsTab");
const helpSection = document.getElementById("helpSection");
const settingsSection = document.getElementById("settingsSection");

const ding = document.getElementById("ding");
const confettiCanvas = document.getElementById("confettiCanvas");
const ctx = confettiCanvas.getContext("2d");

// Switch between tabs
helpTab.addEventListener("click", () => {
  helpTab.classList.add("active");
  settingsTab.classList.remove("active");
  helpSection.classList.remove("hidden");
  settingsSection.classList.add("hidden");
});

settingsTab.addEventListener("click", () => {
  settingsTab.classList.add("active");
  helpTab.classList.remove("active");
  settingsSection.classList.remove("hidden");
  helpSection.classList.add("hidden");
});

// Load saved contact on open
chrome.storage.local.get("contact", (data) => {
  if (data.contact) contactInput.value = data.contact;
});

// Save contact
saveButton.addEventListener("click", () => {
  const contact = contactInput.value.trim();
  if (contact) {
    chrome.storage.local.set({ contact }, () => {
      alert("Contact saved!");
    });
  } else {
    alert("Please enter an email or phone number.");
  }
});

// Confetti effect
function launchConfetti() {
  const confetti = [];
  for (let i = 0; i < 100; i++) {
    confetti.push({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height - confettiCanvas.height,
      r: Math.random() * 4 + 2,
      d: Math.random() * 2 + 1,
      color: `hsl(${Math.random() * 360}, 100%, 60%)`
    });
  }
  let animation = setInterval(() => {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confetti.forEach(c => {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI*2);
      ctx.fillStyle = c.color;
      ctx.fill();
      c.y += c.d;
      if (c.y > confettiCanvas.height) c.y = -10;
    });
  }, 16);
  setTimeout(() => clearInterval(animation), 1500);
}

// Help button action
helpButton.addEventListener("click", () => {
  confettiCanvas.width = 260;
  confettiCanvas.height = 200;

  chrome.storage.local.get("contact", (data) => {
    const contact = data.contact || contactInput.value.trim();
    if (!contact) {
      alert("Please save a contact first in Settings.");
      return;
    }

    const message = "I'm feeling overwhelmed and need help right now.";

    // Play sound + confetti
    ding.play();
    launchConfetti();

    if (contact.includes("@")) {
      const subject = encodeURIComponent("I Need Help");
      const body = encodeURIComponent(message);
      const mailtoLink = `mailto:${contact}?subject=${subject}&body=${body}`;
      window.open(mailtoLink, "_blank");
    } else {
      const smsLink = `sms:${contact}?body=${encodeURIComponent(message)}`;
      window.open(smsLink, "_blank");
    }
  });
});
