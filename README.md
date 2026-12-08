# Landing page áo lót MaBelle: bàn xoay năm mẫu

Trang bán năm mẫu áo lót MaBelle trên polome.vn: 5992 không gọng, 5997 liền mạch, 5038 có gọng, 5790 chống hằn, 5192 chống tụt.

Đây là **trang tĩnh**: HTML, CSS, JavaScript và ảnh, khoảng 1,2 MB cho cả thư mục. Không cần build, không có máy chủ, không có cơ sở dữ liệu, không dùng thư viện ngoài.

## Lấy code

```bash
git clone https://github.com/qanh140303-design/ao-lot-mabelle.git mabelle
```

Hoặc trên GitHub: bấm **Code**, chọn **Download ZIP**.

## Đưa lên polome.vn

Đường dẫn dự kiến: **https://polome.vn/mabelle/**

1. Chép `index.html`, `css/`, `js/`, `img/`, `fonts/` vào thư mục `mabelle` trong thư mục file tĩnh của web Polome.
2. Đường dẫn phải có dấu `/` ở cuối, vì trang dùng đường dẫn tương đối.

Nếu web chạy Express, đặt dòng này trước route 404 (Express tự thêm dấu `/` cuối):

```js
app.use('/mabelle', express.static('/duong/dan/toi/mabelle'));
```

Nếu dùng Nginx:

```nginx
location = /mabelle { return 301 /mabelle/; }
location /mabelle/ { alias /duong/dan/toi/mabelle/; index index.html; }
```

Nếu đặt ở đường dẫn khác, sửa `https://polome.vn/mabelle/` trong phần `<head>` của `index.html`.

## Nút mua

- **Khi trang nằm trên polome.vn:** nút mua cho đúng mẫu, màu, size vào giỏ của Polome (`localStorage`, khoá `cart`, dạng `{ id, v, q }`) rồi mở `/gio-hang`.
- **Khi trang nằm ở nơi khác:** nút mua mở trang sản phẩm trên Polome, khách chọn lại màu và size.
- `v` là số thứ tự phân loại trên trang sản phẩm, đếm từ 0. Nếu đổi thứ tự phân loại trên Polome, phải sửa theo trong `js/du-lieu.js`.
- Mẫu 5790 chưa có phân loại màu trên Polome. Trang nhắc khách ghi màu vào ghi chú khi đặt hàng.

## Form để lại số và đánh giá

- **Form "Gọi lại cho tôi"** gửi số tới cổng có sẵn của Polome: `POST /api/cskh/callback` với `{ phone, productId, page }`, giống nút "Để lại số, shop gọi lại tư vấn" trên trang sản phẩm. Trang này không lưu số ở đâu khác. Chỉ gửi khi trang nằm trên polome.vn; nơi khác form báo là bản xem thử.
- **Đánh giá trên Polome** (`GET /api/cskh/reviews`) tự thêm vào phần lời khách khi có bài đã duyệt.
- Nếu Polome có chính sách CSP hoặc đổi hai đường dẫn trên, sửa trong `js/tu-van.js`.
- **Sau khi deploy, nhờ shop thử một số của mình** và xem yêu cầu có vào mục gọi lại trong quản trị không.

## Kiểm tra sau khi deploy

- Mở trên điện thoại. Vuốt ngang trên áo hoặc trên phần thông tin: áo, màu nền và thông tin cùng đổi.
- Để yên khoảng 5 giây: bàn tự xoay sang mẫu kế. Nút tròn bên phải dừng và cho xoay lại.
- Chọn màu: áo đổi màu.
- Bấm mua ở **cả năm mẫu**, xem giỏ hàng có đúng mẫu, màu, size và giá.
- Dán link vào Zalo hoặc Facebook để xem ảnh xem trước.

Máy không chạy được 3D thì trang tự dùng ảnh phẳng, vẫn vuốt và chọn màu như thường.

## Sửa nội dung

- **Giá:** sửa `"gia"` trong `js/du-lieu.js`, rồi tìm giá cũ trong `index.html` để sửa theo (dạng `456.000₫` và `456000`).
- **Mô tả, bảng size, bảng so sánh:** sửa trong `index.html`.
- **Màu, size, link sản phẩm:** sửa trong `js/du-lieu.js`.

Sửa file CSS hoặc JS xong, tăng số `?v=` của file đó trong `index.html` để khách không thấy bản cũ.

## Lưu ý về nội dung

- Thông tin lấy từ năm trang sản phẩm trên polome.vn, đọc ngày 08/12/2026. Công dụng ghi theo nhà sản xuất.
- Trang ghi mẫu 5997 đã kiểm định Formaldehyde và amin thơm (VNTEST), theo trang sản phẩm. Nên giữ sẵn giấy kiểm định.
- **Lời khách** chép từ mục "Nhận xét từ khách hàng" trên imbmabelle.com (trang của hãng, đọc 08/12/2026), nói về đồ lót MB Mabelle nói chung, không riêng năm mẫu này. Trang ghi là nhận xét về MaBelle nói chung, đừng bỏ câu đó. Đánh giá trên Polome tự thêm vào đầu khi có. Không thêm đánh giá tự viết.
- Áo trên bàn xoay cắt từ ảnh sản phẩm. Những màu chưa có ảnh chụp thẳng được chỉnh từ màu khác của cùng mẫu: 5992 Đen, Kem; 5997 Đen, Đỏ, Trắng, Đá; 5038 Đen, Da; 5192 Da đậm, Da hồng.
- Font Philosopher và Nunito dùng giấy phép SIL Open Font License 1.1.
