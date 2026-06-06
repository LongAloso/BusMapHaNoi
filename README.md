# Hanoi Bus WebMap 🚌🗺️

Hanoi Bus WebMap là một hệ thống bản đồ web full-stack, cung cấp giải pháp tra cứu, dẫn đường và điều hướng mạng lưới giao thông công cộng (xe buýt) tại khu vực Hà Nội. Dự án được thiết kế với trọng tâm là hiệu suất truy vấn không gian (spatial queries) và thuật toán tìm đường tùy chỉnh, mang lại trải nghiệm mượt mà từ việc xem chi tiết trạm dừng đến điều hướng từng bước (Step-by-Step Navigation).

---

## 📑 Mục lục
1. [Tổng quan Kiến trúc & Luồng hoạt động](#1-tổng-quan-kiến-trúc--luồng-hoạt-động)
2. [Cấu trúc Dữ liệu & Thuật toán](#2-cấu-trúc-dữ-liệu--thuật-toán)
3. [Công nghệ sử dụng](#3-công-nghệ-sử-dụng)
4. [Hướng dẫn Cài đặt](#4-hướng-dẫn-cài-đặt)
5. [Tài liệu API (API Reference)](#5-tài-liệu-api-api-reference)

---

## 1. Tổng quan Kiến trúc & Luồng hoạt động

Dự án áp dụng mô hình Client-Server, kết hợp với các dịch vụ bản đồ (WMS từ GeoServer) và API định tuyến bên thứ ba (OSRM, Nominatim).

### 1.1. Luồng hoạt động chính của Người dùng (Frontend)
Quy trình từ lúc người dùng mở ứng dụng, tìm kiếm địa điểm, đến khi hệ thống vẽ lộ trình và bắt đầu điều hướng.


![Sơ đồ hoạt động Frontend](./SoDo/hoatdong_nguoidung.png)
### 1.2. Luồng thuật toán Tìm đường (Backend - Dijkstra)
Cách backend xử lý request tìm đường Transit: khởi tạo lưới không gian, quét bán kính đi bộ, và chạy thuật toán Dijkstra trên hàng đợi ưu tiên (MinHeap) để tìm lộ trình ít chuyển tuyến nhất.

![Thuật toán hd Backend](./SoDo/hoattrongrequest.png)


---

## 2. Các Quy trình Tuần tự (Sequence Diagrams)

### 2.1. Khởi tạo Ứng dụng & Load Dữ liệu Bản đồ
Quá trình tải cache từ cơ sở dữ liệu lên bộ nhớ RAM của Server và việc Frontend yêu cầu các bản đồ ngói (Tile Layers) từ GeoServer.

![Sequence Khởi tạo](./Sodo/tuantu1.png)`

### 2.2. Tìm kiếm Tọa độ (Geocode) & Định vị
Cách hệ thống giao tiếp với Nominatim API thông qua Backend Proxy để lấy tọa độ (lat/lon) từ chuỗi văn bản người dùng nhập, hoặc ngược lại (Reverse Geocode).

![Sequence Geocode](./Sodo/tuantugeo.png)

### 2.3. Quy trình Định tuyến & Vẽ Polyline (Routing)
Giai đoạn xử lý nặng nhất: Backend trả về danh sách các Trạm (Stops) và Lộ trình (Legs). Frontend sau đó sẽ gọi OSRM API để "làm mượt" các đoạn đường cong trên thực tế thay vì vẽ đường thẳng.

![Sequence Routing](./Sodo/quytrinhdinhtuyen.png)

### 2.4. Tra cứu Chi tiết Tuyến/Trạm
Tương tác đọc dữ liệu chi tiết khi người dùng Double Click vào một trạm trên bản đồ hoặc chọn một tuyến từ danh mục "Tra Cứu".

![Sequence Detail](./Sodo/tracuutuyen.png)

---

## 3. Cấu trúc Dữ liệu & Công nghệ 

### 3.1. Cơ sở dữ liệu (PostgreSQL)
Dự án sử dụng cơ sở dữ liệu quan hệ với các bảng chính dựa trên chuẩn GTFS (General Transit Feed Specification) rút gọn:
* `stops`: Lưu trữ danh sách trạm (id, tên, tọa độ lat/lon).
* `routes`: Thông tin tuyến xe buýt (mã tuyến, tên dài/ngắn, loại, màu sắc).
* `trips` & `stop_times`: Xác định thứ tự các trạm dừng (`stop_sequence`) của một chuyến xe cụ thể.
* `route_stops`: Bảng mapping trung gian giữa tuyến và trạm.

### 3.2. Kỹ thuật Backend nổi bật
* **In-Memory Caching:** Ngay khi khởi động, Server tải toàn bộ `stops`, `routes`, và xây dựng đồ thị liền kề (`busAdj`) vào RAM.
* **Spatial Grid Indexing (Lưới không gian):** Thuật toán tự xây dựng chia nhỏ tọa độ thành các ô lưới ~300m (`GRID_DEG = 0.003`). Giúp việc quét các trạm xung quanh bán kính đi bộ diễn ra tức thời (O(1) lookup) thay vì phải tính toán khoảng cách Haversine với toàn bộ trạm trong thành phố.
* **Custom Dijkstra K-Shortest Paths:** Dùng `MinHeap` tự triển khai để tìm đường. Chi phí (Cost) được tính dựa trên:
    * Đi bộ: ~12 phút/km.
    * Ngồi xe buýt: ~3 phút/km.
    * Phạt chuyển tuyến: Mặc định +6 phút chi phí ảo để thuật toán ưu tiên lộ trình đi thẳng.

### 3.3. Kỹ thuật Frontend nổi bật
* **React-Leaflet:** Quản lý DOM của bản đồ thông qua Virtual DOM của React. Sử dụng `useMap` và `useMapEvents` để điều khiển camera và sự kiện click.
* **Geoserver WMS Integration:** Tích hợp trực tiếp lớp ảnh tĩnh từ Geoserver (`hanoi_bus:v_route_lines`, `gis_taytuu:bus_stop`) giúp hiển thị dữ liệu không gian phức tạp mà không làm nặng trình duyệt client.
* **Navigation HUD:** Xây dựng State Machine để theo dõi tiến trình chuyến đi, kết hợp Geolocation API để dẫn đường người dùng (báo hiệu đổi trạm, lên/xuống xe).

---

## 4. Hướng dẫn Cài đặt & Vận hành

### Yêu cầu môi trường
* **Node.js:** v16+
* **Cơ sở dữ liệu:** PostgreSQL (Đã import dữ liệu schema trạm/tuyến).
* **GIS Server:** GeoServer (Khuyến nghị chạy ở port 8080, đã cấu hình các workspace tương ứng).

### Bước 1: Khởi tạo Backend
```bash
# 1. Di chuyển vào thư mục backend
cd backend

# 2. Cài đặt thư viện
npm install express cors dotenv pg node-fetch

# 3. Cấu hình biến môi trường
cat <<EOT > .env
PORT=3001
DATABASE_URL=postgres://[user]:[pass]@localhost:5432/[db_name]
EOT

# 4. Chạy Server
npm start
# Hoặc: node server.js