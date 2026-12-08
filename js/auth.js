
import { auth } from "./database.js";
import {
    GoogleAuthProvider,
    signInWithPopup
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const googleButton = document.getElementById("google-login");
const statusMessage = document.getElementById("login-status");

const provider = new GoogleAuthProvider();

googleButton.addEventListener("click", async () => {
    googleButton.disabled = true;
    statusMessage.textContent = "Connecting to Google...";

    try {
        const result = await signInWithPopup(auth, provider);

        console.log("User signed in:", result.user.displayName);

        statusMessage.textContent = "Login successful!";

        window.location.href = "order.html";

    } catch (error) {
        console.error("Google login error:", error);
        statusMessage.textContent = "Login failed: " + error.message;
        googleButton.disabled = false;
    }
});
