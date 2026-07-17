import { StorageManager } from "./storage-manager.js";
import { FileManager } from "./file-manager.js";
import { QRGenerator } from "./qr-generator.js";
import { ZipBuilder } from "./zip-builder.js";

export class InvitationStudio {
  constructor() {
    this.storage = new StorageManager();
    this.files = new FileManager();
    this.qr = new QRGenerator();
    this.zipBuilder = new ZipBuilder();
    this.workspaceLabel = "Selecciona la carpeta raiz del proyecto para comenzar.";
  }

  isWorkspaceReady() {
    return Boolean(this.storage.rootHandle);
  }

  async connectWorkspace() {
    if (!window.showDirectoryPicker) {
      throw new Error("Tu navegador no soporta seleccion de carpetas. Usa Chrome o Edge reciente.");
    }

    const rootHandle = await window.showDirectoryPicker({ mode: "readwrite" });
    await this.storage.bindWorkspace(rootHandle);
    await this.files.ensureWorkspaceStructure(rootHandle);
    this.workspaceLabel = `Workspace conectado: ${rootHandle.name}`;
  }

  async listInvitations() {
    this.ensureWorkspace();
    await this.storage.getConfig();
    const catalog = await this.storage.readCatalog();

    return Promise.all(catalog.map(async (invite) => ({
      ...invite,
      qrDataUrl: await this.files.readQrDataUrl(invite.id),
    })));
  }

  async createInvitation(payload) {
    this.ensureWorkspace();
    const catalog = await this.storage.readCatalog();
    const nextInvite = this.storage.createInvitationRecord(catalog, payload);
    await this.files.generateInvitationBundle(nextInvite, await this.storage.getConfig());
    catalog.push(nextInvite);
    await this.storage.writeCatalog(catalog);
    return nextInvite;
  }

  async updateInvitation(id, payload) {
    this.ensureWorkspace();
    const catalog = await this.storage.readCatalog();
    const index = catalog.findIndex((invite) => invite.id === id);
    if (index < 0) {
      throw new Error(`No se encontro la invitacion ${id}.`);
    }

    catalog[index] = { ...catalog[index], ...payload, updatedAt: new Date().toISOString() };
    await this.files.generateInvitationBundle(catalog[index], await this.storage.getConfig(), { overwrite: true });
    await this.storage.writeCatalog(catalog);
  }

  async duplicateInvitation(id) {
    this.ensureWorkspace();
    const catalog = await this.storage.readCatalog();
    const original = catalog.find((invite) => invite.id === id);
    if (!original) {
      throw new Error(`No se encontro la invitacion ${id}.`);
    }

    const duplicate = this.storage.createInvitationRecord(catalog, {
      nombre: `${original.nombre} (Copia)`,
      personas: original.personas,
      saludo: original.saludo,
    });

    await this.files.generateInvitationBundle(duplicate, await this.storage.getConfig());
    catalog.push(duplicate);
    await this.storage.writeCatalog(catalog);
  }

  async deleteInvitation(id) {
    this.ensureWorkspace();
    const catalog = await this.storage.readCatalog();
    await this.files.deleteInvitationFolder(id);
    await this.storage.writeCatalog(catalog.filter((invite) => invite.id !== id));
  }

  async downloadInvitation(id) {
    this.ensureWorkspace();
    const files = await this.files.collectInvitationFiles(id);
    const blob = this.zipBuilder.build(`${id}.zip`, files);
    this.files.downloadBlob(blob, `${id}.zip`);
  }

  async exportCatalog() {
    this.ensureWorkspace();
    const catalog = await this.storage.readCatalog();
    const blob = new Blob([JSON.stringify(catalog, null, 2)], { type: "application/json" });
    this.files.downloadBlob(blob, "catalogo-invitaciones.json");
  }

  async importCatalog(file) {
    this.ensureWorkspace();
    const catalog = JSON.parse(await file.text());
    await this.storage.writeCatalog(catalog);
    const config = await this.storage.getConfig();
    for (const invite of catalog) {
      await this.files.generateInvitationBundle(invite, config, { overwrite: true });
    }
  }

  async openInvitation(id) {
    const url = `../invitaciones/${id}/index.html`;
    window.open(url, "_blank", "noopener");
  }

  getInvitationUrl(id) {
    const configuredBase = this.storage.configCache?.publicBaseUrl?.trim();
    if (configuredBase) {
      return `${configuredBase.replace(/\/$/, "")}/${id}/`;
    }
    return `../invitaciones/${id}/`;
  }

  getWhatsAppMessage(id) {
    const invite = this.storage.catalogCache.find((entry) => entry.id === id);
    if (!invite) {
      return "";
    }

    return [
      `Hola ${invite.nombre}.`,
      "",
      "Con mucho carino queremos invitarte a celebrar los XV anos de Jarley Leniss.",
      `Tu invitacion es valida para ${invite.personas} personas.`,
      "",
      this.getInvitationUrl(id),
      "",
      "Te esperamos.",
    ].join("\n");
  }

  ensureWorkspace() {
    if (!this.storage.rootHandle) {
      throw new Error("Debes seleccionar la carpeta raiz primero.");
    }
  }
}
