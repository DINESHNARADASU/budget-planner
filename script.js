
/* LOGIN SYSTEM */

// Create Account
function register() {
    let username = document.getElementById("username").value.trim();
    let password = document.getElementById("password").value;

    if (username === "" || password === "") {
        showMessage("Please enter username and password.");
        return;
    }

    if (password.length < 4) {
        showMessage("Password must contain at least 4 characters.");
        return;
    }

    let existingUser = localStorage.getItem("budgetUsername");

    if (existingUser === username) {
        showMessage("Username already exists. Please login.");
        return;
    }

    localStorage.setItem("budgetUsername", username);
    localStorage.setItem("budgetPassword", password);

    showMessage(
        "Account created successfully. You can now login.",
        "green"
    );
}

// Login
function login() {
    let username = document.getElementById("username").value.trim();
    let password = document.getElementById("password").value;

    let savedUsername = localStorage.getItem("budgetUsername");
    let savedPassword = localStorage.getItem("budgetPassword");

    if (username === savedUsername && password === savedPassword) {
        document.getElementById("loginPage").style.display = "none";
        document.getElementById("dashboard").style.display = "block";
        document.getElementById("displayUsername").innerText = username;

        loadData();
    } else {
        showMessage("Invalid username or password.");
    }
}

// Login Message
function showMessage(message, color = "red") {
    let messageBox = document.getElementById("loginMessage");
    messageBox.innerText = message;
    messageBox.style.color = color;
}

// Logout
function logout() {
    document.getElementById("dashboard").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";
    document.getElementById("password").value = "";
}


/* BUDGET SYSTEM */

let income = 0;
let expenses = [];
let savingsGoal = 0;
let transactions = [];
let chart;


// Add Income
function addIncome() {
    let source = document.getElementById("incomeSource").value.trim();
    let amount = Number(document.getElementById("incomeAmount").value);

    if (source === "" || amount <= 0) {
        alert("Please enter valid income details.");
        return;
    }

    income += amount;

    transactions.push({
        type: "Income",
        name: source,
        category: "Income",
        amount: amount
    });

    document.getElementById("incomeSource").value = "";
    document.getElementById("incomeAmount").value = "";

    saveData();
    updateDashboard();
}


// Add Expense
function addExpense() {
    let name = document.getElementById("expenseName").value.trim();
    let amount = Number(document.getElementById("expenseAmount").value);
    let category = document.getElementById("expenseCategory").value;

    if (name === "" || amount <= 0) {
        alert("Please enter valid expense details.");
        return;
    }

    expenses.push({
        name: name,
        amount: amount,
        category: category
    });

    transactions.push({
        type: "Expense",
        name: name,
        category: category,
        amount: amount
    });

    document.getElementById("expenseName").value = "";
    document.getElementById("expenseAmount").value = "";

    saveData();
    updateDashboard();
}


// Set Savings Goal
function setGoal() {
    let goal = Number(document.getElementById("savingsGoal").value);

    if (goal <= 0) {
        alert("Please enter a valid savings goal.");
        return;
    }

    savingsGoal = goal;

    document.getElementById("savingsGoal").value = "";

    saveData();
    updateDashboard();
}


// Update Dashboard
function updateDashboard() {
    let totalExpense = expenses.reduce(
        (sum, item) => sum + item.amount,
        0
    );

    let balance = income - totalExpense;

    document.getElementById("totalIncome").innerText = income.toFixed(2);
    document.getElementById("totalExpense").innerText = totalExpense.toFixed(2);
    document.getElementById("balance").innerText = balance.toFixed(2);
    document.getElementById("goalAmount").innerText = savingsGoal.toFixed(2);

    // Overspending Alert
    let alertBox = document.getElementById("alert");

    if (totalExpense > income) {
        alertBox.style.display = "block";
    } else {
        alertBox.style.display = "none";
    }

    // Savings Progress
    if (savingsGoal > 0) {
        let percentage = (balance / savingsGoal) * 100;

        if (percentage < 0)
            percentage = 0;

        if (percentage > 100)
            percentage = 100;

        document.getElementById("progress").style.width = percentage + "%";

        document.getElementById("progressText").innerText =
            percentage.toFixed(1) + "%";
    }

    updateTable();
    updateChart();
}


// Update Transaction Table
function updateTable() {
    let table = document.getElementById("transactionTable");

    table.innerHTML = "";

    transactions.forEach(function(transaction, index) {
        let row = table.insertRow();

        row.insertCell(0).innerText = transaction.type;
        row.insertCell(1).innerText = transaction.name;
        row.insertCell(2).innerText = transaction.category;

        row.insertCell(3).innerText =
            "₹" + transaction.amount.toFixed(2);

        let deleteCell = row.insertCell(4);

        let button = document.createElement("button");

        button.innerText = "Delete";
        button.className = "delete-btn";

        button.onclick = function() {
            deleteTransaction(index);
        };

        deleteCell.appendChild(button);
    });
}


// Delete Transaction
function deleteTransaction(index) {
    let transaction = transactions[index];

    if (transaction.type === "Income") {
        income -= transaction.amount;
    } else {
        expenses = expenses.filter(function(item) {
            return !(
                item.name === transaction.name &&
                item.amount === transaction.amount &&
                item.category === transaction.category
            );
        });
    }

    transactions.splice(index, 1);

    saveData();
    updateDashboard();
}


// Update Chart
function updateChart() {
    let categoryTotals = {};

    expenses.forEach(function(expense) {
        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }

        categoryTotals[expense.category] += expense.amount;
    });

    let labels = Object.keys(categoryTotals);
    let data = Object.values(categoryTotals);

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(
        document.getElementById("expenseChart"),
        {
            type: "pie",

            data: {
                labels: labels,

                datasets: [{
                    data: data
                }]
            },

            options: {
                responsive: true,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );
}


/* LOCAL STORAGE */

// Save Data
function saveData() {
    localStorage.setItem("budgetIncome", income);

    localStorage.setItem(
        "budgetExpenses",
        JSON.stringify(expenses)
    );

    localStorage.setItem("budgetGoal", savingsGoal);

    localStorage.setItem(
        "budgetTransactions",
        JSON.stringify(transactions)
    );
}


// Load Data
function loadData() {
    income = Number(localStorage.getItem("budgetIncome")) || 0;

    expenses = JSON.parse(
        localStorage.getItem("budgetExpenses")
    ) || [];

    savingsGoal = Number(
        localStorage.getItem("budgetGoal")
    ) || 0;

    transactions = JSON.parse(
        localStorage.getItem("budgetTransactions")
    ) || [];

    updateDashboard();
}
