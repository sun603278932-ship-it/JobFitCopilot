chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.type === "ANALYZE_JOB" || req.type === "JOB_CHANGED") {
    fetch("http://localhost:8000/analyze-job", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        job_description: req.jobDescription
      })
    })
      .then(res => res.json())
      .then(data => sendResponse({ result: data }))
      .catch(err => sendResponse({ error: err.message }));

    return true; // async response
  }
});
