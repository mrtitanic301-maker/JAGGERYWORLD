
const WHATSAPP_NUMBER = "917455847378";
const DELIVERY_CHARGE = 7;
const PRICE_PER_KG = 74;

// SUPABASE CONFIGURATION
const SUPABASE_URL = "https://bnemfejgihjiaezcplcp.supabase.co";
const SUPABASE_KEY = "sb_publishable_uYpeHoRgfWPjswRc344Nog_EFkR9iXw";

// WEIGHT OPTIONS: 1 KG TO 100 KG
const weights = Array.from({ length: 100 }, (_, index) => {
  const kg = index + 1;
  return { label: `${kg} KG`, kg };
});

// PRODUCTS
const products = [
  {
    id: 1,
    name: "Masale Wala Gud",
    category: "SPECIAL GUD",
    description: "Traditional jaggery selection with a rich appearance.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/%281%29_Jaggery_Gud_Punjab_India.jpg/960px-%281%29_Jaggery_Gud_Punjab_India.jpg"
  },
  {
    id: 2,
    name: "Pure Gud",
    category: "TRADITIONAL GUD",
    description: "Traditional jaggery blocks for everyday use.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Jaggery_cubes.jpg/960px-Jaggery_cubes.jpg"
  },
  {
    id: 3,
    name: "Pure Shakkar",
    category: "TRADITIONAL SHAKKAR",
    description: "Traditional brown sugar crystals.",
    image: "https://images.pexels.com/photos/4439074/pexels-photo-4439074.jpeg?cs=srgb&dl=pexels-laryssa-suaid-798122-4439074.jpg&fm=jpg"
  }
];

let cart = [];
let customerLocation = null;

// HTML ELEMENTS
const productGrid = document.getElementById("productGrid");
const cartItems = document.getElementById("cartItems");

// MONEY FORMAT
function money(amount) {
  return "₹" + amount.toLocaleString("en-IN", {
    maximumFractionDigits: 2
  });
}

// RENDER PRODUCTS
function renderProducts() {
  productGrid.innerHTML = products.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}"
          loading="lazy"
          onerror="this.onerror=null; this.style.display='none';">
        <span class="product-label">${product.category}</span>
      </div>

      <div class="product-info">
        <h3>${product.name}</h3>
        <p class="product-description">${product.description}</p>

        <div class="product-price">
          ${money(PRICE_PER_KG)} <small>/ KG</small>
        </div>

        <label class="weight-label" for="weight-${product.id}">
          SELECT WEIGHT
        </label>

        <select class="weight-select" id="weight-${product.id}">
          ${weights.map(weight => `
            <option value="${weight.kg}">
              ${weight.label} — ${money(PRICE_PER_KG * weight.kg)}
            </option>
          `).join("")}
        </select>

        <button class="add-button" onclick="addToCart(${product.id})">
          + ADD TO CART
        </button>
      </div>
    </article>
  `).join("");
}

// ADD TO CART
function addToCart(productId) {
  const product = products.find(item => item.id === productId);

  if (!product) return;

  const weightSelect = document.getElementById(`weight-${productId}`);
  const selectedKg = Number(weightSelect.value);

  const existingItem = cart.find(item =>
    item.id === productId && item.kg === selectedKg
  );

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      kg: selectedKg,
      price: PRICE_PER_KG * selectedKg,
      quantity: 1
    });
  }

  renderCart();

  document.getElementById("cart").scrollIntoView({
    behavior: "smooth"
  });
}

// CHANGE QUANTITY
function changeQuantity(index, amount) {
  if (!cart[index]) return;

  cart[index].quantity += amount;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  renderCart();
}

// REMOVE ITEM
function removeItem(index) {
  if (!cart[index]) return;

  cart.splice(index, 1);
  renderCart();
}

// GET SUBTOTAL
function getSubtotal() {
  return cart.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);
}

// RENDER CART
function renderCart() {
  const count = cart.reduce((sum, item) => {
    return sum + item.quantity;
  }, 0);

  document.getElementById("cartCount").textContent = count;

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        Your cart is waiting for something sweet.
      </div>
    `;
  } else {
    cartItems.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <div>
          <h4>${item.name}</h4>
          <p>${item.kg} KG × ${item.quantity} pack(s)</p>
          <p>${money(item.price)} per pack</p>
        </div>

        <div class="cart-item-right">
          <strong>${money(item.price * item.quantity)}</strong>

          <div>
            <button class="remove-button"
              onclick="changeQuantity(${index}, -1)">−</button>

            <strong>${item.quantity}</strong>

            <button class="remove-button"
              onclick="changeQuantity(${index}, 1)">+</button>
          </div>

          <button class="remove-button"
            onclick="removeItem(${index})">Remove</button>
        </div>
      </div>
    `).join("");
  }

  const subtotal = getSubtotal();
  const total = subtotal + (cart.length > 0 ? DELIVERY_CHARGE : 0);

  document.getElementById("subtotal").textContent = money(subtotal);
  document.getElementById("total").textContent = money(total);
}

// CUSTOMER LOCATION
document.getElementById("locationBtn").addEventListener("click", () => {
  const status = document.getElementById("locationStatus");

  if (!navigator.geolocation) {
    status.textContent =
      "Location sharing is not supported by this browser.";
    return;
  }

  status.textContent = "Requesting location permission...";

  navigator.geolocation.getCurrentPosition(
    position => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      customerLocation =
        `https://www.google.com/maps?q=${latitude},${longitude}`;

      status.textContent = "Location added successfully.";

      document.getElementById("locationBtn").textContent =
        "✓ Location Added";
    },
    () => {
      status.textContent =
        "Location not shared. Please enter your address manually.";
    },
    {
      enableHighAccuracy: true,
      timeout: 10000
    }
  );
});

