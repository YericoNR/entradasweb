import { InvitationStudio } from "./services/invitation-studio.js";
import { formatDate } from "./utils/formatters.js";

const state = {
  studio: new InvitationStudio(),
  invites: [],
  filters: {
    search: "",
    sort: "created-desc",
  },
  editingId: null,
};

const elements = {
  connectButton: document.querySelector("#connect-workspace"),
  newInviteButton: document.querySelector("#new-invite"),
  exportJsonButton: document.querySelector("#export-json"),
  importJsonButton: document.querySelector("#import-json"),
  importFile: document.querySelector("#import-file"),
  searchInput: document.querySelector("#search-input"),
  sortSelect: document.querySelector("#sort-select"),
  grid: document.querySelector("#invites-grid"),
  stats: document.querySelector("#stats"),
  workspaceState: document.querySelector("#workspace-state"),
  feedbackBanner: document.querySelector("#feedback-banner"),
  dialog: document.querySelector("#invite-dialog"),
  form: document.querySelector("#invite-form"),
  dialogTitle: document.querySelector("#dialog-title"),
  cancelDialogButton: document.querySelector("#cancel-dialog"),
};

bootstrap();

function bootstrap() {
  wireEvents();
  render();
}

function wireEvents() {
  elements.connectButton.addEventListener("click", () => {
    runAction(async () => {
      await state.studio.connectWorkspace();
      showFeedback("Carpeta raiz conectada. Ya puedes crear, importar y exportar invitaciones.", "success");
      await reloadInvites();
    });
  });

  elements.newInviteButton.addEventListener("click", () => {
    if (!state.studio.isWorkspaceReady()) {
      showFeedback("Primero debes seleccionar la carpeta raiz para que el navegador pueda escribir archivos.", "error");
      return;
    }
    openDialog();
  });

  elements.exportJsonButton.addEventListener("click", () => {
    runAction(async () => {
      await state.studio.exportCatalog();
      showFeedback("Catalogo exportado correctamente.", "success");
    });
  });

  elements.importJsonButton.addEventListener("click", () => {
    if (!state.studio.isWorkspaceReady()) {
      showFeedback("Selecciona primero la carpeta raiz antes de importar un catalogo.", "error");
      return;
    }
    elements.importFile.click();
  });

  elements.importFile.addEventListener("change", (event) => {
    runAction(async () => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }

      await state.studio.importCatalog(file);
      await reloadInvites();
      elements.importFile.value = "";
      showFeedback("Catalogo importado y carpetas regeneradas correctamente.", "success");
    });
  });

  elements.searchInput.addEventListener("input", (event) => {
    state.filters.search = event.target.value.trim().toLowerCase();
    render();
  });

  elements.sortSelect.addEventListener("change", (event) => {
    state.filters.sort = event.target.value;
    render();
  });

  elements.form.addEventListener("submit", (event) => {
    event.preventDefault();
    runAction(async () => {
      const formData = new FormData(elements.form);
      const payload = {
        nombre: String(formData.get("nombre") ?? "").trim(),
        personas: Number(formData.get("personas")),
        saludo: String(formData.get("saludo") ?? "Bienvenido"),
      };

      if (!payload.nombre) {
        throw new Error("Debes escribir el nombre del invitado.");
      }

      if (!Number.isFinite(payload.personas) || payload.personas < 1) {
        throw new Error("La cantidad de personas debe ser mayor a 0.");
      }

      if (state.editingId) {
        await state.studio.updateInvitation(state.editingId, payload);
        showFeedback(`Invitacion ${state.editingId} actualizada correctamente.`, "success");
      } else {
        const created = await state.studio.createInvitation(payload);
        showFeedback(`Invitacion ${created.id} creada correctamente.`, "success");
      }

      elements.dialog.close();
      elements.form.reset();
      state.editingId = null;
      await reloadInvites();
    });
  });

  elements.cancelDialogButton.addEventListener("click", () => {
    elements.dialog.close();
  });

  elements.grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) {
      return;
    }

    const { action, id } = button.dataset;
    if (!id) {
      return;
    }

    runAction(async () => {
      switch (action) {
        case "open":
          await state.studio.openInvitation(id);
          break;
        case "edit":
          openDialog(state.invites.find((invite) => invite.id === id));
          break;
        case "duplicate":
          await state.studio.duplicateInvitation(id);
          await reloadInvites();
          showFeedback(`Invitacion ${id} duplicada correctamente.`, "success");
          break;
        case "download":
          await state.studio.downloadInvitation(id);
          showFeedback(`ZIP de ${id} generado correctamente.`, "success");
          break;
        case "copy-link":
          await navigator.clipboard.writeText(state.studio.getInvitationUrl(id));
          showFeedback(`Enlace de ${id} copiado al portapapeles.`, "success");
          break;
        case "copy-whatsapp":
          await navigator.clipboard.writeText(state.studio.getWhatsAppMessage(id));
          showFeedback(`Mensaje de WhatsApp de ${id} copiado.`, "success");
          break;
        case "delete":
          if (window.confirm("Esta accion eliminara la carpeta completa de la invitacion. Deseas continuar?")) {
            await state.studio.deleteInvitation(id);
            await reloadInvites();
            showFeedback(`Invitacion ${id} eliminada correctamente.`, "success");
          }
          break;
        default:
          break;
      }
    });
  });
}

