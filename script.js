import { initializeApp }
from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";

import {
  getDatabase,
  ref,
  onValue
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// =====================================================
// FIREBASE CONFIG
// =====================================================
const firebaseConfig = {

  // GANTI DENGAN API KEY PUNYAMU
  apiKey: "MASUKKAN_API_KEY_FIREBASE",

  authDomain:
    "pakcoy-s-dara.firebaseapp.com",

  databaseURL:
    "https://pakcoy-s-dara-default-rtdb.asia-southeast1.firebasedatabase.app",

  projectId:
    "pakcoy-s-dara",

  storageBucket:
    "pakcoy-s-dara.firebasestorage.app",

  messagingSenderId:
    "784546640726",

  appId:
    "1:784546640726:web:69b13d7ea12ae62de05cf7"
};

// =====================================================
// INIT FIREBASE
// =====================================================
const app = initializeApp(firebaseConfig);

const db = getDatabase(app);

console.log("Firebase Connected");

// =====================================================
// STATUS BAR
// =====================================================
const statusBar = document.getElementById("statusBar");

function setStatus(msg, type = "") {
  if (!statusBar) return;
  statusBar.textContent = msg;
  statusBar.className = "show " + type;
}

setStatus("⏳ Menghubungkan ke Firebase...");

// =====================================================
// ELEMENT SENSOR REALTIME
// =====================================================
const suhuEl       = document.getElementById("suhu");
const kelembapanEl = document.getElementById("kelembapan");
const ldrEl        = document.getElementById("ldr");

// =====================================================
// CHART LUAS DAUN
// =====================================================
const dailyChart = new Chart(
  document.getElementById("dailyChart"),
  {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        label: "Luas Daun (cm²)",
        data: [],
        borderColor: "#52b788",
        backgroundColor: "rgba(82,183,136,0.15)",
        borderWidth: 2.5,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#52b788",
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { font: { family: "'Nunito', sans-serif" } } }
      },
      scales: {
        x: { ticks: { maxRotation: 45, minRotation: 45 } }
      }
    }
  }
);

// =====================================================
// CHART RADIUS TANAMAN
// =====================================================
const radiusChart = new Chart(
  document.getElementById("radiusChart"),
  {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        label: "Radius Tanaman (cm)",
        data: [],
        borderColor: "#f4a261",
        backgroundColor: "rgba(244,162,97,0.15)",
        borderWidth: 2.5,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#f4a261",
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { font: { family: "'Nunito', sans-serif" } } }
      },
      scales: {
        x: { ticks: { maxRotation: 45, minRotation: 45 } }
      }
    }
  }
);

// =====================================================
// CHART SUHU
// =====================================================
const suhuChart = new Chart(
  document.getElementById("suhuChart"),
  {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        label: "Suhu (°C)",
        data: [],
        borderColor: "#e76f51",
        backgroundColor: "rgba(231,111,81,0.1)",
        borderWidth: 2,
        tension: 0.3,
        fill: true,
        pointBackgroundColor: "#e76f51",
        pointRadius: 3
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { font: { family: "'Nunito', sans-serif" } } }
      },
      scales: {
        x: { ticks: { maxRotation: 45, minRotation: 45 } }
      }
    }
  }
);

// =====================================================
// CHART KELEMBAPAN
// =====================================================
const kelembapanChart = new Chart(
  document.getElementById("kelembapanChart"),
  {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        label: "Kelembapan (%)",
        data: [],
        borderColor: "#2196f3",
        backgroundColor: "rgba(33,150,243,0.1)",
        borderWidth: 2,
        tension: 0.3,
        fill: true,
        pointBackgroundColor: "#2196f3",
        pointRadius: 3
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { font: { family: "'Nunito', sans-serif" } } }
      },
      scales: {
        x: { ticks: { maxRotation: 45, minRotation: 45 } }
      }
    }
  }
);

