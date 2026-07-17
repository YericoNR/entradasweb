# Invitation Studio

Proyecto local con dos capas desacopladas:

- `template/`: invitación cinematográfica autónoma y modular.
- `admin/`: panel generador que crea carpetas independientes dentro de `invitaciones/`.

## Flujo

1. Abre `admin/index.html` en un navegador Chromium moderno.
2. Pulsa `Seleccionar carpeta raíz` y elige esta carpeta del proyecto.
3. Usa `Crear invitación`.
4. El panel copiará `template/` a `invitaciones/A00X/`, escribirá `invite.json`, incrustará un fallback en `index.html`, generará `qr.svg`, preparará `qr.png` y permitirá descargar un ZIP.

## Estructura objetivo

```text
/
  admin/
  data/
    config.json
    catalog.json
  invitaciones/
    A001/
      index.html
      invite.json
      qr.svg
      qr.png
      css/
      js/
      assets/
  template/
```

## Nota técnica

- La escritura real de carpetas/archivos se hace con File System Access API, por eso el panel está diseñado para Chrome/Edge.
- La invitación intenta leer `invite.json`; además se inyecta un fallback embebido para soportar apertura local directa cuando `fetch()` sobre `file://` esté restringido.
