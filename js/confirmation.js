
// Retrieve order information from sessionStorage
const savedOrder = sessionStorage.getItem("lastOrder");

// Check whether an order exists
if (!savedOrder) {

    document.getElementById("confirmation-message").innerHTML = `
        <h2>No Order Found</h2>
        <p>Please place an order before visiting this page.</p>
        <a href="order.html">Place an Order</a>
    `;

} else {

    // Convert saved information into JavaScript data
    const order = JSON.parse(savedOrder);

    // Display order number
    document.getElementById("order-number").textContent =
        order.orderNumber;

    // Display customer information
    document.getElementById("customer-name").textContent =
        order.customerName;

    document.getElementById("customer-email").textContent =
        order.email;

    document.getElementById("customer-phone").textContent =
        order.phone;

    // Display order details
    document.getElementById("order-type").textContent =
        order.orderType;

    document.getElementById("special-instructions").textContent =
        order.specialInstructions || "No special instructions.";

    // Display selected dishes
    const orderItems = document.getElementById("order-items");

    order.items.forEach(item => {

        const row = document.createElement("tr");

        const dishCell = document.createElement("td");
        dishCell.textContent = item.dish;

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.quantity;

        const priceCell = document.createElement("td");
        priceCell.textContent =
            "$" + Number(item.subtotal).toFixed(2);

        row.append(dishCell, quantityCell, priceCell);

        orderItems.appendChild(row);

    });

    // Display total
    document.getElementById("order-total").textContent =
        "$" + Number(order.total).toFixed(2);

    console.log("Order confirmation loaded successfully!");
}