// =====================================================
// CHART LDR
// =====================================================
const ldrChart = new Chart(
  document.getElementById("ldrChart"),
  {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        label: "Cahaya (LDR)",
        data: [],
        borderColor: "#ffaa00",
        backgroundColor: "rgba(255,170,0,0.1)",
        borderWidth: 2,
        tension: 0.3,
        fill: true,
        pointBackgroundColor: "#ffaa00",
        pointRadius: 3
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { font: { family: "'Nunito', sans-serif" } } }
      },
      scales: {
        x: { ticks: { maxRotation: 45, minRotation: 45 } }
      }
    }
  }
);

// =====================================================
// REALTIME SENSOR — baca nilai terbaru dari /sensor
// =====================================================
onValue(ref(db, "sensor"), (snapshot) => {

  const data = snapshot.val();

  console.log("Realtime Sensor (/sensor):", data);

  if (data) {
    if (suhuEl)       suhuEl.textContent      = data.suhu       ?? "-";
    if (kelembapanEl) kelembapanEl.textContent = data.kelembapan ?? "-";
    if (ldrEl)        ldrEl.textContent        = data.ldr        ?? "-";
  } else {
    console.log("Node /sensor kosong, menunggu sensor_log...");
  }

}, (error) => {
  console.error("Gagal baca /sensor:", error);
});