async function reloadInvites() {
  state.invites = await state.studio.listInvitations();
  render();
}

function render() {
  renderWorkspaceState();
  renderControls();
  renderStats();
  renderInvites();
}

function renderWorkspaceState() {
  elements.workspaceState.textContent = state.studio.workspaceLabel;
}

function renderControls() {
  const isReady = state.studio.isWorkspaceReady();
  elements.newInviteButton.disabled = !isReady;
  elements.importJsonButton.disabled = !isReady;
  elements.exportJsonButton.disabled = !isReady;
}

function renderStats() {
  const totalPeople = state.invites.reduce((sum, invite) => sum + invite.personas, 0);
  elements.stats.innerHTML = [
    statCard("Invitaciones", state.invites.length),
    statCard("Enlaces", state.invites.length),
    statCard("Personas", totalPeople),
  ].join("");
}

function renderInvites() {
  const filtered = [...state.invites]
    .filter((invite) => {
      if (!state.filters.search) {
        return true;
      }
      const haystack = `${invite.id} ${invite.nombre}`.toLowerCase();
      return haystack.includes(state.filters.search);
    })
    .sort(sorters[state.filters.sort]);

  elements.grid.innerHTML = filtered.map((invite) => `
    <article class="invite-card">
      <div class="invite-card__header">
        <img class="qr-preview" src="${invite.qrDataUrl || ""}" alt="QR de ${invite.nombre}">
        <div>
          <p class="eyebrow">${invite.id}</p>
          <h2>${invite.nombre}</h2>
          <p class="muted">Valida para ${invite.personas} personas.</p>
          <span class="pill">${invite.confirmado ? "Confirmado" : "Pendiente"}</span>
        </div>
      </div>
      <div class="invite-card__meta">
        <span class="muted">Creada: ${formatDate(invite.createdAt)}</span>
        <span class="muted">${state.studio.getInvitationUrl(invite.id)}</span>
      </div>
      <div class="invite-card__actions">
        ${actionButton("Abrir", "open", invite.id)}
        ${actionButton("Editar", "edit", invite.id)}
        ${actionButton("Duplicar", "duplicate", invite.id)}
        ${actionButton("ZIP", "download", invite.id)}
        ${actionButton("Copiar enlace", "copy-link", invite.id)}
        ${actionButton("WhatsApp", "copy-whatsapp", invite.id)}
        ${actionButton("Eliminar", "delete", invite.id, "btn--danger")}
      </div>
    </article>
  `).join("");
}

function openDialog(invite = null) {
  state.editingId = invite?.id ?? null;
  elements.dialogTitle.textContent = invite ? `Editar ${invite.id}` : "Nueva invitacion";
  elements.form.nombre.value = invite?.nombre ?? "";
  elements.form.personas.value = invite?.personas ?? 1;
  elements.form.saludo.value = invite?.saludo ?? "Bienvenido";
  elements.dialog.showModal();
}

function statCard(label, value) {
  return `<div class="stat-card"><strong>${value}</strong><span class="muted">${label}</span></div>`;
}

function actionButton(label, action, id, className = "") {
  return `<button class="btn ${className}" data-action="${action}" data-id="${id}" type="button">${label}</button>`;
}

async function runAction(action) {
  try {
    await action();
  } catch (error) {
    console.error(error);
    showFeedback(error?.message ?? "Ocurrio un error inesperado.", "error");
  }
}

function showFeedback(message, type = "info") {
  elements.feedbackBanner.className = `feedback-banner feedback-banner--${type}`;
  elements.feedbackBanner.innerHTML = message;
}

const sorters = {
  "created-desc": (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  "created-asc": (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
  "name-asc": (a, b) => a.nombre.localeCompare(b.nombre, "es"),
  "name-desc": (a, b) => b.nombre.localeCompare(a.nombre, "es"),
};
