
// ==========================================
// SHAHULHAMEEDSHOPPING - E-COMMERCE APPLICATION
// AWS LAMBDA + API GATEWAY
// 16 ELECTRONICS + 16 VEGETABLES
// PRODUCT API + CART API + COGNITO JWT AUTH
// ==========================================


// 1. API CONFIGURATION

const API_URL =
    "https://vhcxg6e8kb.execute-api.us-east-2.amazonaws.com/products";

const CART_API_URL =
    "https://untsxm0fs3.execute-api.us-east-2.amazonaws.com/cart";


// 2. PRODUCT DATA

let products = [];


// 3. APPLICATION STATE

let cart = [];
let wishlist = [];

let activeCategory = "all";
let searchQuery = "";


// 4. HTML ELEMENTS

const productList = document.getElementById("productList");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

const cartOverlay = document.getElementById("cartOverlay");
const emptyMessage = document.getElementById("emptyMessage");


// 5. LOGIN PROTECTION

async function requireCustomerLogin() {

    try {

        if (!window.ShahulAuth) {
            alert("Authentication system is unavailable. Please refresh the page.");
            return false;
        }

        const customer = await window.ShahulAuth.getLoggedInCustomer();

        if (!customer) {

            alert("Please login before using your shopping cart.");

            window.location.href = "login.html";

            return false;

        }

        return true;

    } catch (error) {

        console.error("Login verification error:", error);

        alert("Please login to continue.");

        window.location.href = "login.html";

        return false;

    }

}


// Check login without redirecting during application startup.

async function isCustomerAuthenticated() {

    try {

        if (!window.ShahulAuth) {
            return false;
        }

        const customer = await window.ShahulAuth.getLoggedInCustomer();

        return Boolean(customer);

    } catch (error) {

        console.error("Authentication check failed:", error);

        return false;

    }

}


// 6. FORMAT PRICE

function formatPrice(price) {

    return new Intl.NumberFormat("en-IN").format(price);

}


// 7. PRODUCT IMAGE DATABASE

const productImages = {

    // SMARTPHONES

    "smartphone":
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600",

    "iphone 16 pro":
        "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600",

    "samsung galaxy s25":
        "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600",

    "oneplus 13":
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600",


    // LAPTOPS

    "laptop":
        "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600",

    "macbook air m3":
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600",

    "dell inspiron laptop":
        "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600",

    "hp pavilion laptop":
        "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600",


    // HEADPHONES

    "headphones":
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",

    "sony wireless headphones":
        "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600",

    "premium bluetooth headset":
        "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600",


    // WATCHES

    "smart watch":
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",

    "apple smart watch":
        "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600",


    // ACCESSORIES

    "wireless earbuds":
        "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600",

    "bluetooth speaker":
        "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600",

    "usb-c charger":
        "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600",


    // VEGETABLES

    "tomato":
        "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600",

    "potato":
        "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600",

    "onion":
        "https://images.unsplash.com/photo-1508747703725-719777637510?w=600",

    "carrot":
        "https://images.unsplash.com/photo-1445282768818-728615cc910a?w=600",

    "cabbage":
        "https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=600",

    "cauliflower":
        "https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=600",

    "spinach":
        "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600",

    "brinjal":
        "https://images.unsplash.com/photo-1651582389221-1a8c2f2f2b3b?w=600",

    "beans":
        "https://images.unsplash.com/photo-1567375698348-5d9d5ae99de0?w=600",

    "green chilli":
        "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=600",

    "cucumber":
        "https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=600",

    "capsicum":
        "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600",

    "beetroot":
        "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=600",

    "radish":
        "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=600",

    "okra":
        "https://images.unsplash.com/photo-1628773822503-930a7eaecf80?w=600",

    "broccoli":
        "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=600"

};


// 8. GET PRODUCT IMAGE

function getProductImage(productName) {

    const name = String(productName).toLowerCase().trim();

    return productImages[name] || "";

}


// 9. NORMALIZE LAMBDA PRODUCT DATA

