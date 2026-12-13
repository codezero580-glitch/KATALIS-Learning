// KATALIS Learning — interaksi antarmuka dan pengelolaan data lokal
"use strict";

const DATA_URL = "data/programs.json";
const STORAGE_KEY = "katalisPeserta";
let learningData = null;

function getParticipants() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.error("Gagal membaca LocalStorage:", error);
    return [];
  }
}
function saveParticipants(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}
function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[char],
  );
}
function showNotice(selector, message, type = "success") {
  const element = document.querySelector(selector);
  if (!element) return;
  element.textContent = message;
  element.className = `notice ${type}`;
  element.classList.remove("hidden");
}
function fillSelect(
  selector,
  items,
  placeholder,
  valueFn = (item) => item,
  labelFn = (item) => item,
) {
  const select = document.querySelector(selector);
  if (!select) return;
  select.innerHTML = `<option value="">${placeholder}</option>`;
  items.forEach((item) => {
    if (!item) return; // continue: lewati data kosong
    const option = document.createElement("option");
    option.value = valueFn(item);
    option.textContent = labelFn(item);
    select.appendChild(option);
  });
}
function renderPrograms() {
  const target = document.querySelector("#program-list");
  if (target) {
    target.innerHTML = "";
    learningData.programs.forEach((program) => {
      const article = document.createElement("article");
      article.className = "program-card";
      article.innerHTML = `<div class="program-card-top"><span class="icon-tile"><span class="material-symbols-rounded">${escapeHTML(program.icon)}</span></span><span class="tag">${escapeHTML(program.tag)}</span></div><h2>${escapeHTML(program.name)}</h2><p>${escapeHTML(program.description)}</p><a class="text-link" href="pendaftaran.html">Pilih program <span class="material-symbols-rounded">arrow_forward</span></a>`;
      target.appendChild(article);
    });
  }
}
function renderSubjects() {
  const target = document.querySelector("#subject-list");
  if (!target) return;
  target.innerHTML = "";
  learningData.subjects.forEach((subject, index) => {
    const item = document.createElement("article");
    item.className = "subject-card";
    item.innerHTML = `<span class="subject-number">${String(index + 1).padStart(2, "0")}</span><h3>${escapeHTML(subject)}</h3><span class="material-symbols-rounded">arrow_outward</span>`;
    target.appendChild(item);
  });
}
function renderMentors() {
  const target = document.querySelector("#mentor-list");
  if (!target) return;
  target.innerHTML = "";
  learningData.mentors.forEach((mentor) => {
    const article = document.createElement("article");
    article.className = "mentor-card";
    article.innerHTML = `<img src="${escapeHTML(mentor.image)}" alt="Ilustrasi profil ${escapeHTML(mentor.name)}"><div class="mentor-info"><span class="eyebrow">LEARNING MENTOR</span><h2>${escapeHTML(mentor.name)}</h2><strong>${escapeHTML(mentor.field)}</strong><p>${escapeHTML(mentor.bio)}</p></div>`;
    target.appendChild(article);
  });
}
function renderSchedule() {
  const target = document.querySelector("#schedule-list");
  if (!target) return;
  target.innerHTML = "";
  learningData.days.forEach((day) => {
    const article = document.createElement("article");
    article.className = "schedule-card";
    article.innerHTML = `<h3>${escapeHTML(day)}</h3>${learningData.sessions.map((session) => `<div class="session"><span class="material-symbols-rounded">schedule</span>${escapeHTML(session)}</div>`).join("")}`;
    target.appendChild(article);
  });
}
function populateRegistrationOptions() {
  fillSelect(
    "#program",
    learningData.programs,
    "Pilih program",
    (item) => item.name,
    (item) => item.name,
  );
  fillSelect("#mataPelajaran", learningData.subjects, "Pilih mata pelajaran");
  fillSelect(
    "#mentor",
    learningData.mentors,
    "Pilih mentor",
    (item) => item.name,
    (item) => `${item.name} — ${item.field}`,
  );
  const scheduleOptions = [];
  learningData.days.forEach((day) =>
    learningData.sessions.forEach((session) =>
      scheduleOptions.push(`${day}, ${session}`),
    ),
  );
  fillSelect("#jadwal", scheduleOptions, "Pilih jadwal");
}
function renderParticipants() {
  const tbody = document.querySelector("#participant-table");
  if (!tbody) return;
  const records = getParticipants();
  const count = document.querySelector("#participant-count");
  if (count) count.textContent = `${records.length} peserta terdaftar`;
  tbody.innerHTML = "";
  if (records.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="7" class="empty-cell">Belum ada data pendaftaran. Silakan tambahkan peserta.</td></tr>';
    return;
  }
  records.forEach((record, index) => {
    if (!record || !record.id) return;
    const row = document.createElement("tr");
    row.innerHTML = `<td>${index + 1}</td><td><strong>${escapeHTML(record.nama)}</strong><small>${escapeHTML(record.email)}</small></td><td>${escapeHTML(record.program)}</td><td>${escapeHTML(record.mataPelajaran)}</td><td>${escapeHTML(record.mentor)}</td><td>${escapeHTML(record.jadwal)}</td><td><button class="delete-btn" type="button" data-id="${escapeHTML(record.id)}" aria-label="Hapus data ${escapeHTML(record.nama)}"><span class="material-symbols-rounded">delete</span></button></td>`;
    tbody.appendChild(row);
  });
}
function displayConfirmation() {
  const target = document.querySelector("#confirmation-detail");
  if (!target) return;
  const records = getParticipants();
  const latest = records[records.length - 1];
  if (!latest) {
    target.innerHTML =
      "<p>Belum ada data pendaftaran yang dapat ditampilkan.</p>";
    return;
  }
  const fields = [
    ["Nama peserta", latest.nama],
    ["Email", latest.email],
    ["WhatsApp", latest.whatsapp],
    ["Jenjang", latest.jenjang],
    ["Perguruan tinggi", latest.perguruanTinggi],
    ["Program", latest.program],
    ["Mata pelajaran", latest.mataPelajaran],
    ["Mentor", latest.mentor],
    ["Jadwal", latest.jadwal],
  ];
  target.innerHTML = fields
    .map(
      ([label, value]) =>
        `<div class="detail-row"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`,
    )
    .join("");
}
function initializeForm() {
  const form = document.querySelector("#registration-form");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      showNotice(
        "#form-message",
        "Periksa kembali kolom wajib dan format data yang dimasukkan.",
        "error",
      );
      return;
    }
    const formData = new FormData(form);
    const record = {
      id: Date.now(),
      nama: formData.get("nama").trim(),
      email: formData.get("email").trim(),
      whatsapp: formData.get("whatsapp").trim(),
      jenjang: formData.get("jenjang"),
      perguruanTinggi: formData.get("perguruanTinggi").trim(),
      program: formData.get("program"),
      mataPelajaran: formData.get("mataPelajaran"),
      mentor: formData.get("mentor"),
      jadwal: formData.get("jadwal"),
      catatan: formData.get("catatan").trim(),
      createdAt: new Date().toISOString(),
    };
    const records = getParticipants();
    records.push(record);
    saveParticipants(records);
    window.location.href = "konfirmasi.html";
  });
}
function initializeAJAX() {
  // AJAX jQuery: mengambil data JSON tanpa memuat ulang halaman.
  $.ajax({ url: DATA_URL, method: "GET", dataType: "json" })
    .done((data) => {
      learningData = data;
      renderPrograms();
      renderSubjects();
      renderMentors();
      renderSchedule();
      populateRegistrationOptions();
    })
    .fail((xhr, status) => {
      console.error("AJAX gagal:", status);
      $(".loading").text(
        "Data belum dapat dimuat. Jalankan website melalui Live Server dan periksa file JSON.",
      );
      showNotice(
        "#form-message",
        "Gagal memuat data pilihan. Periksa koneksi lokal dan file JSON.",
        "error",
      );
    });
}
$(function () {
  // jQuery selectors, text(), html(), val(), append(), remove() dan effect.
  $(".menu-toggle").on("click", function () {
    $(".main-nav").slideToggle(180);
    const expanded = $(this).attr("aria-expanded") === "true";
    $(this).attr("aria-expanded", String(!expanded));
  });
  $(".brand").on("mouseenter", function () {
    $(this).find(".brand-light").fadeTo(150, 0.65);
  });
  $(".brand").on("mouseleave", function () {
    $(this).find(".brand-light").fadeTo(150, 1);
  });
  $(
    "#registration-form input, #registration-form select, #registration-form textarea",
  )
    .on("focus", function () {
      $(this).addClass("field-focus");
    })
    .on("blur", function () {
      $(this).removeClass("field-focus");
    });
  $("#registration-form").on("change", "select", function () {
    const chosen = $(this).val();
    $(this).toggleClass("has-value", Boolean(chosen));
  });

  let selectedParticipantId = null;
  let deleteToastTimer = null;

  function openDeleteModal(id) {
    selectedParticipantId = Number(id);

    $("#delete-modal").removeClass("hidden");

    $("#cancel-delete").trigger("focus");
  }

  function closeDeleteModal() {
    $("#delete-modal").addClass("hidden");
    selectedParticipantId = null;
  }

  function showDeleteToast() {
    const toast = $("#delete-toast");

    clearTimeout(deleteToastTimer);

    toast.stop(true, true).removeClass("hidden");

    deleteToastTimer = setTimeout(function () {
      toast.fadeOut(250, function () {
        $(this).addClass("hidden").removeAttr("style");
      });
    }, 3000);
  }

  $("#participant-table").on("click", ".delete-btn", function () {
    const id = Number($(this).data("id"));

    openDeleteModal(id);
  });

  $("#cancel-delete").on("click", function () {
    closeDeleteModal();
  });

  $("#delete-modal").on("click", function (event) {
    if (event.target === this) {
      closeDeleteModal();
    }
  });

  $(document).on("keydown", function (event) {
    if (event.key === "Escape" && !$("#delete-modal").hasClass("hidden")) {
      closeDeleteModal();
    }
  });

  $("#confirm-delete").on("click", function () {
    if (selectedParticipantId === null) return;

    const id = selectedParticipantId;

    const records = getParticipants();

    const participantExists = records.some(
      (record) => Number(record.id) === id,
    );

    if (!participantExists) {
      closeDeleteModal();
      renderParticipants();
      return;
    }

    const updated = records.filter((record) => Number(record.id) !== id);

    saveParticipants(updated);

    closeDeleteModal();

    $("#participant-table").fadeOut(150, function () {
      renderParticipants();
      $(this).fadeIn(150);
    });

    showDeleteToast();
  });
  initializeAJAX();
  initializeForm();
  renderParticipants();
  displayConfirmation();
});
