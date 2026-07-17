async function readJson(url) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`No se pudo cargar ${url}`);
  }
  return response.json();
}

function readEmbeddedInvite() {
  const element = document.querySelector("#embedded-invite-data");
  if (!element?.textContent) {
    return null;
  }

  try {
    const parsed = JSON.parse(element.textContent);
    return parsed && parsed.id ? parsed : null;
  } catch {
    return null;
  }
}

export async function loadExperienceConfig() {
  const [siteConfig, inviteConfig] = await Promise.all([
    readJson("./config.json"),
    readInviteConfig(),
  ]);

  return {
    ...siteConfig,
    invite: inviteConfig,
  };
}

async function readInviteConfig() {
  try {
    return await readJson("./invite.json");
  } catch (error) {
    const embeddedInvite = readEmbeddedInvite();
    if (embeddedInvite) {
      return embeddedInvite;
    }
    throw error;
  }
}
