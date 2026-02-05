console.log("Job Fit Extension: Content script loaded");
let lastJobText = "";

// Send to background when popup opens
chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  console.log("Content script received message:", req);
  if (req.type === "GET_JOB_DESCRIPTION") {
    extractJobDescription().then(text => {
      sendResponse({ jobDescription: text });
    });
    return true; // Keep the message channel open for async response
  }
});

async function extractJobDescription() {
  try {
    console.log("Extracting job description...");
    // LinkedIn job description container
    const el = await waitForPageLoads(
      "#job-details, .jobs-description__container",
      5000
    );

    return el ? el.innerText.trim() : null;
  } catch (err) {
    console.warn("Job description not found:", err.message);
    return null;
  }
}

/**
 * Wait for a DOM element matching a selector.
 * Resolves when the element exists in the DOM, or times out after maxTime ms.
 */
function waitForPageLoads(selector, maxTime = 5000) {
  console.log(`Waiting for element: ${selector}`);
  return new Promise((resolve, reject) => {
    const el = document.querySelector(selector);
    if (el) {
      resolve(el);
      return;
    }

    const observer = new MutationObserver(() => {
      const el = document.querySelector(selector);
      if (el) {
        resolve(el);
        observer.disconnect();
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    // Timeout
    setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Element ${selector} not found after ${maxTime}ms`));
    }, maxTime);
  });
}