// WHATSAPP ORDER
document.getElementById("orderForm").addEventListener("submit", event => {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Please add at least one product to your cart.");
    return;
  }

  if (!/^91\d{10}$/.test(WHATSAPP_NUMBER)) {
    alert("Please enter your correct WhatsApp number in script.js.");
    return;
  }

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const pincode = document.getElementById("pincode").value.trim();
  const address = document.getElementById("address").value.trim();
  const city = document.getElementById("city").value.trim();
  const landmark = document.getElementById("landmark").value.trim();

  if (!/^\d{10}$/.test(phone)) {
    alert("Please enter a valid 10-digit mobile number.");
    return;
  }

  if (!/^\d{6}$/.test(pincode)) {
    alert("Please enter a valid 6-digit PIN code.");
    return;
  }

  const subtotal = getSubtotal();
  const total = subtotal + DELIVERY_CHARGE;

  let message = `*NEW ORDER - JAGGERYWORLD*\n`;
  message += `Sweetness You Can Trust.\n\n`;
  message += `*CUSTOMER DETAILS*\n`;
  message += `Name: ${name}\n`;
  message += `Mobile: ${phone}\n`;
  message += `Address: ${address}\n`;
  message += `City/Village: ${city}\n`;
  message += `PIN Code: ${pincode}\n`;

  if (landmark) {
    message += `Landmark: ${landmark}\n`;
  }

  if (customerLocation) {
    message += `Google Maps Location: ${customerLocation}\n`;
  }

  message += `\n*ORDER DETAILS*\n`;

  cart.forEach((item, index) => {
    message += `${index + 1}. ${item.name}\n`;
    message += `Weight: ${item.kg} KG\n`;
    message += `Packs: ${item.quantity}\n`;
    message += `Amount: ${money(item.price * item.quantity)}\n\n`;
  });

  message += `Subtotal: ${money(subtotal)}\n`;
  message += `Delivery + Packaging: ${money(DELIVERY_CHARGE)}\n`;
  message += `*TOTAL: ${money(total)}*\n\n`;
  message += `Payment: Cash on Delivery\n`;
  message += `Please confirm my order.`;

  const whatsappURL =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  window.open(whatsappURL, "_blank");
});

// ======================================
// JAGGERYWORLD CUSTOMER REVIEWS SYSTEM
// ======================================

const reviewsList = document.getElementById("reviewsList");
const reviewsSummary = document.getElementById("reviewsSummary");
const reviewForm = document.getElementById("reviewForm");
const reviewStatus = document.getElementById("reviewStatus");
const reviewRatingInput = document.getElementById("reviewRating");
const starButtons = document.querySelectorAll("#starPicker button");

// SUPABASE HEADERS
function supabaseHeaders(extra = {}) {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    ...extra
  };
}

// SAFE REVIEW TEXT
function addReviewText(parent, className, text) {
  const element = document.createElement("div");
  element.className = className;
  element.textContent = text;
  parent.appendChild(element);
}

