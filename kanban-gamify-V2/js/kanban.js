// kanban.js — affichage + drag & drop

function renderBoard(projects) {
  const colBacklog = document.getElementById("column-backlog");
  const colInProgress = document.getElementById("column-in_progress");
  const colDone = document.getElementById("column-done");

  colBacklog.innerHTML = "";
  colInProgress.innerHTML = "";
  colDone.innerHTML = "";

  projects.forEach((project) => {
    const card = createProjectCard(project);
    if (project.status === "backlog") colBacklog.appendChild(card);
    else if (project.status === "in_progress") colInProgress.appendChild(card);
    else if (project.status === "done") colDone.appendChild(card);
  });
}

function createProjectCard(project) {
  const card = document.createElement("article");
  card.className = "project-card";
  card.draggable = true;
  card.dataset.id = project.id;

  const totalTasks = project.tasks.length;
  const doneTasks = project.tasks.filter((t) => t.done).length;
  const progressPercent =
    totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

  let statusLabel = "";
  if (project.status === "backlog") statusLabel = "📝 Backlog";
  else if (project.status === "in_progress") statusLabel = "🚀 En cours";
  else statusLabel = "🏆 Terminé";

  let overdue = "";
  if (project.dueDate && project.status !== "done") {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(project.dueDate);
    due.setHours(0, 0, 0, 0);
    if (due < today) {
      overdue = "<span class='overdue'>🔥 En retard</span>";
    }
  }

  card.innerHTML = `
    <div class="project-header">
      <div>
        <div class="project-title">${project.name}</div>
        ${
          project.tag
            ? `<div class="project-tag">${project.tag}</div>`
            : ""
        }
      </div>
      <div class="project-actions">
        <button class="btn-icon edit" title="Modifier">✏️</button>
        <button class="btn-icon delete" title="Supprimer">🗑️</button>
      </div>
    </div>

    <p class="project-description">
      ${project.description ? project.description : ""}
    </p>

    <div class="progress-bar">
      <div class="progress-fill" style="width:${progressPercent}%"></div>
    </div>

    <div class="status-badge status-${project.status}">
      ${statusLabel}
    </div>

    <div class="project-footer">
      ${overdue}
      <br />
      <small>
        ${doneTasks}/${totalTasks} tâches — XP : ${project.xp || 0}
      </small>
    </div>
  `;

  // Modifier
  card.querySelector(".edit").addEventListener("click", (e) => {
    e.stopPropagation();
    openModal(project.id);
  });

  // Supprimer
  card.querySelector(".delete").addEventListener("click", (e) => {
    e.stopPropagation();
    if (confirm("Voulez-vous vraiment supprimer ce projet ?")) {
      deleteProject(project.id);
    }
  });

  // Drag events
  card.addEventListener("dragstart", (e) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(project.id));
    card.classList.add("dragging");
  });

  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
  });

  return card;
}

function setupColumnDropzones() {
  const columns = document.querySelectorAll(".kanban-column");

  columns.forEach((column) => {
    const body = column.querySelector(".kanban-column-body");
    const status = column.dataset.status;

    body.addEventListener("dragover", (e) => {
      e.preventDefault();
      column.classList.add("drag-over");
    });

    body.addEventListener("dragleave", () => {
      column.classList.remove("drag-over");
    });

    body.addEventListener("drop", (e) => {
      e.preventDefault();
      column.classList.remove("drag-over");

      const idStr = e.dataTransfer.getData("text/plain");
      const id = Number(idStr);
      if (!isNaN(id)) {
        moveProjectToStatus(id, status);
      }
    });
  });
}
