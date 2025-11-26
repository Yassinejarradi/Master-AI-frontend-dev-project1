// app.js — logique principale (sans export/import)

let projects = [];
let editingProjectId = null;
let currentTasks = [];
let currentFilterQuery = "";
let currentFilterTag = "all";

document.addEventListener("DOMContentLoaded", initApp);

function initApp() {
  projects = loadProjects();
  setupColumnDropzones();
  attachGlobalListeners();
  refreshUI();
}

function attachGlobalListeners() {
  document
    .getElementById("btn-new-project")
    .addEventListener("click", () => openModal(null));

  document
    .getElementById("modal-close-btn")
    .addEventListener("click", closeModal);

  document
    .getElementById("modal-cancel-btn")
    .addEventListener("click", closeModal);

  document
    .getElementById("modal-add-task-btn")
    .addEventListener("click", addTaskToModal);

  document
    .getElementById("project-form")
    .addEventListener("submit", handleFormSubmit);

  document
    .getElementById("search-input")
    .addEventListener("input", (e) => {
      currentFilterQuery = e.target.value.toLowerCase();
      refreshUI();
    });

  document
    .getElementById("tag-filter")
    .addEventListener("change", (e) => {
      currentFilterTag = e.target.value;
      refreshUI();
    });

  document
    .getElementById("btn-demo")
    .addEventListener("click", loadDemoProjects);
}

/* ==== MODAL ==== */

function openModal(projectId = null) {
  editingProjectId = projectId;

  const overlay = document.getElementById("project-modal-overlay");
  overlay.classList.add("open");

  const name = document.getElementById("project-name");
  const desc = document.getElementById("project-description");
  const status = document.getElementById("project-status");
  const tag = document.getElementById("project-tag");
  const start = document.getElementById("project-start");
  const due = document.getElementById("project-due");
  const title = document.getElementById("modal-title");
  const submitBtn = document.getElementById("modal-submit-btn");

  if (projectId === null) {
    title.textContent = "Nouveau projet";
    submitBtn.textContent = "Créer le projet";

    name.value = "";
    desc.value = "";
    status.value = "backlog";
    tag.value = "";
    start.value = "";
    due.value = "";
    currentTasks = [];
  } else {
    title.textContent = "Modifier le projet";
    submitBtn.textContent = "Enregistrer";

    const project = projects.find((p) => p.id === projectId);
    if (!project) return;

    name.value = project.name;
    desc.value = project.description || "";
    status.value = project.status;
    tag.value = project.tag || "";
    start.value = project.startDate || "";
    due.value = project.dueDate || "";
    currentTasks = project.tasks.map((t) => ({ ...t }));
  }

  renderModalTasks();
}

function closeModal() {
  document.getElementById("project-modal-overlay").classList.remove("open");
  editingProjectId = null;
  currentTasks = [];
}

/* ==== TASKS IN MODAL ==== */

function addTaskToModal() {
  const input = document.getElementById("modal-task-input");
  const title = input.value.trim();
  if (!title) return;

  const newTask = {
    id: Date.now(),
    title,
    done: false,
  };
  currentTasks.push(newTask);
  input.value = "";
  renderModalTasks();
}

function renderModalTasks() {
  const list = document.getElementById("modal-task-list");
  list.innerHTML = "";

  if (currentTasks.length === 0) {
    list.innerHTML =
      "<li style='font-size:0.8rem;color:#6b7280;'>Aucune tâche pour l'instant.</li>";
    return;
  }

  currentTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "modal-task-item";

    li.innerHTML = `
      <div>
        <input type="checkbox" ${task.done ? "checked" : ""} />
        <span class="modal-task-title ${
          task.done ? "done" : ""
        }">${task.title}</span>
      </div>
      <button class="btn-icon delete" title="Supprimer la tâche">🗑️</button>
    `;

    const checkbox = li.querySelector("input[type='checkbox']");
    const deleteBtn = li.querySelector(".delete");
    const titleSpan = li.querySelector(".modal-task-title");

    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      titleSpan.classList.toggle("done", task.done);
    });

    deleteBtn.addEventListener("click", () => {
      currentTasks = currentTasks.filter((t) => t.id !== task.id);
      renderModalTasks();
    });

    list.appendChild(li);
  });
}

