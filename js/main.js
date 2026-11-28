/* Render the original portfolio content and connect persistent media controls. */
(function () {
  "use strict";

  const storage = window.PortfolioStorage;
  const allowedCategories = ["profile", "about", "mentor", "skill", "gallery", "certificate"];
  const $ = function (id) { return document.getElementById(id); };
  const esc = function (value) {
    return String(value).replace(/[&<>"]/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[character];
    });
  };
  const initials = function (name) {
    return name.trim().split(/\s+/).slice(0, 2).map(function (word) {
      return word[0];
    }).join("");
  };

  // Original links, skills, services, mentors, certificates, and project copy.
  const LINKS = {
    facebook: "your.facebook.username",
    whatsapp: "8801XXXXXXXXX",
    instagram: "your.instagram.username",
    telegram: "your_telegram_username",
    gmail: "yourname@gmail.com",
    hotmail: "yourname@hotmail.com",
    twitter: "your_twitter_handle"
  };
  const skills = [
    ["HTML", "html5"], ["CSS", "css3"], ["JavaScript", "javascript"], ["React", "react"],
    ["Node.js", "nodejs"], ["Flutter", "flutter"], ["MongoDB", "mongodb"], ["Firebase", "firebase"],
    ["UI / UX", "figma"], ["Git", "git"], ["MySQL", "mysql"], ["Tailwind", "tailwindcss"]
  ];
  const services = [
    ["Web Development", "Fast, secure websites built with clean, modern code.", "code"],
    ["Web Design", "Responsive, eye-catching layouts that look right on every screen.", "design"],
    ["App Development", "Cross-platform mobile apps for Android and iOS.", "app"],
    ["Backend & APIs", "Reliable servers, databases and APIs that power your product.", "server"]
  ];
  const mentors = [
    ["Mentor Name 1", "Senior Web Developer", "Guides me on web development and code quality."],
    ["Mentor Name 2", "UI/UX Designer", "Teaches design systems and user experience."],
    ["Mentor Name 3", "Backend Engineer", "Works on servers, databases and APIs."],
    ["Mentor Name 4", "App Developer", "Experienced in Flutter and mobile apps."],
    ["Mentor Name 5", "Full-Stack Developer", "Oversees projects from frontend to backend."],
    ["Mentor Name 6", "DevOps Engineer", "Handles deployment, hosting and security."]
  ];
  const myCertificates = [
    ["Web Development", "FCTI", "2024"],
    ["Web Design", "FCTI", "2024"],
    ["JavaScript", "FCTI", "2024"],
    ["App Development", "FCTI", "2024"]
  ];
  const staticMedia = {
    profile: "images/profile.jpg",
    about: "images/about.jpg",
    mentors: [
      "images/mentors/mentor-1.jpg",
      "images/mentors/mentor-2.jpg",
      "images/mentors/mentor-3.jpg",
      "images/mentors/mentor-4.jpg",
      "images/mentors/mentor-5.jpg",
      "images/mentors/mentor-6.jpg"
    ],
    certificate: "images/certificates/my-certificate-1.png",
    gallery: [
      { src: "images/gallery/gallery-1.jpg", title: "images (5).jpg" },
      { src: "images/gallery/gallery-2.jpg", title: "images (4).jpg" }
    ]
  };
  const projects = [
    ["Business Website", "A fast, responsive corporate website for a growing company.", ["HTML", "CSS", "JS"], "#"],
    ["E-commerce Store", "An online shop with cart, checkout and order management.", ["React", "Node.js"], "#"],
    ["Mobile App", "A cross-platform app for Android and iOS.", ["Flutter", "Firebase"], "#"],
    ["Portfolio Site", "A personal brand website with a clean, modern look.", ["HTML", "CSS"], "#"]
  ];
  const ICONS = {
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    design: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    app: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>'
  };
  const HREF = {
    facebook: function (value) { return fullLink(value, "https://facebook.com/"); },
    instagram: function (value) { return fullLink(value, "https://instagram.com/"); },
    telegram: function (value) { return fullLink(value, "https://t.me/"); },
    twitter: function (value) { return fullLink(value, "https://twitter.com/"); },
    whatsapp: function (value) {
      return /^https?:\/\//i.test(value) ? value : "https://wa.me/" + value.replace(/\D/g, "");
    },
    gmail: function (value) { return "mailto:" + value; },
    hotmail: function (value) { return "mailto:" + value; }
  };

  function fullLink(value, base) {
    return /^https?:\/\//i.test(value) ? value : base + value.replace(/^@/, "");
  }

  let savedFiles = [];
  let pendingCategory = "";
  let pendingSlot = "";
  let pendingLabel = "";
  let pendingFile = null;
  let pendingExisting = null;
  let uploadPreviewUrl = "";
  let viewerUrl = "";
  let noticeTimer = 0;
  let renderedUrls = [];

  // Add links from the editable configuration while hiding untouched placeholders.
  document.querySelectorAll("[data-link]").forEach(function (element) {
    const key = element.dataset.link;
    const value = (LINKS[key] || "").trim();
    if (!value) {
      element.hidden = true;
      return;
    }
    element.href = HREF[key](value);
    const text = element.querySelector("span");
    if (text) {
      text.textContent = key === "gmail" || key === "hotmail" ?
        value : "@" + value.replace(/^https?:\/\/[^/]+\//, "").replace(/^@/, "");
    }
  });

  // Render the original service, skill, mentor, certificate, and project cards.
  $("serviceGrid").innerHTML = services.map(function (item) {
    return '<article class="card service"><div class="sico"><svg viewBox="0 0 24 24">' +
      (ICONS[item[2]] || ICONS.code) + '</svg></div><h3>' + esc(item[0]) +
      '</h3><p>' + esc(item[1]) + "</p></article>";
  }).join("");

  $("skillGrid").innerHTML = skills.map(function (item, index) {
    const slot = "skill-" + item[1];
    return '<article class="card tile"><div class="skill-image-slot" data-image-slot="' +
      slot + '" data-image-category="skill"><img data-skill-icon="' + index +
      '" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/' + item[1] + "/" +
      item[1] + '-original.svg" alt="' + esc(item[0]) +
      '" loading="lazy"><b class="skill-fallback" hidden>' + esc(item[0].slice(0, 2)) +
      '</b></div><span>' + esc(item[0]) + '</span><div class="tile-tools">' +
      '<button class="button-small" type="button" data-upload-category="skill" data-upload-slot="' +
      slot + '" data-upload-label="' + esc(item[0]) + ' icon">Upload / Change</button></div></article>';
  }).join("");

  $("mentorGrid").innerHTML = mentors.map(function (mentor, index) {
    const slot = "mentor-" + index;
    return '<article class="card person"><div class="avatar" data-image-slot="' + slot +
      '" data-image-category="mentor" data-image-alt="' + esc(mentor[0]) +
      '"><span class="avatar-initials">' + esc(initials(mentor[0])) +
      '</span></div><h3>' + esc(mentor[0]) + '</h3><div class="role">' + esc(mentor[1]) +
      '</div><p>' + esc(mentor[2]) + '</p><div class="avatar-tools">' +
      '<button class="button-small" type="button" data-upload-category="mentor" data-upload-slot="' +
      slot + '" data-upload-label="' + esc(mentor[0]) + ' photo">Upload / Change</button>' +
      '</div></article>';
  }).join("");

  $("projectGrid").innerHTML = projects.map(function (project) {
    return '<article class="card project">' + project[2].map(function (tag) {
      return '<span class="tag">' + esc(tag) + "</span>";
    }).join("") + "<h3>" + esc(project[0]) + "</h3><p>" + esc(project[1]) +
      '</p><a href="' + esc(project[3]) + '" target="_blank" rel="noopener noreferrer">View project</a></article>';
  }).join("");
  $("yr").textContent = new Date().getFullYear();

  function showMessage(message, isError) {
    const notice = $("notice");
    window.clearTimeout(noticeTimer);
    notice.textContent = message;
    notice.classList.toggle("error", Boolean(isError));
    notice.classList.add("visible");
    noticeTimer = window.setTimeout(function () {
      notice.classList.remove("visible");
    }, 4200);
  }

  function showError(error, prefix) {
    const detail = error && error.message ? error.message : String(error);
    showMessage(prefix + ": " + detail, true);
  }

  function makeObjectUrl(blob) {
    const url = URL.createObjectURL(blob);
    renderedUrls.push(url);
    return url;
  }

  function clearRenderedUrls() {
    renderedUrls.forEach(function (url) {
      URL.revokeObjectURL(url);
    });
    renderedUrls = [];
  }

  function newestFirst(files) {
    return files.slice().sort(function (left, right) {
      return right.createdAt - left.createdAt;
    });
  }

  function getSlotRecord(category, slot) {
    return newestFirst(savedFiles).find(function (record) {
      return record.category === category && record.slot === slot;
    }) || null;
  }

  function getStaticMedia(category, slot) {
    if (category === "mentor") {
      const match = /^mentor-(\d+)$/.exec(slot);
      return match ? (staticMedia.mentors[Number(match[1])] || "") : "";
    }
    if (category === "certificate") {
      return staticMedia.certificate;
    }
    return staticMedia[category] || "";
  }

  function makeButton(text, className, attributes) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.className = className;
    Object.keys(attributes).forEach(function (key) {
      button.dataset[key] = attributes[key];
    });
    return button;
  }

  function addDeleteButton(parent, record, label, extraClass) {
    if (!record) {
      return;
    }
    const button = makeButton("Delete", "button-small delete-button " + (extraClass || ""), {
      deleteId: record.id,
      deleteName: label
    });
    button.setAttribute("aria-label", "Delete " + label);
    parent.appendChild(button);
  }

  // Rebuild local image slots from database blobs, keeping original fallback initials.
  function renderImageSlot(element, category, slot, alt) {
    const record = getSlotRecord(category, slot);
    const imageSource = record ? makeObjectUrl(record.blob) : getStaticMedia(category, slot);
    const previousImage = element.querySelector(":scope > img.stored-upload");
    if (previousImage) {
      previousImage.remove();
    }

    element.classList.toggle("has-upload", Boolean(imageSource));
    const controls = element.querySelector(".image-slot-tools");
    if (controls) {
      controls.remove();
    }
    if (!imageSource) {
      return;
    }

    const image = document.createElement("img");
    image.className = "stored-upload";
    image.src = imageSource;
    image.alt = alt;
    element.appendChild(image);
    if (!record) {
      return;
    }
    const tools = document.createElement("div");
    tools.className = "image-slot-tools";
    addDeleteButton(tools, record, alt, "slot-delete");
    element.appendChild(tools);
  }

  function renderSkillIcons() {
    skills.forEach(function (skill, index) {
      const slot = "skill-" + skill[1];
      const wrapper = document.querySelector('[data-image-slot="' + slot + '"]');
      const image = wrapper.querySelector("img");
      const fallback = wrapper.querySelector(".skill-fallback");
      const tools = wrapper.closest(".tile").querySelector(".tile-tools");
      const record = getSlotRecord("skill", slot);
      const previousDelete = tools.querySelector("[data-delete-id]");
      if (previousDelete) {
        previousDelete.remove();
      }
      if (record) {
        image.src = makeObjectUrl(record.blob);
        image.alt = skill[0];
        image.onerror = null;
        fallback.hidden = true;
        image.hidden = false;
        addDeleteButton(tools, record, skill[0] + " icon");
      } else {
        image.hidden = false;
        image.src = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/" +
          skill[1] + "/" + skill[1] + "-original.svg";
        image.onerror = function () {
          image.hidden = true;
          fallback.hidden = false;
        };
        fallback.textContent = skill[0].slice(0, 2);
      }
    });
  }

  function renderCertificateCard(title, issuer, date, slot, record) {
    const displayedTitle = record && record.title ? record.title : title;
    const displayedIssuer = record ? record.issuer : issuer;
    const displayedDate = record ? record.date : date;
    const staticSource = record ? "" : getStaticMedia("certificate", slot);
    const card = document.createElement("article");
    card.className = "card cert";

    const frame = document.createElement("div");
    frame.className = "frame";
    frame.setAttribute("role", record ? "button" : "img");
    frame.setAttribute("aria-label", record ? "Open " + displayedTitle :
      (staticSource ? displayedTitle + " certificate" : displayedTitle + " image slot"));
    if (record && record.type === "application/pdf") {
      const pdf = document.createElement("span");
      pdf.className = "frame-pdf";
      pdf.textContent = "PDF";
      frame.appendChild(pdf);
    } else if (record || staticSource) {
      const image = document.createElement("img");
      image.className = "stored-upload";
      image.src = record ? makeObjectUrl(record.blob) : staticSource;
      image.alt = displayedTitle;
      frame.appendChild(image);
    } else {
      const placeholder = document.createElement("span");
      placeholder.className = "frame-placeholder";
      placeholder.textContent = "Certificate image";
      frame.appendChild(placeholder);
    }
    if (record) {
      frame.tabIndex = 0;
      frame.dataset.openId = record.id;
    }

    const heading = document.createElement("h3");
    heading.textContent = displayedTitle;
    const issuerLine = document.createElement("p");
    if (displayedIssuer === "FCTI") {
      issuerLine.classList.add("fcti-issuer");
    }
    issuerLine.textContent = displayedIssuer || "Issuer not provided";
    const dateLine = document.createElement("p");
    dateLine.textContent = displayedDate || "Date not provided";
    const tools = document.createElement("div");
    tools.className = "cert-tools";
    const change = makeButton("Upload / Change", "button-small", {
      uploadCategory: "certificate",
      uploadSlot: slot,
      uploadLabel: displayedTitle,
      uploadTitle: displayedTitle,
      uploadIssuer: displayedIssuer,
      uploadDate: displayedDate
    });
    tools.appendChild(change);
    addDeleteButton(tools, record, displayedTitle);
    card.append(frame, heading, issuerLine, dateLine, tools);
    return card;
  }

  function renderCertificates() {
    const myCerts = $("myCerts");
    const mentorCerts = $("mentorCerts");
    myCerts.replaceChildren();
    mentorCerts.replaceChildren();

    myCertificates.forEach(function (certificate, index) {
      const slot = "my-certificate-" + index;
      myCerts.appendChild(renderCertificateCard(
        certificate[0], certificate[1], certificate[2], slot,
        getSlotRecord("certificate", slot)
      ));
    });
    mentors.forEach(function (mentor, index) {
      const slot = "mentor-certificate-" + index;
      mentorCerts.appendChild(renderCertificateCard(
        mentor[0] + " Certificate", "FCTI", "2024", slot,
        getSlotRecord("certificate", slot)
      ));
    });

    const knownSlots = new Set(myCertificates.map(function (_, index) {
      return "my-certificate-" + index;
    }).concat(mentors.map(function (_, index) {
      return "mentor-certificate-" + index;
    })));
    newestFirst(savedFiles).filter(function (record) {
      return record.category === "certificate" && !knownSlots.has(record.slot);
    }).forEach(function (record) {
      myCerts.appendChild(renderCertificateCard(
        record.title || record.name, record.issuer || "", record.date || "", record.slot, record
      ));
    });
  }

  function renderGallery() {
    const gallery = $("galleryGrid");
    const records = newestFirst(savedFiles).filter(function (record) {
      return record.category === "gallery";
    });
    gallery.replaceChildren();
    staticMedia.gallery.forEach(function (item) {
      const card = document.createElement("article");
      card.className = "card media-card";
      const frame = document.createElement("div");
      frame.className = "frame";
      const image = document.createElement("img");
      image.src = item.src;
      image.alt = item.title;
      frame.appendChild(image);
      const details = document.createElement("div");
      details.className = "media-details";
      const heading = document.createElement("h3");
      heading.textContent = item.title;
      details.appendChild(heading);
      card.append(frame, details);
      gallery.appendChild(card);
    });
    records.forEach(function (record) {
      const card = document.createElement("article");
      card.className = "card media-card";
      const frame = document.createElement("div");
      frame.className = "frame";
      if (record.type === "application/pdf") {
        const pdf = document.createElement("span");
        pdf.className = "frame-pdf";
        pdf.textContent = "PDF";
        frame.appendChild(pdf);
      } else {
        const image = document.createElement("img");
        image.src = makeObjectUrl(record.blob);
        image.alt = record.title || record.name;
        frame.appendChild(image);
      }
      const open = document.createElement("button");
      open.type = "button";
      open.className = "frame-open";
      open.dataset.openId = record.id;
      open.setAttribute("aria-label", "Open " + (record.title || record.name));
      frame.appendChild(open);

      const details = document.createElement("div");
      details.className = "media-details";
      const heading = document.createElement("h3");
      heading.textContent = record.title || record.name;
      const actions = document.createElement("div");
      actions.className = "media-actions";
      actions.appendChild(makeButton("Upload / Change", "button-small", {
        uploadCategory: "gallery",
        uploadSlot: record.slot,
        uploadLabel: "gallery picture",
        uploadTitle: record.title || ""
      }));
      addDeleteButton(actions, record, record.title || record.name);
      details.append(heading, actions);
      card.append(frame, details);
      gallery.appendChild(card);
    });
    $("galleryEmpty").classList.toggle("visible",
      records.length === 0 && staticMedia.gallery.length === 0);
  }

  function renderUploads() {
    clearRenderedUrls();
    document.querySelectorAll("[data-image-slot]").forEach(function (element) {
      if (element.dataset.imageCategory === "skill") {
        return;
      }
      renderImageSlot(
        element,
        element.dataset.imageCategory,
        element.dataset.imageSlot,
        element.dataset.imageAlt || (element.dataset.imageCategory === "profile" ?
          "Faysal Ahmed Zetsu" :
          (element.dataset.imageCategory === "about" ? "Portrait of Faysal Ahmed Zetsu" : ""))
      );
    });
    renderSkillIcons();
    renderCertificates();
    renderGallery();
  }

  async function refreshUploads() {
    savedFiles = await storage.getAllFiles();
    renderUploads();
  }

  // Open the file chooser for a page slot, gallery item, or certificate card.
  function openUpload(category, slot, label, defaults) {
    if (!allowedCategories.includes(category)) {
      showMessage("This upload location is not supported.", true);
      return;
    }
    pendingCategory = category;
    pendingSlot = slot || "";
    pendingLabel = label || "file";
    pendingExisting = pendingSlot ? getSlotRecord(category, pendingSlot) : null;

    const input = $("upload-file");
    input.accept = category === "certificate" ?
      "image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf" :
      "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
    $("upload-title").textContent = (pendingExisting ? "Change " : "Add ") + pendingLabel;
    $("certificate-fields").hidden = category !== "certificate";
    $("preview-area").replaceChildren();
    $("certificate-title").value = pendingExisting ? (pendingExisting.title || "") :
      ((defaults && defaults.title) || "");
    $("certificate-issuer").value = pendingExisting ? (pendingExisting.issuer || "") :
      ((defaults && defaults.issuer) || "");
    $("certificate-date").value = pendingExisting ? (pendingExisting.date || "") :
      ((defaults && defaults.date) || "");
    input.value = "";
    input.click();
  }

  function allowedFile(file, category) {
    const extension = file.name.split(".").pop().toLowerCase();
    const imageTypes = ["image/jpeg", "image/png", "image/webp"];
    const mime = file.type.toLowerCase();
    const expectedImageType = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp"
    }[extension];
    const isImage = imageTypes.includes(mime) ||
      (Boolean(expectedImageType) && (!mime || mime === "application/octet-stream"));
    const isPdf = category === "certificate" &&
      (mime === "application/pdf" || (extension === "pdf" &&
        (!mime || mime === "application/octet-stream")));
    return isImage || (category === "certificate" && isPdf);
  }

  function inferredMime(file) {
    if (["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type)) {
      return file.type;
    }
    const extension = file.name.split(".").pop().toLowerCase();
    return {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
      pdf: "application/pdf"
    }[extension] || "";
  }

  function showSelectedFile(file) {
    pendingFile = file;
    const preview = $("preview-area");
    if (uploadPreviewUrl) {
      URL.revokeObjectURL(uploadPreviewUrl);
    }
    uploadPreviewUrl = URL.createObjectURL(file);
    preview.replaceChildren();
    if (inferredMime(file) === "application/pdf") {
      const icon = document.createElement("span");
      icon.className = "frame-pdf";
      icon.textContent = "PDF";
      icon.setAttribute("aria-label", "PDF certificate preview");
      preview.appendChild(icon);
    } else {
      const image = document.createElement("img");
      image.src = uploadPreviewUrl;
      image.alt = "Preview of " + file.name;
      preview.appendChild(image);
    }
    if (pendingCategory === "certificate" && !pendingExisting) {
      $("certificate-title").value = file.name.replace(/\.[^.]+$/, "");
    }
    $("upload-dialog").showModal();
  }

  function closeUpload() {
    if (uploadPreviewUrl) {
      URL.revokeObjectURL(uploadPreviewUrl);
      uploadPreviewUrl = "";
    }
    pendingFile = null;
    pendingExisting = null;
    pendingSlot = "";
  }

  async function saveSelectedFile() {
    if (!pendingFile) {
      showMessage("Choose a file and preview it before saving.", true);
      return;
    }
    if (!allowedCategories.includes(pendingCategory)) {
      showMessage("This upload location is not supported.", true);
      return;
    }

    const id = storage.makeId();
    const slot = pendingSlot || (
      pendingCategory === "gallery" ? "gallery-" + id :
        (pendingCategory === "certificate" ? "new-certificate-" + id : pendingCategory)
    );
    const existing = pendingExisting || getSlotRecord(pendingCategory, slot);
    const record = {
      id: existing ? existing.id : id,
      category: pendingCategory,
      slot: slot,
      name: pendingFile.name,
      type: inferredMime(pendingFile),
      blob: pendingFile,
      title: pendingCategory === "certificate" ?
        $("certificate-title").value.trim() :
        (pendingCategory === "gallery" ? $("certificate-title").value.trim() : ""),
      issuer: pendingCategory === "certificate" ? $("certificate-issuer").value.trim() : "",
      date: pendingCategory === "certificate" ? $("certificate-date").value : "",
      createdAt: Date.now()
    };

    if (!record.type) {
      showMessage("The selected file type could not be identified.", true);
      return;
    }
    if (pendingCategory === "gallery" && !record.title) {
      record.title = pendingFile.name;
    }

    try {
      await storage.saveFile(record);
      await refreshUploads();
      $("upload-dialog").close();
      showMessage("Saved successfully. This file is stored in this browser.");
    } catch (error) {
      showError(error, "Could not save the file");
    }
  }

  async function deleteUpload(id, name) {
    if (!window.confirm('Delete "' + name + '" from this browser? This cannot be undone.')) {
      return;
    }
    try {
      await storage.deleteFile(id);
      await refreshUploads();
      showMessage("Deleted " + name + ".");
    } catch (error) {
      showError(error, "Could not delete the file");
    }
  }

  function closeViewer() {
    if (viewerUrl) {
      URL.revokeObjectURL(viewerUrl);
      viewerUrl = "";
    }
    $("viewer-content").replaceChildren();
  }

  function openViewer(id) {
    const record = savedFiles.find(function (file) { return file.id === id; });
    if (!record) {
      showMessage("This saved file could not be found.", true);
      return;
    }
    closeViewer();
    viewerUrl = URL.createObjectURL(record.blob);
    if (record.type === "application/pdf") {
      const frame = document.createElement("iframe");
      frame.src = viewerUrl;
      frame.title = record.title || record.name;
      $("viewer-content").appendChild(frame);
    } else {
      const image = document.createElement("img");
      image.src = viewerUrl;
      image.alt = record.title || record.name;
      $("viewer-content").appendChild(image);
    }
    $("viewer-dialog").showModal();
  }

  // Export and import complete IndexedDB snapshots without clearing local records.
  async function exportBackup() {
    try {
      const blob = await storage.exportBackup();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "faysal-portfolio-backup.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showMessage("Backup exported. Keep the downloaded JSON file somewhere safe.");
    } catch (error) {
      showError(error, "Could not export a backup");
    }
  }

  async function importBackup(file) {
    if (!window.confirm("Restore uploads from this backup? Existing uploads will be kept.")) {
      return;
    }
    try {
      const count = await storage.importBackup(file);
      await refreshUploads();
      showMessage("Restored " + count + " file" + (count === 1 ? "" : "s") +
        ". Existing uploads were kept.");
    } catch (error) {
      showError(error, "Could not import the backup");
    }
  }

  // Keep the original menu drawer usable with keyboard and touch input.
  const burger = $("burger");
  const drawer = $("drawer");
  const header = $("site-header");
  function setBarHeight() {
    document.documentElement.style.setProperty("--barh", header.offsetHeight + "px");
  }
  function toggleMenu(open) {
    drawer.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  }
  setBarHeight();
  window.addEventListener("resize", setBarHeight);
  burger.addEventListener("click", function () {
    toggleMenu(!drawer.classList.contains("open"));
  });
  drawer.addEventListener("click", function (event) {
    if (event.target.tagName === "A") {
      toggleMenu(false);
    }
  });
  window.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      toggleMenu(false);
    }
  });

  // Delegate controls so dynamic cards and existing photo slots share one handler.
  document.addEventListener("click", function (event) {
    const uploadButton = event.target.closest("[data-upload-category]");
    if (uploadButton) {
      openUpload(
        uploadButton.dataset.uploadCategory,
        uploadButton.dataset.uploadSlot || "",
        uploadButton.dataset.uploadLabel || "file",
        {
          title: uploadButton.dataset.uploadTitle || "",
          issuer: uploadButton.dataset.uploadIssuer || "",
          date: uploadButton.dataset.uploadDate || ""
        }
      );
      return;
    }
    const deleteButton = event.target.closest("[data-delete-id]");
    if (deleteButton) {
      deleteUpload(deleteButton.dataset.deleteId, deleteButton.dataset.deleteName || "file");
      return;
    }
    const openButton = event.target.closest("[data-open-id]");
    if (openButton) {
      openViewer(openButton.dataset.openId);
    }
  });
  document.addEventListener("keydown", function (event) {
    const preview = event.target.closest("[data-open-id]");
    if (preview && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openViewer(preview.dataset.openId);
    }
  });

  $("upload-file").addEventListener("change", function (event) {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }
    if (!allowedFile(file, pendingCategory)) {
      showMessage("Use JPG, PNG or WebP images. Certificates may also be PDF files.", true);
      event.target.value = "";
      return;
    }
    showSelectedFile(file);
  });
  $("save-upload").addEventListener("click", saveSelectedFile);
  $("upload-dialog").addEventListener("close", closeUpload);
  $("viewer-dialog").addEventListener("close", closeViewer);
  $("close-viewer").addEventListener("click", function () { $("viewer-dialog").close(); });
  $("export-backup").addEventListener("click", exportBackup);
  $("import-backup").addEventListener("click", function () { $("backup-file").click(); });
  $("backup-file").addEventListener("change", function (event) {
    const file = event.target.files && event.target.files[0];
    if (file) {
      importBackup(file);
    }
    event.target.value = "";
  });

  // Load durable files on every page visit and request persistent browser storage.
  refreshUploads().catch(function (error) {
    showError(error, "Could not load saved files");
  });
  storage.requestPersistentStorage().then(function (result) {
    if (!result.supported) {
      $("storage-status").textContent =
        "Persistent storage is unavailable on this page. Open it with Live Server and export backups regularly.";
    } else if (result.persisted) {
      $("storage-status").textContent = "Persistent browser storage is enabled for this portfolio.";
    } else {
      $("storage-status").textContent =
        "The browser did not grant persistent storage. Export backups regularly.";
    }
  }).catch(function (error) {
    $("storage-status").textContent = "Could not request persistent storage.";
    showError(error, "Storage permission request failed");
  });
}());
