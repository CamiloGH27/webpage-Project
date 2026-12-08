
import { db, auth } from "./database.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    collection,
    getDocs,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// HTML elements
const orderForm = document.getElementById("order-form");
const loginMessage = document.getElementById("login-required");
const loadingMessage = document.getElementById("menu-loading");
const cartItemsContainer = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");

const submitButton = orderForm.querySelector("button[type='submit']");
const statusMessage = document.getElementById("order-status");

// Cart information
const CART_KEY = "restaurantCart";

let cart = [];
let availableDishes = [];

// Retrieve cart from localStorage
function getSavedCart() {

    try {
        const savedCart = JSON.parse(localStorage.getItem(CART_KEY));

        return Array.isArray(savedCart) ? savedCart : [];

    } catch (error) {
        console.error("Unable to read cart:", error);
        return [];
    }

}

// Display cart items
function displayCart() {

    cartItemsContainer.replaceChildren();

    let total = 0;

    if (cart.length === 0) {

        cartItemsContainer.textContent =
            "Your cart is empty. Please return to the menu.";

        cartTotal.textContent = "Total: $0.00";
        submitButton.disabled = true;

        return;
    }

    cart.forEach(item => {

        const dish = availableDishes.find(
            availableDish => availableDish.id === item.id
        );

        const itemContainer = document.createElement("div");

        if (!dish) {

            const unavailable = document.createElement("p");

            unavailable.textContent =
                `${item.name || "A dish"} is no longer available.`;

            itemContainer.appendChild(unavailable);
            cartItemsContainer.appendChild(itemContainer);

            return;
        }

        const quantity = Number(item.quantity);
        const price = Number(dish.price);

        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            const invalid = document.createElement("p");
            invalid.textContent = "An item in your cart has invalid information.";
            itemContainer.appendChild(invalid);
            cartItemsContainer.appendChild(itemContainer);
            return;
        }

        const subtotal = price * quantity;

        const name = document.createElement("p");
        name.textContent = dish.name;

        const quantityText = document.createElement("p");
        quantityText.textContent = `Quantity: ${quantity}`;

        const priceText = document.createElement("p");
        priceText.textContent = `Price: $${price.toFixed(2)}`;

        const subtotalText = document.createElement("p");
        subtotalText.textContent = `Subtotal: $${subtotal.toFixed(2)}`;

        itemContainer.append(
            name,
            quantityText,
            priceText,
            subtotalText
        );

        cartItemsContainer.appendChild(itemContainer);

        total += subtotal;

    });

    cartTotal.textContent = `Total: $${total.toFixed(2)}`;

    const hasUnavailableItems = cart.some(item =>
        !availableDishes.some(dish => dish.id === item.id)
    );

    submitButton.disabled = hasUnavailableItems;

    if (hasUnavailableItems) {
        statusMessage.textContent =
            "Please return to the menu and remove unavailable dishes.";
    }

}

// Load menu information from Firebase
async function loadMenu() {

    const snapshot = await getDocs(collection(db, "Menu"));

    availableDishes = snapshot.docs.map(document => ({
        id: document.id,
        ...document.data()
    }));

    displayCart();

}

// Check whether customer is logged in
onAuthStateChanged(auth, async (user) => {

    if (!user) {

        loginMessage.textContent =
            "You must sign in with Google before placing an order.";

        window.location.href = "login.html";
        return;

    }

    console.log("Logged in as:", user.email);

    loginMessage.hidden = true;
    orderForm.hidden = false;

    // Automatically fill customer information
    document.getElementById("customer-name").value =
        user.displayName || "";

    document.getElementById("customer-email").value =
        user.email || "";

    // Load saved cart
    cart = getSavedCart();

    try {

        loadingMessage.textContent = "Loading your cart...";

        await loadMenu();

        loadingMessage.textContent =
            cart.length > 0 ? "Review your items below." : "Your cart is empty.";

    } catch (error) {

        console.error("Error loading menu:", error);

        loadingMessage.textContent =
            "Unable to load your cart. Please try again.";

        submitButton.disabled = true;

    }

});

// Submit order
orderForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    submitButton.disabled = true;
    submitButton.textContent = "Submitting order...";

    statusMessage.textContent = "Processing your order...";

    try {

        const user = auth.currentUser;

        if (!user) {
            throw new Error("Please sign in before placing an order.");
        }

        // Refresh cart information
        cart = getSavedCart();

        if (cart.length === 0) {
            throw new Error("Your cart is empty.");
        }

        // Customer information
        const customerName =
            document.getElementById("customer-name").value.trim();

        const email = user.email;

        const phone =
            document.getElementById("customer-phone").value.trim();

        const selectedOrderType =
            document.querySelector('input[name="order-type"]:checked');

        if (!selectedOrderType) {
            throw new Error("Please select pickup or delivery.");
        }

        const orderType = selectedOrderType.value;

        const specialInstructions =
            document.getElementById("special-instructions").value.trim();

        // Prepare order items using current Firebase menu information
        const items = [];

        cart.forEach(cartItem => {

            const dish = availableDishes.find(
                availableDish => availableDish.id === cartItem.id
            );

            if (!dish) {
                throw new Error(
                    `${cartItem.name || "A dish"} is no longer available.`
                );
            }

            const quantity = Number(cartItem.quantity);
            const price = Number(dish.price);

            if (!Number.isInteger(quantity) || quantity < 1) {
                throw new Error("Invalid item quantity.");
            }

            if (!Number.isFinite(price) || price < 0) {
                throw new Error("Invalid dish price.");
            }

            items.push({
                dishId: dish.id,
                dish: dish.name,
                category: dish.category,
                quantity: quantity,
                price: price,
                subtotal: price * quantity
            });

        });

        if (items.length === 0) {
            throw new Error("Please add at least one dish.");
        }

        // Calculate total
        const total = items.reduce(
            (sum, item) => sum + item.subtotal, 0
        );

        // Prepare order information
        const orderData = {

            userId: user.uid,

            customerName: customerName,
            email: email,
            phone: phone,

            orderType: orderType,

            specialInstructions: specialInstructions,

            items: items,

            total: total,

            createdAt: serverTimestamp()

        };

        // Save order to Firestore
        const orderReference = await addDoc(
            collection(db, "orders"),
            orderData
        );

        console.log("Order successfully saved!");
        console.log("Order ID:", orderReference.id);

        // Save confirmation information
        const confirmationData = {

            orderNumber: orderReference.id,
            userId: user.uid,
            customerName: customerName,
            email: email,
            phone: phone,
            orderType: orderType,
            specialInstructions: specialInstructions,
            items: items,
            total: total

        };

        sessionStorage.setItem(
            "lastOrder",
            JSON.stringify(confirmationData)
        );

        // Clear cart only after successful submission
        localStorage.removeItem(CART_KEY);

        // Redirect to confirmation page
        window.location.href = "confirmation.html";

    } catch (error) {

        console.error("Error submitting order:", error);

        statusMessage.textContent =
            "Unable to submit order: " + error.message;

        submitButton.disabled = false;
        submitButton.textContent = "Place Order";

    }

});
