import cv2
import numpy as np
import requests
import time
import base64
import firebase_admin
import math

from ultralytics import YOLO
from datetime import datetime
from firebase_admin import credentials, db

# ======================================================
# FIREBASE CONFIG
# ======================================================

FIREBASE_JSON = "pakcoy-s-dara-firebase-adminsdk-fbsvc-5689ef1db2.json"

DATABASE_URL = "https://pakcoy-s-dara-default-rtdb.asia-southeast1.firebasedatabase.app/"

# ======================================================
# JADWAL MONITORING
# ======================================================

JAM_MONITOR = "10:00"

# ======================================================
# INIT FIREBASE
# ======================================================

try:

    cred = credentials.Certificate(FIREBASE_JSON)

    firebase_admin.initialize_app(cred, {
        'databaseURL': DATABASE_URL
    })

    print("[OK] Firebase Connected")

except Exception as e:

    print("[ERROR] Firebase gagal connect")
    print(e)

    exit()

# ======================================================
# DATABASE REFERENCE
# ======================================================

ref = db.reference("pakcoy")

# ======================================================
# LOAD YOLO MODEL
# ======================================================

try:

    model = YOLO("best.pt")

    print("[OK] YOLO Model Loaded")

except Exception as e:

    print("[ERROR] Model gagal dibuka")
    print(e)

    exit()

# ======================================================
# URL ESP32
# ======================================================

ESP32_URL = "http://172.20.10.3/capture"

# ======================================================
# AMBIL GAMBAR
# ======================================================

def ambil_gambar():

    try:

        response = requests.get(
            ESP32_URL,
            timeout=10
        )

        if response.status_code != 200:

            print("[ERROR] Status code:", response.status_code)

            return None

        img_array = np.frombuffer(
            response.content,
            np.uint8
        )

        frame = cv2.imdecode(
            img_array,
            cv2.IMREAD_COLOR
        )

        return frame

    except Exception as e:

        print("[ERROR] ESP32 gagal diakses")
        print(e)

        return None


# ======================================================
# PROSES YOLO
# ======================================================

def proses_yolo(frame):

    results = model(frame)
    annotated = frame.copy()

    PIXEL_PER_CM = 20.0      # ganti nilai ini kalau masih salah
    LEAF_FILL_FACTOR = 0.70  # koreksi bentuk daun (~70% box terisi daun)

    h, w = frame.shape[:2]
    mask = np.zeros((h, w), dtype=np.uint8)

    for result in results:
        for box in result.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            mask[y1:y2, x1:x2] = 255

            luas_px = (x2 - x1) * (y2 - y1)
            luas_cm = (luas_px / (PIXEL_PER_CM ** 2)) * LEAF_FILL_FACTOR

            cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
            cv2.putText(annotated, f"{luas_cm:.1f} cm2",
                        (x1, y1 - 10),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)

    luas_pixel_union = np.count_nonzero(mask)
    luas_total_cm = (luas_pixel_union / (PIXEL_PER_CM ** 2)) * LEAF_FILL_FACTOR

    radius_cm = math.sqrt(luas_total_cm / math.pi) if luas_total_cm > 0 else 0.0

    now = datetime.now()
    data = {
        "luas_daun": round(luas_total_cm, 2),
        "radius_tanaman": round(radius_cm, 2),
        "tanggal": now.strftime("%d-%m-%Y"),
        "waktu": now.strftime("%H:%M:%S"),
        "timestamp": int(time.time())
    }

    return data, annotated

    return data, annotated

    # ==================================================
    # WAKTU
    # ==================================================

    now = datetime.now()

    tanggal = now.strftime("%d-%m-%Y")

    waktu = now.strftime("%H:%M:%S")

    
    # ==================================================
    # KOMPRES GAMBAR
    # ==================================================

    output = cv2.resize(output, (320, 240))

    encode_param = [
        int(cv2.IMWRITE_JPEG_QUALITY),
        20
    ]

    success, buffer = cv2.imencode(
        '.jpg',
        output,
        encode_param
    )

    if not success:

        print("[ERROR] Encode gagal")

        return None

    img_base64 = base64.b64encode(
        buffer
    ).decode('utf-8')

    # ==================================================
    # DATA FIREBASE
    # ==================================================

    data = {

        "luas_daun": int(luas_total),

        "tanggal": tanggal,

        "waktu": waktu,

        "timestamp": int(time.time()),

        "image": img_base64
    }

    return data

# ======================================================
# UPLOAD FIREBASE
# ======================================================

def upload_firebase(data):

    try:

        hasil = ref.push(data)

        print("[OK] Data berhasil dikirim")

        print("Key :", hasil.key)

        return True

    except Exception as e:

        print("[ERROR] Upload gagal")

        print(e)

        return False

# ======================================================
# PROSES MONITORING
# ======================================================

def monitoring():

    print("=================================")
    print("MULAI MONITORING")
    print("=================================")

    frame = ambil_gambar()

    if frame is None:

        print("[ERROR] Gagal mengambil gambar")

        return

    data = proses_yolo(frame)

    if data is None:

        print("[ERROR] YOLO gagal proses")

        return

    print("=================================")
    print("HASIL DETEKSI")
    print("=================================")

    print("Luas Daun      :", data["luas_daun"])


    print("Tanggal        :", data["tanggal"])

    print("Waktu          :", data["waktu"])

    print("=================================")

    upload_firebase(data)

# ======================================================
# LOOP UTAMA
# ======================================================

print("====================================")
print("SISTEM MONITORING AKTIF")
print("Menunggu jadwal :", JAM_MONITOR)
print("====================================")

last_run_date = None

while True:

    now = datetime.now()

    jam_sekarang = now.strftime("%H:%M")

    tanggal_hari_ini = now.strftime("%d-%m-%Y")

    # ==================================================
    # CEK JADWAL
    # ==================================================

    if jam_sekarang == JAM_MONITOR:

        # ==============================================
        # AGAR TIDAK LOOP BERKALI-KALI DALAM 1 MENIT
        # ==============================================

        if last_run_date != tanggal_hari_ini:

            monitoring()

            last_run_date = tanggal_hari_ini

            print("[INFO] Monitoring selesai")

    # ==================================================
    # CEK TIAP 30 DETIK
    # ==================================================

    time.sleep(30)