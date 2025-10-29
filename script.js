document.addEventListener("DOMContentLoaded", () => {
  const videoContainer = document.getElementById("videoContainer");
  const categoryTitle = document.getElementById("categoryTitle");
  const topicCarousel = document.getElementById("topicCarousel");
  const background = document.getElementById("background");

  // --- BACKGROUND PARTICLES ---
  for (let i = 0; i < 25; i++) {
    const particle = document.createElement("div");
    particle.classList.add("particle");
    const size = Math.random() * 8 + 4;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDuration = `${5 + Math.random() * 8}s`;
    background.appendChild(particle);
  }

  // --- TOPICS ---
  const topics = [
    "Market Bubbles, Crashes & Investor Psychology",
    "Inflation, Interest Rates & Monetary Policy",
    "Machine Learning, AI & Quantitative Forecasting",
    "Economic Indicators, GDP & Market Correlations",
    "Investment Strategies, Portfolios & Risk Management",
    "Behavioural Finance & Market Psychology",
    "India-Focused Economy & Policy",
    "Global Economics & Debt Systems"
  ];

  let videos = [];

  // --- SHOW BUTTONS IMMEDIATELY ---
  topics.forEach(topic => {
    const btn = document.createElement("button");
    btn.className = "topic-btn";
    btn.textContent = topic.split(",")[0];
    btn.addEventListener("click", () => loadVideos(topic));
    topicCarousel.appendChild(btn);
  });

  // --- LOAD VIDEOS.JSON ---
  fetch("videos.json")
    .then(res => {
      if (!res.ok) throw new Error("Network error while loading videos.json");
      return res.json();
    })
    .then(data => {
      videos = data;
      console.log("✅ Videos loaded successfully:", videos.length);
      console.log("📂 Categories found:", [...new Set(videos.map(v => v.category))]);
    })
    .catch(err => {
      console.error("❌ Error loading videos.json:", err);
      alert("⚠️ Could not load videos.json. Check file location and name.");
    });

  // --- LOAD VIDEOS BY TOPIC ---
function loadVideos(topic) {
  categoryTitle.textContent = topic;
  videoContainer.innerHTML = "";

  if (!videos || videos.length === 0) {
    videoContainer.innerHTML = `
      <p style='text-align:center;color:#ccc;'>
        ⚠️ Videos are still loading. Please wait a few seconds and try again.
      </p>`;
    console.warn("⚠️ videos.json not yet loaded or empty");
    return;
  }

  // 🔍 Fuzzy matching for category names (case-insensitive and punctuation-free)
  const normalize = str =>
    str.toLowerCase().replace(/[^a-z0-9]/g, "");

  const topicNormalized = normalize(topic);
  const filtered = videos.filter(v =>
    v.category && normalize(v.category).includes(topicNormalized)
  );

  console.log(`🎥 Found ${filtered.length} videos for topic: ${topic}`);
  console.log("🗂 All categories in JSON:", [...new Set(videos.map(v => v.category))]);

  if (filtered.length === 0) {
    videoContainer.innerHTML = `
      <p style='text-align:center;color:#ccc;'>
        No videos found for <b>${topic}</b>.<br>
        Check if your category name matches your JSON file.
      </p>`;
    return;
  }

  // --- Render video cards ---
  filtered.forEach((video, index) => {
    const card = document.createElement("div");
    card.className = "video-card";
    card.style.animationDelay = `${index * 0.1}s`;

    card.innerHTML = `
      <img src="${video.thumbnail}" alt="${video.title}">
      <div class="video-title">${video.title}</div>
      <a href="${video.url}" target="_blank">▶ Watch on YouTube</a>

      <div class="dropdown">
        <button>🧾 Summary</button>
        <div class="dropdown-content">${video.summary}</div>
      </div>

      <div class="dropdown">
        <button>📍 Key Points</button>
        <div class="dropdown-content">
          ${video.keyPoints.map(p => `<li>${p}</li>`).join("")}
        </div>
      </div>

      <div class="dropdown">
        <button>📚 Key References</button>
        <div class="dropdown-content">
          ${
            video.keyReferences
              ? video.keyReferences.map(r => `<li>${r}</li>`).join("")
              : "<i>No references listed</i>"
          }
        </div>
      </div>

      <div class="dropdown">
        <button>📜 Transcript</button>
        <div class="dropdown-content transcript">Loading transcript...</div>
      </div>
    `;

    const transcriptBtn = card.querySelectorAll(".dropdown button")[3];
    const transcriptDiv = card.querySelector(".transcript");

    if (transcriptBtn && transcriptDiv) {
      transcriptBtn.addEventListener("click", () => {
        if (transcriptDiv.textContent === "Loading transcript...") {
          fetch(video.transcriptFile)
            .then(res => res.text())
            .then(data => (transcriptDiv.textContent = data))
            .catch(() => (transcriptDiv.textContent = "Transcript not found."));
        }
      });
    }

    card.querySelectorAll(".dropdown button").forEach(button => {
      button.addEventListener("click", () => {
        const content = button.nextElementSibling;
        content.style.display =
          content.style.display === "block" ? "none" : "block";
      });
    });

    videoContainer.appendChild(card);
    setTimeout(() => card.classList.add("visible"), 100 * index);
  });
}
});