function normalizeProduct(product) {

    const name = String(product.name || "Product");

    let category = String(product.category || "accessories")
        .toLowerCase();

    const lowerName = name.toLowerCase();

    if (
        lowerName.includes("headphone") ||
        lowerName.includes("headset") ||
        lowerName.includes("earbud")
    ) {

        category =
            lowerName.includes("earbud")
                ? "accessories"
                : "headphones";

    } else if (
        lowerName.includes("smartphone") ||
        lowerName.includes("iphone") ||
        lowerName.includes("samsung") ||
        lowerName.includes("oneplus")
    ) {

        category = "smartphones";

    } else if (
        lowerName.includes("laptop") ||
        lowerName.includes("macbook")
    ) {

        category = "laptops";

    } else if (lowerName.includes("watch")) {

        category = "accessories";

    } else if (category.includes("vegetable")) {

        category = "vegetables";

    }

    const price = Number(product.price) || 0;

    const oldPrice = Number(product.oldPrice) || price;

    return {

        id: Number(product.id),
        name: name,
        category: category,
        price: price,
        oldPrice: oldPrice,
        rating: Number(product.rating) || 4.5,
        badge: product.badge || "POPULAR",
        unit: product.unit || "",
        image: product.image || getProductImage(name)

    };

}


// 10. FETCH PRODUCTS FROM AWS LAMBDA

async function loadProducts() {

    productList.innerHTML = "<p>Loading products from AWS...</p>";

    try {

        const response = await fetch(API_URL, {
            method: "GET"
        });

        if (!response.ok) {
            throw new Error("Product API failed: " + response.status);
        }

        const apiProducts = await response.json();

        if (!Array.isArray(apiProducts)) {
            throw new Error("Invalid product data received");
        }

        products = apiProducts.map(normalizeProduct);

        console.log("Products loaded from AWS Lambda:", products);
        console.log("Total products:", products.length);

        console.log(
            "Electronics:",
            products.filter(p => p.category !== "vegetables").length
        );

        console.log(
            "Vegetables:",
            products.filter(p => p.category === "vegetables").length
        );

        applyFilters();

    } catch (error) {

        console.error("Product API Error:", error);

        productList.innerHTML = `
            <p class="api-error">
                Unable to load products.
                Please check your API Gateway connection.
            </p>
        `;

        if (emptyMessage) {
            emptyMessage.hidden = true;
        }

    }

}


// 11. SAFE HTML TEXT

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


// 12. CATEGORY DISPLAY NAME

function getCategoryName(category) {

    const categories = {
        smartphones: "Smartphones",
        laptops: "Laptops",
        headphones: "Headphones",
        accessories: "Accessories",
        vegetables: "Vegetables"
    };

    return categories[category] || category;

}


// 13. DISPLAY PRODUCTS

function displayProducts(productArray) {

    productList.innerHTML = "";

    if (productArray.length === 0) {

        if (emptyMessage) {
            emptyMessage.hidden = false;
        }

        return;

    }

    if (emptyMessage) {
        emptyMessage.hidden = true;
    }

    productArray.forEach(product => {

        const isWishlisted = wishlist.includes(product.id);

        const discount = product.oldPrice > product.price
            ? Math.round(
                ((product.oldPrice - product.price) /
                product.oldPrice) * 100
            )
            : 0;

        const priceUnit = product.unit
            ? "/" + escapeHTML(product.unit)
            : "";

        const productCard = document.createElement("article");

        productCard.className = "product-card";

        productCard.innerHTML = `

            <div class="product-image">

                <img
                    src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.name)}"
                    loading="lazy"
                >

                <span class="product-badge">
                    ${escapeHTML(product.badge)}
                </span>

                <button
                    class="wishlist-action ${isWishlisted ? "active" : ""}"
                    data-wishlist="${product.id}"
                    aria-label="Add ${escapeHTML(product.name)} to wishlist"
                >
                    ${isWishlisted ? "♥" : "♡"}
                </button>

            </div>

            <div class="product-info">

                <span class="product-category">
                    ${escapeHTML(getCategoryName(product.category))}
                </span>

                <h3>${escapeHTML(product.name)}</h3>

                <div class="product-rating">
                    ⭐ ${product.rating} / 5
                </div>

                <div class="product-price">

                    <span class="current-price">
                        ₹${formatPrice(product.price)}${priceUnit}
                    </span>

                    <span class="old-price">
                        ₹${formatPrice(product.oldPrice)}${priceUnit}
                    </span>

                </div>

                <p class="product-discount">
                    ${discount > 0 ? discount + "% OFF" : ""}
                </p>

                <button
                    class="add-cart-button"
                    data-add-cart="${product.id}"
                >
                    🛒 Add to Cart
                </button>

            </div>

        `;

        productList.appendChild(productCard);

    });

}


