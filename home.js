let cart = JSON.parse(localStorage.getItem("soolaCart")) || [];

const cartButton = document.getElementById("cartButton");
const closeCart = document.getElementById("closeCart");
const cartOverlay = document.getElementById("cartOverlay");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

const cartButtons = document.querySelectorAll(".add-to-cart");

// تحديث محتويات السلة
function updateCart() {
    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        cartItems.innerHTML =
            '<p class="empty-cart">Your bag is currently empty.</p>';
    }

    cart.forEach(function(item, index) {
        total += item.price * item.quantity;
        count += item.quantity;

        cartItems.innerHTML += `
            <div class="cart-item">
                <div>
                    <h3>${item.name}</h3>
                    <p>$${item.price} × ${item.quantity}</p>
                </div>
                <button onclick="removeItem(${index})">REMOVE</button>
            </div>
        `;
    });

    cartCount.textContent = count;
    cartTotal.textContent = "$" + total;

    localStorage.setItem("soolaCart", JSON.stringify(cart));
}

// إعادة قراءة السلة عند الرجوع للصفحة
window.addEventListener("pageshow", function() {
    cart = JSON.parse(localStorage.getItem("soolaCart")) || [];
    updateCart();
});

// إضافة منتج للسلة
cartButtons.forEach(function(button) {
    button.addEventListener("click", function() {

        // قراءة أحدث نسخة من السلة قبل الإضافة
        cart = JSON.parse(localStorage.getItem("soolaCart")) || [];

        const productCard = button.closest(".product-card");

        const name = productCard.querySelector("h3").textContent;
        const priceText = productCard.querySelector(".product-price").textContent;
        const price = Number(priceText.replace(/[^0-9.]/g, ""));

        const existingProduct = cart.find(item => item.name === name);

        if (existingProduct) {
            existingProduct.quantity++;
        } else {
            cart.push({
                name: name,
                price: price,
                quantity: 1
            });
        }

        updateCart();

        button.textContent = "ADDED ✓";

        setTimeout(function() {
            button.textContent = "ADD TO BAG";
        }, 1200);
    });
});

// حذف منتج
function removeItem(index) {
    cart.splice(index, 1);
    updateCart();
}

// فتح السلة
cartButton.addEventListener("click", function() {
    cartOverlay.classList.add("active");
});

// إغلاق السلة
closeCart.addEventListener("click", function() {
    cartOverlay.classList.remove("active");
});

cartOverlay.addEventListener("click", function(event) {
    if (event.target === cartOverlay) {
        cartOverlay.classList.remove("active");
    }
});

// الانتقال إلى Checkout
document.getElementById("checkoutButton").addEventListener("click", function() {
    if (cart.length === 0) {
        alert("Your bag is empty!");
        return;
    }

    window.location.href = "checkout.html";
});
