let db;
let currentDesignId = null;
let currentEquipment = 'primera';
let currentRotation = 0;
let isDragging = false;
let dragStartX = 0;

// Colores predefinidos para equipaciones
const equipmentPresets = {
  primera: {
    name: 'Primera Equipación',
    mainColor: '#c8102e',
    sleeveColor: '#c8102e',
    collarColor: '#003087',
    accentColor: '#003087'
  },
  segunda: {
    name: 'Segunda Equipación',
    mainColor: '#ffffff',
    sleeveColor: '#ffffff',
    collarColor: '#003087',
    accentColor: '#003087'
  },
  tercera: {
    name: 'Tercera Equipación',
    mainColor: '#ffd700',
    sleeveColor: '#ffd700',
    collarColor: '#000000',
    accentColor: '#000000'
  }
};

// ===== IndexedDB =====
const request = indexedDB.open("shirtDesignerDB", 5);

request.onupgradeneeded = function(e) {
  db = e.target.result;
  if (db.objectStoreNames.contains("designs")) db.deleteObjectStore("designs");
  db.createObjectStore("designs", { keyPath: "id", autoIncrement: true });
};

request.onsuccess = function(e) {
  db = e.target.result;
  loadDesigns();
  initializeSleeveClasses();
  applyDesign();
};

request.onerror = function(e) {
  console.error("Error al abrir IndexedDB:", e);
};

// ===== MENÚ HAMBURGUESA =====
function toggleMenu() {
  document.getElementById("menuToggle").classList.toggle("active");
  document.getElementById("controlPanel").classList.toggle("active");
}

function toggleAccordion(id) {
  const content = document.getElementById(id);
  const header = content.previousElementSibling;

  if (content.classList.contains("hidden")) {
    content.classList.remove("hidden");
    header.classList.add("active");
  } else {
    content.classList.add("hidden");
    header.classList.remove("active");
  }
}

function closeMenu() {
  document.getElementById("menuToggle").classList.remove("active");
  document.getElementById("controlPanel").classList.remove("active");
}

document.addEventListener("click", function(event) {
  const controlPanel = document.getElementById("controlPanel");
  const menuToggle = document.getElementById("menuToggle");
  if (controlPanel && menuToggle) {
    if (!controlPanel.contains(event.target) &&
        !menuToggle.contains(event.target) &&
        controlPanel.classList.contains("active")) {
      closeMenu();
    }
  }
});

// ===== ROTACIÓN 3D =====
function rotateShirt(direction) {
  currentRotation += direction === 'left' ? -15 : 15;
  updateShirtRotation();
}

function resetRotation() {
  currentRotation = 0;
  updateShirtRotation();
}

function updateShirtRotation() {
  const wrapper = document.getElementById("shirt3DWrapper");
  if (wrapper) wrapper.style.transform = `rotateY(${currentRotation}deg)`;
}

// Arrastre
document.addEventListener("DOMContentLoaded", function() {
  const shirtContainer = document.getElementById("shirtContainer");
  if (shirtContainer) {
    shirtContainer.addEventListener("mousedown", startDrag);
    shirtContainer.addEventListener("mousemove", dragShirt);
    shirtContainer.addEventListener("mouseup", endDrag);
    shirtContainer.addEventListener("mouseleave", endDrag);
    shirtContainer.addEventListener("touchstart", startDragTouch);
    shirtContainer.addEventListener("touchmove", dragShirtTouch);
    shirtContainer.addEventListener("touchend", endDrag);
  }
});

function startDrag(e) { isDragging = true; dragStartX = e.clientX; }
function startDragTouch(e) { isDragging = true; dragStartX = e.touches[0].clientX; }

function dragShirt(e) {
  if (!isDragging) return;
  const deltaX = e.clientX - dragStartX;
  const wrapper = document.getElementById("shirt3DWrapper");
  if (wrapper) wrapper.style.transform = `rotateY(${currentRotation + deltaX / 5}deg)`;
}

function dragShirtTouch(e) {
  if (!isDragging) return;
  const deltaX = e.touches[0].clientX - dragStartX;
  const wrapper = document.getElementById("shirt3DWrapper");
  if (wrapper) wrapper.style.transform = `rotateY(${currentRotation + deltaX / 5}deg)`;
}

function endDrag() { isDragging = false; }