// RENDER REVIEWS + HEADER AVERAGE RATING
function renderReviews(reviews) {
  reviewsList.replaceChildren();

  const headerRating = document.getElementById("headerRating");

  if (!reviews.length) {
    addReviewText(
      reviewsList,
      "review-message",
      "No approved reviews yet. Be the first to share your experience!"
    );

    reviewsSummary.textContent = "No ratings yet";

    if (headerRating) {
      headerRating.innerHTML = `
        <span class="header-rating-stars">☆☆☆☆☆</span>
        <span>No ratings yet</span>
      `;
    }

    return;
  }

  const validReviews = reviews.filter(review => {
    const rating = Number(review.rating);
    return Number.isInteger(rating) && rating >= 1 && rating <= 5;
  });

  if (!validReviews.length) {
    reviewsSummary.textContent = "No ratings yet";

    if (headerRating) {
      headerRating.innerHTML = `
        <span class="header-rating-stars">☆☆☆☆☆</span>
        <span>No ratings yet</span>
      `;
    }

    addReviewText(
      reviewsList,
      "review-message",
      "No valid approved reviews yet."
    );

    return;
  }

  const average =
    validReviews.reduce((sum, review) => {
      return sum + Number(review.rating);
    }, 0) / validReviews.length;

  const ratingText = average.toFixed(1);
  const reviewCount = validReviews.length;
  const roundedRating = Math.round(average);

  // REVIEWS SECTION SUMMARY
  reviewsSummary.textContent =
    `★ ${ratingText} out of 5 | ${reviewCount} approved review(s)`;

  // HEADER LIVE RATING
  if (headerRating) {
    headerRating.innerHTML = `
      <span class="header-rating-stars">
        ${"★".repeat(roundedRating)}${"☆".repeat(5 - roundedRating)}
      </span>
      <strong>${ratingText}/5</strong>
      <span>(${reviewCount} reviews)</span>
    `;
  }

  // INDIVIDUAL REVIEW CARDS
  validReviews.forEach(review => {
    const card = document.createElement("article");
    card.className = "review-card";

    const top = document.createElement("div");
    top.className = "review-card-top";

    const customerInfo = document.createElement("div");

    addReviewText(
      customerInfo,
      "review-customer",
      review.customer_name
    );

    addReviewText(
      customerInfo,
      "review-product",
      review.product_name
    );

    const stars = document.createElement("div");
    stars.className = "review-stars";

    const rating = Number(review.rating);

    stars.textContent =
      "★".repeat(rating) + "☆".repeat(5 - rating);

    stars.setAttribute(
      "aria-label",
      `${rating} out of 5 stars`
    );

    top.append(customerInfo, stars);
    card.appendChild(top);

    addReviewText(
      card,
      "review-comment",
      review.review_text
    );

    const date = new Date(review.created_at);

    if (!Number.isNaN(date.getTime())) {
      addReviewText(
        card,
        "review-date",
        date.toLocaleDateString("en-IN")
      );
    }

    reviewsList.appendChild(card);
  });
}

// LOAD APPROVED REVIEWS
async function loadReviews() {
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/customer_reviews?select=id,customer_name,product_name,rating,review_text,created_at&is_approved=eq.true&order=created_at.desc`,
      {
        method: "GET",
        headers: supabaseHeaders()
      }
    );

    if (!response.ok) {
      throw new Error("Could not load reviews.");
    }

    const reviews = await response.json();

    renderReviews(reviews);

  } catch (error) {
    reviewsSummary.textContent = "Reviews are temporarily unavailable.";

    reviewsList.replaceChildren();

    addReviewText(
      reviewsList,
      "review-message",
      "Unable to load reviews right now. Please try again later."
    );

    const headerRating = document.getElementById("headerRating");

    if (headerRating) {
      headerRating.innerHTML = `
        <span class="header-rating-stars">☆☆☆☆☆</span>
        <span>Rating unavailable</span>
      `;
    }

    console.error("Reviews loading error:", error);
  }
}

// STAR RATING PICKER
starButtons.forEach(button => {
  button.addEventListener("click", () => {
    const rating = Number(button.dataset.rating);

    reviewRatingInput.value = rating;

    starButtons.forEach(star => {
      star.classList.toggle(
        "active",
        Number(star.dataset.rating) <= rating
      );
    });
  });
});

// SUBMIT CUSTOMER REVIEW
reviewForm.addEventListener("submit", async event => {
  event.preventDefault();

  const customerName =
    document.getElementById("reviewName").value.trim();

  const productName =
    document.getElementById("reviewProduct").value;

  const rating = Number(reviewRatingInput.value);

  const reviewText =
    document.getElementById("reviewText").value.trim();

  if (!customerName || !productName || !reviewText) {
    reviewStatus.textContent =
      "Please complete all review fields.";
    return;
  }

  if (rating < 1 || rating > 5) {
    reviewStatus.textContent =
      "Please select a star rating.";
    return;
  }

  if (customerName.length > 60 || reviewText.length > 1000) {
    reviewStatus.textContent =
      "Please shorten your review.";
    return;
  }

  const submitButton =
    reviewForm.querySelector(".submit-review-button");

  submitButton.disabled = true;
  submitButton.textContent = "Submitting...";
  reviewStatus.textContent = "";

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/customer_reviews`,
      {
        method: "POST",

        headers: supabaseHeaders({
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        }),

        body: JSON.stringify({
          customer_name: customerName,
          product_name: productName,
          rating: rating,
          review_text: reviewText,
          is_approved: false
        })
      }
    );

    if (!response.ok) {
      const errorDetails = await response.text();

      console.error(
        "Supabase submission error:",
        errorDetails
      );

      throw new Error("Review could not be submitted.");
    }

    reviewForm.reset();

    reviewRatingInput.value = "0";

    starButtons.forEach(star => {
      star.classList.remove("active");
    });

    reviewStatus.textContent =
      "Thank you! Your review has been submitted and is waiting for approval.";

  } catch (error) {
    reviewStatus.textContent =
      "Sorry, review submission failed. Please try again.";

    console.error("Review submission error:", error);

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Submit Review";
  }
});

// ======================================
// INITIALIZE WEBSITE
// ======================================

renderProducts();
renderCart();
loadReviews();

// Refresh approved reviews every 60 seconds
setInterval(loadReviews, 60000);
