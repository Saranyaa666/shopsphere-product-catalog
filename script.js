
"use strict";

// ==========================================
// SHOPSPHERE - INDIAN PRODUCT CATALOG
// HTML + CSS + VANILLA JAVASCRIPT
// ==========================================

// API CONFIGURATION
const API_URL = "https://dummyjson.com/products?limit=0";
const PRODUCTS_PER_PAGE = 8;

// DOM ELEMENTS
const container = document.getElementById("productContainer");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");
const statusText = document.getElementById("status");
const retryButton = document.getElementById("retryButton");
const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");
const pageInfo = document.getElementById("pageInfo");

// CHECK REQUIRED ELEMENTS
const requiredElements = [
    container,
    searchInput,
    categoryFilter,
    sortSelect,
    statusText,
    retryButton,
    prevButton,
    nextButton,
    pageInfo
];

if (requiredElements.some(element => !element)) {
    throw new Error("ShopSphere: Required HTML elements are missing.");
}

// APPLICATION STATE
let products = [];
let currentPage = 1;
let debounceTimer = null;
let isLoading = false;

// INDIAN CURRENCY FORMATTER
const currencyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
});

// ==========================================
// 1. INDIAN DEMO PRODUCT PRICING
// ==========================================

function getIndianPrice(product) {

    const categoryPrices = {

        "mens-shoes": [1499, 1799, 1999, 2299, 2499],
        "womens-shoes": [1299, 1499, 1799, 1999, 2299],

        "mens-shirts": [599, 699, 799, 899, 999],
        "tops": [499, 599, 699, 799, 899],
        "womens-dresses": [999, 1199, 1499, 1799, 1999],

        "womens-bags": [999, 1199, 1499, 1799, 2199],
        "mens-watches": [999, 1299, 1599, 1999, 2499],
        "womens-watches": [999, 1299, 1599, 1999, 2499],

        "sunglasses": [499, 699, 899, 1099],
        "fragrances": [699, 899, 1199, 1499],
        "beauty": [299, 399, 499, 699],
        "skin-care": [399, 499, 699, 899],

        "mobile-accessories": [299, 499, 699, 999],
        "smartphones": [9999, 12999, 15999, 19999],
        "laptops": [34999, 42999, 49999, 59999],

        "home-decoration": [499, 699, 899, 1199],
        "furniture": [2999, 3999, 4999, 6999],
        "groceries": [99, 149, 199, 299]
    };

    const prices = categoryPrices[product.category];

    if (!prices) {
        return Math.round(product.price * 100);
    }

    return prices[product.id % prices.length];
}

// ==========================================
// 2. FETCH PRODUCTS FROM API
// ==========================================