// =====================================================
// HISTORI SENSOR
// NODE : /sensor_log
// =====================================================
onValue(ref(db, "sensor_log"), (snapshot) => {

  const data = snapshot.val();

  console.log("Histori Sensor (/sensor_log):", data);

  if (!data) {
    console.log("Belum ada data histori sensor");
    return;
  }

  // Sort ascending (lama → baru)
  const entries = Object.entries(data).sort((a, b) => {
    const dateA = new Date(`${a[1].tanggal} ${a[1].waktu}`);
    const dateB = new Date(`${b[1].tanggal} ${b[1].waktu}`);
    return dateA - dateB;
  });

  // Update chip sensor dari data terbaru sensor_log
  const latest = entries[entries.length - 1]?.[1];

  if (latest) {
    if (suhuEl)       suhuEl.textContent      = latest.suhu       ?? "-";
    if (kelembapanEl) kelembapanEl.textContent = latest.kelembapan ?? "-";
    if (ldrEl)        ldrEl.textContent        = latest.ldr        ?? "-";
    console.log("Chip sensor diperbarui dari sensor_log:", latest);
  }

  // Array chart
  const labels         = [];
  const suhuData       = [];
  const kelembapanData = [];
  const ldrData        = [];

  entries.forEach(([key, value]) => {
    const tanggal    = value.tanggal    ?? "-";
    const suhu       = Number(value.suhu)       || 0;
    const kelembapan = Number(value.kelembapan) || 0;
    const ldr        = Number(value.ldr)        || 0;

    labels.push(tanggal);
    suhuData.push(suhu);
    kelembapanData.push(kelembapan);
    ldrData.push(ldr);
  });

  // Tabel histori sensor — terbaru di atas
  const table = document.getElementById("sensorHistoryTable");
  if (table) {
    table.innerHTML = "";
    [...entries].reverse().forEach(([key, value]) => {
      const tanggal    = value.tanggal    ?? "-";
      const waktu      = value.waktu      ?? "-";
      const suhu       = Number(value.suhu)       || 0;
      const kelembapan = Number(value.kelembapan) || 0;
      const ldr        = Number(value.ldr)        || 0;

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${tanggal}</td>
        <td>${waktu}</td>
        <td>${suhu} °C</td>
        <td>${kelembapan} %</td>
        <td>${ldr}</td>
      `;
      table.appendChild(row);
    });
  }

  // Update chart suhu
  suhuChart.data.labels            = labels;
  suhuChart.data.datasets[0].data  = suhuData;
  suhuChart.update();

  // Update chart kelembapan
  kelembapanChart.data.labels           = labels;
  kelembapanChart.data.datasets[0].data = kelembapanData;
  kelembapanChart.update();

  // Update chart ldr
  ldrChart.data.labels           = labels;
  ldrChart.data.datasets[0].data = ldrData;
  ldrChart.update();

  setStatus("✅ Firebase Connected", "ok");

}, (error) => {

  console.error("Gagal baca histori sensor:", error);
  setStatus("❌ Firebase Error", "err");

});

// =====================================================
// DATA PAKCOY — Foto + Luas Daun + Radius Tanaman
// NODE : /pakcoy
// =====================================================
onValue(ref(db, "pakcoy"), (snapshot) => {

  const data = snapshot.val();

  console.log("Data Pakcoy (/pakcoy):", data);

  if (!data) {
    console.log("Belum ada data pakcoy");
    return;
  }

  // Sort ascending (lama → baru)
  const entries = Object.entries(data).sort((a, b) => {
    const dateA = new Date(`${a[1].tanggal} ${a[1].waktu}`);
    const dateB = new Date(`${b[1].tanggal} ${b[1].waktu}`);
    return dateA - dateB;
  });

  // ===================================================
  // DATA TERBARU — tampilkan di card atas
  // ===================================================
  const latest = entries[entries.length - 1]?.[1];

  if (latest) {

    // --------------------------------------------------
    // FOTO TANAMAN
    // --------------------------------------------------
    const imgEl      = document.getElementById("pakcoyImage");
    const placeholder = document.getElementById("imgWrapper");

    if (latest.image && imgEl) {
      imgEl.src          = "data:image/jpeg;base64," + latest.image;
      imgEl.style.display = "block";
      if (placeholder) placeholder.style.display = "none";
    }

    // --------------------------------------------------
    // LUAS DAUN
    // --------------------------------------------------
    const luasEl = document.getElementById("luas");
    if (luasEl) luasEl.textContent = latest.luas_daun ?? "-";

    // --------------------------------------------------
    // RADIUS TANAMAN
    // --------------------------------------------------
    const radiusEl = document.getElementById("radius_Tanaman");
    if (radiusEl) radiusEl.textContent = latest.radius_tanaman ?? "-";

    // --------------------------------------------------
    // TANGGAL & WAKTU
    // --------------------------------------------------
    const tanggalEl = document.getElementById("tanggal");
    const waktuEl   = document.getElementById("waktu");
    if (tanggalEl) tanggalEl.textContent = latest.tanggal ?? "-";
    if (waktuEl)   waktuEl.textContent   = latest.waktu   ?? "-";

    console.log("Card pakcoy diperbarui:", latest);
  }

  // ===================================================
  // ARRAY UNTUK CHART (label tanggal saja)
  // ===================================================
  const labels     = [];
  const luasData   = [];
  const radiusData = [];

  entries.forEach(([key, value]) => {
    const tanggal = value.tanggal               ?? "-";
    const luas    = Number(value.luas_daun)      || 0;
    const radius  = Number(value.radius_tanaman) || 0;

    labels.push(tanggal);
    luasData.push(luas);
    radiusData.push(radius);
  });

  // ===================================================
  // TABEL RIWAYAT PAKCOY — terbaru di atas
  // ===================================================
  const historyTable = document.getElementById("historyTable");
  if (historyTable) {
    historyTable.innerHTML = "";
    [...entries].reverse().forEach(([key, value]) => {
      const tanggal = value.tanggal               ?? "-";
      const waktu   = value.waktu                 ?? "-";
      const luas    = Number(value.luas_daun)      || 0;
      const radius  = Number(value.radius_tanaman) || 0;

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${tanggal}</td>
        <td>${waktu}</td>
        <td><span class="badge">${luas}</span></td>
        <td><span class="badge">${radius}</span></td>
      `;
      historyTable.appendChild(row);
    });
  }

  // ===================================================
  // UPDATE CHART LUAS DAUN
  // ===================================================
  dailyChart.data.labels           = labels;
  dailyChart.data.datasets[0].data = luasData;
  dailyChart.update();

  // ===================================================
  // UPDATE CHART RADIUS TANAMAN
  // ===================================================
  radiusChart.data.labels           = labels;
  radiusChart.data.datasets[0].data = radiusData;
  radiusChart.update();

  setStatus("✅ Firebase Connected", "ok");

}, (error) => {

  console.error("Gagal baca /pakcoy:", error);
  setStatus("❌ Firebase Error", "err");

});