// 14. SEARCH PRODUCTS

function searchProducts() {

    const searchInput = document.getElementById("searchInput");

    searchQuery = searchInput.value.trim().toLowerCase();

    applyFilters();

}


// 15. FILTER AND SORT PRODUCTS

function applyFilters() {

    let filteredProducts = [...products];

    if (activeCategory !== "all") {

        filteredProducts = filteredProducts.filter(product =>
            product.category === activeCategory
        );

    }

    if (searchQuery) {

        filteredProducts = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(searchQuery) ||
            product.category.toLowerCase().includes(searchQuery)
        );

    }

    const sortValue = document.getElementById("sortProducts").value;

    if (sortValue === "low") {

        filteredProducts.sort((a, b) => a.price - b.price);

    } else if (sortValue === "high") {

        filteredProducts.sort((a, b) => b.price - a.price);

    } else if (sortValue === "rating") {

        filteredProducts.sort((a, b) => b.rating - a.rating);

    }

    displayProducts(filteredProducts);

}


// 16. ADD VEGETABLE FILTER BUTTON

function addVegetableFilter() {

    const existingButton = document.querySelector(
        '.filter-button[data-category="vegetables"]'
    );

    if (existingButton) return;

    const firstFilterButton = document.querySelector(".filter-button");

    if (!firstFilterButton) return;

    const filterContainer = firstFilterButton.parentElement;

    const vegetableButton = document.createElement("button");

    vegetableButton.className = "filter-button";
    vegetableButton.dataset.category = "vegetables";
    vegetableButton.textContent = "Vegetables";

    filterContainer.appendChild(vegetableButton);

}


// 17. CATEGORY FILTER EVENTS

document.addEventListener("click", event => {

    const button = event.target.closest(".filter-button");

    if (!button) return;

    document.querySelectorAll(".filter-button").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    activeCategory = button.dataset.category || "all";

    applyFilters();

});


// 18. CATEGORY CARDS

document.querySelectorAll(".category-card").forEach(button => {

    button.addEventListener("click", () => {

        activeCategory = button.dataset.category;

        searchQuery = "";

        document.getElementById("searchInput").value = "";

        document.querySelectorAll(".filter-button").forEach(btn => {

            btn.classList.toggle(
                "active",
                btn.dataset.category === activeCategory
            );

        });

        applyFilters();

        document.getElementById("products").scrollIntoView({
            behavior: "smooth"
        });

    });

});


// 19. SEARCH FORM EVENTS

document.getElementById("searchForm").addEventListener("submit", event => {

    event.preventDefault();

    searchProducts();

});

document.getElementById("searchInput").addEventListener("input", () => {

    searchProducts();

});


// 20. SORT PRODUCTS

document.getElementById("sortProducts").addEventListener("change", () => {

    applyFilters();

});


// ==========================================
// 21. AUTHENTICATED CART API FUNCTIONS
// ==========================================


// SEND COGNITO AUTHENTICATED REQUEST TO CART API

async function cartApiRequest(method, body = null) {

    if (!window.ShahulAuth ||
        typeof window.ShahulAuth.getAuthorizationToken !== "function") {

        throw new Error("Cognito authentication is unavailable. Please refresh the page.");

    }

    // Get a valid Cognito ID token.
    // The API Gateway authorizer audience is configured
    // with this Cognito App Client ID.

    const token = await window.ShahulAuth.getAuthorizationToken();

    const options = {

        method: method,

        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        }

    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(CART_API_URL, options);

    if (response.status === 401 || response.status === 403) {

        throw new Error(
            "Authentication failed. Please login again."
        );

    }

    if (!response.ok) {

        throw new Error(
            "Cart API request failed: " + response.status
        );

    }

    return await response.json();

}


// 22. LOAD CART FROM AWS

