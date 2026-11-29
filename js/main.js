/* Render the original portfolio content. */
(function () {
  "use strict";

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

  const LINKS = {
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
    ["Faysal Ahmed Zetsu", "Senior Web Developer", "Guides me on web development and code quality."],
    ["Jayanta Baidya", "UI/UX Designer", "Teaches design systems and user experience."],
    ["Nirab Ahmed", "Backend Engineer", "Works on servers, databases and APIs."],
    ["Saown Ahmed", "App Developer", "Experienced in Flutter and mobile apps."],
    ["Nabil Molla", "Full-Stack Developer", "Oversees projects from frontend to backend."],
    ["Ramjan Ahmed", "DevOps Engineer", "Handles deployment, hosting and security."]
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
    twitter: function (value) { return /^https?:\/\//i.test(value) ? value : "https://twitter.com/" + value.replace(/^@/, ""); },
    gmail: function (value) { return "mailto:" + value; },
    hotmail: function (value) { return "mailto:" + value; }
  };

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
      text.textContent = key === "gmail" || key === "hotmail"
        ? value
        : "@" + value.replace(/^https?:\/\/[^/]+\//, "").replace(/^@/, "");
    }
  });

  $("serviceGrid").innerHTML = services.map(function (item) {
    return '<article class="card service"><div class="sico"><svg viewBox="0 0 24 24">' +
      (ICONS[item[2]] || ICONS.code) + '</svg></div><h3>' + esc(item[0]) +
      '</h3><p>' + esc(item[1]) + "</p></article>";
  }).join("");

  $("skillGrid").innerHTML = skills.map(function (item, index) {
    return '<article class="card tile"><div class="skill-image-slot"><img ' +
      'src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/' + item[1] + "/" +
      item[1] + '-original.svg" alt="' + esc(item[0]) +
      '" loading="lazy"><b class="skill-fallback" hidden>' + esc(item[0].slice(0, 2)) +
      '</b></div><span>' + esc(item[0]) + '</span></article>';
  }).join("");

  $("mentorGrid").innerHTML = mentors.map(function (mentor, index) {
    return '<article class="card person"><div class="avatar" data-mentor="' + index +
      '"><span class="avatar-initials">' + esc(initials(mentor[0])) +
      '</span></div><h3>' + esc(mentor[0]) + '</h3><div class="role">' + esc(mentor[1]) +
      '</div><p>' + esc(mentor[2]) + '</p></article>';
  }).join("");

  document.querySelectorAll(".avatar").forEach(function (avatar) {
    const index = Number(avatar.dataset.mentor);
    const source = staticMedia.mentors[index];
    if (!source) return;
    const image = document.createElement("img");
    image.className = "stored-upload";
    image.src = source;
    image.alt = mentors[index][0];
    avatar.appendChild(image);
  });

  document.querySelectorAll(".photo[data-image-slot='profile']").forEach(function (photo) {
    const image = document.createElement("img");
    image.className = "stored-upload";
    image.src = staticMedia.profile;
    image.alt = "Faysal Ahmed Zetsu";
    photo.appendChild(image);
  });
  document.querySelectorAll(".photo[data-image-slot='about']").forEach(function (photo) {
    const image = document.createElement("img");
    image.className = "stored-upload";
    image.src = staticMedia.about;
    image.alt = "Portrait of Faysal Ahmed Zetsu";
    photo.appendChild(image);
  });

  $("projectGrid").innerHTML = projects.map(function (project) {
    return '<article class="card project">' + project[2].map(function (tag) {
      return '<span class="tag">' + esc(tag) + "</span>";
    }).join("") + "<h3>" + esc(project[0]) + "</h3><p>" + esc(project[1]) +
      '</p><a href="' + esc(project[3]) + '" target="_blank" rel="noopener noreferrer">View project</a></article>';
  }).join("");
  $("yr").textContent = new Date().getFullYear();

  function renderCertificateCard(title, issuer, date, hasCertificateImage) {
    const card = document.createElement("article");
    card.className = "card cert";
    const frame = document.createElement("div");
    frame.className = "frame";
    frame.setAttribute("role", "img");
    frame.setAttribute("aria-label", title + " certificate");

    if (hasCertificateImage && staticMedia.certificate) {
      const image = document.createElement("img");
      image.className = "stored-upload";
      image.src = staticMedia.certificate;
      image.alt = title;
      frame.appendChild(image);
    } else {
      const placeholder = document.createElement("span");
      placeholder.className = "frame-placeholder";
      placeholder.textContent = "Certificate image";
      frame.appendChild(placeholder);
    }
    const heading = document.createElement("h3");
    heading.textContent = title;
    const issuerLine = document.createElement("p");
    issuerLine.textContent = issuer;
    const dateLine = document.createElement("p");
    dateLine.textContent = date;
    card.append(frame, heading, issuerLine, dateLine);
    return card;
  }

  const myCerts = $("myCerts");
  myCertificates.forEach(function (certificate, index) {
    myCerts.appendChild(renderCertificateCard(
      certificate[0],
      certificate[1],
      certificate[2],
      index === 0
    ));
  });

  $("mentorCerts").appendChild(
    renderCertificateCard("Faysal Ahmed Zetsu Certificate", "FCTI", "2024", true)
  );

  const gallery = $("galleryGrid");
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

  document.querySelectorAll("[data-skill-icon],.skill-image-slot img").forEach(function (img) {
    img.addEventListener("error", function () {
      img.hidden = true;
      const fallback = img.parentNode.querySelector(".skill-fallback");
      if (fallback) fallback.hidden = false;
    });
  });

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
    if (event.target.tagName === "A") toggleMenu(false);
  });
  window.addEventListener("keydown", function (event) {
    if (event.key === "Escape") toggleMenu(false);
  });
}());
