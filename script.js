
const WHATSAPP_NUMBER = "917455847378"; // Apna WhatsApp number yahan daalna
const DELIVERY_CHARGE = 20;
const PRICE_PER_KG = 280;

// 1 KG se 100 KG tak automatic weight options
const weights = Array.from({ length: 100 }, (_, index) => {
  const kg = index + 1;
  return {
    label: `${kg} KG`,
    kg: kg
  };
});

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

const productGrid = document.getElementById("productGrid");
const cartItems = document.getElementById("cartItems");

function money(amount) {
  return "₹" + amount.toLocaleString("en-IN", {
    maximumFractionDigits: 2
  });
}

function renderProducts() {
  productGrid.innerHTML = products.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
          onerror="this.onerror=null; this.style.display='none';"
        >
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

function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  const selectedKg = Number(
    document.getElementById(`weight-${productId}`).value
  );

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

function changeQuantity(index, amount) {
  cart[index].quantity += amount;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  renderCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  renderCart();
}

function getSubtotal() {
  return cart.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);
}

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
            <button class="remove-button" onclick="changeQuantity(${index}, -1)">−</button>
            <strong>${item.quantity}</strong>
            <button class="remove-button" onclick="changeQuantity(${index}, 1)">+</button>
          </div>

          <button class="remove-button" onclick="removeItem(${index})">
            Remove
          </button>
        </div>
      </div>
    `).join("");
  }

  const subtotal = getSubtotal();
  const total = subtotal + (cart.length > 0 ? DELIVERY_CHARGE : 0);

  document.getElementById("subtotal").textContent = money(subtotal);
  document.getElementById("total").textContent = money(total);
}

// Customer location
document.getElementById("locationBtn").addEventListener("click", () => {
  const status = document.getElementById("locationStatus");

  if (!navigator.geolocation) {
    status.textContent = "Location sharing is not supported by this browser.";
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

// WhatsApp order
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

renderProducts();
renderCart();