async function loadCartFromAPI() {

    const authenticated = await isCustomerAuthenticated();

    if (!authenticated) {

        cart = [];

        updateCart();

        return;

    }

    try {

        const result = await cartApiRequest("GET");

        if (!Array.isArray(result.cart)) {
            throw new Error("Invalid cart response from AWS");
        }

        cart = result.cart.map(item => {

            const product = products.find(
                p => p.id === Number(item.product_id)
            );

            return {

                ...(product || {}),

                id: Number(item.product_id),
                product_id: Number(item.product_id),
                name: item.name,
                price: Number(item.price),
                quantity: Number(item.quantity),

                image: product
                    ? product.image
                    : "",

                unit: product
                    ? product.unit
                    : ""

            };

        });

        updateCart();

        console.log("Cart loaded from AWS:", cart);

    } catch (error) {

        console.error("Load Cart Error:", error);

        alert(
            "Unable to retrieve cart from AWS. Please try again."
        );

    }

}


// 23. ADD PRODUCTS TO AWS CART

async function addToCart(productId) {

    const authenticated = await requireCustomerLogin();

    if (!authenticated) return;

    const product = products.find(
        item => item.id === productId
    );

    if (!product) return;

    try {

        await cartApiRequest("POST", {

            product_id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1

        });

        await loadCartFromAPI();

        console.log("Product added to AWS cart:", product.name);

        alert(product.name + " added to your cart!");

    } catch (error) {

        console.error("Add Cart Error:", error);

        alert(
            error.message.includes("Authentication failed")
                ? "Your login session is invalid. Please login again."
                : "Unable to add product to cart. Please try again."
        );

    }

}


// 24. INCREASE QUANTITY

async function increaseQuantity(productId) {

    const authenticated = await requireCustomerLogin();

    if (!authenticated) return;

    const item = cart.find(
        product => product.id === productId
    );

    if (!item) return;

    try {

        await cartApiRequest("POST", {

            product_id: item.product_id,
            name: item.name,
            price: item.price,
            quantity: 1

        });

        await loadCartFromAPI();

    } catch (error) {

        console.error("Increase Quantity Error:", error);

        alert("Unable to increase quantity: " + error.message);

    }

}


// 25. DECREASE QUANTITY

async function decreaseQuantity(productId) {

    const authenticated = await requireCustomerLogin();

    if (!authenticated) return;

    const item = cart.find(
        product => product.id === productId
    );

    if (!item) return;

    if (item.quantity <= 1) {

        await removeFromCart(productId);

        return;

    }

    try {

        await cartApiRequest("DELETE", {
            product_id: item.product_id
        });

        await cartApiRequest("POST", {

            product_id: item.product_id,
            name: item.name,
            price: item.price,
            quantity: item.quantity - 1

        });

        await loadCartFromAPI();

    } catch (error) {

        console.error("Decrease Quantity Error:", error);

        alert("Unable to decrease quantity: " + error.message);

    }

}


// 26. REMOVE PRODUCT FROM AWS CART

async function removeFromCart(productId) {

    const authenticated = await requireCustomerLogin();

    if (!authenticated) return;

    try {

        await cartApiRequest("DELETE", {

            product_id: productId

        });

        await loadCartFromAPI();

        console.log("Product removed from AWS cart:", productId);

    } catch (error) {

        console.error("Remove Cart Error:", error);

        alert("Unable to remove product from cart: " + error.message);

    }

}


// 27. UPDATE CART DISPLAY

function updateCart() {

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const totalPrice = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    cartCount.textContent = totalItems;

    cartTotal.textContent = formatPrice(totalPrice);

    if (cart.length === 0) {

        cartItems.innerHTML = "<p>Your cart is empty.</p>";

        return;

    }

    cartItems.innerHTML = "";

    cart.forEach(item => {

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        const priceUnit = item.unit
            ? "/" + escapeHTML(item.unit)
            : "";

        cartItem.innerHTML = `

            <img
                src="${escapeHTML(item.image)}"
                alt="${escapeHTML(item.name)}"
            >

            <div class="cart-item-info">

                <h4>${escapeHTML(item.name)}</h4>

                <p>₹${formatPrice(item.price)}${priceUnit}</p>

                <div class="quantity-controls">

                    <button data-decrease="${item.id}">−</button>

                    <span>${item.quantity}</span>

                    <button data-increase="${item.id}">+</button>

                    <button
                        class="remove-item"
                        data-remove="${item.id}"
                    >
                        Remove
                    </button>

                </div>

            </div>

        `;

        cartItems.appendChild(cartItem);

    });

}