/* ==== FORM SUBMIT ==== */

function handleFormSubmit(e) {
  e.preventDefault();

  const name = document.getElementById("project-name").value.trim();
  const desc = document.getElementById("project-description").value.trim();
  const status = document.getElementById("project-status").value;
  const tag = document.getElementById("project-tag").value.trim();
  const start = document.getElementById("project-start").value;
  const due = document.getElementById("project-due").value;

  if (!name) {
    alert("Le nom du projet est obligatoire.");
    return;
  }

  const xp = currentTasks.filter((t) => t.done).length * 10;

  if (editingProjectId === null) {
    const newProject = {
      id: Date.now(),
      name,
      description: desc,
      status,
      tag,
      startDate: start || null,
      dueDate: due || null,
      tasks: currentTasks.slice(),
      xp,
      createdAt: new Date().toISOString(),
    };
    projects.push(newProject);
  } else {
    const p = projects.find((p) => p.id === editingProjectId);
    if (!p) return;

    p.name = name;
    p.description = desc;
    p.status = status;
    p.tag = tag;
    p.startDate = start || null;
    p.dueDate = due || null;
    p.tasks = currentTasks.slice();
    p.xp = xp;
  }

  saveProjects(projects);
  closeModal();
  refreshUI();
}

/* ==== DELETE PROJECT ==== */

function deleteProject(id) {
  projects = projects.filter((p) => p.id !== id);
  saveProjects(projects);
  refreshUI();
}

/* ==== MOVE PROJECT (DRAG) ==== */

function moveProjectToStatus(id, newStatus) {
  const p = projects.find((p) => p.id === id);
  if (!p) return;
  p.status = newStatus;
  saveProjects(projects);
  refreshUI();
}

/* ==== FILTER + RENDER ==== */

function getFilteredProjects() {
  return projects.filter((p) => {
    const text =
      (p.name || "").toLowerCase() +
      " " +
      (p.description || "").toLowerCase();

    const matchesQuery =
      currentFilterQuery === "" || text.includes(currentFilterQuery);

    const matchesTag =
      currentFilterTag === "all" ||
      (p.tag && p.tag.toLowerCase() === currentFilterTag.toLowerCase());

    return matchesQuery && matchesTag;
  });
}

function refreshUI() {
  const filtered = getFilteredProjects();
  renderBoard(filtered);
}

/* ==== DEMO DATA ==== */

function loadDemoProjects() {
  projects = [
    {
      id: 1,
      name: "Application de Vote CGEM",
      description: "Module de vote interne (élections régionales).",
      status: "in_progress",
      tag: "Laravel",
      startDate: "2025-01-10",
      dueDate: "2025-02-10",
      tasks: [
        { id: 11, title: "Migration BD", done: true },
        { id: 12, title: "Import Excel candidats", done: false },
        { id: 13, title: "Export PDF bulletins", done: false },
      ],
      xp: 10,
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      name: "Plateforme IoT – Qualité de l'air",
      description: "Capteurs ESP32 + dashboard temps réel.",
      status: "backlog",
      tag: "IoT",
      startDate: null,
      dueDate: null,
      tasks: [],
      xp: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 3,
      name: "Dashboard Support IT",
      description: "Suivi des tickets incidents & demandes.",
      status: "done",
      tag: "React",
      startDate: "2024-11-01",
      dueDate: "2024-12-01",
      tasks: [
        { id: 31, title: "Page liste tickets", done: true },
        { id: 32, title: "Détail ticket + commentaires", done: true },
        { id: 33, title: "Filtre par priorité", done: true },
      ],
      xp: 30,
      createdAt: new Date().toISOString(),
    },
  ];

  saveProjects(projects);
  refreshUI();
}