async function fetchProducts() {

    if (isLoading) return;

    isLoading = true;

    statusText.textContent = "Loading products...";
    container.replaceChildren();

    retryButton.hidden = true;
    prevButton.disabled = true;
    nextButton.disabled = true;

    try {

        const response = await fetch(API_URL, {
            headers: {
                Accept: "application/json"
            },
            signal: AbortSignal.timeout(15000)
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();

        if (!data || !Array.isArray(data.products)) {
            throw new Error("Invalid API response");
        }

        products = data.products.filter(product =>
            Number.isFinite(product.id) &&
            typeof product.title === "string" &&
            typeof product.description === "string" &&
            typeof product.category === "string" &&
            Number.isFinite(product.price)
        );

        if (products.length === 0) {
            throw new Error("No valid products received");
        }

        loadCategories();

        currentPage = 1;

        displayProducts();

    } catch (error) {

        console.error("ShopSphere API Error:", error);

        statusText.textContent =
            "Unable to load products. Please check your internet connection.";

        container.replaceChildren();

        retryButton.hidden = false;

        pageInfo.textContent = "Page 0 of 0";

    } finally {

        isLoading = false;

    }
}

// ==========================================
// 3. LOAD CATEGORIES
// ==========================================

function loadCategories() {

    const categories = [
        ...new Set(products.map(product => product.category))
    ];

    categoryFilter.replaceChildren();

    const allOption = document.createElement("option");

    allOption.value = "all";
    allOption.textContent = "All Categories";

    categoryFilter.appendChild(allOption);

    categories.sort().forEach(category => {

        const option = document.createElement("option");

        option.value = category;

        option.textContent = category
            .replaceAll("-", " ")
            .replace(/\b\w/g, letter => letter.toUpperCase());

        categoryFilter.appendChild(option);

    });

}

// ==========================================
// 4. SEARCH, FILTER AND SORT
// ==========================================

function getFilteredProducts() {

    let result = [...products];

    const search = searchInput.value.trim().toLowerCase();

    const category = categoryFilter.value;

    const sort = sortSelect.value;

    // SEARCH BY PRODUCT TITLE AND DESCRIPTION
    if (search) {

        result = result.filter(product =>

            product.title.toLowerCase().includes(search) ||

            product.description.toLowerCase().includes(search)

        );

    }

    // FILTER BY CATEGORY
    if (category !== "all") {

        result = result.filter(product =>
            product.category === category
        );

    }

    // SORT PRODUCTS USING INDIAN DEMO PRICES
    switch (sort) {

        case "low":

            result.sort((a, b) =>
                getIndianPrice(a) - getIndianPrice(b)
            );

            break;

        case "high":

            result.sort((a, b) =>
                getIndianPrice(b) - getIndianPrice(a)
            );

            break;

        case "name":

            result.sort((a, b) =>
                a.title.localeCompare(b.title)
            );

            break;

        default:

            break;

    }

    return result;

}

// ==========================================
// 5. CREATE PRODUCT CARDS
// ==========================================

function createProductCard(product) {

    const card = document.createElement("article");

    card.className = "product-card";

    // PRODUCT IMAGE
    const image = document.createElement("img");

    image.src = product.thumbnail;

    image.alt = product.title;

    image.loading = "lazy";

    image.onerror = () => {
        image.hidden = true;
    };

    // PRODUCT TITLE
    const title = document.createElement("h3");

    title.textContent = product.title;

    // PRODUCT CATEGORY
    const category = document.createElement("p");

    category.className = "category";

    category.textContent = product.category
        .replaceAll("-", " ");

    // PRODUCT PRICE
    const price = document.createElement("p");

    price.className = "price";

    price.textContent = currencyFormatter.format(
        getIndianPrice(product)
    );

    // APPEND ELEMENTS
    card.append(
        image,
        title,
        category,
        price
    );

    return card;

}

// ==========================================
// 6. DISPLAY PRODUCTS
// ==========================================

function displayProducts() {

    const filteredProducts = getFilteredProducts();

    const totalProducts = filteredProducts.length;

    const totalPages = Math.ceil(
        totalProducts / PRODUCTS_PER_PAGE
    );

    // VALIDATE CURRENT PAGE
    if (totalPages === 0) {

        currentPage = 1;

    } else {

        currentPage = Math.min(
            Math.max(currentPage, 1),
            totalPages
        );

    }

    // PAGINATION
    const startIndex =
        (currentPage - 1) * PRODUCTS_PER_PAGE;

    const endIndex =
        startIndex + PRODUCTS_PER_PAGE;

    const visibleProducts = filteredProducts.slice(
        startIndex,
        endIndex
    );

    container.replaceChildren();

    // EMPTY STATE
    if (totalProducts === 0) {

        statusText.textContent = "No products found.";

    } else {

        statusText.textContent =
            `Showing ${startIndex + 1}-${Math.min(
                endIndex,
                totalProducts
            )} of ${totalProducts} products`;

    }

    // DISPLAY PRODUCT CARDS
    visibleProducts.forEach(product => {

        const card = createProductCard(product);

        container.appendChild(card);

    });

    // UPDATE PAGE INFORMATION
    pageInfo.textContent =
        `Page ${totalPages ? currentPage : 0} of ${totalPages}`;

    prevButton.disabled = currentPage <= 1;

    nextButton.disabled =
        currentPage >= totalPages || totalPages === 0;

}

// ==========================================
// 7. DEBOUNCED SEARCH
// ==========================================

searchInput.addEventListener("input", () => {

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {

        currentPage = 1;

        displayProducts();

    }, 400);

});

// ==========================================
// 8. CATEGORY FILTER
// ==========================================

categoryFilter.addEventListener("change", () => {

    currentPage = 1;

    displayProducts();

});

// ==========================================
// 9. SORT PRODUCTS
// ==========================================

sortSelect.addEventListener("change", () => {

    currentPage = 1;

    displayProducts();

});

// ==========================================
// 10. PREVIOUS PAGE
// ==========================================

prevButton.addEventListener("click", () => {

    if (currentPage > 1) {

        currentPage--;

        displayProducts();

    }

});

// ==========================================
// 11. NEXT PAGE
// ==========================================

nextButton.addEventListener("click", () => {

    const totalPages = Math.ceil(
        getFilteredProducts().length / PRODUCTS_PER_PAGE
    );

    if (currentPage < totalPages) {

        currentPage++;

        displayProducts();

    }

});

// ==========================================
// 12. RETRY API REQUEST
// ==========================================

retryButton.addEventListener("click", () => {

    fetchProducts();

});

// ==========================================
// 13. START APPLICATION
// ==========================================

fetchProducts();