// 28. CART BUTTON

async function showCart() {

    const authenticated = await requireCustomerLogin();

    if (!authenticated) return;

    await loadCartFromAPI();

    cartOverlay.hidden = false;

}


document.getElementById("cartButton").addEventListener(
    "click",
    showCart
);


document.getElementById("closeCartButton").addEventListener("click", () => {

    cartOverlay.hidden = true;

});


cartOverlay.addEventListener("click", event => {

    if (event.target === cartOverlay) {
        cartOverlay.hidden = true;
    }

});


// 29. CART ACTIONS AND WISHLIST EVENTS

document.addEventListener("click", event => {

    const addButton = event.target.closest("[data-add-cart]");

    const increaseButton = event.target.closest("[data-increase]");

    const decreaseButton = event.target.closest("[data-decrease]");

    const removeButton = event.target.closest("[data-remove]");

    const wishlistButton = event.target.closest("[data-wishlist]");

    if (addButton) {
        addToCart(Number(addButton.dataset.addCart));
    }

    if (increaseButton) {
        increaseQuantity(Number(increaseButton.dataset.increase));
    }

    if (decreaseButton) {
        decreaseQuantity(Number(decreaseButton.dataset.decrease));
    }

    if (removeButton) {
        removeFromCart(Number(removeButton.dataset.remove));
    }

    if (wishlistButton) {
        toggleWishlist(Number(wishlistButton.dataset.wishlist));
    }

});


// 30. WISHLIST

function toggleWishlist(productId) {

    if (wishlist.includes(productId)) {

        wishlist = wishlist.filter(id => id !== productId);

    } else {

        wishlist.push(productId);

    }

    displayProducts(getVisibleProducts());

}


function getVisibleProducts() {

    let visibleProducts = [...products];

    if (activeCategory !== "all") {

        visibleProducts = visibleProducts.filter(product =>
            product.category === activeCategory
        );

    }

    if (searchQuery) {

        visibleProducts = visibleProducts.filter(product =>
            product.name.toLowerCase().includes(searchQuery) ||
            product.category.toLowerCase().includes(searchQuery)
        );

    }

    const sortValue = document.getElementById("sortProducts").value;

    if (sortValue === "low") {

        visibleProducts.sort((a, b) => a.price - b.price);

    } else if (sortValue === "high") {

        visibleProducts.sort((a, b) => b.price - a.price);

    } else if (sortValue === "rating") {

        visibleProducts.sort((a, b) => b.rating - a.rating);

    }

    return visibleProducts;

}


document.getElementById("wishlistButton").addEventListener("click", () => {

    if (wishlist.length === 0) {

        alert("Your wishlist is empty!");

        return;

    }

    const names = products
        .filter(product => wishlist.includes(product.id))
        .map(product => product.name);

    alert("Your Wishlist:\n\n" + names.join("\n"));

});


// 31. NEWSLETTER

document.getElementById("newsletterForm").addEventListener("submit", event => {

    event.preventDefault();

    const email = document.getElementById("newsletterEmail").value;

    alert("Thank you for subscribing: " + email);

    event.target.reset();

});


// 32. CHECKOUT

document.getElementById("checkoutButton").addEventListener("click", async () => {

    const authenticated = await requireCustomerLogin();

    if (!authenticated) return;

    if (cart.length === 0) {

        alert("Your shopping cart is empty!");

        return;

    }

    alert(
        "Your cart is ready!\n\n" +
        "Checkout and payment will be integrated with our AWS backend."
    );

});


// 33. INITIALIZE APPLICATION

async function initializeApp() {

    cart = [];

    updateCart();

    addVegetableFilter();

    console.log("ShahulHameedShopping application starting...");

    await loadProducts();

    const authenticated = await isCustomerAuthenticated();

    if (authenticated) {

        await loadCartFromAPI();

        console.log("Customer logged in. Cart loaded.");

    } else {

        cart = [];

        updateCart();

        console.log("Customer not logged in. Cart access restricted.");

    }

}

initializeApp();