// ===== MANGAS =====
function initializeSleeveClasses() {
  const sleeveType = document.getElementById("sleeveType").value;
  document.querySelectorAll(".sleeves-container").forEach(c => {
    c.className = "sleeves-container " + sleeveType;
  });
}

// ===== EQUIPACIONES =====
function selectEquipment(type) {
  currentEquipment = type;
  document.querySelectorAll('.equipment-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelector(`[data-equipment="${type}"]`).classList.add('active');

  const preset = equipmentPresets[type];
  document.getElementById("mainColor").value = preset.mainColor;
  document.getElementById("sleeveColor").value = preset.sleeveColor;
  if (document.getElementById("collarColor")) document.getElementById("collarColor").value = preset.collarColor;
  if (document.getElementById("accentColor")) document.getElementById("accentColor").value = preset.accentColor;

  applyDesign();
}

// ===== SLIDERS =====
function updateStripeCount() {
  document.getElementById("stripeCountValue").textContent = document.getElementById("stripeCount").value;
}

function updateStripeWidth() {
  document.getElementById("stripeWidthValue").textContent = document.getElementById("stripeWidth").value;
}

function updateStripeLength() {
  document.getElementById("stripeLengthValue").textContent = document.getElementById("stripeLength").value;
  applyDesign();
}

function updatePlayerNameWidth() {
  document.getElementById("playerNameWidthValue").textContent = document.getElementById("playerNameWidth").value;
  applyDesign();
}

function updateSponsorSize() {
  document.getElementById("sponsorSizeValue").textContent = document.getElementById("sponsorSize").value;
  applyDesign();
}

// ===== APLICAR DISEÑO =====
function applyDesign() {
  const mainColor    = document.getElementById("mainColor").value;
  const sleeveColor  = document.getElementById("sleeveColor").value;
  const collarColor  = document.getElementById("collarColor") ? document.getElementById("collarColor").value : "#000000";
  const accentColor  = document.getElementById("accentColor") ? document.getElementById("accentColor").value : "#87CEEB";
  const sleeveType   = document.getElementById("sleeveType").value;
  const playerName   = document.getElementById("playerName").value || "NOMBRE";
  const playerNameWidth = document.getElementById("playerNameWidth").value || "100";
  const playerNumber = document.getElementById("playerNumber").value || "7";
  const textColor    = document.getElementById("textColor").value;
  const frontSponsor = document.getElementById("frontSponsor").value;
  const sponsorSize  = document.getElementById("sponsorSize").value || "100";

  // ── Variables CSS de la camiseta ──
  const shirt = document.getElementById("shirt");
  shirt.style.setProperty('--shirt-main',   mainColor);
  shirt.style.setProperty('--shirt-sleeve', sleeveColor);
  shirt.style.setProperty('--shirt-collar', collarColor);
  shirt.style.setProperty('--shirt-accent', accentColor);

  // ── Mangas ──
  document.querySelectorAll(".sleeves-container").forEach(c => {
    c.className = "sleeves-container " + sleeveType;
  });

  // ── Jugador ──
  const playerNameEl = document.getElementById("playerNameBackDisplay");
  playerNameEl.textContent = playerName.toUpperCase();
  playerNameEl.style.color = textColor;
  // Aumentar tamaño de fuente según el valor del slider
  const fontSizePercent = (playerNameWidth / 100) * 100;
  playerNameEl.style.fontSize = (1.2 * (playerNameWidth / 100)) + "em";
  playerNameEl.style.letterSpacing = (3 - (playerNameWidth / 100 * 3)).toFixed(2) + "px";
  playerNameEl.style.transformOrigin = "center";
  document.getElementById("playerNumberBackDisplay").textContent = playerNumber;
  document.getElementById("playerNumberBackDisplay").style.color = textColor;

  // ── Patrocinadores ──
  applySponsors(frontSponsor, sponsorSize);

  // ── Franjas ──
  generateStripes();

  // ── Visibilidad controles franjas ──
  const style = document.getElementById("stripeStyle").value;
  const show = style !== "none";
  const showLength = style === "vertical" || style === "diagonal";
  document.getElementById("stripeColorGroup").style.display = show ? "block" : "none";
  document.getElementById("stripeCountGroup").style.display = show ? "block" : "none";
  document.getElementById("stripeWidthGroup").style.display = show ? "block" : "none";
  document.getElementById("stripeLengthGroup").style.display = showLength ? "block" : "none";
}

// ===== FRANJAS =====
function generateStripes() {
  const container     = document.getElementById("stripesContainer");
  const containerBack = document.getElementById("stripesContainerBack");
  const style  = document.getElementById("stripeStyle").value;
  const color  = document.getElementById("stripeColor").value;
  const count  = parseInt(document.getElementById("stripeCount").value);
  const width  = parseInt(document.getElementById("stripeWidth").value);
  const length = parseInt(document.getElementById("stripeLength").value);

  container.innerHTML = "";
  containerBack.innerHTML = "";

  if (style === 'none') return;

  const createStripe = () => {
    const el = document.createElement("div");
    el.className = "stripe";
    return el;
  };

  if (style === 'vertical') {
    const gap = (100 - width * count) / (count + 1);
    for (let i = 0; i < count; i++) {
      const s = createStripe();
      s.style.left   = gap * (i + 1) + width * i + "%";
      s.style.width  = width + "%";
      s.style.height = length + "%";
      s.style.top    = (100 - length) / 2 + "%";
      container.appendChild(s);
      containerBack.appendChild(s.cloneNode(true));
    }
  } else if (style === 'diagonal') {
    for (let i = 0; i < count; i++) {
      const s = createStripe();
      s.style.width     = (150 * (length / 100)) + "%";
      s.style.height    = width + "%";
      s.style.left      = (i * (100 / count) - (75 * (length / 100))) + "%";
      s.style.top       = "50%";
      s.style.transform = "translateY(-50%) rotate(45deg)";
      container.appendChild(s);
      containerBack.appendChild(s.cloneNode(true));
    }
  }

  document.querySelectorAll(".stripe").forEach(s => { s.style.background = color; });
}

// ===== PATROCINADORES =====
function applySponsors(frontSponsor, sponsorSize) {
  const sponsors = {
    plus500: "PLUS500"
  };

  const sponsorsWithImages = {
    riyadh: "Riyadh Air.png",
    plus500: "PLUS 500.png",
    azerbaijan: "Azerbaijan.png"
  };

  const apply = (textElId, imgElId, sponsor, size, containerId) => {
    const textEl = document.getElementById(textElId);
    const imgEl = document.getElementById(imgElId);
    const containerEl = document.getElementById(containerId);
    
    if (sponsor === "none") { 
      textEl.textContent = ""; 
      textEl.style.display = "none";
      imgEl.style.display = "none";
      containerEl.style.transform = "translate(-50%, -50%)";
    }
    else if (sponsor === "custom") { 
      textEl.textContent = (sponsor || "PATROCINADOR").toUpperCase(); 
      textEl.style.display = "block";
      imgEl.style.display = "none";
      containerEl.style.transform = `translate(-50%, -50%) scale(${size / 100})`;
    }
    else if (sponsorsWithImages[sponsor]) {
      imgEl.src = sponsorsWithImages[sponsor];
      imgEl.style.display = "block";
      textEl.style.display = "none";
      containerEl.style.transform = `translate(-50%, -50%) scale(${size / 100})`;
    }
    else { 
      textEl.textContent = sponsors[sponsor] || ""; 
      textEl.style.display = "block";
      imgEl.style.display = "none";
      containerEl.style.transform = `translate(-50%, -50%) scale(${size / 100})`;
    }
  };

  apply("sponsorTextFront", "sponsorImageFront", frontSponsor, sponsorSize, "sponsorContainerFront");
  apply("sponsorTextBack",  "sponsorImageBack",  frontSponsor, sponsorSize, "sponsorContainerBack");
}

// ===== GUARDAR =====
function saveDesign() {
  const name = document.getElementById("designName").value.trim();
  if (!name) { showMessage("Por favor, pon un nombre al diseño", "error"); return; }

  const playerNumber = document.getElementById("playerNumber").value;
  if (!playerNumber) { showMessage("Por favor, ingresa un número de dorsal", "error"); return; }

  const design = {
    name,
    equipmentType:    currentEquipment,
    mainColor:        document.getElementById("mainColor").value,
    stripeColor:      document.getElementById("stripeColor").value,
    sleeveColor:      document.getElementById("sleeveColor").value,
    sleeveType:       document.getElementById("sleeveType").value,
    collarColor:      document.getElementById("collarColor").value,
    accentColor:      document.getElementById("accentColor").value,
    stripeStyle:      document.getElementById("stripeStyle").value,
    stripeCount:      document.getElementById("stripeCount").value,
    stripeWidth:      document.getElementById("stripeWidth").value,
    stripeLength:     document.getElementById("stripeLength").value,
    playerName:       document.getElementById("playerName").value.trim(),
    playerNumber,
    playerNameWidth:  document.getElementById("playerNameWidth").value,
    textColor:        document.getElementById("textColor").value,
    frontSponsor:     document.getElementById("frontSponsor").value,
    sponsorSize:      document.getElementById("sponsorSize").value,
    createdDate: new Date().toLocaleDateString('es-ES')
  };

  const tx = db.transaction("designs", "readwrite");
  const store = tx.objectStore("designs");
  if (currentDesignId) { design.id = currentDesignId; store.put(design); }
  else { store.add(design); }

  tx.oncomplete = () => { showMessage("✅ Diseño guardado correctamente", "success"); loadDesigns(); currentDesignId = null; };
  tx.onerror    = () => { showMessage("❌ Error al guardar el diseño", "error"); };
}

// ===== NUEVO / RESET =====
function createNewDesign() {
  document.getElementById("designName").value = "";
  document.getElementById("playerName").value = "";
  document.getElementById("playerNumber").value = "";
  document.getElementById("frontSponsor").value = "none";
  document.getElementById("sponsorSize").value = "100";
  currentDesignId = null;
  selectEquipment('primera');
  document.getElementById("designName").focus();
  showMessage("🆕 Nuevo diseño listo para crear", "info");
}

function resetDesign() {
  if (!confirm("¿Estás seguro de que deseas resetear la camiseta?")) return;
  selectEquipment('primera');
  document.getElementById("playerName").value = "";
  document.getElementById("playerNumber").value = "7";
  document.getElementById("stripeStyle").value = "vertical";
  document.getElementById("stripeCount").value = "3";
  document.getElementById("stripeWidth").value = "20";
  document.getElementById("stripeLength").value = "100";
  document.getElementById("frontSponsor").value = "none";
  document.getElementById("sponsorSize").value = "100";
  currentDesignId = null;
  applyDesign();
  showMessage("🔄 Camiseta reseteada", "info");
}

// ===== CARGAR DISEÑOS =====
function loadDesigns() {
  const list = document.getElementById("designList");
  list.innerHTML = "";
  if (!db) { list.innerHTML = "<div class='empty-state'><div class='empty-state-icon'>⏳</div><p>Cargando...</p></div>"; return; }

  const tx = db.transaction("designs", "readonly");
  const store = tx.objectStore("designs");
  const req = store.openCursor();
  let hasDesigns = false;

  req.onsuccess = function(e) {
    const cursor = e.target.result;
    if (cursor) {
      hasDesigns = true;
      const design = cursor.value;
      const divItem = document.createElement("div");
      divItem.className = "design-item";

      const headerDiv = document.createElement("div");
      headerDiv.className = "design-item-header";

      const miniDiv = document.createElement("div");
      miniDiv.className = "design-preview-mini";
      miniDiv.innerHTML = `<div style="background:${design.mainColor};width:50px;height:60px;margin:5px;position:relative;border-radius:4px;"><div style="background:${design.collarColor||design.mainColor};width:28px;height:8px;position:absolute;top:-3px;left:11px;border-radius:4px 4px 0 0;"></div><div style="color:${design.textColor};font-size:1.4em;font-weight:900;text-align:center;padding-top:16px;font-family:Arial Black,sans-serif;">${design.playerNumber}</div></div>`;

      const infoDiv = document.createElement("div");
      infoDiv.className = "design-item-info";

      const nameSpan = document.createElement("div");
      nameSpan.className = "design-item-name";
      nameSpan.textContent = design.name;

      const metaDiv = document.createElement("div");
      metaDiv.className = "design-item-meta";

      const typeTag = document.createElement("span");
      typeTag.className = "equipment-tag";
      typeTag.textContent = getEquipmentLabel(design.equipmentType);

      const playerInfo = document.createElement("span");
      playerInfo.style.cssText = "font-size:0.8em;color:#718096;";
      playerInfo.textContent = `👤 ${design.playerName || "Sin nombre"} #${design.playerNumber}`;

      metaDiv.appendChild(typeTag);
      metaDiv.appendChild(playerInfo);
      infoDiv.appendChild(nameSpan);
      infoDiv.appendChild(metaDiv);
      headerDiv.appendChild(miniDiv);
      headerDiv.appendChild(infoDiv);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "design-item-actions";

      const loadBtn   = document.createElement("button");
      loadBtn.className = "btn-action btn-load";
      loadBtn.textContent = "📋 Cargar";
      loadBtn.onclick = () => loadDesignData(design);

      const editBtn   = document.createElement("button");
      editBtn.className = "btn-action btn-edit";
      editBtn.textContent = "✏️ Editar";
      editBtn.onclick = () => editDesign(design);

      const deleteBtn = document.createElement("button");
      deleteBtn.className = "btn-action btn-delete";
      deleteBtn.textContent = "🗑️ Eliminar";
      deleteBtn.onclick = () => deleteDesign(design.id);

      actionsDiv.appendChild(loadBtn);
      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      divItem.appendChild(headerDiv);
      divItem.appendChild(actionsDiv);
      list.appendChild(divItem);
      cursor.continue();
    } else if (!hasDesigns) {
      list.innerHTML = "<div class='empty-state'><div class='empty-state-icon'>📭</div><p>No hay diseños guardados aún</p></div>";
    }
  };
}

function loadDesignData(design) {
  document.getElementById("designName").value    = design.name;
  document.getElementById("mainColor").value     = design.mainColor;
  document.getElementById("stripeColor").value   = design.stripeColor;
  document.getElementById("sleeveColor").value   = design.sleeveColor || design.mainColor;
  document.getElementById("sleeveType").value    = design.sleeveType || "short";
  if (document.getElementById("collarColor")) document.getElementById("collarColor").value = design.collarColor || "#000000";
  if (document.getElementById("accentColor")) document.getElementById("accentColor").value = design.accentColor || "#87CEEB";
  document.getElementById("stripeStyle").value   = design.stripeStyle || "vertical";
  document.getElementById("stripeCount").value   = design.stripeCount || "3";
  document.getElementById("stripeWidth").value   = design.stripeWidth || "20";
  document.getElementById("stripeLength").value  = design.stripeLength || "100";
  document.getElementById("playerName").value    = design.playerName;
  document.getElementById("playerNumber").value  = design.playerNumber;
  document.getElementById("playerNameWidth").value = design.playerNameWidth || "100";
  document.getElementById("textColor").value     = design.textColor || "#ffffff";
  document.getElementById("frontSponsor").value  = design.frontSponsor || "none";
  document.getElementById("sponsorSize").value   = design.sponsorSize || "100";

  selectEquipment(design.equipmentType);
  updateStripeCount();
  updateStripeWidth();
  updateStripeLength();
  updatePlayerNameWidth();
  applyDesign();
  showMessage("📋 Diseño cargado", "success");
  closeMenu();
}

function editDesign(design) {
  currentDesignId = design.id;
  loadDesignData(design);
  showMessage("✏️ Modo edición activado", "info");
}

function deleteDesign(id) {
  if (!confirm("¿Estás seguro de que deseas eliminar este diseño?")) return;
  const tx = db.transaction("designs", "readwrite");
  tx.objectStore("designs").delete(id);
  tx.oncomplete = () => { showMessage("✅ Diseño eliminado", "success"); loadDesigns(); };
  tx.onerror    = () => { showMessage("❌ Error al eliminar el diseño", "error"); };
}

function getEquipmentLabel(type) {
  return { primera:"Primera", segunda:"Segunda", tercera:"Tercera" }[type] || type;
}

function showMessage(message, type = 'info') {
  const el = document.createElement('div');
  const colors = { success:'#48bb78', error:'#f56565', info:'#667eea' };
  el.style.cssText = `position:fixed;top:20px;right:20px;padding:12px 20px;border-radius:8px;font-weight:600;z-index:9999;animation:slideDown 0.3s ease;box-shadow:0 4px 12px rgba(0,0,0,0.15);background:${colors[type]||colors.info};color:white;`;
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ===== EVENT LISTENERS =====
document.addEventListener("DOMContentLoaded", function() {
  ["mainColor","stripeColor","sleeveColor","sleeveType","stripeStyle","stripeCount","stripeWidth","stripeLength",
   "playerName","playerNumber","textColor","frontSponsor","sponsorSize",
   "collarColor","accentColor"
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.addEventListener("change", applyDesign); el.addEventListener("input", applyDesign); }
  });

  selectEquipment('primera');
});