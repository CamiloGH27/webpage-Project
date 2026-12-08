
import { db } from "./database.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Menu category references
const categoryContainers = {
    "Appetizers": document.getElementById("appetizers-list"),
    "Main Courses": document.getElementById("main-courses-list"),
    "Desserts": document.getElementById("desserts-list"),
    "Beverages": document.getElementById("beverages-list")
};

const searchInput = document.getElementById("dish-search");

// Cart HTML references
const cartPanel = document.getElementById("cart-panel");
const cartToggle = document.getElementById("cart-toggle");
const cartClose = document.getElementById("cart-close");
const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const checkoutButton = document.getElementById("checkout-button");

let allDishes = [];

// Retrieve saved cart
let cart = [];

try {
    cart = JSON.parse(localStorage.getItem("restaurantCart")) || [];
} catch (error) {
    cart = [];
}

// Save cart
function saveCart() {
    localStorage.setItem("restaurantCart", JSON.stringify(cart));
}

// Add dish to cart
function addToCart(dish) {

    const existingItem = cart.find(item => item.id === dish.id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: dish.id,
            name: dish.name,
            price: Number(dish.price),
            quantity: 1
        });
    }

    saveCart();
    displayCart();

    console.log("Dish added to cart:", dish.name);
}

// Display cart contents
function displayCart() {

    cartItemsContainer.replaceChildren();

    if (cart.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Your cart is empty.";
        cartItemsContainer.appendChild(message);
    }

    let total = 0;
    let totalQuantity = 0;

    cart.forEach(item => {

        const itemContainer = document.createElement("div");

        const name = document.createElement("p");
        name.textContent =
            `${item.name} - $${item.price.toFixed(2)}`;

        const quantity = document.createElement("p");
        quantity.textContent = `Quantity: ${item.quantity}`;

        const subtotal = item.price * item.quantity;

        total += subtotal;
        totalQuantity += item.quantity;

        // Decrease quantity
        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.textContent = "-";

        decreaseButton.addEventListener("click", () => {
            item.quantity--;

            if (item.quantity <= 0) {
                cart = cart.filter(cartItem => cartItem.id !== item.id);
            }

            saveCart();
            displayCart();
        });

        // Increase quantity
        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.textContent = "+";

        increaseButton.addEventListener("click", () => {
            item.quantity++;
            saveCart();
            displayCart();
        });

        // Remove item
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {
            cart = cart.filter(cartItem => cartItem.id !== item.id);
            saveCart();
            displayCart();
        });

        itemContainer.append(
            name,
            quantity,
            decreaseButton,
            increaseButton,
            removeButton
        );

        cartItemsContainer.appendChild(itemContainer);

    });

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = `Total: $${total.toFixed(2)}`;
}

// Load menu from Firebase
async function loadDishes() {

    console.log("Starting to load menu...");

    try {

        const snapshot = await getDocs(collection(db, "Menu"));

        allDishes = snapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
        }));

        displayDishes(allDishes);

        console.log("Menu loaded successfully!");

    } catch (error) {

        console.error("Error loading menu:", error);

        Object.values(categoryContainers).forEach(container => {
            container.textContent =
                "Unable to load dishes. Please try again.";
        });

    }
}

// Display menu dishes
function displayDishes(dishes) {

    Object.values(categoryContainers).forEach(container => {
        container.replaceChildren();
    });

    Object.entries(categoryContainers).forEach(([category, container]) => {

        const categoryDishes = dishes.filter(
            dish => dish.category === category
        );

        if (categoryDishes.length === 0) {
            const message = document.createElement("p");
            message.textContent = "No dishes available in this category.";
            container.appendChild(message);
            return;
        }

        categoryDishes.forEach(dish => {

            const article = document.createElement("article");
            article.className = "dish";

            const name = document.createElement("h3");
            name.textContent = dish.name || "Unnamed Dish";

            const description = document.createElement("p");
            description.className = "description";
            description.textContent = dish.description || "";

            const origin = document.createElement("p");
            origin.className = "history";
            origin.textContent =
                "Origin: " + (dish.origin || "Not specified");

            const price = document.createElement("p");
            price.className = "price";
            price.textContent =
                "Price: $" + Number(dish.price).toFixed(2);

            article.append(name, description, origin, price);

            // Optional dish image
            if (dish.imageUrl) {
                const image = document.createElement("img");
                image.src = dish.imageUrl;
                image.alt = dish.name || "Restaurant dish";
                article.prepend(image);
            }

            // Add to Cart button
            const addButton = document.createElement("button");
            addButton.type = "button";
            addButton.textContent = "Add to Cart";

            addButton.addEventListener("click", () => {
                addToCart(dish);
            });

            article.appendChild(addButton);
            console.log("Button created for:", dish.name);
            container.appendChild(article);

        });

    });

}

// Search functionality
if (searchInput) {

    searchInput.addEventListener("input", () => {

        const searchTerm = searchInput.value.toLowerCase().trim();

        const filteredDishes = allDishes.filter(dish =>
            (dish.name || "").toLowerCase().includes(searchTerm) ||
            (dish.category || "").toLowerCase().includes(searchTerm) ||
            (dish.origin || "").toLowerCase().includes(searchTerm)
        );

        displayDishes(filteredDishes);

    });

}

// Open cart
cartToggle.addEventListener("click", () => {
    cartPanel.hidden = false;
});

// Close cart
cartClose.addEventListener("click", () => {
    cartPanel.hidden = true;
});

// Go to checkout
checkoutButton.addEventListener("click", () => {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    window.location.href = "order.html";

});

// Initialize
displayCart();
loadDishes();
