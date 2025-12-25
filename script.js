// 🔐 AUTH
const auth = firebase.auth();
let currentUser = null;
let isAdmin = false;

// 📊 CHART DATA
let labels = [];
let values = [];
let ids = [];
let chartType = "bar";
let chart;

const ctx = document.getElementById("myChart").getContext("2d");
const dataList = document.getElementById("dataList");

// 🔁 CREATE / UPDATE CHART
function createChart() {
  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: chartType,
    data: {
      labels: labels,
      datasets: [{
        label: "Live Data",
        data: values,
        backgroundColor: [
          "#4e79a7",
          "#f28e2b",
          "#e15759",
          "#76b7b2",
          "#59a14f",
          "#edc949"
        ],
        fill: chartType === "line"
      }]
    }
  });
}

// ➕ ADD DATA (ADMIN ONLY)
function addData() {
  if (!isAdmin) {
    alert("Admin only");
    return;
  }

  const label = document.getElementById("label").value;
  const value = document.getElementById("value").value;

  if (label === "" || value === "") {
    alert("Enter both fields");
    return;
  }

  db.collection("chartData").add({
    label: label,
    value: Number(value)
  });

  document.getElementById("label").value = "";
  document.getElementById("value").value = "";
}

// 🔁 CHANGE CHART TYPE
function changeChartType() {
  chartType = document.getElementById("chartType").value;
  createChart();
}

// ❌ DELETE DATA (ADMIN ONLY)
function deleteData(id) {
  if (!isAdmin) {
    alert("Admin only");
    return;
  }
  db.collection("chartData").doc(id).delete();
}

// ✏️ EDIT DATA (ADMIN ONLY)
function editData(id, oldLabel, oldValue) {
  if (!isAdmin) {
    alert("Admin only");
    return;
  }

  const newValue = prompt(`Edit value for ${oldLabel}`, oldValue);
  if (newValue !== null) {
    db.collection("chartData").doc(id).update({
      value: Number(newValue)
    });
  }
}

// 🔥 FIRESTORE LIVE LISTENER
db.collection("chartData").onSnapshot(snapshot => {
  labels.length = 0;
  values.length = 0;
  ids.length = 0;
  dataList.innerHTML = "";

  snapshot.forEach(doc => {
    const data = doc.data();
    labels.push(data.label);
    values.push(data.value);
    ids.push(doc.id);

    const li = document.createElement("li");
    li.innerHTML = `
      ${data.label} - ${data.value}
      <button onclick="editData('${doc.id}', '${data.label}', ${data.value})">Edit</button>
      <button onclick="deleteData('${doc.id}')">Delete</button>
    `;
    dataList.appendChild(li);
  });

  createChart();
});

// 🔐 AUTH FUNCTIONS
function signup() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  auth.createUserWithEmailAndPassword(email, password)
    .then(() => alert("Signup successful"))
    .catch(err => alert(err.message));
}

function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  auth.signInWithEmailAndPassword(email, password)
    .catch(err => alert(err.message));
}

function logout() {
  auth.signOut();
}

// 👤 AUTH STATE + ROLE CHECK
auth.onAuthStateChanged(user => {
  if (user) {
    currentUser = user;

    db.collection("users").doc(user.uid).get().then(doc => {
      if (doc.exists && doc.data().role === "admin") {
        isAdmin = true;
        document.getElementById("adminPanel").style.display = "block";
        document.getElementById("dataControls").style.display = "block";
      } else {
        isAdmin = false;
        document.getElementById("adminPanel").style.display = "none";
        document.getElementById("dataControls").style.display = "none";
      }
    });

    document.getElementById("authSection").style.display = "none";
    document.getElementById("userSection").style.display = "block";
    document.getElementById("userEmail").innerText =
      "Logged in as: " + user.email;

  } else {
    currentUser = null;
    isAdmin = false;
    document.getElementById("authSection").style.display = "block";
    document.getElementById("userSection").style.display = "none";
    document.getElementById("adminPanel").style.display = "none";
    document.getElementById("dataControls").style.display = "none";
  }
});
