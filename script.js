
fetch("https://dummyjson.com/recipes")
.then(response => response.json())
.then(data => {
    let food = document.getElementById("food");
    food.innerHTML = "";

    data.recipes.slice(0, 6).forEach(item => {
        food.innerHTML += `
        <div class="card">
            <img src="${item.image}">
            <h3>${item.name}</h3>
            <p>${item.cuisine}</p>
            <p class="price">Rating: ${item.rating}</p>
            <button onclick="alert('Order placed!')">
                Order Now
            </button>
        </div>`;
    });
})
.catch(error => {
    document.getElementById("food").innerHTML =
    "Unable to load food items.";
});
