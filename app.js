// Customer Feedback Management System logic
// Handles dummy data, form validation, filtering, and dashboard metrics

const STORAGE_KEY = "cfms_feedback";

const defaultFeedback = [
  {
    productName: "Nova Headphones",
    productCategory: "Audio",
    rating: 5,
    comment: "Fantastic sound quality and super comfortable for long sessions."
  },
  {
    productName: "Echo Smartwatch",
    productCategory: "Wearables",
    rating: 4,
    comment: "Great features and battery life, but the band could be softer."
  },
  {
    productName: "Pulse Fitness Band",
    productCategory: "Fitness",
    rating: 3,
    comment: "Tracks steps well, but the app sync is sometimes slow."
  },
  {
    productName: "Aura Bluetooth Speaker",
    productCategory: "Smart Home",
    rating: 5,
    comment: "Bold design and powerful audio. Perfect for small rooms."
  }
];

// Initialize storage if empty
function ensureFeedbackData() {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultFeedback));
  }
}

function getFeedbackData() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveFeedbackData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Calculate average rating for a list of feedback
function calculateAverage(feedbackList) {
  if (feedbackList.length === 0) return 0;
  const total = feedbackList.reduce((sum, item) => sum + item.rating, 0);
  return total / feedbackList.length;
}

// Group feedback by product
function groupByProduct(feedbackList) {
  return feedbackList.reduce((acc, item) => {
    if (!acc[item.productName]) acc[item.productName] = [];
    acc[item.productName].push(item);
    return acc;
  }, {});
}

// Build average list for each product
function renderAverages(feedbackList) {
  const averageList = document.getElementById("averageList");
  if (!averageList) return;

  const grouped = groupByProduct(feedbackList);
  averageList.innerHTML = "";

  Object.keys(grouped).forEach((product) => {
    const avg = calculateAverage(grouped[product]).toFixed(1);
    const card = document.createElement("div");
    card.className = "avg-card";
    card.innerHTML = `
      <strong>${product}</strong>
      <div class="feedback-meta">
        <span class="rating-pill">${avg} ★</span>
        <span>${grouped[product].length} feedback entries</span>
      </div>
    `;
    averageList.appendChild(card);
  });
}

function renderFeedbackList(feedbackList) {
  const feedbackListEl = document.getElementById("feedbackList");
  if (!feedbackListEl) return;

  feedbackListEl.innerHTML = "";

  if (feedbackList.length === 0) {
    feedbackListEl.innerHTML = "<p>No feedback matches the selected filters.</p>";
    return;
  }

  feedbackList.forEach((item) => {
    const card = document.createElement("div");
    card.className = "feedback-card";
    card.innerHTML = `
      <h3>${item.productName}</h3>
      <div class="feedback-meta">
        <span>${item.productCategory}</span>
        <span class="rating-pill">${item.rating} ★</span>
      </div>
      <p>${item.comment}</p>
    `;
    feedbackListEl.appendChild(card);
  });
}

// Home page list of recent feedback
function renderHomeFeedbackList(feedbackList) {
  const homeList = document.getElementById("homeFeedbackList");
  if (!homeList) return;

  const latest = feedbackList.slice(0, 3);
  homeList.innerHTML = "";

  if (latest.length === 0) {
    homeList.innerHTML = "<p>No feedback yet. Be the first to submit!</p>";
    return;
  }

  latest.forEach((item) => {
    const card = document.createElement("div");
    card.className = "feedback-card";
    card.innerHTML = `
      <h3>${item.productName}</h3>
      <div class="feedback-meta">
        <span>${item.productCategory}</span>
        <span class="rating-pill">${item.rating} ★</span>
      </div>
      <p>${item.comment}</p>
    `;
    homeList.appendChild(card);
  });
}

