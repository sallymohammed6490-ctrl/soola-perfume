const cart = JSON.parse(localStorage.getItem("soolaCart")) || [];

const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");

let total = 0;

if (cart.length === 0) {
    checkoutItems.innerHTML = "<p>Your bag is empty.</p>";
} else {
    cart.forEach(function(item) {
        total += item.price * item.quantity;

        checkoutItems.innerHTML += `
            <div class="checkout-product">
                <p>${item.name} × ${item.quantity}</p>
                <span>$${item.price * item.quantity}</span>
            </div>
        `;
    });
}

checkoutTotal.textContent = "$" + total;

document.getElementById("checkoutForm").addEventListener("submit", function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Your bag is empty!");
        return;
    }

    alert("Thank you! This is a demo order. No payment has been made.");
});