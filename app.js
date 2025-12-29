import { auth, db } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// =====================
// Register
// =====================
const registerBtn = document.getElementById("registerBtn");
registerBtn.addEventListener("click", () => {
  const email = document.getElementById("regEmail").value;
  const pass = document.getElementById("regPass").value;

  createUserWithEmailAndPassword(auth, email, pass)
    .then(() => alert("Registered Successfully!"))
    .catch((error) => alert(error.message));
});

// =====================
// Login
// =====================
const loginBtn = document.getElementById("loginBtn");
loginBtn.addEventListener("click", () => {
  const email = document.getElementById("loginEmail").value;
  const pass = document.getElementById("loginPass").value;

  signInWithEmailAndPassword(auth, email, pass)
    .then(() => alert("Login Successful!"))
    .catch((error) => alert(error.message));
});

// =====================
// Add Task (Cloudinary + Firestore)
// =====================
const addTaskBtn = document.getElementById("addTaskBtn");
addTaskBtn.addEventListener("click", async () => {
  const title = document.getElementById("taskTitle").value;
  const description = document.getElementById("taskDesc").value;
  const assignedTo = document.getElementById("taskAssign").value;
  const file = document.getElementById("taskImage").files[0];
  let imageUrl = "";

  // Cloudinary upload
  if(file){
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "Task App"); // Cloudinary preset

    const res = await fetch("https://api.cloudinary.com/v1_1/dkpcdgnxq/image/upload", {
      method: "POST",
      body: formData
    });

    const data = await res.json();
    imageUrl = data.secure_url; // Firestore me save karne ke liye
  }

  // Firestore me task save
  await addDoc(collection(db, "tasks"), {
    title,
    description,
    assignedTo,
    status: "To Do",
    image: imageUrl
  });

  // Inputs clear kar do
  document.getElementById("taskTitle").value = "";
  document.getElementById("taskDesc").value = "";
  document.getElementById("taskAssign").value = "";
  document.getElementById("taskImage").value = "";

  loadTasks(); // Board refresh
});

// =====================
// Load & Display Tasks
// =====================
async function loadTasks(){
  const todoTasks = document.getElementById("todoTasks");
  const inProgressTasks = document.getElementById("inProgressTasks");
  const doneTasks = document.getElementById("doneTasks");

  todoTasks.innerHTML = "";
  inProgressTasks.innerHTML = "";
  doneTasks.innerHTML = "";

  const querySnapshot = await getDocs(collection(db, "tasks"));
  querySnapshot.forEach((taskDoc) => {
    const task = taskDoc.data();
    const div = document.createElement("div");
    div.classList.add("task-div"); // Styling
    div.setAttribute("data-id", taskDoc.id);
    div.setAttribute("draggable", true); // Drag & Drop

    div.innerHTML = `<strong>${task.title}</strong> - ${task.assignedTo}<br>${task.description}<br>
                     <button class="moveBtn btn btn-sm btn-info mt-1">Move</button>
                     <button class="deleteBtn btn btn-sm btn-danger mt-1">Delete</button>`;

    // Show image if exists
    if(task.image){
      const img = document.createElement("img");
      img.src = task.image;
      img.style.width = "100px !important";
      img.style.display = "block !important";
      div.appendChild(img);
    }

    // Move button
    div.querySelector(".moveBtn").addEventListener("click", async () => {
      const newStatus = task.status === "To Do" ? "In Progress" : task.status === "In Progress" ? "Done" : "To Do";
      await updateDoc(doc(db, "tasks", taskDoc.id), { status: newStatus });
      loadTasks();
    });

    // Delete button
    div.querySelector(".deleteBtn").addEventListener("click", async () => {
      await deleteDoc(doc(db, "tasks", taskDoc.id));
      loadTasks();
    });

    // Drag & Drop events
    div.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', taskDoc.id);
    });

    // Append to correct column
    const column = task.status === "To Do" ? todoTasks :
                   task.status === "In Progress" ? inProgressTasks : doneTasks;
    column.appendChild(div);
  });

  // Enable drop on columns
  document.querySelectorAll('.column').forEach(col => {
    col.addEventListener('dragover', e => e.preventDefault());
    col.addEventListener('drop', async e => {
      const id = e.dataTransfer.getData('text/plain');
      const status = col.dataset.status;
      await updateDoc(doc(db, "tasks", id), { status });
      loadTasks();
    });
  });
}

// Initial load
loadTasks();