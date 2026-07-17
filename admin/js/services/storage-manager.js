export class StorageManager {
  constructor() {
    this.rootHandle = null;
    this.catalogCache = [];
    this.configCache = null;
  }

  async bindWorkspace(rootHandle) {
    this.rootHandle = rootHandle;
    window.__invitationRootHandle = rootHandle;
  }

  async readCatalog() {
    const handle = await this.ensureFile("data", "catalog.json", "[]");
    const file = await handle.getFile();
    const catalog = JSON.parse(await file.text() || "[]");
    this.catalogCache = catalog;
    return catalog;
  }

  async writeCatalog(catalog) {
    this.catalogCache = catalog;
    const handle = await this.ensureFile("data", "catalog.json", "[]");
    const writable = await handle.createWritable();
    await writable.write(JSON.stringify(catalog, null, 2));
    await writable.close();
  }

  async getConfig() {
    const handle = await this.ensureFile("data", "config.json", JSON.stringify(defaultAdminConfig, null, 2));
    const file = await handle.getFile();
    this.configCache = JSON.parse(await file.text());
    return this.configCache;
  }

  createInvitationRecord(catalog, payload) {
    const highestNumericId = catalog.reduce((max, invite) => {
      const numeric = Number(String(invite.id ?? "").replace(/^A/, ""));
      return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
    }, 0);
    const nextId = `A${String(highestNumericId + 1).padStart(3, "0")}`;
    return {
      id: nextId,
      nombre: payload.nombre,
      personas: payload.personas,
      saludo: payload.saludo,
      token: crypto.randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase(),
      confirmado: false,
      createdAt: new Date().toISOString(),
    };
  }

  async ensureFile(folderName, fileName, fallbackContent) {
    const folderHandle = await this.rootHandle.getDirectoryHandle(folderName, { create: true });
    try {
      return await folderHandle.getFileHandle(fileName);
    } catch {
      const fileHandle = await folderHandle.getFileHandle(fileName, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(fallbackContent);
      await writable.close();
      return fileHandle;
    }
  }
}

const defaultAdminConfig = {
  projectName: "Invitacion Cinematografica",
  publicBaseUrl: "https://dominio.com/invitaciones"
};
