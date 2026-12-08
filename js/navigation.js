
import { auth } from "./database.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const navigation = document.getElementById("main-nav");

onAuthStateChanged(auth, (user) => {
    if (!navigation) return;

    navigation.innerHTML = "";

    function addLink(text, href) {
        const li = document.createElement("li");
        const link = document.createElement("a");

        link.textContent = text;
        link.href = href;

        li.appendChild(link);
        navigation.appendChild(li);
    }

    addLink("Home", "index.html");
    addLink("Menu", "menu.html");
    addLink("Order Online", "order.html");

    if (user) {
        addLink("My Orders", "my-orders.html");

        const greeting = document.createElement("li");
        greeting.textContent = `Hello, ${user.displayName || "Customer"}!`;
        navigation.appendChild(greeting);

        const signOutItem = document.createElement("li");
        const signOutButton = document.createElement("button");

        signOutButton.textContent = "Sign Out";
        signOutButton.type = "button";

        signOutButton.addEventListener("click", async () => {
            try {
                await signOut(auth);
                window.location.href = "index.html";
            } catch (error) {
                console.error("Sign out error:", error);
            }
        });

        signOutItem.appendChild(signOutButton);
        navigation.appendChild(signOutItem);

    } else {
        addLink("Sign In", "login.html");
    }
});
