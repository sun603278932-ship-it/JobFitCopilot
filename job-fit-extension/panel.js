const statusEl = document.getElementById("status");

function showStatus(message) {
  statusEl.innerText = message;
  statusEl.classList.remove("hidden");
}

function hideStatus() {
  statusEl.classList.add("hidden");
}

function render(result) {
  // Fit level & score
  const fitLevelEl = document.getElementById("fitLevel");
  const fitScoreEl = document.getElementById("fitScore");

  fitLevelEl.innerText = result.fit_level || "—";
  fitScoreEl.innerText = result.overall_fit_score
    ? `${result.overall_fit_score}%`
    : "—";

  // Style badges
  fitLevelEl.className = ""; // reset
  if (result.fit_level === "High") fitLevelEl.classList.add("fit-high");
  if (result.fit_level === "Medium") fitLevelEl.classList.add("fit-medium");
  if (result.fit_level === "Low") fitLevelEl.classList.add("fit-low");

  // Skills
  const matched = document.getElementById("matched");
  const missing = document.getElementById("missing");
  matched.innerHTML = "";
  missing.innerHTML = "";

  result.matched_skills?.forEach(s => {
    matched.innerHTML += `<li>${s}</li>`;
  });

  result.missing_skills?.forEach(s => {
    missing.innerHTML += `<li>${s}</li>`;
  });

  // Red flags — replace emoji with ⚠️ Unicode-safe fallback
  const flags = document.getElementById("flags");
  flags.innerHTML = "";
  result.red_flags?.forEach(f => {
    flags.innerHTML += `<div class="flag">${f}</div>`;
  });

  // AI summary
  document.getElementById("summaryText").innerText = result.summary || "";
}

// Helper: Send message with retry logic
function sendMessageWithRetry(tabId, message, maxRetries = 3) {
  return new Promise((resolve, reject) => {
    let retries = 0;

    const attempt = () => {
      chrome.tabs.sendMessage(tabId, message, (res) => {
        if (chrome.runtime.lastError) {
          if (retries < maxRetries) {
            retries++;
            console.log(`Retry ${retries}/${maxRetries}: ${chrome.runtime.lastError.message}`);
            setTimeout(attempt, 500); // Wait 500ms before retry
          } else {
            reject(chrome.runtime.lastError);
          }
        } else {
          resolve(res);
        }
      });
    };

    attempt();
  });
}

// Get current job description from content script
function analyzeCurrentJob() {
  showStatus("Waiting for job analysis...");
  console.log("Analyzing current job...");

  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    const tab = tabs[0];
    console.log("Current tab URL:", tab.url);
    if (!tab.url.includes("/jobs/")) return;
    console.log("Requesting job description from content script...");

    sendMessageWithRetry(tab.id, { type: "GET_JOB_DESCRIPTION" })
      .then(res => {
        if (!res?.jobDescription) return;

        chrome.runtime.sendMessage(
          {
            type: "ANALYZE_JOB",
            jobDescription: res.jobDescription
          },
          r => {
            render(r.result);
            hideStatus();
          }
        );
      })
      .catch(err => {
        console.error("Failed to get job description:", err);
        showStatus("Content script not ready. Please refresh the page and try again.");
      });
  });
}

analyzeCurrentJob();

// Add click listener for re-analyze button
document.getElementById("reanalyzeBtn").addEventListener("click", analyzeCurrentJob);
