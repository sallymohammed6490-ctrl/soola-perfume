// ===== SOOLA WEBSITE INTERACTION =====

const perfume = document.getElementById("enterStore");

// Click on the perfume bottle
perfume.addEventListener("click", function () {

    // Smooth transition before opening the store
    document.body.classList.add("leaving");

    setTimeout(function () {
        window.location.href = "home.html";
    }, 700);
});
