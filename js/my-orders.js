
import { db, auth } from "./database.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    collection,
    getDocs,
    query,
    where
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Get HTML elements
const ordersList = document.getElementById("orders-list");
const loadingMessage = document.getElementById("orders-loading");

// Check login status
onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    console.log("Loading orders for:", user.email);

    await loadOrders(user.uid);

});


// Load orders belonging to the logged-in customer
async function loadOrders(userId) {

    try {

        const ordersQuery = query(
            collection(db, "orders"),
            where("userId", "==", userId)
        );

        const snapshot = await getDocs(ordersQuery);

        loadingMessage.textContent = "";

        if (snapshot.empty) {

            loadingMessage.textContent =
                "You haven't placed any orders yet.";

            return;

        }

        // Convert documents into an array
        const orders = snapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
        }));

        // Sort newest orders first
        orders.sort((a, b) => {
            const dateA = a.createdAt?.toMillis?.() || 0;
            const dateB = b.createdAt?.toMillis?.() || 0;

            return dateB - dateA;
        });

        // Display each order
        orders.forEach(order => {

            const orderCard = document.createElement("article");
            orderCard.className = "order-card";

            // Order number
            const heading = document.createElement("h3");
            heading.textContent = "Order #" + order.id;

            // Date
            const date = document.createElement("p");

            if (order.createdAt?.toDate) {
                date.textContent =
                    "Date: " + order.createdAt.toDate().toLocaleString();
            } else {
                date.textContent = "Date: Not available";
            }

            // Order type
            const orderType = document.createElement("p");
            orderType.textContent =
                "Order Type: " + order.orderType;

            // Items heading
            const itemsHeading = document.createElement("h4");
            itemsHeading.textContent = "Items";

            const itemsList = document.createElement("ul");

            // Display ordered dishes
            (order.items || []).forEach(item => {

                const listItem = document.createElement("li");

                listItem.textContent =
                    `${item.dish} x ${item.quantity} - $${Number(item.subtotal).toFixed(2)}`;

                itemsList.appendChild(listItem);

            });

            // Total
            const total = document.createElement("p");
            total.textContent =
                "Total: $" + Number(order.total).toFixed(2);

            // Add everything to the order card
            orderCard.append(
                heading,
                date,
                orderType,
                itemsHeading,
                itemsList,
                total
            );

            ordersList.appendChild(orderCard);

        });

        console.log("Customer orders loaded successfully!");

    } catch (error) {

        console.error("Error loading customer orders:", error);

        loadingMessage.textContent =
            "Unable to load your orders. Please try again.";

    }

}
