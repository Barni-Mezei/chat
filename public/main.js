// SSH Connection
let login = document.getElementById("login");
let password = document.getElementById("password");
let username = document.getElementById("username");
let textInput = document.getElementById("textInput");
let output = document.getElementById("output");

function formatUnixToDate(unixTime) {
    const date = new Date(unixTime * 1000); // Convert Unix time to milliseconds
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function addMessage(message, colorClass = "gray") {
    output.innerHTML += `
    <div class="message ${colorClass}">${message}</div>
    `;
}

function addUserMessage(data) {
    output.innerHTML += `
    <div class="message gray ${data.id == sessionStorage.getItem("id") ? "yours" : ""}">
        ${data.username}: ${data.value}
        <span class="time">${formatUnixToDate(data.time)}</span>
    </div>
    `;

    output.scrollTop = output.scrollHeight;
}

password.onkeydown = function (e) {
    if (e.key == "Enter") {
       sendAuth(username.value, password.value);
    }
}

username.onkeydown = function (e) {
    if (e.key == "Enter") {
       sendAuth(username.value, password.value);
    }
}

textInput.onkeydown = function (e) {
    if (e.key == "Enter") {
        sendMessage(textInput.value);
        textInput.value = "";
    }
}

//********
//* MAIN *
//********

//Create websocket
const server = window.location.host;
ws = new WebSocket(`ws://${server}/websocket`);

//Websocket functions
function sendMessage(message) {
    let data = {
        "id": sessionStorage.getItem("id"),
        "type": "message",
        "value": message,
    }

    ws.send(JSON.stringify(data));
}

function sendAuth(username, password) {
    let data = {
        "type": "connect",
        "username": username,
        "password": password,
    }

    ws.send(JSON.stringify(data));
}

//Show availability on open
ws.onopen = function (e) {
    console.log("Socket opened!", e);

    addMessage("Connected to the server!", "green");
};

//Show closing message
ws.onclose = function (e) {
    console.log("Socket closed!", e);

    let reason = e.reason;
    if (reason == "") reason = "Server not responding...";

    addMessage(reason, "red");
};


ws.onmessage = function (e) {
    //console.log("Message received:", e);

    let data = e.data;

    try {
        data = JSON.parse(e.data);
    } catch {
        console.error("Invalid data received!", e);
        addMessage("Invalid data received!", "red");
        return;
    }

    console.log(data);

    switch (data.type) {
        case "validate":
            if (data.state == "fail") {
                addMessage(data.reason, "red");
            }

            if (data.state == "pass") {
                // Store user id for later usage
                sessionStorage.setItem("id", data.id);
                sessionStorage.setItem("username", data.username);
                addMessage("Login successful!", "green");

                login.classList.add("hidden");
            }
            break;

        case "message":
            addUserMessage(data);

            break;

        default:
            break;
    }
}