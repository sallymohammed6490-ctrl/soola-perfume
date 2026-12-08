let cart = JSON.parse(localStorage.getItem("soolaCart")) || [];
console.log("cart at page load:",cart);

const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutForm = document.getElementById("checkoutForm");

function displayCheckout() {
    checkoutItems.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        checkoutItems.innerHTML = "<p>Your bag is empty.</p>";
        checkoutTotal.textContent = "$0";
        return;
    }

    cart.forEach(function(item) {
        total += item.price * item.quantity;

        checkoutItems.innerHTML += `
            <div class="checkout-product">
                <p>${item.name} × ${item.quantity}</p>
                <span>$${item.price * item.quantity}</span>
            </div>
        `;
    });

    checkoutTotal.textContent = "$" + total;
}

displayCheckout();

checkoutForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Your bag is empty!");
        return;
    }

    alert("Thank you! This is a demo order. No payment has been made.");

    // Clear the cart after order confirmation
    localStorage.removeItem("soolaCart");

    cart = [];
    displayCheckout();

    checkoutForm.reset();
});