function updateDashboard(feedbackList) {
  const totalEl = document.getElementById("totalFeedback");
  const overallEl = document.getElementById("overallAvg");
  const topProductEl = document.getElementById("topProduct");

  if (totalEl) totalEl.textContent = feedbackList.length;
  if (overallEl) overallEl.textContent = calculateAverage(feedbackList).toFixed(1);

  if (topProductEl) {
    const grouped = groupByProduct(feedbackList);
    let topProduct = "N/A";
    let topScore = 0;
    Object.keys(grouped).forEach((product) => {
      const avg = calculateAverage(grouped[product]);
      if (avg > topScore) {
        topScore = avg;
        topProduct = product;
      }
    });
    topProductEl.textContent = `${topProduct} (${topScore.toFixed(1)} ★)`;
  }
}

// Home page quick metrics
function updateHomeMetrics(feedbackList) {
  const totalEl = document.getElementById("homeTotal");
  const topEl = document.getElementById("homeTop");
  const avgEl = document.getElementById("homeAvg");

  if (!totalEl || !topEl || !avgEl) return;

  totalEl.textContent = feedbackList.length;
  avgEl.textContent = calculateAverage(feedbackList).toFixed(1);

  const grouped = groupByProduct(feedbackList);
  let topProduct = "N/A";
  let topScore = 0;
  Object.keys(grouped).forEach((product) => {
    const avg = calculateAverage(grouped[product]);
    if (avg > topScore) {
      topScore = avg;
      topProduct = product;
    }
  });
  topEl.textContent = `${topProduct} (${topScore.toFixed(1)} ★)`;
}

// Handle form submission and validation
function initForm() {
  const form = document.getElementById("feedbackForm");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const productName = document.getElementById("productName");
    const productCategory = document.getElementById("productCategory");
    const comment = document.getElementById("comment");
    const ratingInput = document.querySelector("input[name='rating']:checked");

    let isValid = true;

    if (!productName.value) {
      showError("productName", "Please select a product.");
      isValid = false;
    } else {
      showError("productName", "");
    }

    if (!productCategory.value) {
      showError("productCategory", "Please select a category.");
      isValid = false;
    } else {
      showError("productCategory", "");
    }

    if (!ratingInput) {
      showError("rating", "Please choose a rating.");
      isValid = false;
    } else {
      showError("rating", "");
    }

    if (!comment.value.trim()) {
      showError("comment", "Please write a short comment.");
      isValid = false;
    } else {
      showError("comment", "");
    }

    if (!isValid) return;

    const newFeedback = {
      productName: productName.value,
      productCategory: productCategory.value,
      rating: Number(ratingInput.value),
      comment: comment.value.trim()
    };

    const current = getFeedbackData();
    current.unshift(newFeedback);
    saveFeedbackData(current);

    form.reset();
    document.getElementById("successMessage").textContent = "Feedback submitted successfully!";
  });
}

function showError(field, message) {
  const errorEl = document.querySelector(`[data-error='${field}']`);
  if (errorEl) errorEl.textContent = message;
}

// Filtering logic on view page
function initFilters() {
  const categoryFilter = document.getElementById("filterCategory");
  const ratingFilter = document.getElementById("filterRating");
  if (!categoryFilter || !ratingFilter) return;

  const feedbackData = getFeedbackData();

  // Populate category options from data
  const categories = Array.from(new Set(feedbackData.map((item) => item.productCategory)));
  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categoryFilter.appendChild(option);
  });

  const applyFilters = () => {
    const categoryValue = categoryFilter.value;
    const ratingValue = ratingFilter.value;

    let filtered = [...feedbackData];

    if (categoryValue !== "all") {
      filtered = filtered.filter((item) => item.productCategory === categoryValue);
    }

    if (ratingValue !== "all") {
      const minRating = Number(ratingValue);
      filtered = filtered.filter((item) => item.rating >= minRating);
    }

    renderAverages(filtered);
    renderFeedbackList(filtered);
    updateDashboard(filtered);
  };

  categoryFilter.addEventListener("change", applyFilters);
  ratingFilter.addEventListener("change", applyFilters);

  // Initial render
  renderAverages(feedbackData);
  renderFeedbackList(feedbackData);
  updateDashboard(feedbackData);
}

function initPage() {
  ensureFeedbackData();
  const feedbackData = getFeedbackData();

  updateHomeMetrics(feedbackData);
  renderHomeFeedbackList(feedbackData);
  initForm();
  initFilters();
}

document.addEventListener("DOMContentLoaded", initPage);
