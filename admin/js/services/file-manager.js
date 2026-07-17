export class FileManager {
  async ensureWorkspaceStructure(rootHandle) {
    await rootHandle.getDirectoryHandle("template", { create: true });
    await rootHandle.getDirectoryHandle("invitaciones", { create: true });
    await rootHandle.getDirectoryHandle("data", { create: true });
  }

  async generateInvitationBundle(invite, adminConfig, options = {}) {
    const root = await getBoundRoot();
    const templateHandle = await root.getDirectoryHandle("template");
    const invitationsHandle = await root.getDirectoryHandle("invitaciones", { create: true });
    const inviteHandle = await invitationsHandle.getDirectoryHandle(invite.id, { create: true });

    if (options.overwrite) {
      await clearDirectory(inviteHandle);
    }

    await copyDirectory(templateHandle, inviteHandle);
    await writeJson(inviteHandle, "invite.json", invite);
    await updateEmbeddedInvite(inviteHandle, invite);
    await writeQrAssets(inviteHandle, invite, adminConfig.publicBaseUrl);
  }

  async deleteInvitationFolder(id) {
    const root = await getBoundRoot();
    const invitationsHandle = await root.getDirectoryHandle("invitaciones");
    await invitationsHandle.removeEntry(id, { recursive: true });
  }

  async readQrDataUrl(id) {
    try {
      const root = await getBoundRoot();
      const inviteHandle = await (await root.getDirectoryHandle("invitaciones")).getDirectoryHandle(id);
      const qrHandle = await inviteHandle.getFileHandle("qr.svg");
      const file = await qrHandle.getFile();
      return URL.createObjectURL(file);
    } catch {
      return "";
    }
  }

  async collectInvitationFiles(id) {
    const root = await getBoundRoot();
    const invitationHandle = await (await root.getDirectoryHandle("invitaciones")).getDirectoryHandle(id);
    return readDirectoryRecursive(invitationHandle, "");
  }

  downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

async function getBoundRoot() {
  return window.__invitationRootHandle;
}

async function copyDirectory(sourceHandle, targetHandle) {
  for await (const [name, handle] of sourceHandle.entries()) {
    if (handle.kind === "file") {
      const sourceFile = await handle.getFile();
      const targetFileHandle = await targetHandle.getFileHandle(name, { create: true });
      const writable = await targetFileHandle.createWritable();
      await writable.write(await sourceFile.arrayBuffer());
      await writable.close();
      continue;
    }

    const childTarget = await targetHandle.getDirectoryHandle(name, { create: true });
    await copyDirectory(handle, childTarget);
  }
}

async function writeJson(directoryHandle, fileName, data) {
  const handle = await directoryHandle.getFileHandle(fileName, { create: true });
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify(data, null, 2));
  await writable.close();
}

async function clearDirectory(directoryHandle) {
  for await (const [name] of directoryHandle.entries()) {
    await directoryHandle.removeEntry(name, { recursive: true });
  }
}

async function updateEmbeddedInvite(inviteHandle, invite) {
  const indexHandle = await inviteHandle.getFileHandle("index.html");
  const file = await indexHandle.getFile();
  const html = await file.text();
  const updated = html.replace(
    '<script type="application/json" id="embedded-invite-data">{}</script>',
    `<script type="application/json" id="embedded-invite-data">${JSON.stringify(invite)}</script>`
  );
  const writable = await indexHandle.createWritable();
  await writable.write(updated);
  await writable.close();
}

async function writeQrAssets(inviteHandle, invite, publicBaseUrl) {
  const url = `${publicBaseUrl.replace(/\/$/, "")}/${invite.id}/`;
  const qrDataUrl = createQrDataUrl(url, 640);
  const qrSvg = createQrSvg(qrDataUrl, invite.id);
  const svgHandle = await inviteHandle.getFileHandle("qr.svg", { create: true });
  const svgWritable = await svgHandle.createWritable();
  await svgWritable.write(qrSvg);
  await svgWritable.close();

  const pngBlob = await createQrPngBlob(qrDataUrl);
  const pngHandle = await inviteHandle.getFileHandle("qr.png", { create: true });
  const pngWritable = await pngHandle.createWritable();
  await pngWritable.write(await pngBlob.arrayBuffer());
  await pngWritable.close();
}

function createQrSvg(pngDataUrl, label) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 364">
      <rect width="320" height="364" fill="#ffffff"/>
      <image href="${pngDataUrl}" x="0" y="0" width="320" height="320"/>
      <text x="160" y="346" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#000000">${label}</text>
    </svg>
  `.trim();
}

async function createQrPngBlob(qrDataUrl) {
  const response = await fetch(qrDataUrl);
  return await response.blob();
}

function createQrDataUrl(content, size) {
  const qr = new globalThis.QRious({
    value: content,
    size,
    level: "H",
    background: "white",
    foreground: "black",
    padding: 24,
  });

  return qr.toDataURL("image/png");
}

async function readDirectoryRecursive(directoryHandle, prefix) {
  const files = [];

  for await (const [name, handle] of directoryHandle.entries()) {
    const nextPath = prefix ? `${prefix}/${name}` : name;
    if (handle.kind === "file") {
      const file = await handle.getFile();
      files.push({ path: nextPath, buffer: await file.arrayBuffer() });
      continue;
    }

    files.push(...await readDirectoryRecursive(handle, nextPath));
  }

  return files;
}
