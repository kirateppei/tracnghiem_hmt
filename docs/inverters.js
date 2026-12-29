/* Hướng dẫn cài đặt biến tần (tổng hợp từ nhiều nguồn; v=0: chưa xác minh với tài liệu hãng). */
const GUIDE_INVERTERS = [
 {
  "id": "sma",
  "name": "SMA",
  "color": "#F5A800",
  "badge": "SMA",
  "app": "Giao diện web của biến tần (user interface, qua LAN/WLAN) với Installation Assistant; ứng dụng SMA 360° (SMA 360° App) và cổng giám sát Sunny Portal",
  "types": {
   "grid": {
    "model": "SMA Sunny Boy / Sunny Tripower (ví dụ Sunny Tripower CORE2, STP 50-40, STP 20000TL)",
    "steps": [
     [
      "Tải và đọc sách hướng dẫn đúng model trên manuals.sma.de trước khi lắp (mỗi dòng có sách riêng, tên menu và số sự kiện thay đổi theo model/firmware).",
      0
     ],
     [
      "Kiểm tra <b>điện áp DC tối đa</b>: Voc của chuỗi ở nhiệt độ thấp nhất phải nhỏ hơn giới hạn của model.",
      0
     ],
     [
      "Kiểm tra dải MPPT, dòng vào tối đa mỗi ngõ MPPT và tỉ lệ công suất DC/AC theo datasheet của model.",
      0
     ],
     [
      "Lắp biến tần đúng vị trí và khoảng hở thông gió theo sách; thực hiện <b>tiếp địa</b>.",
      0
     ],
     [
      "Ngắt hoàn toàn AC và DC trước khi đấu dây; đấu AC/DC đúng cực tính, đúng thứ tự do sách của model quy định.",
      0
     ],
     [
      "Siết ốc đấu nối đúng mô-men trong sách. Ví dụ dòng STP-S/STPS-20 (xem bảng): ốc đầu AC 20 Nm, ốc cos DC 24 Nm ± 2 Nm, ốc nắp 18 Nm; model khác có giá trị khác.",
      1
     ],
     [
      "Đóng nguồn AC và DC theo thứ tự trong sách rồi quan sát đèn LED trạng thái.",
      0
     ],
     [
      "Nếu <b>chưa chọn country data set (bộ dữ liệu quốc gia)</b> thì biến tần không hòa lưới (feed-in bị dừng) và LED báo trạng thái dừng.",
      1
     ],
     [
      "Kết nối vào giao diện người dùng của biến tần qua LAN/WLAN hoặc SMA 360° App. Địa chỉ truy cập và mật khẩu ban đầu: lấy theo nhãn trên thiết bị/sách của model, không tự đoán.",
      0
     ],
     [
      "Chạy <b>Installation Assistant</b> (trình hướng dẫn cài đặt) trên giao diện web, đi lần lượt từng trang.",
      1
     ],
     [
      "Trong Installation Assistant chọn <b>country data set</b> phù hợp quốc gia, mục đích và quy mô hệ thống. SMA cảnh báo chọn sai gây rối loạn hệ thống và sự cố với đơn vị vận hành lưới; chưa chắc thì hỏi điện lực.",
      1
     ],
     [
      "Khi lắp nhiều biến tần trong cùng mạng truyền thông (Speedwire/Bluetooth), đặt <b>NetID</b> đúng; với Sunny Explorer phải chọn đúng Net ID và biến tần khi tạo nhà máy mới (mục \"Setting the NetID\" trong sách).",
      1
     ],
     [
      "Đổi tham số lưới (Grid Guard) cần <b>mã Grid Guard cá nhân</b>, xin qua Online Service Center của SMA, chỉ khả dụng sau 10 giờ vận hành đầu tiên.",
      1
     ],
     [
      "Đời cũ dùng Sunny Explorer: tạo nhà máy, đăng nhập tài khoản <b>Installer</b>, vào Option > SMA Grid Guard để nhập mã.",
      1
     ],
     [
      "Khi có biểu tượng cờ lê cạnh số serial thì sửa được tham số lưới (Grid Monitoring > Edit, nhớ lưu). Một bản chép trên diễn đàn ghi mật khẩu installer đời cũ là 1111 (chưa kiểm chứng, tuỳ model) - luôn đổi sau khi cài.",
      1
     ],
     [
      "Cấu hình chống chảy ngược/giới hạn công suất nếu điện lực yêu cầu: tên menu tuỳ model/firmware, xem sách.",
      0
     ],
     [
      "Có thể tắt tạm Webconnect khi commissioning để tránh biến tần cố kết nối không cần thiết, xong bật lại.",
      1
     ],
     [
      "Đăng ký thiết bị vào Sunny Portal để giám sát từ xa (SMA 360° App cần tài khoản Sunny Portal có sẵn).",
      1
     ],
     [
      "Nếu không lên Sunny Portal: đăng ký Webconnect cần mã <b>PIC</b> (chỉ số) và <b>RID</b> (6 ký tự chữ-số) trên nhãn; nên chép lại trước khi lắp vì rất khó đọc sau khi module đã gắn.",
      1
     ],
     [
      "Cắm cáp mạng thẳng vào router, bật DHCP; tránh bộ chuyển powerline/WLAN không hỗ trợ multicast/IGMP; kiểm tra firewall không chặn ied.sma.de:9523 và stun.sma.de:3478.",
      1
     ],
     [
      "Kiểm tra vận hành: biến tần chuyển sang trạng thái hòa lưới, công suất và điện áp lưới hợp lý, không có thông báo lỗi.",
      0
     ],
     [
      "Ghi lại thông số, chụp ảnh nghiệm thu; đổi mật khẩu mặc định và bàn giao tài khoản cho chủ hệ thống.",
      0
     ]
    ],
    "tips": [
     "An toàn: ngắt cả AC và DC, chờ tụ xả theo sách trước khi mở nắp; tấm pin vẫn phát điện khi có ánh sáng.",
     "Tuyệt đối chọn đúng country data set và tuân thủ quy định/hồ sơ đấu nối của điện lực địa phương; luôn làm theo sách hướng dẫn của đúng model.",
     "Quên mật khẩu installer: theo trao đổi trên diễn đàn dịch vụ SMA, hướng xử lý là xin mã PUK qua Online Service Center. Không có \"mật khẩu/mã Grid Guard vạn năng\" chính thức; đừng dùng mã lấy từ diễn đàn (đã có CVE về mã Grid Guard dễ đoán ở vài đời TL-21/TL-10/TL-30)."
    ],
    "tables": [
     {
      "t": "Mô-men siết - Sunny Tripower Storage/STPS-20 (theo sách ESSX-20)",
      "c": [
       "Vị trí",
       "Mô-men",
       "Ghi chú"
      ],
      "r": [
       [
        "Ốc đầu AC L1/L2/L3/N/PE (AF5)",
        "20 Nm",
        "dây 16-95 mm²"
       ],
       [
        "Ốc cos DC (M10x40, AF16)",
        "24 Nm ± 2 Nm",
        ""
       ],
       [
        "Ốc nắp (AF8)",
        "18 Nm",
        ""
       ],
       [
        "Tiếp địa phụ (M6x16)",
        "6 Nm",
        "tuỳ chọn"
       ]
      ]
     },
     {
      "t": "Mô-men siết - Sunny Tripower US (SIxx-US480-20) và loại lớn",
      "c": [
       "Vị trí",
       "Mô-men",
       "Ghi chú"
      ],
      "r": [
       [
        "Ốc đầu AC 16-95 mm²",
        "20 Nm",
        "SI27/40/60-US"
       ],
       [
        "Ốc cos DC (M10x40)",
        "24 Nm ± 2 Nm",
        "212 in-lb"
       ],
       [
        "Tiếp địa",
        "6 Nm",
        ""
       ],
       [
        "Ốc AC dây 120-150 mm²",
        "30 Nm",
        "dòng SHP (SHPxxx21)"
       ],
       [
        "Model Sunny Boy/Tripower nhỏ (CORE2, STP 3-12...)",
        "tuỳ model",
        "xem sách"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "3501",
      "m": "Điện trở cách điện của chuỗi PV thấp (biến tần đo trước khi hòa lưới). Có thể xuất hiện tạm thời khi mưa/sương.",
      "x": "Kiểm tra cách điện dây DC, giắc MC4, tấm pin; đo từng chuỗi. Xem trang Event 3501 và tài liệu Isolationsfehler của SMA.",
      "v": 1
     },
     {
      "c": "3301-3303",
      "m": "Hoạt động không ổn định: công suất DC đầu vào không đủ cho vận hành ổn định (nguồn bên thứ ba).",
      "x": "Thường gặp lúc bình minh/hoàng hôn hoặc nắng yếu; nếu kéo dài kiểm tra chuỗi/MPPT. Xem sách model.",
      "v": 1
     },
     {
      "c": "101",
      "m": "Lỗi lưới/quá áp lưới (giá trị tức thời): điện áp hoặc tổng trở lưới tại điểm đấu nối quá cao, biến tần ngắt lưới.",
      "x": "Đo điện áp lưới, kiểm tra dây AC đủ tiết diện, liên hệ điện lực nếu lưới cao kéo dài; không tự đổi tham số lưới.",
      "v": 1
     },
     {
      "c": "6101",
      "m": "Tự chẩn đoán - thiết bị nhiễu: lỗi chạy chương trình hoặc bản ghi hỏng; biến tần ngừng hòa lưới.",
      "x": "Khởi động lại biến tần; nếu còn thì cần thay cụm/biến tần theo SMA.",
      "v": 1
     },
     {
      "c": "6002-6412",
      "m": "Nhóm sự kiện tự chẩn đoán/thiết bị nhiễu, nguyên nhân do SMA Service xác định.",
      "x": "Ghi mã, khởi động lại thử, nếu còn thì liên hệ SMA Service Line.",
      "v": 1
     },
     {
      "c": "6202",
      "m": "Nhiễu ở khối giám sát dòng dư (RCMU/RCD) bên trong biến tần.",
      "x": "Khởi động lại; kiểm tra rò điện phía DC; còn lỗi thì liên hệ SMA Service.",
      "v": 1
     },
     {
      "c": "Không hòa lưới, LED báo dừng",
      "m": "Chưa chọn country data set trong Installation Assistant.",
      "x": "Chọn đúng country data set theo quy định địa phương.",
      "v": 1
     },
     {
      "c": "Không lên Sunny Portal",
      "m": "Sai/không nhập PIC-RID, DHCP tắt, firewall chặn cổng, hoặc powerline không multicast.",
      "x": "Xem bước kết nối mạng ở trên.",
      "v": 1
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Voc chuỗi ở nhiệt độ thấp nhất nhỏ hơn giới hạn DC tối đa của model",
      "Đúng cực tính DC, không chạm đất; đo cách điện chuỗi",
      "Ốc AC/DC đã siết đúng mô-men theo sách",
      "Tiếp địa biến tần chắc chắn, khoảng hở thông gió đủ",
      "CB/cầu dao AC đúng cỡ theo sách model, ghi nhãn",
      "Đã chép PIC/RID (nhãn) trước khi lắp và có mạng LAN/WLAN"
     ],
     "sau_khi_bat": [
      "LED trạng thái và giao diện web báo hòa lưới, không có sự kiện lỗi",
      "Đã chọn đúng country data set (Installation Assistant)",
      "Điện áp/tần số lưới và công suất hợp lý",
      "Đặt NetID đúng nếu nhiều biến tần cùng mạng",
      "Thiết bị lên Sunny Portal / SMA 360° App",
      "Chống chảy ngược/giới hạn công suất theo yêu cầu điện lực (nếu có)"
     ],
     "ban_giao": [
      "Đổi mật khẩu mặc định/installer; không dùng mã Grid Guard lấy từ diễn đàn",
      "Lưu mã Grid Guard cá nhân và tài khoản Sunny Portal cho chủ hệ thống",
      "Chụp ảnh nhãn (PIC/RID, serial), thông số cài đặt",
      "Hướng dẫn chủ nhà đọc App và liên hệ khi có lỗi",
      "Bàn giao sách hướng dẫn đúng model"
     ]
    }
   },
   "hybrid": {
    "model": "SMA Sunny Boy Storage 3.7 / 5.0 / 6.0 (SBS-10); Sunny Tripower Smart Energy (STPxx-SE)",
    "steps": [
     [
      "Xác nhận pin nằm trong danh sách <b>pin được SMA chấp thuận</b> (Approved batteries).",
      1
     ],
     [
      "Kiểm tra phiên bản firmware tương thích. Ví dụ tài liệu SMA-BYD áp dụng cho SBS3.7/5.0/6.0-10 firmware 3.11.10.R trở lên với BYD Battery-Box Premium HVS/HVM.",
      1
     ],
     [
      "Kiểm tra giới hạn điện áp/dòng của pin so với biến tần theo bảng trong sách (mục kết nối DC có giới hạn dòng theo từng loại pin). Ví dụ SBS5.0-10 (datasheet bán lẻ): dải DC 100-550 V, định mức 360 V.",
      1
     ],
     [
      "Ngắt toàn bộ nguồn, đấu AC và tiếp địa theo đúng cực tính, thứ tự trong sách.",
      0
     ],
     [
      "Đấu DC pin vào đúng cực tính, có bảo vệ DC theo hãng pin.",
      0
     ],
     [
      "Nếu dùng dự phòng (battery-backup): đấu thêm công tơ/bộ chuyển mạch backup theo sơ đồ SMA.",
      0
     ],
     [
      "Đấu <b>cáp CAN</b> giữa pin và biến tần theo mục \"Connecting CAN communication cable\" của sách; cáp tối thiểu CAT5e.",
      1
     ],
     [
      "Dây CAN tới BYD HVM/HVS vào cổng RJ45 hoặc domino của pin. Với BCU 2.0: cực 1 (CAN H) - chân 4, cực 2 (Enable) - chân 7, cực 3 (CAN L) - chân 5, cực 4 (GND) - chân 8.",
      1
     ],
     [
      "BCU 1.0 dùng bảng chân khác: kiểm tra phiên bản BCU của pin trước khi bấm cáp; điện trở cuối theo tài liệu hãng pin.",
      1
     ],
     [
      "Bật theo đúng thứ tự trong sách (AC, DC, pin). Với backup: biết vị trí công tắc cấp nguồn an toàn (secure power supply) và công tắc <b>black start</b> khi khởi động lại từ trạng thái pin cạn.",
      1
     ],
     [
      "Kết nối giao diện web hoặc SMA 360° App, chạy Installation Assistant.",
      1
     ],
     [
      "Trong Installation Assistant chọn <b>country data set</b>; không có country data set thì không hòa lưới.",
      1
     ],
     [
      "Khai báo loại pin và chế độ làm việc trong Installation Assistant.",
      1
     ],
     [
      "Cấu hình giới hạn sạc/xả, SOC/DoD tối thiểu, chế độ tự dùng, ưu tiên pin hoặc theo giờ. Tên menu và giá trị thay đổi theo firmware; xem sách.",
      0
     ],
     [
      "Chờ khoảng 5 phút sau khi cấp nguồn để biến tần dò BMS (theo kinh nghiệm người dùng); nếu pin không được nhận, kiểm tra cáp/địa chỉ CAN.",
      1
     ],
     [
      "Kiểm tra firmware pin đúng bảng tương thích BYD (ví dụ bộ HVS 5.1 + SBS2.5 nêu BMU 3.15, BMS 3.21).",
      1
     ],
     [
      "Thử dự phòng: SMA nêu cấp nguồn dự phòng tới 8 kW và tuỳ chọn dự phòng toàn nhà tự động. Giả lập mất lưới theo hướng dẫn để xác nhận chuyển sang backup.",
      1
     ],
     [
      "Kiểm tra pin sạc/xả đúng, không báo lỗi CAN/BMS, dữ liệu hiện trên Sunny Portal; ghi thông số bàn giao.",
      1
     ]
    ],
    "tips": [
     "Pin cao áp có điện áp nguy hiểm; chỉ kỹ thuật viên có chứng chỉ thao tác và theo đúng quy trình của hãng pin và SMA.",
     "Chỉ dùng pin và firmware nằm trong danh sách tương thích của SMA; tuân thủ quy định điện lực địa phương cho hệ thống có pin.",
     "Điều khiển sạc/xả qua Modbus (Home Assistant, Loxone) theo người dùng có thể bị Sunny Home Manager 2.0 ghi đè hoặc đổi hành vi sau cập nhật firmware; chỉ dùng khi đã kiểm tra firmware."
    ],
    "tables": [
     {
      "t": "Ngõ DC SBS5.0-10 (datasheet nhà bán lẻ, bản EU)",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "Dải điện áp DC / định mức",
        "100-550 V / 360 V"
       ],
       [
        "Điện áp DC khởi động tối thiểu",
        "100 V"
       ],
       [
        "Dòng DC mỗi ngõ / số ngõ",
        "10 A / 3 x 10 A"
       ],
       [
        "Bản US 5.0-US: điện áp DC tối đa",
        "600 V (dải 100-550 V)"
       ],
       [
        "Dòng sạc/xả pin tối đa",
        "tuỳ model, xem sách"
       ]
      ]
     },
     {
      "t": "Chân cáp CAN SBS - BYD BCU 2.0",
      "c": [
       "Cực domino",
       "Chức năng",
       "Chân RJ45"
      ],
      "r": [
       [
        "1",
        "CAN H",
        "4"
       ],
       [
        "2",
        "Enable",
        "7"
       ],
       [
        "3",
        "CAN L",
        "5"
       ],
       [
        "4",
        "GND",
        "8"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "3501",
      "m": "Điện trở cách điện thấp (áp dụng khi có chuỗi PV nối vào, ví dụ Sunny Tripower Smart Energy).",
      "x": "Kiểm tra cách điện dây DC và giắc MC4; có thể tạm thời khi mưa/sương.",
      "v": 1
     },
     {
      "c": "101",
      "m": "Quá áp lưới (giá trị tức thời) - biến tần ngắt lưới.",
      "x": "Đo điện áp lưới, kiểm tra dây AC, liên hệ điện lực.",
      "v": 1
     },
     {
      "c": "6101",
      "m": "Tự chẩn đoán - thiết bị nhiễu.",
      "x": "Khởi động lại; còn lỗi thì liên hệ SMA Service.",
      "v": 1
     },
     {
      "c": "9325",
      "m": "Hiệu chỉnh lại SOC 20% với bước nhảy lớn hơn 10% (thấy trên hệ Sunny Island 8.0H theo diễn đàn).",
      "x": "Thông báo hiệu chuẩn SOC; không có cách xử lý xác nhận, xem sách model.",
      "v": 0
     },
     {
      "c": "Lỗi giao tiếp CAN/BMS (pin không được nhận)",
      "m": "Sai chân cáp CAN (BCU 1.0 khác 2.0), firmware pin không tương thích hoặc chưa đủ ~5 phút dò BMS.",
      "x": "Kiểm tra chân cáp, firmware pin theo bảng BYD, thử khởi động lại tuần tự.",
      "v": 1
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Pin và firmware thuộc danh sách tương thích SMA",
      "Cáp CAN đúng chân (kiểm tra BCU 1.0/2.0), CAT5e trở lên",
      "Cực tính DC pin đúng, bảo vệ DC đúng theo hãng pin",
      "Tiếp địa và đấu AC xong, ốc siết đúng mô-men",
      "Đã biết vị trí công tắc black start / secure power supply (nếu có backup)"
     ],
     "sau_khi_bat": [
      "Chạy Installation Assistant: country data set, loại pin, chế độ",
      "Biến tần nhận được pin sau ~5 phút, không lỗi CAN/BMS",
      "Pin sạc và xả đúng, SOC hiển thị hợp lý",
      "Thử mất lưới: chuyển sang backup đúng (nếu có)",
      "Dữ liệu lên Sunny Portal / SMA 360° App"
     ],
     "ban_giao": [
      "Ghi lại cài đặt SOC/DoD, chế độ vận hành",
      "Đổi mật khẩu mặc định, giao tài khoản Sunny Portal",
      "Hướng dẫn quy trình black start cho chủ nhà",
      "Lưu tài liệu tương thích pin/firmware"
     ]
    }
   },
   "offgrid": {
    "model": "SMA Sunny Island (4.4M / 6.0H / 8.0H, 48 V) kết hợp Sunny Boy/Tripower",
    "steps": [
     [
      "Sunny Island là biến tần/sạc <b>48 V</b>, công suất danh định lần lượt 3,3 / 4,6 / 6,0 kVA (4.4M / 6.0H / 8.0H).",
      1
     ],
     [
      "Pin chì-axit (VRLA, FLA) hoặc Li-ion trong danh sách SMA duyệt. Dung lượng C10 tối thiểu: 150 Ah (4.4M), 190 Ah (6.0H), 250 Ah (8.0H), cộng thêm 100 Ah cho mỗi 1000 Wp PV.",
      2
     ],
     [
      "Tính tải cực đại và dòng khởi động của tải; quyết định có ghép nhiều Sunny Island thành cụm hay không.",
      0
     ],
     [
      "Bắt buộc lắp cầu dao cầu chì (ví dụ BatFuse) giữa pin và mỗi Sunny Island. Cáp DC 50–95 mm², siết 12 Nm.",
      2
     ],
     [
      "Đấu pin đúng cực. Tiếp địa tối thiểu 10 mm². Pin chì-axit bắt buộc có cảm biến nhiệt độ pin, gắn ở 1/3 phía trên của bình.",
      2
     ],
     [
      "Pin Li-ion phải nằm trong danh sách SMA duyệt và cần cáp dữ liệu ComSync nối với BMS.",
      2
     ],
     [
      "Đấu ngõ ra tải AC (AC loads). Ngõ vào AC nhận lưới hoặc <b>máy phát</b>: lưới 172,5-264,5 V/40-70 Hz; chế độ độc lập 202-253 V/45-65 Hz; tối đa 50 A hoặc 11.500 W.",
      1
     ],
     [
      "Khởi động: mọi CB nguồn AC đang tắt, đóng cầu dao pin, giữ nút start-stop trên Sunny Island đến khi có tiếng bíp. Đèn inverter xanh là máy đang chạy.",
      2
     ],
     [
      "Cấu hình qua LAN/WLAN bằng điện thoại hoặc máy tính bảng, chạy hướng dẫn cấu hình nhanh (quick configuration). Tên menu cụ thể xem sách.",
      1
     ],
     [
      "Đời máy dùng Sunny Remote Control (sách hướng dẫn nhanh bản 2016): chọn New System → ngày giờ → OffGrid → loại pin (BatTyp) → điện áp 48V → dung lượng C10 → 230V_50Hz → 1 pha hoặc 3 pha → nguồn ngoài PvOnly hoặc Gen → dòng máy phát.",
      2
     ],
     [
      "Khai báo loại pin, dung lượng, điện áp/tần số ngõ ra đúng chuẩn địa phương trong quick configuration.",
      1
     ],
     [
      "Nguồn máy phát: trong Quick Configuration chọn nguồn ngoài là <b>Gen</b>; mặc định của SMA phù hợp máy phát dòng danh định trên 16 A (khoảng 4 kVA).",
      2
     ],
     [
      "Tinh chỉnh dòng, điện áp, tần số, thời gian chạy tối thiểu của máy phát. Mở rộng dải chấp nhận nếu máy phát hay bị ngắt khi nóng máy (người dùng gặp lỗi W351/W319).",
      1
     ],
     [
      "Với Sunny Boy nối ngõ ra Sunny Island: khi lưới mất và pin đầy, Sunny Island <b>tăng tần số</b> để Sunny Boy giảm công suất (theo người dùng, lưới 60 Hz bắt đầu giảm ở khoảng 60,5 Hz, ngắt ở 61 Hz; lưới 50 Hz dịch quanh 50 Hz - xem sách).",
      1
     ],
     [
      "Sunny Boy bản US cần tham số <b>Backup Mode = On All</b> (tuỳ model/firmware).",
      1
     ],
     [
      "Kiểm tra vận hành: ngõ ra ổn định, pin sạc/xả đúng, máy phát tự khởi động khi pin thấp, tải bảo vệ ngắt đúng.",
      0
     ],
     [
      "Theo dõi từ xa qua Sunny Portal nếu có mạng; ghi cài đặt bàn giao.",
      0
     ],
     [
      "Tắt đúng thứ tự trong sách: tải → máy phát → Sunny Island → CB của Sunny Island và máy phát trong tủ → cầu dao pin. Chờ 15 phút sau khi ngắt pin rồi mới đụng vào đầu DC.",
      2
     ]
    ],
    "tips": [
     "Lỗi hay gặp: dung lượng pin quá nhỏ so với tải, sai cấu hình pin hoặc máy phát không đạt dải điện áp/tần số cho phép.",
     "Tuân thủ sách hướng dẫn của đúng model Sunny Island và quy định an toàn điện địa phương; không tự ý đổi tham số bảo vệ pin.",
     "Theo người dùng, một số Sunny Boy US-40 đời mới không có RS485 nên không đổi được tham số qua Sunny Island; kiểm tra khả năng tương thích trước khi mua."
    ],
    "tables": [
     {
      "t": "Sunny Island 4.4M / 6.0H / 8.0H",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "Điện áp pin",
        "48 V"
       ],
       [
        "Công suất danh định",
        "3,3 / 4,6 / 6,0 kVA"
       ],
       [
        "Dung lượng pin chì-axit",
        "100-10.000 Ah"
       ],
       [
        "Dung lượng pin Li-ion",
        "50-10.000 Ah"
       ],
       [
        "Dòng sạc tối đa 6.0H (nhà bán lẻ)",
        "110 A"
       ]
      ]
     },
     {
      "t": "Ngõ vào AC (lưới/máy phát)",
      "c": [
       "Chế độ",
       "Điện áp",
       "Tần số"
      ],
      "r": [
       [
        "Nối lưới",
        "172,5-264,5 V",
        "40-70 Hz"
       ],
       [
        "Độc lập",
        "202-253 V",
        "45-65 Hz"
       ],
       [
        "Tối đa",
        "50 A hoặc 11.500 W",
        ""
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "W351",
      "m": "Cảnh báo máy phát/nguồn ngoài (người dùng gặp cùng W319 khi máy phát sụt áp xuống dưới 180 V lúc sạc).",
      "x": "Kiểm tra công suất máy phát, mở rộng dải điện áp/tần số chấp nhận, kiểm tra dây; nghĩa chính thức xem sách.",
      "v": 0
     },
     {
      "c": "W319",
      "m": "Cảnh báo liên quan nguồn ngoài/máy phát (xuất hiện cùng W351 theo diễn đàn).",
      "x": "Như trên; xem sách Sunny Island.",
      "v": 0
     },
     {
      "c": "9325",
      "m": "Hiệu chỉnh lại SOC 20% với bước nhảy lớn hơn 10% (theo người dùng Sunny Island 8.0H).",
      "x": "Kiểm tra dung lượng pin khai báo và SOC; xem sách.",
      "v": 0
     },
     {
      "c": "Máy phát không sạc",
      "m": "Máy phát không đạt dải điện áp/tần số cho phép hoặc công suất quá nhỏ.",
      "x": "Chọn nguồn ngoài Gen, đặt giới hạn dòng đúng, mở rộng dải chấp nhận.",
      "v": 1
     },
     {
      "c": "Sunny Boy không đổi được tham số qua SI",
      "m": "Một số Sunny Boy US-40 đời mới không có RS485 (theo người dùng).",
      "x": "Kiểm tra tương thích trước khi mua.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Pin đúng loại được SMA chấp thuận, dung lượng nằm trong dải cho phép",
      "Cực tính DC pin đúng, có cầu dao cầu chì (BatFuse), cáp 50–95 mm² siết 12 Nm",
      "Tiếp địa và đấu ngõ ra tải AC đúng",
      "Giao tiếp BMS đã đấu (nếu Li-ion)",
      "Máy phát nằm trong dải điện áp/tần số của ngõ vào AC",
      "Pin chì-axit có cảm biến nhiệt độ pin"
     ],
     "sau_khi_bat": [
      "Giữ nút start-stop đến khi có tiếng bíp, đèn inverter xanh",
      "Hoàn tất quick configuration: loại pin, dung lượng, điện áp/tần số",
      "Ngõ ra AC ổn định đúng chuẩn địa phương",
      "Pin sạc/xả đúng, SOC hợp lý",
      "Máy phát tự khởi động khi pin thấp và nạp được",
      "Sunny Boy giảm công suất khi pin đầy (dịch tần số)"
     ],
     "ban_giao": [
      "Không tự đổi tham số bảo vệ pin; ghi lại cài đặt",
      "Hướng dẫn chủ nhà về giới hạn tải và dung lượng pin",
      "Đổi mật khẩu mặc định (nếu có), lưu tài khoản Sunny Portal",
      "Bàn giao sách đúng model"
     ]
    },
    "src": [
     {
      "t": "Sunny Island Off-Grid, hướng dẫn nhanh (Off-Grid-IS-en-33, 2016)",
      "u": "https://files.sma.de/downloads/Off-Grid-IS-en-33W.pdf"
     }
    ]
   }
  },
  "missing": "Đã đối chiếu hướng dẫn nhanh Sunny Island Off-Grid (bản 2016) cho pin, cáp, khởi động, tắt máy và cấu hình nhanh. Máy đời mới (SI 4.4M-13 trở lên) cấu hình qua giao diện web: xem sách trên trang manuals.sma.de. Dòng hòa lưới và hybrid SMA chưa đối chiếu lại trong đợt này."
 },
 {
  "id": "huawei",
  "name": "Huawei",
  "color": "#C7000B",
  "badge": "HW",
  "app": "FusionSolar App / SUN2000 App (cấu hình tại chỗ qua Bluetooth/WLAN), portal FusionSolar để giám sát",
  "types": {
   "grid": {
    "model": "SUN2000 hòa lưới: SUN2000-(2KTL-6KTL)-L1 (1 pha), SUN2000-(3KTL-10KTL)-M1 (3 pha)",
    "steps": [
     [
      "Đối chiếu nhãn/datasheet đúng model (<b>SUN2000-(2KTL-6KTL)-L1</b> 1 pha hoặc <b>SUN2000-(3KTL-10KTL)-M1</b> 3 pha): điện áp DC tối đa, dải MPPT, dòng vào tối đa mỗi MPPT (tuỳ model, xem sách hướng dẫn).",
      0
     ],
     [
      "Tính Voc của chuỗi ở nhiệt độ thấp nhất tại địa điểm. Với M1, Voc mỗi chuỗi luôn phải ≤ <b>1100 V DC</b> và dòng ngắn mạch mỗi chuỗi ≤ <b>15 A</b>; máy có 2 chuỗi vào, mỗi chuỗi một MPPT.",
      1
     ],
     [
      "Kiểm tra tỷ lệ công suất DC/AC và số chuỗi trên mỗi MPPT theo giới hạn của model; công suất tấm không nên vượt mức tối đa Huawei cho phép trong sách hướng dẫn.",
      0
     ],
     [
      "Lắp nơi có mái che (máy IP65, trong nhà hoặc ngoài trời). Gắn <b>thẳng đứng</b> hoặc ngả ra sau tối đa <b>15°</b>; không lắp ngả về trước, nghiêng ngang, nằm ngang hay lộn ngược. Khoảng hở xem hình trong sách.",
      1
     ],
     [
      "Chuẩn bị aptomat AC riêng: theo sách Huawei, L1 dùng CB 1 pha ≥ 250 V AC (32 A cho 4–6 kW), M1 dùng CB 3 pha ≥ 380 V AC (16 A cho 3–6 kW, 25 A cho 8–10 kW). Xem bảng.",
      1
     ],
     [
      "Đấu <b>tiếp địa (PE)</b> trước tiên: sách ghi lắp dây tiếp địa trước khi lắp các dây khác. Dây PE đồng một lõi, tiết diện ≥ 4 mm².",
      1
     ],
     [
      "Đấu cáp AC (đồng, 4–6 mm², dùng ngoài trời) vào đầu AC rồi lên aptomat AC, <b>chưa đóng</b>; siết theo mô-men trong sách.",
      1
     ],
     [
      "Đo Voc và cực tính từng chuỗi bằng đồng hồ trước khi cắm MC4; dây DC 4–6 mm² loại PV1-F. Cổng không dùng phải đậy nắp chống nước.",
      1
     ],
     [
      "Thứ tự bật: đo điện áp AC nằm trong ngưỡng, <b>đóng aptomat AC trước</b>, rồi bật <b>DC switch</b> dưới máy (nếu có pin thì bật công tắc pin trước tiên). Nếu DC bật mà AC chưa bật, máy báo <b>Grid Failure</b>. Tắt theo thứ tự ngược lại.",
      1
     ],
     [
      "Mở app <b>FusionSolar</b> (hoặc SUN2000 App cho kỹ thuật viên) và kết nối biến tần qua Bluetooth/WLAN (tuỳ model, có thể cần Smart Dongle).",
      1
     ],
     [
      "Đăng nhập tài khoản installer: mật khẩu WLAN ban đầu in trên nhãn/mã QR; theo quick guide, mật khẩu installer khởi tạo thường là <b>00000a</b> (tuỳ model/firmware, có thể bị yêu cầu đặt mật khẩu mới). <b>Đổi mật khẩu ngay</b> và ghi lại.",
      1
     ],
     [
      "Trong 'App Commissioning' chọn <b>Grid Code</b> phù hợp quy định điện lực địa phương (Việt Nam: hỏi điện lực mã lưới được chấp nhận; sách có phụ lục Grid Code).",
      1
     ],
     [
      "Cài ngày giờ, tạo nhà máy (PV plant) và tài khoản trên FusionSolar để giám sát từ xa.",
      1
     ],
     [
      "Nếu điện lực yêu cầu chống chảy ngược/giới hạn xuất lưới: lắp <b>Smart Power Sensor</b> (DDSU666-H 1 pha, DTSU666-H 3 pha hoặc SmartPS), rồi cấu hình giới hạn xuất lưới; biến tần tự giảm công suất PV. Tên menu chính xác tuỳ phiên bản app.",
      1
     ],
     [
      "Chờ khoảng 1 phút rồi xem đèn: <b>LED1 và LED2 xanh liên tục</b> là đang hòa lưới; LED1 nháy xanh, LED2 tắt là có DC nhưng chưa có AC; đèn đỏ nháy nhanh là có cảnh báo môi trường DC/AC (ví dụ High String Input Voltage, Grid Overvoltage); cả 3 đèn đỏ liên tục là lỗi phần cứng.",
      1
     ],
     [
      "Cảnh báo hay gặp <b>Low Insulation Resistance</b> (ID 2062): thường do chạm đất/ẩm ở dây DC hoặc tấm pin; kiểm tra PE, ngắt từng chuỗi để tìm chuỗi lỗi. Chỉ hạ ngưỡng bảo vệ khi chắc chắn không phải lỗi thật (thời tiết mưa/mây).",
      1
     ],
     [
      "Nếu cần đọc dữ liệu cục bộ (Home Assistant, evcc, Loxone): bật <b>Modbus TCP</b> trong cài đặt truyền thông bằng tài khoản installer tại chỗ, thường qua Smart Dongle; theo nguồn bên thứ ba mặc định đang tắt.",
      1
     ],
     [
      "Lưu ý: một người dùng báo dùng Modbus qua dongle có thể ảnh hưởng truy cập đám mây FusionSolar của đơn vị lắp đặt (tuỳ firmware, chưa kiểm chứng).",
      1
     ]
    ],
    "tips": [
     "Chỉ làm theo sách hướng dẫn đúng model và quy định điện lực địa phương; chỉ cài Grid Code được điện lực chấp nhận.",
     "Có điện DC ngay khi tấm pin nhận nắng: luôn ngắt AC và DC switch và chờ theo thời gian xả trong sách hướng dẫn trước khi thao tác.",
     "Theo người dùng diễn đàn, ứng dụng đôi khi treo ở bước nhập mật khẩu installer sau khi kết nối WLAN của biến tần; chưa có cách khắc phục được xác nhận.",
     "Các bước đánh dấu đã xác minh lấy từ sách SUN2000-(3KTL-10KTL)-M1 User Manual (trang hỗ trợ Huawei, EDOC1100163578). Dòng L1 một pha có thông số riêng, xem sách L1."
    ],
    "tables": [
     {
      "t": "CB AC khuyến nghị (theo sách Huawei)",
      "c": [
       "Dòng",
       "Model",
       "CB khuyến nghị"
      ],
      "r": [
       [
        "SUN2000-L1 (1 pha)",
        "4KTL / 4.6KTL / 5KTL / 6KTL",
        "≥ 250 V AC, 32 A"
       ],
       [
        "SUN2000-L1 (1 pha)",
        "2KTL / 3KTL",
        "tuỳ model, xem sách"
       ],
       [
        "SUN2000-M1 (3 pha)",
        "3KTL / 4KTL / 5KTL / 6KTL",
        "≥ 380 V AC, 16 A"
       ],
       [
        "SUN2000-M1 (3 pha)",
        "8KTL / 10KTL",
        "≥ 380 V AC, 25 A"
       ]
      ]
     },
     {
      "t": "CB/cầu dao DC khuyến nghị (nếu dùng ngoài DC switch)",
      "c": [
       "Dòng",
       "Giá trị",
       "Ghi chú"
      ],
      "r": [
       [
        "SUN2000-L1",
        "≥ 600 V DC, 20 A",
        "theo chương chuẩn bị cáp của sách"
       ],
       [
        "SUN2000-M1",
        "tuỳ model",
        "xem sách"
       ]
      ]
     },
     {
      "t": "Thông số chưa xác minh (xem sách đúng model)",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "Tiết diện cáp AC",
        "tuỳ model, xem sách"
       ],
       [
        "Mô-men siết đầu AC/PE",
        "tuỳ model, xem sách"
       ],
       [
        "Điện áp DC tối đa",
        "tuỳ model, xem datasheet"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "2062 Low Insulation Resistance",
      "m": "Điện trở cách điện của dàn PV xuống đất thấp (mức Major theo tài liệu Huawei).",
      "x": "Kiểm tra PE và trở kháng dàn so với đất, tìm chuỗi chạm đất/ẩm; chỉ chỉnh ngưỡng bảo vệ khi chắc không phải lỗi thật.",
      "v": 1
     },
     {
      "c": "Grid Overvoltage (quá áp lưới)",
      "m": "Điện áp lưới vượt ngưỡng của Grid Code; thường do sụt áp/độ cao áp trên dây AC.",
      "x": "Đo áp tại đầu AC, kiểm tra tiết diện/độ dài dây và Grid Code; xin điện lực xử lý nếu lưới cao. Mã ID tuỳ model/firmware, xem sách.",
      "v": 0
     },
     {
      "c": "Grid Undervoltage / Underfrequency",
      "m": "Điện áp hoặc tần số lưới dưới ngưỡng.",
      "x": "Kiểm tra lưới, aptomat AC, mối đấu; biến tần thường tự hồi phục khi lưới ổn định. Mã ID tuỳ model/firmware.",
      "v": 0
     },
     {
      "c": "Grid Code không đúng",
      "m": "Chọn sai Grid Code làm biến tần cắt hoặc bị điện lực từ chối.",
      "x": "Hỏi điện lực mã lưới được chấp nhận, đặt lại trong App Commissioning.",
      "v": 0
     },
     {
      "c": "Cảnh báo điện áp DC chuỗi cao",
      "m": "Voc chuỗi vượt điện áp DC tối đa của model.",
      "x": "Tính lại Voc ở nhiệt độ thấp, giảm số tấm/chuỗi. Mã ID tuỳ model, xem sách.",
      "v": 0
     },
     {
      "c": "Cắm ngược cực chuỗi PV",
      "m": "Chuỗi PV đấu ngược cực.",
      "x": "Tắt DC switch và AC, chờ xả, đấu lại đúng cực sau khi kiểm bằng đồng hồ. Mã ID tuỳ model.",
      "v": 0
     },
     {
      "c": "Mất liên lạc app/dongle",
      "m": "App không kết nối hoặc treo ở bước nhập mật khẩu installer (báo cáo diễn đàn).",
      "x": "Kết nối lại WLAN biến tần, khởi động lại app; chưa có cách khắc phục được xác nhận.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Đối chiếu nhãn model, Voc chuỗi ở nhiệt độ thấp so với điện áp DC tối đa",
      "Kiểm cực tính và điện áp hở mạch từng chuỗi bằng đồng hồ",
      "Kiểm PE chắc chắn, điện trở tiếp địa đạt",
      "Aptomat AC đúng loại (1 pha ≥ 250 V / 3 pha ≥ 380 V) và đang ngắt",
      "Siết đầu AC, PV, đậy nắp khoang đấu dây theo sách",
      "Có sách hướng dẫn đúng model tại chỗ"
     ],
     "sau_khi_bat": [
      "Bật đúng thứ tự: đóng CB AC rồi DC switch",
      "Kết nối FusionSolar/SUN2000 App, đổi mật khẩu installer",
      "Chọn Grid Code được điện lực chấp nhận",
      "Cài ngày giờ, tạo plant trên FusionSolar",
      "Trạng thái 'Grid-connected', không còn cảnh báo (nhất là 2062)",
      "Nếu có giới hạn xuất lưới: kiểm tra Smart Power Sensor đọc đúng chiều và biến tần giảm công suất đúng"
     ],
     "ban_giao": [
      "Ghi lại tài khoản/mật khẩu mới và địa chỉ plant, giao cho chủ nhà",
      "Hướng dẫn chủ nhà xem sản lượng trên FusionSolar",
      "Giao sách hướng dẫn, ảnh sơ đồ đấu nối, thông tin Grid Code đã chọn",
      "Chụp ảnh nhãn thiết bị và số serial",
      "Hướng dẫn quy trình tắt khẩn cấp (AC rồi DC switch)"
     ]
    }
   },
   "hybrid": {
    "model": "SUN2000-(2-6)KTL-L1 / SUN2000-(3-10)KTL-M1 + pin LUNA2000",
    "steps": [
     [
      "Xác định cấu hình: SUN2000-(2-6)KTL-L1 (1 pha) hoặc SUN2000-(3-10)KTL-M1 (3 pha) kết hợp pin <b>LUNA2000</b>. Theo trang thông số Huawei, M1 3–10 kW được liệt kê tương thích; danh sách khác nhau theo thị trường.",
      1
     ],
     [
      "Kiểm tra dung lượng pin, số module (mỗi module LUNA2000-S0 5 kWh) và công suất biến tần theo bảng tương thích trong sách hướng dẫn.",
      1
     ],
     [
      "Kiểm tra DC: điện áp DC tối đa, Voc ở nhiệt độ thấp, dòng MPPT và tỷ lệ DC/AC theo datasheet đúng model.",
      0
     ],
     [
      "Lắp pin LUNA2000 và biến tần theo hướng dẫn lắp đặt (vị trí, khoảng hở, nền lắp).",
      0
     ],
     [
      "Đấu tiếp địa (PE) trước cho cả biến tần và pin.",
      0
     ],
     [
      "Đấu cáp nguồn pin và cáp giao tiếp pin-biến tần đúng sơ đồ trong sách, không tự ý đổi cáp.",
      0
     ],
     [
      "Lắp <b>smart power sensor / meter</b> tại điểm đấu nối lưới; Huawei nêu meter là thiết bị thiết yếu khi lắp pin.",
      1
     ],
     [
      "Đấu RS485 của meter theo sơ đồ quick guide, kiểm tra đúng chiều (CT/dây pha).",
      1
     ],
     [
      "Nếu cần điện dự phòng khi mất lưới, lắp <b>Backup Box</b>: hộp chuyển biến tần giữa nối lưới và tách lưới (phạm vi tải backup tuỳ model, thị trường).",
      1
     ],
     [
      "Bật theo sách SUN2000-(3KTL-10KTL)-M1: bật công tắc pin (nếu có pin) → đo điện áp AC → đóng CB AC → bật công tắc DC giữa chuỗi PV và máy (nếu có) → bật công tắc DC dưới máy → chờ khoảng 1 phút, LED1 và LED2 xanh liên tục là đã hòa lưới.",
      2
     ],
     [
      "Kết nối app FusionSolar/SUN2000 (Smart Dongle hoặc WLAN trực tiếp) bằng tài khoản installer; đổi mật khẩu mặc định.",
      0
     ],
     [
      "Chạy <b>Quick Settings / App Commissioning</b>: chọn Grid Code, thêm pin LUNA2000 và meter.",
      0
     ],
     [
      "Chọn chế độ làm việc (Working mode): tự dùng tối đa (Maximize self-consumption), bán hết lên lưới, hoặc theo giờ (Time-of-use); tên menu tuỳ phiên bản app.",
      1
     ],
     [
      "Đặt giới hạn SOC: ngưỡng xả tối thiểu, SOC dự trữ backup, công suất sạc/xả tối đa, sạc từ lưới nếu quy định cho phép. Theo khuyến nghị Huawei; ví dụ SOC tối thiểu 5% từ hướng dẫn Huawei Thuỵ Sĩ chỉ là minh hoạ.",
      0
     ],
     [
      "Kiểm tra vận hành: pin hiện đúng trạng thái sạc/xả, meter đọc đúng chiều công suất, giám sát từ xa trên FusionSolar.",
      0
     ],
     [
      "Nếu có backup: thử mất lưới (ngắt CB lưới) để kiểm tra biến tần chuyển sang tách lưới.",
      0
     ],
     [
      "Nếu dùng Modbus TCP (evcc, Home Assistant): bật bằng tài khoản installer tại chỗ. Theo evcc, đọc lưới và điều khiển pin cần Smart Power Sensor.",
      1
     ],
     [
      "Có thể dùng Smart Dongle để Modbus và app FusionSolar chạy đồng thời, nhưng số kết nối cùng lúc bị giới hạn (một người dùng báo thêm thiết bị làm rớt kết nối).",
      1
     ]
    ],
    "tips": [
     "Pin lithium: không tự đấu hoặc thay cáp pin khi chưa tắt đúng trình tự; làm theo quick guide của model và LUNA2000.",
     "Thiếu meter hoặc đấu sai chiều CT/RS485 là lỗi hay gặp, làm sai chế độ tự dùng và chống chảy ngược."
    ],
    "tables": [
     {
      "t": "Pin LUNA2000-S0 (theo trang thông số Huawei)",
      "c": [
       "Thông số",
       "LUNA2000-5-S0",
       "-10-S0",
       "-15-S0"
      ],
      "r": [
       [
        "Số module 5 kWh",
        "1",
        "2",
        "3"
       ],
       [
        "Dung lượng khả dụng",
        "5 kWh",
        "10 kWh",
        "15 kWh"
       ],
       [
        "Công suất ra tối đa",
        "2.5 kW",
        "5 kW",
        "5 kW"
       ]
      ]
     },
     {
      "t": "Dải điện áp làm việc pin (LUNA2000-S0)",
      "c": [
       "Hệ thống",
       "Dải điện áp",
       "Danh định"
      ],
      "r": [
       [
        "1 pha",
        "350 – 560 V",
        "450 V"
       ],
       [
        "3 pha",
        "600 – 980 V",
        "600 V"
       ]
      ]
     },
     {
      "t": "CB AC khuyến nghị cho biến tần",
      "c": [
       "Dòng",
       "CB khuyến nghị"
      ],
      "r": [
       [
        "L1 4–6 kW",
        "≥ 250 V AC, 32 A"
       ],
       [
        "M1 3–6 kW",
        "≥ 380 V AC, 16 A"
       ],
       [
        "M1 8–10 kW",
        "≥ 380 V AC, 25 A"
       ],
       [
        "Cáp/mô-men",
        "tuỳ model, xem sách"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "2062 Low Insulation Resistance",
      "m": "Cách điện dàn PV xuống đất thấp.",
      "x": "Kiểm tra PE và trở kháng dàn, tìm chuỗi chạm đất/ẩm.",
      "v": 1
     },
     {
      "c": "Mất liên lạc meter",
      "m": "Biến tần không đọc được smart power sensor (RS485 hỏng/đấu sai).",
      "x": "Kiểm tra dây RS485, địa chỉ và nguồn meter. Mã ID tuỳ firmware.",
      "v": 0
     },
     {
      "c": "Pin không nhận / lỗi giao tiếp pin",
      "m": "Biến tần không thấy LUNA2000 (cáp giao tiếp hoặc nguồn pin sai).",
      "x": "Kiểm tra cáp pin và cáp giao tiếp theo sơ đồ, trình tự bật pin. Mã ID tuỳ model.",
      "v": 0
     },
     {
      "c": "Grid Code sai",
      "m": "Chọn sai mã lưới gây cắt hoặc từ chối đấu nối.",
      "x": "Hỏi điện lực, đặt lại trong App Commissioning.",
      "v": 0
     },
     {
      "c": "Grid Overvoltage",
      "m": "Điện áp lưới vượt ngưỡng; có báo cáo diễn đàn trên SUN2000-5KTL-L1 khi lưới ~253–259 V.",
      "x": "Đo áp tại biến tần, kiểm tra dây AC và Grid Code, báo điện lực.",
      "v": 0
     },
     {
      "c": "Đấu sai chiều meter/CT",
      "m": "Làm sai chế độ tự dùng và chống chảy ngược.",
      "x": "Kiểm chiều công suất trên app, đảo lại đấu nối theo quick guide.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Đối chiếu tương thích biến tần - LUNA2000 theo sách (số module, dải điện áp pin)",
      "Kiểm PE biến tần và pin",
      "Kiểm cáp nguồn và cáp giao tiếp pin theo sơ đồ",
      "Kiểm đấu meter RS485 và chiều CT",
      "Kiểm cực tính và Voc từng chuỗi PV",
      "CB AC đúng loại và đang ngắt"
     ],
     "sau_khi_bat": [
      "Bật theo sách: công tắc pin → CB AC → công tắc DC, LED1 và LED2 xanh liên tục sau khoảng 1 phút",
      "Chạy Quick Settings: Grid Code, thêm pin và meter",
      "Đặt Working mode và giới hạn SOC",
      "Xác nhận meter đọc đúng chiều và pin sạc/xả đúng",
      "Thử mất lưới nếu có Backup Box",
      "Đổi mật khẩu installer"
     ],
     "ban_giao": [
      "Giao thông số cài đặt: Grid Code, Working mode, SOC",
      "Hướng dẫn chủ nhà xem pin/sản lượng trên FusionSolar",
      "Giao tài khoản và sơ đồ đấu nối",
      "Hướng dẫn quy trình tắt khẩn cấp biến tần và pin theo sách",
      "Ghi serial biến tần, pin, meter"
     ]
    },
    "src": [
     {
      "t": "Sách SUN2000-(3KTL-10KTL)-M1, mục bật máy (bản trực tuyến)",
      "u": "https://support.huawei.com/enterprise/en/doc/EDOC1100163578/d0c0e7c3/sun2000-power-on"
     }
    ]
   }
  },
  "missing": "Đã đối chiếu mục bật máy trong sách trực tuyến SUN2000-(3KTL-10KTL)-M1. Phần cài pin LUNA2000 trên app và trình tự tắt máy chưa đọc được. Huawei không có dòng độc lập thuần."
 },
 {
  "id": "goodwe",
  "name": "GoodWe",
  "color": "#0072BC",
  "badge": "GW",
  "app": "PV Master (cấu hình tại chỗ qua Bluetooth/WiFi), SolarGo (dòng mới), SEMS Portal (app/web giám sát: semsportal.com); cấu hình WiFi/mạng cho module giám sát qua trình duyệt tại http://10.10.100.253",
  "types": {
   "grid": {
    "model": "DNS (G3), MS (G3), SMT hòa lưới; dòng thương mại GW73–136K-HT (HT/LV-HT; chi tiết lấy từ sách V1.7)",
    "steps": [
     [
      "Đọc sách đúng model (DNS G3, MS G3, SMT hoặc dòng thương mại GW73–136K-HT) và chỉ để kỹ thuật viên có chuyên môn thực hiện. Các bước chi tiết bên dưới lấy từ sách <b>GW73–136K-HT V1.7</b>; với DNS/MS/SMT thì số liệu có thể khác, xem sách model.",
      0
     ],
     [
      "<b>Tính chuỗi PV:</b> điện áp hở mạch (Voc ở nhiệt độ thấp nhất) mỗi MPPT không quá <b>1100V</b> (GW73KLV-HT: không quá <b>800V</b>); Vmp nằm trong dải 500~850V để đạt công suất danh định; dòng mỗi MPPT không quá 30A. Hai MPPT chênh áp nhau dưới 150V, các chuỗi cùng một MPPT có cùng số tấm giống nhau.",
      1
     ],
     [
      "<b>Vị trí lắp:</b> nơi thoáng, có mái che tránh nắng/mưa, xa tầm với trẻ em, không gần vật dễ cháy nổ hay ăn mòn. Lắp thẳng đứng hoặc ngả ra sau tối đa 25 độ, không lắp úp, ngả trước hay nằm ngang (cấp bảo vệ IP66).",
      1
     ],
     [
      "<b>Gắn bát và biến tần:</b> đặt bát lên tường/khung, đánh dấu và khoan lỗ mũi Ø13mm sâu 65mm, bắt bát chắc rồi nhấc biến tần (dùng tay xách/móc cẩu, đủ người) lên bát và siết ốc cố định. Cổng đáy biến tần không chịu được lực kéo nặng.",
      1
     ],
     [
      "<b>Nối tiếp địa (PE):</b> bắt cáp PE vào điểm nối đất vỏ bằng cốt OT M8 (tự chuẩn bị), siết <b>7~9 N·m</b>, tiết diện S_PE ≥ S/2 (S là tiết diện dây pha). PE vỏ không thay được PE ở cổng AC, cả hai phải đấu; nhiều biến tần thì các điểm tiếp địa phải đẳng thế.",
      1
     ],
     [
      "<b>Ngắt hết nguồn:</b> tắt <b>CB AC</b> và các <b>công tắc DC</b> của biến tần trước khi đấu bất kỳ dây nào. Không làm việc khi còn điện.",
      1
     ],
     [
      "<b>Chọn dây AC:</b> dây đồng nhiều lõi tiết diện 70~240mm² (đường kính ngoài 22~67mm) hoặc dây nhôm/nhôm bọc đồng 95~240mm²; dây một lõi đường kính ngoài 11~35mm. Nên dùng dây đồng; dùng nhôm thì phải có cốt chuyển đồng-nhôm. Xem bảng tiết diện/mô-men.",
      1
     ],
     [
      "<b>Chọn CB AC và RCD:</b> mỗi biến tần một CB AC riêng, không dùng chung: 75/80/100K → 200A; 110K, 73KLV, 120K → 250A; 136K → 225A (ít nhất 1,25 lần dòng ra tối đa). Không đấu tải vào giữa biến tần và CB của nó. RCD nếu dùng thì loại A, ngưỡng tối thiểu theo model (bảng).",
      1
     ],
     [
      "<b>Đấu cáp AC:</b> tháo nắp hộp AC, cắt gioăng cao su đúng cỡ dây, bấm cốt OT M12, bắt vào L1, L2, L3, N, PE đúng chữ in. Siết cốt AC <b>25~30 N·m</b>, PE <b>7~9 N·m</b>, cắm ngập hết lõi dây, chừa PE dài hơn dây pha để PE chịu lực sau cùng, rồi bịt kín lại.",
      1
     ],
     [
      "<b>Làm đầu DC:</b> dùng cáp PV 4~6mm² đạt chuẩn 1100V và đúng đầu nối MC4 (hoặc Vaconn/QC4.10) kèm theo máy, tuốt 7–8mm rồi bấm cốt. Dùng đầu nối khác có thể mất bảo hành. Chuỗi PV không được nối đất.",
      1
     ],
     [
      "<b>Đo trước khi cắm:</b> dùng đồng hồ đo điện áp DC và <b>cực tính</b> từng chuỗi; cực + của chuỗi vào PV+, cực - vào PV-. Điện áp chuỗi phải nhỏ hơn giới hạn của model, đo cách điện chuỗi với đất đạt yêu cầu.",
      1
     ],
     [
      "<b>Cắm đầu PV vào cổng MPPT:</b> mỗi chuỗi một cổng, không nối một chuỗi vào nhiều biến tần; cắm tới khi nghe tiếng tách (click). Bịt nắp chống nước các cổng PV không dùng để giữ cấp IP.",
      1
     ],
     [
      "<b>Đấu truyền thông (tuỳ chọn):</b> RS485 cổng <b>COM2</b> nối biến tần khác/EzLogger Pro/SEC1000, cổng <b>COM4</b> (nếu có) nối đồng hồ thông minh cho chức năng giới hạn công suất. Dùng cáp xoắn đôi có bọc chống nhiễu, đầu 6 chân siết 0.3~0.4 N·m, đi tách khỏi cáp lực. Cắm module WiFi/4G vào cổng Communication Port.",
      1
     ],
     [
      "<b>Cổng COM3 (tuỳ chọn):</b> dùng cho Remote Shutdown (DI+/DI-) hoặc DRED (DRM, chuẩn Úc). Cổng có dây nối tắt sẵn: tháo dây nối tắt khi bật Remote Shutdown, lắp lại vào chân 2 và 5 khi tắt chức năng này.",
      1
     ],
     [
      "<b>Kiểm tra trước khi bật:</b> máy lắp chắc nơi thoáng; PE, DC, AC, truyền thông đấu đúng và chắc; dây gọn không gờ; cổng không dùng đã bịt; điện áp, tần số điểm đấu nối đạt yêu cầu hòa lưới.",
      1
     ],
     [
      "<b>Bật nguồn theo thứ tự (sách GoodWe):</b> bước 1 đóng <b>CB AC</b> giữa biến tần và lưới; bước 2 bật <b>công tắc DC</b> của biến tần. Tắt máy thì ngược lại: lệnh dừng hòa lưới từ SolarGo → tắt CB AC → tắt công tắc DC, chờ 5 phút cho xả tụ.",
      1
     ],
     [
      "<b>Đèn LED:</b> đèn không dây sáng liên tục là đã kết nối; nháy 1 lần là module đang khởi động lại; <b>nháy 2 lần là chưa kết nối được router</b>; <b>nháy 4 lần là lỗi máy chủ</b>; nháy là RS485 đang kết nối. Đèn \"đang hòa lưới\" nháy chậm một nhịp là tự kiểm tra trước khi hòa lưới, nháy một nhịp là đang hòa lưới.",
      1
     ],
     [
      "<b>Kết nối SolarGo tại chỗ:</b> bật định vị, WiFi, Bluetooth trên điện thoại, mở SolarGo và chọn \"WiFi&Bluetooth\". Bluetooth tên <b>SOL-BLE********</b>, WiFi tên <b>SOL-WiFi********</b> (* là 8 số cuối serial). Mật khẩu đăng nhập app lần đầu theo tài liệu GoodWe là <b>1234</b>, mật khẩu WiFi AP ban đầu <b>12345678</b>; đổi ngay sau khi cài.",
      1
     ],
     [
      "<b>Chọn Grid Code:</b> SolarGo → Local Configuration → chọn Grid Code <b>Vietnam</b> hoặc <b>Other 50Hz</b> (tuỳ phiên bản app). Trên máy có LCD cũng chọn được ở mục \"50Hz Grid Default\" (nhấn giữ 2 giây). Chọn sai tiêu chuẩn lưới có thể khiến cắt lưới hoặc không đạt yêu cầu đấu nối; không chắc thì hỏi nhà phân phối.",
      1
     ],
     [
      "<b>Cấu hình WiFi bằng SEMS Portal:</b> cắm cục Wi-Fi Kit, đèn Power sáng, vào app SEMS Portal → <b>Configuration → Wi-Fi Configuration</b>; quét mã QR trên cục WiFi hoặc nối vào WiFi <b>Solar-WiFi</b>, chọn WiFi nhà, nhập mật khẩu rồi bấm Apply/Connect.",
      1
     ],
     [
      "<b>Cấu hình WiFi bằng trình duyệt:</b> nối điện thoại/laptop vào WiFi AP của module, tắt dữ liệu di động, mở trình duyệt vào <b>http://10.10.100.253</b>, chọn Start Setup, chọn router, nhập mật khẩu rồi Complete (module khởi động lại). Theo tài liệu bên thứ ba, đăng nhập mặc định là admin/admin (tuỳ firmware), nên đổi sau khi cài. Rồi thêm trạm trên SEMS Portal bằng số serial, đặt tên trạm.",
      1
     ],
     [
      "<b>Đặt thông số qua LCD (nếu có):</b> nhấn ngắn để chuyển mục, nhấn giữ 2 giây để vào/lưu, nhấn ngắn để đổi số. Màn hình tối và quay về trang đầu là thông số đã lưu. Các mục có trong sơ đồ menu sách gồm Set Language, Set time, W/L restart, W/L reload, Power factor adjustment, Power limit ON/OFF, Shadow mode, Set Modbus address, LVRT ON/OFF, Grid type, Arc discharge set. Mật khẩu ban đầu vào mục cài đặt theo sách là <b>1111</b>, nhấn giữ 6 giây để đổi mật khẩu.",
      1
     ],
     [
      "<b>Giới hạn công suất xuất lưới (nếu cần), đấu thiết bị đo:</b> 1 pha (DNS/XS/MS/NS) dùng <b>CT90</b> (tải dưới 90A); 3 pha (SDT G2, SMT, MT) dùng <b>GM3000</b>/<b>HK3000</b> (tải mỗi pha dưới 120A), chỉ cho <b>một</b> biến tần. Nhiều biến tần hoặc tải lớn: <b>GM3000C + EzLogger Pro</b> hoặc <b>SEC1000</b> với CT ngoài nA/5A (n 200–5000, sai số ≤1%, dây thứ cấp 1.5mm²). Dòng HT dùng GM3000C hoặc SEC1000, đồng hồ cắm cổng COM4.",
      1
     ],
     [
      "<b>Đặt giới hạn công suất:</b> SolarGo → <b>Home → More → Advanced Setting → Power Limit Settings</b>, bật Export/Power Limit, chọn Mode, nhập Export Power (công suất thực tế được phép đẩy lên lưới), nhập External CT Ratio nếu dùng CT ngoài, rồi bấm dấu √. Bật \"Export Power Limit Protection\" nếu muốn biến tần ngừng hòa lưới khi giới hạn thất bại. Hệ SEC1000/EzLogger đặt qua phần mềm ProMate (Total Capacity, Power Limit, Ratio of CT, rồi Export Enab).",
      1
     ],
     [
      "<b>Kiểm tra vận hành:</b> biến tần hòa lưới, công suất và điện áp lưới ổn định, không có mã lỗi, dữ liệu lên SEMS Portal. Báo mất lưới thì kiểm tra có điện AC, CB và L/N/PE; báo ISO thì nối lại từng chuỗi để tìm chuỗi gây rò, kiểm tra tiếp địa. Nếu SEMS offline: đèn nháy 2 lần là chưa vào router, nháy 4 lần là lỗi máy chủ; cấu hình lại qua 10.10.100.253 hoặc khởi động lại biến tần.",
      1
     ]
    ],
    "tips": [
     "Làm theo đúng sách hướng dẫn của model và quy định điện lực địa phương; ngắt AC/DC và chờ xả tụ trước khi mở nắp.",
     "Chọn sai Safety Country là lỗi hay gặp, dẫn đến cắt lưới hoặc không đạt yêu cầu đấu nối.",
     "Theo diễn đàn người dùng, lỗi mất lưới có lúc do dây trung tính tại tủ điện bị lỏng; siết lại đầu nối trước khi nghi ngờ biến tần.",
     "<b>CT giới hạn công suất:</b> kẹp CT trên dây pha (L, hoặc L1/L2/L3), <b>không kẹp vào dây N</b>, gần điểm đấu nối lưới, đúng chiều mũi tên (\"-->\" hướng từ biến tần ra lưới). Lắp ngược thì biến tần báo lỗi và không giới hạn được. Lỗ CT phải lớn hơn đường kính ngoài dây AC.",
     "Quy trình trong tài liệu GoodWe mà bạn gửi: vào app SEMS Portal → <b>Configuration → Wi-Fi Configuration</b>, quét mã QR trên cục WiFi hoặc nối vào WiFi <b>Solar-WiFi</b>, chọn WiFi nhà rồi Apply; chọn <b>Grid Code</b> qua SolarGo (Vietnam hoặc Other 50Hz tuỳ phiên bản app, xem sách model).",
     "Sách HT nhấn mạnh: không đấu tải vào giữa biến tần và CB AC; mỗi biến tần một CB AC riêng.",
     "Muốn giữ cấp IP66 phải bịt kín mọi cổng PV, cổng AC và cổng truyền thông không dùng.",
     "Chờ ít nhất 5 phút sau khi ngắt nguồn mới mở nắp (tụ xả chậm, nhãn cảnh báo trên máy).",
     "Mật khẩu/địa chỉ mặc định lấy từ tài liệu GoodWe hoặc bên thứ ba có thể khác theo firmware; luôn đổi sau khi cài."
    ],
    "tables": [
     {
      "t": "Giới hạn DC theo model (sách HT V1.7)",
      "c": [
       "Model",
       "Điện áp DC tối đa (V)",
       "Dải MPPT (V)",
       "Số MPPT / dòng tối đa mỗi MPPT"
      ],
      "r": [
       [
        "GW73KLV-HT",
        "800",
        "180~650",
        "12 / 30A"
       ],
       [
        "GW75K-HT",
        "1100",
        "180~1000",
        "10 / 30A"
       ],
       [
        "GW80K-HT",
        "1100",
        "180~1000",
        "10 / 30A"
       ],
       [
        "GW100K-HT",
        "1100",
        "180~1000",
        "10 / 30A"
       ],
       [
        "GW110K-HT",
        "1100",
        "180~1000",
        "12 / 30A"
       ],
       [
        "GW120K-HT",
        "1100",
        "180~1000",
        "12 / 30A"
       ],
       [
        "GW136K-HTH",
        "1100",
        "180~1000",
        "12 / 30A"
       ]
      ]
     },
     {
      "t": "CB AC, RCD và dòng ra tối đa theo model",
      "c": [
       "Model",
       "CB AC khuyến nghị",
       "RCD loại A tối thiểu",
       "Dòng ra tối đa (A)"
      ],
      "r": [
       [
        "GW73KLV-HT",
        "250A",
        "730mA",
        "192.0"
       ],
       [
        "GW75K-HT",
        "200A",
        "750mA",
        "125.3"
       ],
       [
        "GW80K-HT",
        "200A",
        "800mA",
        "134.0"
       ],
       [
        "GW100K-HT",
        "200A",
        "1000mA",
        "167.0"
       ],
       [
        "GW110K-HT",
        "250A",
        "1100mA",
        "175.5"
       ],
       [
        "GW120K-HT",
        "250A",
        "1200mA",
        "191.3"
       ],
       [
        "GW136K-HTH",
        "225A",
        "1360mA",
        "173.2"
       ]
      ]
     },
     {
      "t": "Dây và mô-men siết (dòng HT)",
      "c": [
       "Hạng mục",
       "Thông số",
       "Mô-men siết"
      ],
      "r": [
       [
        "Cáp DC (PV)",
        "4~6mm², MC4",
        "-"
       ],
       [
        "AC đồng",
        "70~240mm²",
        "-"
       ],
       [
        "AC nhôm/nhôm bọc đồng",
        "95~240mm²",
        "-"
       ],
       [
        "PE",
        "S_PE ≥ S/2, cốt M8",
        "7~9 N·m"
       ],
       [
        "Cốt AC L1/L2/L3/N",
        "cốt OT M12",
        "25~30 N·m"
       ],
       [
        "Đầu 6 chân RS485/COM3",
        "cáp xoắn đôi có bọc",
        "0.3~0.4 N·m"
       ],
       [
        "Nắp bảo vệ PV (tuỳ chọn)",
        "bắt tường M12",
        "30 N·m"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "ISO Fail",
      "m": "Điện trở cách điện chuỗi PV với đất thấp (chạm đất, ẩm ướt, cách điện kém).",
      "x": "Kiểm tra dây PV có đứt/hở vỏ không; khung tấm và giá đỡ có tiếp địa tốt không; phía AC có tiếp địa đúng không. Tách từng chuỗi để tìm chuỗi gây rò; trời ẩm có thể tự hết.",
      "v": 1
     },
     {
      "c": "Vac Failure",
      "m": "Điện áp lưới ngoài dải cho phép.",
      "x": "Kiểm tra điện áp lưới trong dải; kiểm tra thứ tự pha và dây trung tính, PE đấu đúng, chắc.",
      "v": 1
     },
     {
      "c": "Fac Fail",
      "m": "Tần số/độ biến thiên tần số lưới không đạt chuẩn.",
      "x": "Thỉnh thoảng thì chờ tự phục hồi; thường xuyên thì kiểm tra tần số lưới, ngoài dải thì báo điện lực, trong dải thì báo đại lý/hãng.",
      "v": 1
     },
     {
      "c": "Utility Loss",
      "m": "Mất lưới, dây AC bị ngắt hoặc CB AC đang tắt.",
      "x": "Tự hết khi có điện lại; kiểm tra dây AC đã nối và CB AC đã bật.",
      "v": 1
     },
     {
      "c": "PV Over Voltage",
      "m": "Quá nhiều tấm nối tiếp, Voc vượt giới hạn điện áp vào.",
      "x": "So điện áp chuỗi với giá trị hiển thị trên LCD và với điện áp DC tối đa của model; giảm số tấm trong chuỗi nếu vượt.",
      "v": 1
     },
     {
      "c": "Pv Reverse Fault",
      "m": "Chuỗi PV đấu ngược cực.",
      "x": "Kiểm tra lại cực + và - của từng chuỗi, đấu lại đúng.",
      "v": 1
     },
     {
      "c": "PV Voltage Low",
      "m": "Nắng yếu hoặc điện áp PV thay đổi bất thường.",
      "x": "Thỉnh thoảng thì máy tự phục hồi; thường xuyên thì liên hệ đại lý/hãng.",
      "v": 1
     },
     {
      "c": "Over Temperature",
      "m": "Thông gió kém, nhiệt độ môi trường vượt 60 độ C hoặc quạt trong lỗi.",
      "x": "Kiểm tra thông gió và nhiệt độ nơi lắp, cải thiện tản nhiệt; vẫn lỗi thì liên hệ đại lý/hãng.",
      "v": 1
     },
     {
      "c": "AFCI Fault",
      "m": "Đầu nối chuỗi DC lỏng hoặc dây DC đứt (hồ quang), áp dụng máy có AFCI.",
      "x": "Kiểm tra lại đấu nối các chuỗi PV, siết/thay đầu nối; trong menu LCD có mục Arc discharge set (xoá lỗi, tự kiểm tra, bật/tắt).",
      "v": 1
     },
     {
      "c": "GFCI Chk Fail / SPD Failure",
      "m": "Lấy mẫu GFCI HCT bất thường; SPD Failure/DC-SPD thường do sét đánh.",
      "x": "Ngắt CB AC và công tắc DC, bật lại sau 5 phút; cải thiện chống sét quanh biến tần; vẫn lỗi thì liên hệ đại lý/hãng.",
      "v": 1
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Biến tần lắp chắc, đúng tư thế (thẳng đứng hoặc ngả sau tối đa 25 độ), nơi thoáng, sạch.",
      "PE vỏ và PE cổng AC đấu đủ, siết đúng mô-men (PE 7~9 N·m, AC M12 25~30 N·m).",
      "Đo mỗi chuỗi PV: đúng cực tính, Voc không vượt 1100V (73KLV: 800V), điện áp 2 MPPT chênh dưới 150V, chuỗi không chạm đất.",
      "Mỗi biến tần một CB AC riêng đúng cỡ theo bảng, không đấu tải giữa biến tần và CB AC.",
      "Cổng PV/COM không dùng đã bịt; dây gọn, không gờ sắc; CT/đồng hồ (nếu có) đúng chiều trên dây pha, không kẹp dây N.",
      "Điện áp và tần số tại điểm đấu nối đạt yêu cầu hòa lưới; CB AC và công tắc DC đang tắt."
     ],
     "sau_khi_bat": [
      "Bật theo thứ tự: CB AC trước, công tắc DC sau; quan sát đèn tự kiểm tra rồi chuyển sang hòa lưới.",
      "Đèn lỗi tắt, không có mã lỗi; đèn \"đang hòa lưới\" sáng.",
      "Chọn đúng Grid Code (Vietnam hoặc Other 50Hz) trong SolarGo hoặc LCD.",
      "Đèn WiFi sáng liên tục; dữ liệu và trạm hiện trên SEMS Portal.",
      "Đo/đối chiếu điện áp, tần số lưới và công suất ra ổn định; điện áp từng MPPT đúng với tính toán.",
      "Nếu có giới hạn xuất lưới: bật Power Limit, thử tải thấp và xác nhận công suất xuất lưới không vượt giá trị đặt (CT không báo lỗi chiều)."
     ],
     "ban_giao": [
      "Đổi mật khẩu SolarGo/WiFi AP/SEMS và mật khẩu LCD (mặc định 1111), ghi lại cho chủ đầu tư.",
      "Lưu serial, phiên bản phần mềm, Grid Code đã chọn, giá trị Power Limit và tỉ số CT.",
      "Hướng dẫn chủ nhà quy trình tắt máy: lệnh dừng hòa lưới → CB AC → công tắc DC → chờ 5 phút.",
      "Giao lịch bảo trì theo sách: vệ sinh 6–12 tháng, kiểm tra quạt và bật/tắt công tắc DC 10 lần mỗi năm, kiểm tra đấu nối 6–12 tháng, kiểm tra gioăng bịt kín mỗi năm.",
      "Khi báo hỏng, thu thập serial, phiên bản phần mềm, ngày lắp, thời điểm lỗi, ảnh hiện trường trước khi gọi bảo hành."
     ]
    }
   },
   "hybrid": {
    "model": "ET (G2, Plus+), EH, EM; đo bằng đồng hồ thông minh/CT",
    "steps": [
     [
      "Xác nhận model (ví dụ ET G2 GW6000-GW15K-ET-20) và pin tương thích trong danh sách của GoodWe. Kiểm tra điện áp DC tối đa, <b>Voc ở nhiệt độ thấp</b>, dòng MPPT và dải điện áp pin theo sách đúng model; chưa có sách ET/EH/EM trong tài liệu đã đọc nên số liệu cụ thể xem sách.",
      0
     ],
     [
      "ET-20 (GW6000–GW15K-ET-20) theo hướng dẫn nhanh: máy nặng 25 kg, nghiêng không quá 15°, khoảng hở xem hình trong sách (≥200, ≥300 và ≥1000 mm). Đấu tiếp địa vỏ; PE vỏ không thay PE của cổng AC.",
      2
     ],
     [
      "Cổng BACK-UP (EPS) chỉ cấp cho tải thiết yếu, tách riêng khỏi tải thường; không nối trung tính/tải sai giữa cổng lưới và cổng backup. Theo chính sách GoodWe, không dùng backup khi hệ thống không có pin.",
      1
     ],
     [
      "Đấu cáp pin đúng cực tính, có CB/cầu chì DC cho pin theo sách pin. Pin có điện áp cao và luôn có điện kể cả khi biến tần tắt.",
      1
     ],
     [
      "Cáp theo hướng dẫn nhanh ET-20: PV đồng 4–6 mm² (đến 1000 V), AC đồng 6 mm², pin đồng 8–13,5 mm² (đến 720 V, đây là pin cao áp), truyền thông CAT 5E trở lên.",
      2
     ],
     [
      "Đấu cáp giao tiếp BMS (thường <b>CAN</b> hoặc RS485) theo tài liệu pin. Sách GoodWe tham chiếu sổ tay của pin cho các thao tác pin.",
      1
     ],
     [
      "Đấu đồng hồ thông minh/CT đo công suất lưới đúng chiều và đúng vị trí gần điểm đấu lưới, kẹp trên dây pha, không kẹp dây N (nguyên tắc từ tài liệu giới hạn công suất GoodWe, chân đấu cụ thể xem sách model).",
      1
     ],
     [
      "Đấu AC lưới và đầu ra backup. Quy ước cổng, dây N/PE và CB AC tuỳ model, xem sách.",
      0
     ],
     [
      "Thứ tự đóng nguồn: thường đóng AC, pin rồi DC; thứ tự đúng xem sách model (với dòng HT hòa lưới thì CB AC trước rồi công tắc DC).",
      0
     ],
     [
      "Bật nguồn và cài đặt qua app. Hướng dẫn nhanh ET-20 bản 2026 dùng app SEMS+ (máy cũ dùng SolarGo/PV Master). Chọn Safety Country đúng quy định điện lực.",
      2
     ],
     [
      "Chọn <b>loại pin</b> (Battery Type) trong cài đặt cơ bản; PV Master có mục chọn Work Mode và Battery Type.",
      1
     ],
     [
      "Cài giới hạn sạc/xả, <b>DoD / SOC tối thiểu</b> theo khuyến cáo nhà sản xuất pin. Trong PV Master có các chế độ làm việc như General và Off-grid (theo người dùng diễn đàn, dòng ES; tên mục tuỳ model/firmware); có DoD riêng cho chế độ off-grid, nên kiểm tra lại giá trị đã lưu.",
      1
     ],
     [
      "Cấu hình WiFi: nối vào WiFi AP của module (<b>Solar-WiFi</b> / SOL-WiFi********), mở <b>http://10.10.100.253</b> trên trình duyệt để chọn router và nhập mật khẩu; hoặc dùng SEMS Portal → Configuration → Wi-Fi Configuration. Sau đó thêm trạm trên SEMS Portal; module mới cần firmware phù hợp.",
      1
     ],
     [
      "Cấu hình giới hạn xuất lưới (zero export) nếu điện lực yêu cầu: dùng đồng hồ thông minh GoodWe (ví dụ GM3000C, HomeKit) qua RS485/CT, vào SolarGo → Home → More → Advanced Setting → Power Limit Settings (tên mục tuỳ model/phiên bản app), nhập Export Power và tỉ số CT. Theo mô tả nhà phân phối và tài liệu GoodWe, tuỳ model.",
      1
     ],
     [
      "Thử vận hành: kiểm tra sạc/xả pin, thử mất lưới để xác nhận chuyển sang backup (GoodWe quảng cáo dưới 10 ms), dữ liệu lên SEMS Portal. Lỗi thường gặp: mất giao tiếp BMS, sai cực CT/đồng hồ, sai Battery Type; nhiều trường hợp mất lưới thực chất do đấu nối trung tính lỏng.",
      0
     ],
     [
      "Tính công suất tải backup không vượt khả năng backup tối đa của model; theo chính sách GoodWe nên tránh tải có dòng khởi động rất lớn như điều hòa không inverter hoặc bơm công suất cao.",
      1
     ],
     [
      "Về trung tính/tiếp địa phía backup: theo một bài diễn đàn (Nam Phi, dòng ES cũ), đại diện GoodWe cho biết ES không có rơ-le nối trung tính-đất ở đầu ra backup nên trung tính có thể nổi khi mất lưới. Cách xử lý phụ thuộc quy chuẩn địa phương và model; xem sách và hỏi đơn vị có thẩm quyền.",
      1
     ]
    ],
    "tips": [
     "Pin có điện áp cao và luôn có điện kể cả khi biến tần tắt; chỉ làm theo sách pin và biến tần đúng model.",
     "Sai cực tính hoặc chiều CT/đồng hồ làm công suất lưới đo sai, gây sạc xả và zero export sai.",
     "Tải backup: tránh tải khởi động lớn và không vượt công suất backup (theo chính sách GoodWe)."
    ],
    "tables": [
     {
      "t": "Cổng kết nối giám sát và đặt cấu hình (GoodWe chung)",
      "c": [
       "Hạng mục",
       "Giá trị",
       "Ghi chú"
      ],
      "r": [
       [
        "Địa chỉ cấu hình WiFi",
        "http://10.10.100.253",
        "Trình duyệt, khi nối AP của module"
       ],
       [
        "Tên WiFi AP",
        "Solar-WiFi / SOL-WiFi********",
        "* là 8 số cuối serial"
       ],
       [
        "Tên Bluetooth",
        "SOL-BLE********",
        "SolarGo"
       ],
       [
        "Mật khẩu AP ban đầu",
        "12345678",
        "Tài liệu GoodWe, đổi sau khi cài"
       ],
       [
        "Mật khẩu đăng nhập app ban đầu",
        "1234",
        "BT/WiFi, tài liệu GoodWe"
       ],
       [
        "Đường dẫn Power Limit",
        "Home > More > Advanced Setting > Power Limit Settings",
        "SolarGo, tuỳ phiên bản"
       ]
      ]
     },
     {
      "t": "Thiết bị đo giới hạn công suất",
      "c": [
       "Thiết bị",
       "Dòng áp dụng",
       "Số biến tần"
      ],
      "r": [
       [
        "CT90",
        "DNS, XS, MS, NS (1 pha, tải dưới 90A)",
        "1"
       ],
       [
        "GM3000",
        "SDT G2, SMT, MT (3 pha, dưới 120A/pha)",
        "1"
       ],
       [
        "HK3000",
        "SDT G2, SMT (3 pha, dưới 120A/pha)",
        "1"
       ],
       [
        "GM3000C + EzLogger Pro",
        "SDT G2, SMT, MT, HT 1100V",
        "Nhiều"
       ],
       [
        "SEC1000",
        "SDT G2, SMT, MT, HT 1100V",
        "Nhiều"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "Mất giao tiếp BMS / pin",
      "m": "Biến tần không nhận được dữ liệu từ BMS của pin (cáp CAN/RS485 hỏng, sai pin hoặc sai Battery Type).",
      "x": "Kiểm tra cáp BMS và đầu nối, chọn đúng Battery Type, dùng pin trong danh sách GoodWe; mã hiển thị tuỳ model/firmware, xem sách.",
      "v": 0
     },
     {
      "c": "Sai cực/chiều CT hoặc đồng hồ",
      "m": "Công suất lưới đo sai, gây sạc xả và zero export sai, biến tần báo lỗi CT.",
      "x": "Kẹp lại CT đúng chiều (mũi tên hướng ra lưới) trên dây pha, không kẹp dây N; kiểm tra tỉ số CT trong SolarGo.",
      "v": 1
     },
     {
      "c": "Mất lưới / chuyển backup",
      "m": "Báo mất lưới, nhiều trường hợp do trung tính lỏng hoặc CB lưới tắt.",
      "x": "Kiểm tra có điện AC, CB và đấu L/N/PE, siết lại trung tính tại tủ điện; mã lỗi cụ thể tuỳ model.",
      "v": 1
     },
     {
      "c": "Lỗi cách điện (ISO)",
      "m": "Rò điện chuỗi PV xuống đất.",
      "x": "Nối lại từng chuỗi PV để tìm chuỗi gây rò, kiểm tra tiếp địa và dây (theo FAQ GoodWe); mã hiển thị tuỳ model.",
      "v": 1
     },
     {
      "c": "Offline SEMS (đèn WiFi nháy 2 hoặc 4 lần)",
      "m": "Nháy 2 lần là chưa vào được router, nháy 4 lần là lỗi máy chủ.",
      "x": "Cấu hình lại WiFi qua 10.10.100.253 hoặc SEMS Portal, hoặc khởi động lại; lặp lại nhiều lần thì liên hệ hỗ trợ GoodWe.",
      "v": 1
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Đúng model và pin nằm trong danh sách tương thích GoodWe; có sách của cả biến tần và pin.",
      "PE vỏ đấu chắc; cực tính pin và chuỗi PV đúng (đo trước khi cắm).",
      "Cáp BMS (CAN/RS485) đấu đúng cổng, đồng hồ/CT đúng chiều và đúng vị trí trên dây pha.",
      "Cổng BACK-UP chỉ cấp tải thiết yếu, không nối chung với tải thường; dây trung tính/PE đấu đúng quy chuẩn.",
      "CB AC lưới, CB backup và cầu dao pin đúng cỡ theo sách model; tất cả đang tắt khi đấu dây."
     ],
     "sau_khi_bat": [
      "Bật theo thứ tự trong sách model (lưu ý: sách HT hòa lưới là CB AC trước, DC sau).",
      "Vào app SEMS+ (máy cũ: SolarGo/PV Master) chọn Safety Country, Battery Type, Work Mode và DoD.",
      "Kiểm tra pin sạc/xả đúng chiều, SOC và điện áp pin hiển thị đúng.",
      "Công suất lưới trên đồng hồ khớp thực tế; zero export (nếu bật) hoạt động đúng.",
      "Thử mất lưới: tải backup tiếp tục có điện, rồi trở lại lưới bình thường.",
      "Dữ liệu và trạm hiện trên SEMS Portal."
     ],
     "ban_giao": [
      "Đổi mật khẩu SolarGo/WiFi AP/SEMS, ghi lại cho chủ đầu tư.",
      "Ghi lại model, serial, loại pin, DoD, Work Mode, Grid Code, tỉ số CT và giá trị Power Limit.",
      "Giải thích danh sách tải backup và giới hạn công suất backup tối đa; tránh tải khởi động lớn.",
      "Hướng dẫn cách tắt hệ thống an toàn (pin vẫn có điện khi biến tần tắt).",
      "Giao sách biến tần và sách pin, thông tin hỗ trợ GoodWe."
     ]
    },
    "src": [
     {
      "t": "Hướng dẫn lắp nhanh ET-20, V1.9 (09/2026)",
      "u": "https://en.goodwe.com/Ftp/EN/Downloads/User%20Manual/GW_ET-G2_Quick-Installation-Guide-POLY.pdf"
     }
    ]
   },
   "offgrid": {
    "model": "Dùng hybrid GoodWe (ES, EM, ET/EH) ở chế độ Off-grid/backup; không có dòng off-grid thuần trong tài liệu đã đọc",
    "steps": [
     [
      "Xác định model: sách ES nêu có chế độ <b>Off-grid</b> (PV và pin tạo hệ thống độc lập, phù hợp nơi không có lưới); ET 25-50 kW quảng cáo dùng được cả on-grid và off-grid, kèm STS Box khi cần UPS/máy phát. Kiểm tra sách đúng model xem có hỗ trợ không.",
      1
     ],
     [
      "Tính tải: tổng công suất tải và dòng khởi động không vượt công suất backup của model; tránh tải khởi động lớn như điều hòa không inverter, bơm lớn (theo chính sách GoodWe).",
      1
     ],
     [
      "Tính dung lượng pin đủ cho thời gian cần cấp điện ban đêm, có dự phòng theo DoD khuyến cáo của nhà sản xuất pin.",
      1
     ],
     [
      "Chọn pin trong danh sách tương thích GoodWe (có BMS giao tiếp được với biến tần). Pin không tương thích có thể không chạy được chế độ off-grid.",
      1
     ],
     [
      "Lắp biến tần, đấu <b>tiếp địa</b> vỏ theo sách model; đấu PV đúng cực tính, Voc trong giới hạn model.",
      0
     ],
     [
      "Đấu pin (cực tính đúng) và cáp BMS CAN/RS485 theo sách pin và sách biến tần.",
      1
     ],
     [
      "Đấu tải vào cổng BACK-UP. Nếu không có lưới, chưa thấy tài liệu xác nhận cách đấu cổng lưới; xem sách model.",
      0
     ],
     [
      "Phần trung tính/tiếp địa của nguồn độc lập: đầu ra backup ES cũ không có rơ-le nối N-PE theo một bài diễn đàn. Làm theo sách model và quy chuẩn địa phương; chưa có hướng dẫn cụ thể cho Việt Nam.",
      0
     ],
     [
      "Bật nguồn theo thứ tự trong sách model, kết nối PV Master/SolarGo. Menu và tên mục tuỳ model/firmware.",
      0
     ],
     [
      "Trong PV Master chọn <b>Battery Type</b> và đặt <b>Work Mode</b> sang Off-grid (theo người dùng diễn đàn, dòng ES: đổi từ General sang Off-grid trong Basic Settings đã khắc phục lỗi trip khi mất điện). Đặt DoD cho chế độ off-grid và kiểm tra giá trị có được lưu.",
      1
     ],
     [
      "Cấu hình giám sát qua <b>10.10.100.253</b> hoặc SEMS Portal → Configuration → Wi-Fi Configuration; đổi mật khẩu mặc định sau khi cài.",
      1
     ],
     [
      "Thử vận hành: kiểm tra pin sạc từ PV, tải chạy ổn định, theo dõi SOC cuối đêm; dùng liên tục ở off-grid có thể giảm tuổi thọ pin (cảnh báo trong sách ES). Cần máy phát thì xem STS Box/cổng máy phát theo sách model.",
      0
     ]
    ],
    "tips": [
     "Dòng ES Uniq và một dòng off-grid một pha mới của GoodWe được tin tức nhắc đến; chưa đọc tài liệu kỹ thuật nên chưa đưa thành bước.",
     "Hệ off-grid cần pin có BMS tương thích; chỉ dùng pin trong danh sách GoodWe."
    ],
    "tables": [
     {
      "t": "Điểm cần xác nhận cho hệ độc lập GoodWe",
      "c": [
       "Hạng mục",
       "Thông tin có nguồn",
       "Ghi chú"
      ],
      "r": [
       [
        "Chế độ",
        "Off-grid trong PV Master (dòng ES)",
        "Tên mục tuỳ model/firmware"
       ],
       [
        "DoD off-grid",
        "Có DoD riêng cho off-grid",
        "Theo khuyến cáo nhà sản xuất pin"
       ],
       [
        "Tải backup",
        "Không vượt công suất backup của model",
        "Tránh điều hòa không inverter, bơm lớn"
       ],
       [
        "Máy phát/UPS",
        "STS Box (ET 25-50kW)",
        "Xem sách model"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "Trip khi mất điện / không giữ tải",
      "m": "Một người dùng ES báo backup bị trip, khắc phục bằng đổi Work Mode từ General sang Off-grid.",
      "x": "Kiểm tra Work Mode và DoD off-grid đã lưu; mã cụ thể tuỳ model/firmware.",
      "v": 0
     },
     {
      "c": "Mất giao tiếp BMS / pin",
      "m": "Biến tần không nhận BMS, pin không được xả cho tải.",
      "x": "Kiểm tra cáp CAN/RS485, Battery Type, dùng pin trong danh sách; xem sách.",
      "v": 0
     },
     {
      "c": "Quá tải backup",
      "m": "Tải hoặc dòng khởi động vượt khả năng backup.",
      "x": "Giảm tải, tránh tải khởi động lớn; xem công suất backup của model.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Đúng model hỗ trợ Off-grid; có sách model và sách pin.",
      "Tổng tải và dòng khởi động đã tính, không vượt công suất backup; dung lượng pin đủ cho ban đêm.",
      "Pin tương thích GoodWe, cực tính và cáp BMS đúng; PV đo cực tính và Voc.",
      "PE đấu đủ; trung tính/tiếp địa phía backup làm theo sách và quy chuẩn địa phương."
     ],
     "sau_khi_bat": [
      "Chọn Battery Type, Work Mode Off-grid và DoD; kiểm tra giá trị đã lưu.",
      "Pin sạc từ PV, tải chạy ổn định, không báo lỗi.",
      "Theo dõi SOC đến cuối đêm để xác nhận đủ dung lượng.",
      "Nếu có máy phát/STS Box: thử chuyển nguồn theo sách model."
     ],
     "ban_giao": [
      "Đổi mật khẩu app/WiFi, ghi lại cho chủ đầu tư.",
      "Ghi model, serial, loại pin, DoD, Work Mode.",
      "Hướng dẫn giới hạn tải và cảnh báo dùng off-grid liên tục có thể giảm tuổi thọ pin.",
      "Giao sách biến tần và pin."
     ]
    }
   }
  },
  "missing": "Đã đối chiếu hướng dẫn lắp nhanh ET-20 bản 2026 (cáp, độ nghiêng, app SEMS+). Thứ tự bật tắt trong hướng dẫn chỉ có bằng hình, nên chưa ghi ở đây. Sách đầy đủ ET và dòng ES/EM chưa đối chiếu."
 },
 {
  "id": "sungrow",
  "name": "Sungrow",
  "color": "#E60012",
  "badge": "SG",
  "app": "iSolarCloud App (cấu hình qua WiNet-S / WiNet-S2, đăng nhập tài khoản Installer) và cổng iSolarCloud trên web",
  "types": {
   "grid": {
    "model": "Sungrow SG RT (SG3.0RT đến SG20RT, ba pha, hòa lưới) / dòng SG CX cùng loại; SG110CX (110 kVA, 9 MPPT)",
    "steps": [
     [
      "Trước khi lắp, lấy datasheet đúng model (điện áp DC tối đa, dải MPPT, dòng vào mỗi MPPT, công suất DC/AC). Tính <b>Voc ở nhiệt độ thấp nhất</b> của chuỗi tấm pin, không để vượt điện áp DC tối đa của biến tần.",
      0
     ],
     [
      "Ví dụ SG110CX (datasheet V1.21): điện áp PV tối đa <b>1100V</b>, khởi động 250V, dải MPPT 200–1000V (đủ công suất 550–850V), <b>9 MPPT</b> × tối đa 2 chuỗi/MPPT. Thiết kế chuỗi sao cho Voc lạnh &lt; 1100V.",
      1
     ],
     [
      "Dòng SG110CX: vào tối đa 26A mỗi MPPT, ngắn mạch tối đa 40A mỗi MPPT, cổng nối DC chịu tối đa 30A. Kiểm tra dòng chuỗi (Isc) của tấm pin không vượt các giá trị này.",
      1
     ],
     [
      "Lắp biến tần nơi thông thoáng, tránh nắng trực tiếp và mưa hắt, chừa khoảng hở tản nhiệt theo sách hướng dẫn. SG110CX nặng 85 kg, cần đủ người hoặc dụng cụ nâng.",
      1
     ],
     [
      "Nối <b>tiếp địa (PE)</b> trước khi đấu các dây khác (sách mục 5.1 và 5.4).",
      1
     ],
     [
      "Đấu cáp AC qua aptomat/cầu dao riêng đúng dòng định mức. SG110CX có dòng ra tối đa 158.8A và datasheet ghi <b>không có công tắc AC</b> trong máy, nên bắt buộc có aptomat AC bên ngoài. Cỡ aptomat chọn theo sách hướng dẫn model.",
      1
     ],
     [
      "Đấu dây AC đúng thứ tự pha L1/L2/L3, N, PE vào đầu cốt. SG110CX dùng đầu cốt OT, dây tối đa 240 mm²; dây nhôm hoặc đồng đều dùng được theo hãng.",
      1
     ],
     [
      "Giữ aptomat AC ở trạng thái ngắt cho tới khi đấu xong toàn bộ (sách mục 5.1).",
      1
     ],
     [
      "Đấu chuỗi DC bằng đầu MC4 đúng <b>cực tính +/-</b> (SG110CX: MC4, dây tối đa 6 mm²). Biến tần có bảo vệ ngược cực DC nhưng vẫn phải đấu đúng.",
      1
     ],
     [
      "Đo điện áp hở mạch và cực tính từng chuỗi trước khi cắm vào biến tần; đồng hồ phải có thang DC từ <b>1100 V</b> trở lên và Voc không được vượt 1100 V.",
      1
     ],
     [
      "Bật: <b>đóng aptomat AC</b> giữa biến tần và lưới trước, rồi xoay <b>DC switch</b> sang ON. Trước khi bảo trì: ngắt aptomat AC phía lưới rồi ngắt DC switch, <b>chờ 10 phút</b> và đo lại cho chắc không còn điện.",
      1
     ],
     [
      "Gắn module truyền thông WiNet-S hoặc WiNet-S2 vào biến tần (theo nhà phân phối, biến tần string thường <b>không</b> kèm sẵn WiNet-S, còn hybrid thì có kèm; chuẩn bị module trước khi ra công trình). Nếu có mạng dây, nên dùng LAN (RJ-45, DHCP) thay vì Wi-Fi.",
      1
     ],
     [
      "Trên điện thoại bật Wi-Fi, định vị (GPS) và Bluetooth. Cài <b>iSolarCloud</b> (App Store hoặc CH Play), cập nhật lên bản mới nhất; nâng firmware biến tần/WiNet nếu có bản mới.",
      1
     ],
     [
      "Đăng ký tài khoản: Register → chọn loại <b>End User</b> → chọn server <b>International</b> → nhập email nhận mã xác thực 6 chữ số → đặt mật khẩu. Khi cài hộ khách chuyên nghiệp, dùng tài khoản Installer (theo tài liệu hãng, mã tổ chức nằm ở More → Profile → Organization Information).",
      1
     ],
     [
      "Thêm trạm: bấm dấu <b>+</b> (góc trên bên phải) → Residential/Distributed → PV → WLAN. Chọn đúng dòng hòa lưới (string) hay Hybrid để app hiện đúng tuỳ chọn.",
      1
     ],
     [
      "Quét mã QR trên logger/thân biến tần, vào cài đặt Wi-Fi điện thoại nối với Wi-Fi do biến tần phát. Quay lại iSolarCloud → chọn Wi-Fi nhà → nhập mật khẩu → Xác nhận.",
      1
     ],
     [
      "Đặt tên trạm. Ở mục quốc gia/vùng lưới chọn <b>Other 50Hz</b> (hoặc tiêu chuẩn tương đương như tài liệu hướng dẫn tiếng Việt nêu) và xác nhận với điện lực mã lưới/thông số bảo vệ cần dùng; tên menu tuỳ phiên bản firmware và app.",
      1
     ],
     [
      "Tuỳ chọn: nhập giá điện (Tariff) tham khảo để app tính tiền tiết kiệm (hướng dẫn tiếng Việt dùng khoảng 1.943 VND/kWh làm ví dụ). Cài ngày giờ, múi giờ, vị trí nhà máy.",
      1
     ],
     [
      "Nếu điện lực yêu cầu hạn chế công suất hoặc chống phát ngược: cài trong mục <b>Power Regulation Parameters</b> (vào More trên app iSolarCloud), kèm đồng hồ đo (smart meter) hoặc CT. Tên từng trường tuỳ firmware.",
      0
     ],
     [
      "Đóng aptomat AC, rồi đóng DC switch. Chờ biến tần kiểm tra lưới và chuyển sang chạy, công suất AC tăng theo bức xạ.",
      1
     ],
     [
      "Xem đèn: <b>xanh dương sáng liên tục</b> là chạy bình thường; xanh dương nhấp nháy là đang chờ hoặc khởi động, chưa phát; <b>đỏ liên tục</b> là lỗi hệ thống; tắt là cả AC và DC đã ngắt. Các MPPT phải có điện áp và dòng hợp lý.",
      1
     ],
     [
      "Kiểm tra trạm đã hiện trên iSolarCloud, tín hiệu Wi-Fi/LAN ổn định. Có thể xuất báo cáo commissioning (PDF) từ app để bàn giao cho khách hoặc điện lực.",
      1
     ]
    ],
    "tips": [
     "Luôn làm theo sách hướng dẫn của đúng model và phiên bản firmware, và theo quy định của điện lực địa phương. Tài liệu hãng nêu thông số lưới phải được xác nhận theo yêu cầu của nhà vận hành lưới tại từng dự án.",
     "Ngắt cả AC và DC, chờ tụ xả điện theo thời gian ghi trong sách hướng dẫn trước khi mở nắp hoặc đấu lại dây. Chuỗi DC vẫn có điện áp cao khi có ánh sáng.",
     "Muốn đọc dữ liệu qua Modbus (Home Assistant, openHAB...) thì theo tài liệu tích hợp bên thứ ba phải bật Modbus trên WiNet-S và tắt danh sách trắng hoặc thêm IP của hệ thống vào đó qua giao diện web của WiNet-S. Khi bật, nhớ đổi mật khẩu mặc định và không mở cổng ra Internet.",
     "Quy trình trong tài liệu Sungrow bạn gửi (iSolarCloud): chọn server <b>International</b>, loại tài khoản <b>End User</b>; thêm trạm bằng dấu <b>+</b> → Residential/Distributed → PV (hoặc Storage nếu có pin) → WLAN → quét QR trên dongle/biến tần, nối WiFi do biến tần phát rồi chọn WiFi nhà. Vùng lưới chọn <b>Other 50Hz</b> hoặc tiêu chuẩn tương đương như tài liệu nêu — xác nhận lại với sách model và điện lực.",
     "Nếu Wi-Fi yếu: đặt modem gần biến tần hoặc dùng bộ kích sóng (theo hướng dẫn tiếng Việt). Bật Wi-Fi, GPS, Bluetooth điện thoại trước khi thêm trạm.",
     "Các bước đánh dấu đã xác minh lấy từ sách Sungrow SG3.0-20RT/SG5.0-20RT-P2 User Manual Ver14 (12/2024), trang info-support.sungrowpower.com."
    ],
    "tables": [
     {
      "t": "SG110CX - ngõ vào DC (datasheet V1.21)",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "Điện áp PV tối đa",
        "1100 V"
       ],
       [
        "Điện áp khởi động / tối thiểu",
        "250 V / 200 V"
       ],
       [
        "Điện áp danh định",
        "585 V"
       ],
       [
        "Dải MPPT",
        "200–1000 V (công suất đầy 550–850 V)"
       ],
       [
        "Số MPPT x chuỗi/MPPT",
        "9 x 2"
       ],
       [
        "Dòng vào tối đa/MPPT",
        "26 A"
       ],
       [
        "Dòng ngắn mạch tối đa/MPPT",
        "40 A"
       ],
       [
        "Dòng tối đa đầu nối DC",
        "30 A"
       ]
      ]
     },
     {
      "t": "SG110CX - ngõ ra AC và đấu nối",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "Công suất AC",
        "110 kVA @45°C / 100 kVA @50°C"
       ],
       [
        "Điện áp / dải",
        "3/N/PE 400 V, 320–460 V"
       ],
       [
        "Tần số",
        "50 Hz (45–55 Hz)"
       ],
       [
        "Dòng AC tối đa",
        "158.8 A (chọn CB theo sách)"
       ],
       [
        "Hệ số công suất chỉnh",
        "0.8 sớm – 0.8 trễ"
       ],
       [
        "Cáp DC",
        "MC4, tối đa 6 mm²"
       ],
       [
        "Cáp AC",
        "Đầu cốt OT, tối đa 240 mm²"
       ],
       [
        "Công tắc",
        "Có DC switch, không có AC switch"
       ]
      ]
     },
     {
      "t": "SG110CX - môi trường và bảo vệ",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "Cấp bảo vệ",
        "IP66"
       ],
       [
        "Nhiệt độ làm việc",
        "-30 đến 60°C (giảm công suất >50°C)"
       ],
       [
        "Độ cao",
        "4000 m (giảm công suất >3000 m)"
       ],
       [
        "Trọng lượng",
        "85 kg"
       ],
       [
        "Chống sét",
        "SPD loại II cả DC và AC"
       ],
       [
        "Truyền thông",
        "RS485; tuỳ chọn Wi-Fi, Ethernet"
       ],
       [
        "Hiển thị",
        "LED, Bluetooth + App"
       ],
       [
        "Dòng SG3–20RT",
        "Xem datasheet từng model (tuỳ model)"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "002 / 003 / 014 / 015",
      "m": "Quá áp lưới (nhóm mã quá áp theo Sungrow Academy; 003 thường là xung tức thời, 014 là trung bình 10 phút).",
      "x": "Đo điện áp lưới tại đầu AC; kiểm tra giá trị bảo vệ quá áp/HVRT đã đặt đúng mã lưới chưa. Nếu lưới vượt dải cho phép, báo điện lực.",
      "v": 1
     },
     {
      "c": "004 / 005",
      "m": "Thấp áp lưới (theo tài liệu bên thứ ba).",
      "x": "Kiểm tra điện áp lưới, tiết diện và chiều dài dây AC, mối nối lỏng; báo điện lực nếu lưới yếu kéo dài.",
      "v": 0
     },
     {
      "c": "010",
      "m": "Mất lưới / chống đảo (không thấy điện lưới) theo tài liệu bên thứ ba.",
      "x": "Kiểm tra aptomat AC, đầu nối AC và xem lưới có mất điện không.",
      "v": 0
     },
     {
      "c": "012",
      "m": "Dòng rò quá giới hạn (theo tài liệu bên thứ ba).",
      "x": "Kiểm tra chạm đất ở chuỗi PV, cáp DC ẩm hoặc hỏng vỏ; tiếp địa đúng chưa.",
      "v": 0
     },
     {
      "c": "039",
      "m": "Điện trở cách điện hệ thống thấp (PV so với đất), theo Sungrow Academy.",
      "x": "Đo điện trở cách điện từng chuỗi và cáp DC (thử lại khi trời khô nếu chỉ lỗi lúc mưa); kiểm tra đầu MC4 ngập nước, vỏ cáp trầy, hộp đấu tấm pin. Chỉ để người có chuyên môn làm trên mạch DC.",
      "v": 1
     },
     {
      "c": "036",
      "m": "Nhiệt độ tản nhiệt quá cao (theo tài liệu bên thứ ba).",
      "x": "Kiểm tra thông thoáng, quạt và bụi, tránh nắng trực tiếp.",
      "v": 0
     },
     {
      "c": "037",
      "m": "Nhiệt độ bên trong biến tần quá cao (theo tài liệu bên thứ ba).",
      "x": "Kiểm tra vị trí lắp, nhiệt độ môi trường trong dải cho phép, công suất AC không vượt định mức.",
      "v": 0
     },
     {
      "c": "088",
      "m": "Hồ quang DC (AFCI) theo tài liệu bên thứ ba; chỉ áp dụng model có AFCI.",
      "x": "Kiểm tra đầu nối MC4, cáp DC lỏng hoặc cháy xém.",
      "v": 0
     },
     {
      "c": "106",
      "m": "Lỗi tiếp địa (theo tài liệu bên thứ ba).",
      "x": "Kiểm tra dây PE và tiếp xúc nối đất.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Ghi lại model, serial biến tần; đối chiếu Voc lạnh &lt; điện áp DC tối đa (SG110CX: 1100V).",
      "Kiểm tra cực tính và đo Voc từng chuỗi, so sánh giữa các chuỗi cùng MPPT.",
      "Đo điện trở cách điện chuỗi DC so với đất (mã lỗi 039 là lỗi thường gặp khi cách điện kém).",
      "Kiểm tra PE, đầu cốt AC siết chặt, thứ tự pha và N đúng; aptomat AC đúng cỡ.",
      "Gắn WiNet-S/S2 (nếu cần), chuẩn bị app iSolarCloud bản mới và tài khoản.",
      "Aptomat AC và DC switch đang ở vị trí ngắt; nắp đậy kín (IP66)."
     ],
     "sau_khi_bat": [
      "Làm theo thứ tự đóng AC rồi DC (xác nhận trong sách), chờ biến tần kiểm tra lưới và hòa lưới.",
      "Đọc điện áp, dòng từng MPPT/chuỗi trên app; các chuỗi cùng hướng chênh lệch ít.",
      "Đã chọn đúng vùng lưới (Other 50Hz hoặc theo điện lực) và thông số bảo vệ.",
      "Không có cảnh báo hoặc mã lỗi; ghi lại nếu có.",
      "Kiểm tra giới hạn công suất/chống chảy ngược nếu điện lực yêu cầu.",
      "Trạm online trên iSolarCloud, dữ liệu cập nhật."
     ],
     "ban_giao": [
      "Xuất báo cáo commissioning (PDF) từ iSolarCloud.",
      "Bàn giao tài khoản iSolarCloud và nhắc đổi mật khẩu; không dùng mật khẩu mặc định.",
      "Hướng dẫn khách cách ngắt an toàn (AC rồi DC) và chờ xả tụ.",
      "Ghi lại phiên bản firmware và mã lưới đã chọn trong biên bản.",
      "Bàn giao tài liệu: sách model, datasheet, sơ đồ chuỗi.",
      "Nếu bật Modbus trên WiNet-S: đổi mật khẩu mặc định, không mở cổng ra Internet."
     ]
    }
   },
   "hybrid": {
    "model": "Sungrow SH RT (SH5.0RT đến SH10RT, ba pha) và SH RS (một pha), kết hợp pin Sungrow SBR (SBR096 đến SBR256) hoặc SBH",
    "steps": [
     [
      "Trước khi lắp, kiểm tra datasheet model SH...RT/RS: điện áp DC tối đa, dải MPPT, dòng mỗi MPPT, công suất DC/AC, dải điện áp pin và công suất cổng backup.",
      0
     ],
     [
      "Tính <b>Voc ở nhiệt độ thấp</b> của chuỗi PV. Với SH10RT các nguồn thương mại ghi PV tối đa 1000V, MPPT 200–950V (khác nhau theo phiên bản phần cứng, xem datasheet bản đang lắp).",
      0
     ],
     [
      "Công suất backup ngắn hạn cao hơn mức liên tục, đừng nhầm hai giá trị này khi chọn tải dự phòng.",
      0
     ],
     [
      "Chỉ dùng pin đúng dòng tương thích do hãng chỉ định (SBR/SBH cho SH...RT/RS). Các nhà phân phối cho biết pin SBR chỉ hoạt động với biến tần Sungrow. Chọn số module pin theo bảng cấu hình của hãng.",
      1
     ],
     [
      "Pin dùng với SH RT là điện áp cao: SH10RT chỉ được duyệt với pin cao áp SBR/SBH, không dùng pin điện áp thấp (theo nhà phân phối). Lần lắp pin cao áp đầu tiên nên đặt lịch hỗ trợ từ xa với hãng (hướng dẫn nhanh SBR).",
      1
     ],
     [
      "Lắp theo sách: hai máy lắp lưng đối lưng cách nhau ít nhất 500 mm. Dây tiếp địa nối đầu tiên, tháo cuối cùng; tối thiểu 10 mm² đồng. Không nối cực PV nào xuống đất.",
      2
     ],
     [
      "Đấu cáp nguồn pin đúng cực BAT+ và BAT−. Cáp pin dài dưới 10 m, sách khuyên 5 m trở xuống. Sơ đồ trong sách có CB DC 40 A/600 V giữa pin và máy (không cần nếu pin có CB riêng).",
      2
     ],
     [
      "Cáp CAN của pin: CAN High vào chân 5, CAN Low vào chân 7, dùng cáp xoắn đôi có chống nhiễu.",
      2
     ],
     [
      "Đấu nối lưới (GRID) và cổng tải dự phòng (BACKUP/EPS) vào đúng đầu ra. Không đấu lẫn hai cổng và không nối tải lưới vào cổng backup.",
      0
     ],
     [
      "Lắp đồng hồ DTSU666 (SH RT) hoặc DTSU666-20 (SH RT-20) tại điểm nối lưới. Cáp RS485 đồng hồ đi thẳng tối đa 10 m; 10–50 m phải thêm điện trở 120 Ω. Không có đồng hồ thì pin chỉ sạc mà không xả.",
      2
     ],
     [
      "Đấu AC: CB AC riêng cho mỗi máy (sơ đồ trong sách dùng 32 A hoặc 25 A/400 V), cáp AC đồng 4–6 mm², RCD 30 mA. Nối PE trước, rồi pha và N.",
      2
     ],
     [
      "Đấu chuỗi PV đúng cực tính, đo Voc từng chuỗi trước khi cắm.",
      0
     ],
     [
      "Bật theo sách SH RT: đo áp lưới → đóng CB AC → (nếu có) đóng CB DC pin → bật pin → bật công tắc DC trên máy và chờ ít nhất 5 phút. Tắt: ngắt CB AC → tắt công tắc DC → chờ tụ xả (ký hiệu trên máy ghi 10 phút) → kẹp dòng kiểm tra cáp DC.",
      2
     ],
     [
      "Theo dõi đèn LED trên biến tần: xanh dương sáng khi chạy chế độ on/off-grid, nhấp nháy khi chờ hoặc khởi động, đỏ khi lỗi, tắt khi cả AC và DC không có điện (theo sách SH RT).",
      1
     ],
     [
      "Cập nhật iSolarCloud App và firmware (SH RT, SBR, WiNet-S) lên bản mới nhất trước khi commissioning. Đăng nhập tài khoản Installer, kết nối biến tần qua WiNet.",
      1
     ],
     [
      "Chạy trình cài đặt: chọn Country/Region đúng nước lắp (sách nói chọn sai máy sẽ báo lỗi); tài liệu tiếng Việt ghi chọn vùng 50Hz, ví dụ Other 50Hz. Đặt ngày giờ.",
      2
     ],
     [
      "Khai báo loại pin và công suất pin trong trình hướng dẫn. Tên mục cụ thể tuỳ phiên bản app.",
      0
     ],
     [
      "Cài chế độ quản lý năng lượng (Energy Management). Mặc định là tự tiêu thụ (Self-consumption): PV ưu tiên cấp tải backup, rồi tải thường và pin, dư thì bán lên lưới. Có Forced Charging (sạc cưỡng bức) đặt theo ngày, giờ bắt đầu, kết thúc và SOC mục tiêu.",
      2
     ],
     [
      "Đặt giới hạn SOC trên và SOC dưới của pin (chỉ người có quyền cài đặt) và mức SOC dự trữ backup. SOC dự trữ của Peak shaving phải lớn hơn SOC dưới của backup ít nhất 2 phần trăm. Chọn giá trị theo khuyến nghị hãng pin.",
      1
     ],
     [
      "Cấu hình chống chảy ngược hoặc giới hạn công suất xuất lưới (nếu điện lực yêu cầu) qua mục giới hạn công suất xuất lưới, cần đồng hồ đo đúng chiều. Menu cụ thể tuỳ model, xem sách.",
      0
     ],
     [
      "Mẹo bên thứ ba: giới hạn xuất qua API HTTP cục bộ của WiNet-S, giá trị 0 nghĩa là <b>tắt giới hạn</b>, muốn gần 0 phải đặt số nhỏ (ví dụ 0,01 kW). Tuỳ firmware; ngoài hiện trường nên cấu hình trong app chính hãng và kiểm tra lại bằng đồng hồ.",
      1
     ],
     [
      "Kiểm tra vận hành: pin sạc khi dư PV và xả khi tải cao, công suất lưới đọc đúng dấu.",
      0
     ],
     [
      "Thử cắt lưới để kiểm tra chuyển sang cấp điện backup (EPS), theo hướng dẫn an toàn, với tải nhỏ trước.",
      0
     ],
     [
      "Thêm nhà máy lên iSolarCloud (+ → Residential/Distributed → Storage → WLAN, quét QR, nối Wi-Fi nhà) để giám sát từ xa.",
      1
     ]
    ],
    "tips": [
     "Pin lithium có năng lượng lớn: đấu nối, bật nguồn pin và cài thông số theo sách hướng dẫn SBR/SBH của đúng model. Không tự thay đổi thông số sạc xả ngoài phạm vi hãng cho phép.",
     "Cổng backup/EPS có công suất giới hạn. Không nối tải động cơ lớn, máy nén dòng khởi động cao nếu sách hướng dẫn không cho phép. Làm theo quy định điện lực địa phương về đấu nối có pin và chống chảy ngược.",
     "Theo hướng dẫn nhanh SBR, lần lắp đặt pin điện áp cao đầu tiên nên đặt lịch hỗ trợ từ xa với hãng. Nhà phân phối cho biết SH10RT chỉ được duyệt dùng với pin cao áp SBR/SBH, không dùng pin điện áp thấp.",
     "Mã lỗi nhóm lưới/cách điện/nhiệt độ của dòng SG cũng xuất hiện trên SH; lỗi liên quan pin và BMS phải tra trong sách SBR/SBH."
    ],
    "tables": [
     {
      "t": "SH10RT - thông số thương mại (tuỳ phiên bản)",
      "c": [
       "Thông số",
       "Giá trị",
       "Ghi chú"
      ],
      "r": [
       [
        "PV tối đa",
        "1000 V",
        "datasheet SH5-10RT"
       ],
       [
        "Dải MPPT",
        "200–950 V",
        "bản cũ 150–950 V"
       ],
       [
        "Dải pin",
        "150–600 V",
        "datasheet"
       ],
       [
        "Công suất AC",
        "10 kVA",
        "backup 100% khi tải lệch pha"
       ],
       [
        "Dòng AC tối đa",
        "~15.2 A",
        "tuỳ phiên bản"
       ],
       [
        "Dòng mỗi cổng DC",
        "tuỳ phiên bản",
        "bản cũ 13.5 A"
       ]
      ]
     },
     {
      "t": "Đèn LED biến tần SH RT",
      "c": [
       "Trạng thái",
       "Ý nghĩa"
      ],
      "r": [
       [
        "Xanh dương sáng",
        "Chạy chế độ on/off-grid"
       ],
       [
        "Nhấp nháy",
        "Chờ hoặc khởi động"
       ],
       [
        "Đỏ",
        "Lỗi hệ thống"
       ],
       [
        "Tắt (xám)",
        "Cả AC và DC không có điện"
       ]
      ]
     },
     {
      "t": "Mặc định và ràng buộc cài đặt",
      "c": [
       "Mục",
       "Giá trị"
      ],
      "r": [
       [
        "Chế độ EMS mặc định",
        "Self-consumption"
       ],
       [
        "Peak shaving: SOC dự trữ",
        "&gt; SOC dưới backup ít nhất 2%"
       ],
       [
        "Cáp BMS",
        "&lt; 10 m"
       ],
       [
        "Dải pin tương thích",
        "Pin cao áp SBR/SBH"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "002 / 003 / 014 / 015",
      "m": "Quá áp lưới (nhóm theo Sungrow Academy).",
      "x": "Đo điện áp lưới, kiểm tra mã lưới và giá trị bảo vệ; báo điện lực nếu lưới vượt dải.",
      "v": 2
     },
     {
      "c": "004 / 005",
      "m": "Thấp áp lưới (theo bảng lỗi trong sách).",
      "x": "Kiểm tra điện áp lưới, dây AC và mối nối.",
      "v": 2
     },
     {
      "c": "010",
      "m": "Mất lưới / chống đảo (tài liệu bên thứ ba).",
      "x": "Kiểm tra aptomat AC, cổng GRID và lưới điện.",
      "v": 0
     },
     {
      "c": "039",
      "m": "Điện trở cách điện hệ thống thấp (Sungrow Academy).",
      "x": "Kiểm tra cách điện chuỗi PV và cáp DC, thử lại khi trời khô. Chỉ người có chuyên môn xử lý.",
      "v": 1
     },
     {
      "c": "036 / 037",
      "m": "Nhiệt độ tản nhiệt hoặc bên trong quá cao (tài liệu bên thứ ba).",
      "x": "Kiểm tra thông thoáng, nhiệt độ môi trường và tải.",
      "v": 0
     },
     {
      "c": "088",
      "m": "Hồ quang DC (AFCI), tài liệu bên thứ ba.",
      "x": "Kiểm tra đầu nối MC4 và cáp DC.",
      "v": 0
     },
     {
      "c": "106",
      "m": "Lỗi tiếp địa (tài liệu bên thứ ba).",
      "x": "Kiểm tra dây PE.",
      "v": 0
     },
     {
      "c": "Mất liên lạc pin/BMS",
      "m": "Biến tần không nhận tín hiệu từ pin (cáp BMS dài hơn 10 m có thể gây ra theo hướng dẫn nhanh).",
      "x": "Kiểm tra cáp BMS, nguồn pin và firmware; mã cụ thể tuỳ model/firmware, xem sách SBR/SBH.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Pin đúng dòng SBR/SBH tương thích; số module theo bảng cấu hình hãng.",
      "Cáp pin dưới 10 m (nên 5 m trở xuống), đầu nối chắc; PE biến tần và tủ pin.",
      "Cổng GRID và BACKUP không đấu lẫn; tải lưới không nối vào backup.",
      "Smart meter và CT lắp đúng chiều tại điểm đấu nối lưới.",
      "Đo Voc, cực tính từng chuỗi PV; Voc lạnh dưới giới hạn.",
      "Chuẩn bị app/firmware mới nhất (SH RT, SBR, WiNet-S); đặt lịch hỗ trợ từ xa nếu là lần lắp pin HV đầu tiên."
     ],
     "sau_khi_bat": [
      "Bật theo sách SH RT: CB AC → CB DC pin → pin → công tắc DC, chờ ít nhất 5 phút.",
      "Pin khởi động, biến tần nhận tín hiệu pin, LED xanh dương khi chạy.",
      "Mã lưới, loại pin, công suất pin khai báo đúng.",
      "Chế độ EMS, SOC trên/dưới, SOC dự trữ backup đã đặt.",
      "Pin sạc khi dư PV, xả khi tải cao; công suất lưới đúng dấu.",
      "Thử chuyển backup (EPS) với tải nhỏ.",
      "Giới hạn xuất lưới hoạt động nếu điện lực yêu cầu."
     ],
     "ban_giao": [
      "Xuất báo cáo commissioning từ iSolarCloud.",
      "Bàn giao tài khoản và nhắc đổi mật khẩu; không dùng mật khẩu mặc định.",
      "Giải thích chế độ tự tiêu thụ, SOC dự trữ và giới hạn tải backup.",
      "Hướng dẫn quy trình ngắt an toàn: ngắt CB AC → tắt công tắc DC → chờ tụ xả.",
      "Ghi phiên bản firmware, mã lưới, cấu hình pin vào biên bản.",
      "Bàn giao tài liệu SH RT, SBR/SBH và thông tin liên hệ hỗ trợ."
     ]
    },
    "src": [
     {
      "t": "Sách SH5.0-10RT và SH5.0-10RT-20, Ver24 (03/2025)",
      "u": "https://info-support.sungrowpower.com/application/pdf/2025/06/06/SH5.0-10RT_SH5.0-10RT-20%20User%20Manual.pdf"
     }
    ]
   }
  },
  "missing": "Đã đối chiếu sách SH5.0-10RT Ver24 cho thứ tự bật tắt, tiếp địa, cáp pin, đồng hồ đo và bảng lỗi đầu. Phần LED, chế độ năng lượng chi tiết và bảng lỗi đầy đủ chưa đọc hết được. Chưa thấy Sungrow có dòng độc lập thuần."
 },
 {
  "id": "solis",
  "name": "Solis",
  "color": "#F39800",
  "badge": "SO",
  "app": "SolisCloud (đăng ký/giám sát, quét mã để thêm datalogger) và SolisAPP / màn hình LCD trên máy để cài đặt tại chỗ; menu cụ thể tuỳ model và phiên bản firmware, xem sách hướng dẫn",
  "types": {
   "grid": {
    "model": "Solis S5-GR3P(3-20)K (3 pha), S5-GR1P (1 pha); S6-GR là thế hệ mới cùng loại hòa lưới",
    "steps": [
     [
      "Xác định đúng model (S5-GR3P(3-20)K, S5-GR1P hay S6-GR) và tải <b>sách hướng dẫn đúng model, đúng khu vực</b> của Solis.",
      1
     ],
     [
      "Đọc phần an toàn, lắp đặt và cài đặt trong sách trước khi thi công.",
      1
     ],
     [
      "Kiểm tra chuỗi PV: Voc ở nhiệt độ thấp nhất phải nhỏ hơn điện áp DC tối đa, Vmpp nằm trong dải MPPT. Ví dụ S5-GR3P(15-20)K: DC tối đa <b>1100 V</b>, MPPT <b>160–1000 V</b>, khởi động 180 V; máy 3–13 kW xem datasheet riêng.",
      1
     ],
     [
      "Kiểm tra dòng chuỗi không vượt dòng MPPT cho phép; tỉ lệ DC/AC thường chọn khoảng 1.1-1.3 tuỳ giới hạn của model.",
      0
     ],
     [
      "Lắp nơi tránh nắng trực tiếp (nắng làm máy nóng và tự giảm công suất). Cách máy khác hoặc vật khác ít nhất <b>500 mm</b>, đáy cách nền khoảng 500 mm. Gắn thẳng đứng (±5°) hoặc ngả sau tối đa 15°; không ngả về trước, không nằm ngang.",
      1
     ],
     [
      "Tiếp địa <b>hai đường</b>: dây PE trong cáp AC và tiếp địa ngoài ở tản nhiệt (đầu cốt M6, dây đồng ≥ 6 mm², siết 3 Nm).",
      1
     ],
     [
      "Đấu AC (L1/L2/L3/N/PE theo đúng nhãn cổng) qua aptomat riêng, tiết diện dây theo bảng trong sách.",
      0
     ],
     [
      "Đo điện áp từng chuỗi bằng đồng hồ, kiểm tra đúng cực tính +/- theo ký hiệu ở ngõ DC, rồi mới cắm MC4. Không nối cực + hoặc − của tấm pin xuống đất.",
      1
     ],
     [
      "Bật: đóng aptomat AC chính trước, rồi bật công tắc DC; máy khởi tạo khoảng 30–300 giây rồi mới phát. Tắt: chọn <b>Grid OFF</b> trong Advanced Settings, ngắt AC, chờ khoảng 30 giây rồi ngắt DC; chờ 5 phút sau khi ngắt DC mới mở nắp.",
      1
     ],
     [
      "Trên LCD vào <b>Advanced Settings</b> (theo hỗ trợ Solis, mật khẩu thường là <b>0010</b>, tuỳ firmware; chỉ dành cho kỹ thuật viên, nên đổi/không để lộ).",
      1
     ],
     [
      "Ngắt phát (tắt AC hoặc đặt Grid ON/OFF = OFF) trước khi đổi tiêu chuẩn lưới.",
      1
     ],
     [
      "<b>Advanced Settings &gt; Standard Select</b>: chọn tiêu chuẩn lưới phù hợp quy định điện lực Việt Nam (brochure S6-EH3P liệt kê có tiêu chuẩn \"Vietnam\"; tên mục trên S5/S6-GR xem sách).",
      1
     ],
     [
      "Cài ngày giờ. Nếu điện lực yêu cầu <b>chống chảy ngược</b>: dòng S5-GR1P(2.5-6)K có sẵn Export Power Manager (EPM) dùng CT hoặc công tơ ngoài; chiều CT và cách đấu tuỳ model, xem sách.",
      1
     ],
     [
      "Đối chiếu bảng CT/công tơ tương thích của Solis (ví dụ công tơ Acrel với CT rời) trước khi mua và lắp.",
      1
     ],
     [
      "Đăng ký trạm trên <b>SolisCloud</b>: quét mã trên datalogger để thêm thiết bị, kiểm tra tín hiệu WiFi/4G và dữ liệu đã lên cloud.",
      1
     ],
     [
      "Nếu máy báo <b>OV-G-V / UN-G-V</b>, theo Solis nguyên nhân chính thường là <b>cài sai grid code</b>; kiểm tra lại Standard Select trước. Máy đặt xa điểm đấu nối, hoặc nhiều máy 1 pha dồn chung một pha, cũng làm điện áp AC đầu cực tăng.",
      1
     ],
     [
      "Nếu đã đúng grid code mà vẫn quá áp: <b>Advanced Settings &gt; Compensation Set &gt; Voltage Parameter</b> (các mục Vg-A/B/C-Zero). Chỉ tinh chỉnh sau khi đã kiểm tra dây và lưới.",
      1
     ],
     [
      "Kiểm tra đèn: <b>POWER</b> sáng là có DC; <b>OPERATION</b> sáng là chạy bình thường (nhấp nháy là đang khởi tạo); <b>ALARM</b> tắt là không có lỗi. Công suất AC tăng dần theo bức xạ.",
      1
     ],
     [
      "Ghi lại số serial, ảnh đấu nối, điện áp chuỗi để bàn giao.",
      0
     ]
    ],
    "tips": [
     "Chỉ làm theo sách hướng dẫn của đúng model và quy định của điện lực địa phương; ngắt cả AC và DC, chờ tụ xả trước khi mở nắp máy.",
     "Voc chuỗi PV vào mùa lạnh có thể vượt giới hạn DC của máy, gây hỏng; luôn tính theo hệ số nhiệt độ của tấm.",
     "Máy báo Initializing kéo dài hoặc OV-BUS thường là lỗi bên trong (bo mạch/rơ-le) theo trang hỗ trợ Solis, không tự sửa tại chỗ; liên hệ nhà phân phối/bảo hành.",
     "Các bước đánh dấu đã xác minh lấy từ sách Solis S5-GR3P(15-20)K V1.0 (trang ginlong.com). Máy 3–13 kW cùng dòng nhưng thông số điện khác."
    ],
    "tables": [
     {
      "t": "Đường dẫn menu LCD đã có nguồn (S5-GR / dòng Solis)",
      "c": [
       "Việc cần làm",
       "Đường dẫn / giá trị",
       "Ghi chú"
      ],
      "r": [
       [
        "Vào cài đặt kỹ thuật",
        "Advanced Settings, mật khẩu thường 0010",
        "Tuỳ firmware; nên đổi/không để lộ"
       ],
       [
        "Chọn tiêu chuẩn lưới",
        "Advanced Settings > Standard Select",
        "Tắt phát trước khi đổi"
       ],
       [
        "Bù áp lưới",
        "Advanced Settings > Compensation Set > Voltage Parameter",
        "Chỉ dùng sau khi đã kiểm tra dây/lưới"
       ],
       [
        "Chống chảy ngược 1 pha",
        "S5-GR1P(2.5-6)K: EPM + CT hoặc công tơ ngoài",
        "Chiều CT xem sách"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "OV-G-V",
      "m": "Điện áp lưới quá cao.",
      "x": "Kiểm tra Standard Select (nguyên nhân chính theo Solis là sai grid code), dây AC quá nhỏ/quá dài, nhiều máy 1 pha dồn một pha; sau cùng mới chỉnh Compensation Set.",
      "v": 1
     },
     {
      "c": "UN-G-V",
      "m": "Điện áp lưới quá thấp.",
      "x": "Kiểm tra Standard Select, đo điện áp lưới tại cổng AC, kiểm tra aptomat và đầu cos.",
      "v": 1
     },
     {
      "c": "Initializing kéo dài",
      "m": "Máy không thoát khỏi trạng thái khởi động; theo trang hỗ trợ Solis thường là lỗi bên trong (bo mạch/rơ-le).",
      "x": "Không tự sửa tại chỗ; ngắt AC/DC, liên hệ nhà phân phối/bảo hành.",
      "v": 1
     },
     {
      "c": "OV-BUS",
      "m": "Quá áp bus DC bên trong; theo hỗ trợ Solis thường là lỗi bên trong.",
      "x": "Khởi động lại một lần; nếu lặp lại, liên hệ bảo hành.",
      "v": 1
     },
     {
      "c": "Mất lưới (NO-Grid)",
      "m": "Không có lưới hoặc điện áp/tần số ngoài ngưỡng.",
      "x": "Kiểm tra aptomat AC, điện áp lưới, đấu dây AC; tên mã chính xác xem Alarm Code Overview của Solis.",
      "v": 0
     },
     {
      "c": "Điện trở cách điện thấp",
      "m": "Rò điện từ chuỗi PV xuống đất (cách điện thấp).",
      "x": "Kiểm tra dây DC, MC4, tấm pin bị ẩm/hỏng cách điện; tên mã và ngưỡng tuỳ model/firmware, xem sách.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Đo Voc từng chuỗi, đúng cực tính, nhỏ hơn điện áp DC tối đa của máy (tính theo nhiệt độ thấp).",
      "Tiếp địa PE đã đấu chắc, đo thông mạch.",
      "Aptomat AC riêng, tiết diện dây đúng bảng trong sách model.",
      "Công tắc DC và aptomat AC đang ở vị trí OFF; nắp đậy đã siết.",
      "Đã chuẩn bị tiêu chuẩn lưới sẽ chọn theo yêu cầu điện lực (Standard Select).",
      "Datalogger đã lắp, mã QR chụp lại để đăng ký SolisCloud."
     ],
     "sau_khi_bat": [
      "Bật AC trước rồi DC (theo sách); máy tự kiểm tra rồi hòa lưới.",
      "Standard Select đúng quy định; đã đổi/không để lộ mật khẩu Advanced Settings.",
      "Không có cảnh báo OV-G-V/UN-G-V; điện áp AC trong ngưỡng.",
      "Công suất AC tăng dần theo bức xạ, so với dự kiến.",
      "Nếu cần chống ngược: thử CT/công tơ, chiều CT đúng, công suất xuất lưới bị giới hạn.",
      "Dữ liệu đã lên SolisCloud, tín hiệu WiFi/4G ổn định."
     ],
     "ban_giao": [
      "Số serial, model, ảnh đấu nối AC/DC/tiếp địa.",
      "Bảng điện áp từng chuỗi và công suất đầu ra khi nghiệm thu.",
      "Tài khoản SolisCloud đã bàn giao cho chủ đầu tư.",
      "Tiêu chuẩn lưới đã chọn và thông số đã chỉnh (nếu có).",
      "Hướng dẫn tắt/bật an toàn, số liên hệ bảo hành."
     ]
    }
   },
   "hybrid": {
    "model": "Solis RHI-(3-6)K-48ES-5G (1 pha, pin áp thấp 48V), S6-EH1P(3-10)K-L-PLUS (1 pha, pin áp thấp 40-60V), S6-EH3P (3 pha); Solis S6-EH3P(8–18)K02-NV-YD-L (3 pha, điện áp thấp)",
    "steps": [
     [
      "Xác định model và tải sách hướng dẫn đúng bản. Dòng S6-EH1P(3-10)K-L-PLUS và RHI-48ES dùng pin áp thấp (khoảng 40-60V), hoạt động với pin lithium-ion và pin chì-axit.",
      1
     ],
     [
      "Kiểm tra PV: Voc ở nhiệt độ thấp không vượt điện áp DC tối đa của máy.",
      1
     ],
     [
      "S6-EH1P8K-L-PLUS theo sách: PV tối đa 500 V, khởi động 90 V, MPPT 90–435 V, 2 MPPT, mỗi MPPT tối đa 32 A. Model khác (EH3P) xem bảng thông số.",
      2
     ],
     [
      "Chọn pin trong danh sách Solis công bố cho đúng model; dòng S6 hybrid chạy pin lithium và chì-axit, phổ biến nhất là <b>Pylontech</b>.",
      1
     ],
     [
      "Đối chiếu điện áp danh định, dòng sạc/xả tối đa của pin với giới hạn máy (S6-EH3P8-18K: pin 40-60 V, xem bảng).",
      1
     ],
     [
      "Thứ tự đấu trong sách S6-EH1P8K-L-PLUS: tiếp địa → PV → pin → AC → CT/đồng hồ → cáp truyền thông. Không nối cổng GRID với cổng BACKUP. CB AC 2 cực 100 A.",
      2
     ],
     [
      "Pin 40–60 V, dòng tối đa 190 A; sách ghi cầu chì 300 A và khuyên CB 300 A phía pin. Đấu đúng cực tính.",
      2
     ],
     [
      "Cáp BMS cổng RJ45: CAN-H chân 4, CAN-L chân 5 (sách S6-EH1P8K-L-PLUS). Pin không phải Pylontech kiểm tra sơ đồ chân của pin trước khi cắm.",
      2
     ],
     [
      "Tắt theo sách: ngắt AC → tắt công tắc DC → tắt pin, chờ 5 phút trước khi chạm vào máy. Khi bật thì bật pin trước máy (nhà lắp đặt cho biết tắt pin trước có thể sinh thêm mã lỗi).",
      2
     ],
     [
      "Vào Advanced Settings (sách ghi mật khẩu 0010), chọn chuẩn lưới đúng quy định điện lực rồi cài ngày giờ.",
      2
     ],
     [
      "RHI-48ES-5G / S5-EH1P: <b>Advanced Settings &gt; Storage Energy Set &gt; Battery Select</b>, chọn loại pin (lithium có giao tiếp BMS hoặc chì-axit). Tên menu S6 có thể khác, xem sách hoặc SolisCloud.",
      1
     ],
     [
      "Đặt ngưỡng xả: Over-discharge SOC 5–40% (mặc định 20%). Thứ tự phải là Force charge SOC < Over-discharge SOC < Recovery SOC. Dòng sạc/xả theo hãng pin.",
      2
     ],
     [
      "Chế độ làm việc trong sách S6-EH1P8K-L-PLUS: Self-use, Selling first, Off grid; chỉ một chế độ chạy tại một thời điểm.",
      2
     ],
     [
      "Đặt <b>Charge from grid = Allow</b> nếu muốn sạc pin từ lưới. Nếu không dùng backup thì tắt backup.",
      1
     ],
     [
      "Muốn sạc theo giờ thì bật Time Charging (S6 có thể có tới 6 khung giờ, mỗi khung có SOC và dòng sạc riêng).",
      1
     ],
     [
      "CT ESCT-TA16 kèm máy: mũi tên trên CT hướng về phía LƯỚI (khác Deye). Có thể dùng đồng hồ SDM120CTM. Chọn đúng loại trong menu.",
      2
     ],
     [
      "Đăng ký thiết bị trên <b>SolisCloud</b> bằng cách quét mã datalogger.",
      2
     ],
     [
      "AC coupling với máy PV có sẵn: dùng <b>công tơ Eastron</b> (chỉ hỗ trợ hãng này), công tơ 1 điều khiển sạc/xả pin đặt <b>địa chỉ slave 01</b>, công tơ 2 đo sản lượng máy PV cũ đặt <b>địa chỉ 02</b>; chọn chế độ <b>PV+Grid</b> trong cài đặt máy. Tham số OFF-SOC xem trên SolisCloud theo tài liệu Solis.",
      1
     ],
     [
      "Chạy song song tối đa 6 máy cùng model và firmware; máy chủ đặt địa chỉ 1. DIP điện trở cuối CAN: bật ở máy đầu và máy cuối (chi tiết số công tắc theo sách từng model).",
      2
     ],
     [
      "Song song: chung điểm tiếp địa; công tơ và datalogger chỉ nối vào máy chủ (master); chế độ làm việc chỉ chỉnh trên master.",
      1
     ],
     [
      "Thử vận hành: pin sạc/xả đúng, ngắt lưới xem chuyển sang backup (S6-EH1P8K-L-PLUS dưới 4 ms; S6-EH3P8-18K dưới 10 ms một máy). Ngõ backup chịu gấp 2 lần trong 10 giây.",
      2
     ],
     [
      "Lỗi <b>Batt_Comm_FAIL / No Battery</b> thường do cáp CAN lỏng hoặc sai chân, pin chưa bật, hoặc chọn sai loại pin; Solis khuyên thay cáp do nhà phân phối cấp. Pin tắt hẳn (không còn đèn LED) có thể cần kỹ thuật viên sạc kích hoạt.",
      1
     ],
     [
      "S6-EH3P8-18K: giao diện tiêu chuẩn WiFi+LAN+Bluetooth, CAN-BMS, RS485-Meter, DRM, DI, DO x4; 2G/3G/4G tuỳ chọn; màn hình LCD 7 inch và ứng dụng qua Bluetooth.",
      1
     ],
     [
      "S6-EH3P8-18K cho phép mảng PV tới <b>160%</b> công suất DC định mức, đầu ra dự phòng chịu quá tải 2 lần trong 10 giây (chế độ ngoài lưới), 3 pha không cân bằng, có cổng đầu vào máy phát và hỗ trợ ghép DC/AC.",
      1
     ]
    ],
    "tips": [
     "Pin có điện áp luôn hiện diện ngay cả khi ngắt AC/DC; chỉ mở máy khi đã cách ly cầu dao pin và theo sách hướng dẫn.",
     "Làm đúng sách model và quy định điện lực; chỉ dùng pin trong danh sách tương thích để tránh lỗi giao tiếp BMS.",
     "Thời gian chuyển sang backup khác nhau giữa các dòng: S6-EH1P8K-L-PLUS dưới 4 ms theo sách, S6-EH3P dưới 10 ms theo brochure; xem đúng sách của model."
    ],
    "tables": [
     {
      "t": "S6-EH3P(8-18)K02-NV-YD-L: công suất, PV và dòng pin (brochure VN)",
      "c": [
       "Model",
       "Mảng PV tối đa đề xuất",
       "Công suất AC định mức",
       "Dòng sạc/xả pin tối đa"
      ],
      "r": [
       [
        "8K",
        "16 kW",
        "8 kW",
        "180 A"
       ],
       [
        "10K",
        "20 kW",
        "10 kW",
        "220 A"
       ],
       [
        "12K",
        "24 kW",
        "12 kW",
        "250 A"
       ],
       [
        "15K",
        "30 kW",
        "15 kW",
        "290 A"
       ],
       [
        "18K",
        "36 kW",
        "18 kW",
        "320 A"
       ]
      ]
     },
     {
      "t": "S6-EH3P8-18K: PV và pin (chung các model)",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "Điện áp PV tối đa",
        "1000 V"
       ],
       [
        "Dải MPPT / khởi động",
        "200-850 V / 160 V"
       ],
       [
        "Số MPPT / chuỗi tối đa",
        "2/3 (8-12K), 2/4 (15-18K)"
       ],
       [
        "Dòng tối đa mỗi đầu vào DC",
        "20 A hoặc 21 A tuỳ model (brochure ghi \"20 A 21 A\", xem đúng cột của model)"
       ],
       [
        "Loại pin / dải điện áp",
        "Li-ion hoặc chì-axit / 40-60 V"
       ],
       [
        "Cổng pin / BMS / truyền thông",
        "2 / 1 / CAN, RS485"
       ],
       [
        "Dòng mỗi cổng pin",
        "150 A (8-12K) / 175 A (15-18K), theo bố cục bảng"
       ]
      ]
     },
     {
      "t": "S6-EH3P8-18K: dòng AC (380/400 V)",
      "c": [
       "Model",
       "Dòng lưới/backup định mức",
       "Dòng AC vào từ lưới tối đa",
       "Công suất vào máy phát"
      ],
      "r": [
       [
        "8K",
        "12.2 A / 11.5 A",
        "18.3 A / 17.3 A",
        "8 kW"
       ],
       [
        "10K",
        "15.2 A / 14.4 A",
        "22.8 A / 21.7 A",
        "10 kW"
       ],
       [
        "12K",
        "18.2 A / 17.3 A",
        "27.3 A / 26.0 A",
        "12 kW"
       ],
       [
        "15K",
        "22.8 A / 21.7 A",
        "34.2 A / 32.5 A",
        "15 kW"
       ],
       [
        "18K",
        "27.3 A / 26.1 A",
        "41 A / 39.2 A",
        "18 kW"
       ]
      ]
     },
     {
      "t": "S6-EH1P8K-L-PLUS (theo sách hãng V1.0, 11/2024)",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "PV tối đa / khởi động / MPPT",
        "500 V / 90 V / 90–435 V"
       ],
       [
        "Dòng mỗi MPPT / số MPPT",
        "32 A / 2"
       ],
       [
        "Pin",
        "40–60 V, 190 A, cầu chì 300 A"
       ],
       [
        "CB AC",
        "2 cực 100 A"
       ],
       [
        "Chuyển backup",
        "dưới 4 ms"
       ],
       [
        "Khoảng hở",
        "150 mm hai bên, 500–800 mm phía dưới"
       ],
       [
        "Nhiệt độ / cấp bảo vệ",
        "−40 đến 60 °C / IP66"
       ],
       [
        "Mật khẩu cài đặt",
        "0010"
       ],
       [
        "CT",
        "mũi tên hướng về lưới"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "Batt_Comm_FAIL / No Battery",
      "m": "Máy không giao tiếp được với BMS của pin.",
      "x": "Kiểm tra cáp CAN/RS485 (lỏng, sai chân), pin đã bật chưa, chọn đúng loại pin; dùng cáp do nhà phân phối cấp.",
      "v": 1
     },
     {
      "c": "OV-G-V",
      "m": "Điện áp lưới quá cao.",
      "x": "Kiểm tra Standard Select (nguyên nhân chính là sai grid code), dây AC, rồi mới chỉnh bù áp.",
      "v": 1
     },
     {
      "c": "UN-G-V",
      "m": "Điện áp lưới quá thấp.",
      "x": "Kiểm tra Standard Select và điện áp lưới tại cổng GRID.",
      "v": 1
     },
     {
      "c": "Initializing kéo dài / OV-BUS",
      "m": "Theo hỗ trợ Solis thường là lỗi bên trong (bo mạch/rơ-le).",
      "x": "Không tự sửa tại chỗ; cách ly pin và lưới, liên hệ bảo hành.",
      "v": 1
     },
     {
      "c": "Mã lỗi phát sinh khi tắt sai thứ tự",
      "m": "Tắt pin trước khi tắt máy có thể sinh thêm mã lỗi (theo một nhà lắp đặt).",
      "x": "Tắt máy trước rồi mới tắt pin; bật pin trước máy.",
      "v": 1
     },
     {
      "c": "Pin tắt hẳn, không còn đèn LED",
      "m": "Pin xả quá sâu, BMS ngắt.",
      "x": "Có thể cần kỹ thuật viên sạc kích hoạt pin trước khi bật lại.",
      "v": 1
     },
     {
      "c": "Quá tải ngõ backup",
      "m": "Tải backup vượt công suất danh định (S6-EH3P8-18K chịu 2 lần trong 10 giây).",
      "x": "Giảm tải, tách tải ưu tiên; tên mã tuỳ model/firmware, xem sách.",
      "v": 0
     },
     {
      "c": "Điện trở cách điện thấp / dòng rò",
      "m": "Rò điện từ chuỗi PV (máy có giám sát cách điện và dòng dư).",
      "x": "Kiểm tra dây DC, MC4; tên mã tuỳ model/firmware, xem sách.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Model pin nằm trong danh sách tương thích của Solis; điện áp pin 40-60 V đúng cực tính.",
      "Cầu dao/cầu chì DC của pin đã lắp, đang OFF.",
      "Cổng GRID và BACKUP đấu đúng nhãn, không nối chéo; tiếp địa PE chắc.",
      "Cáp BMS CAN/RS485 đã đối chiếu sơ đồ chân của đúng pin.",
      "CT đúng chiều (CT ESCT-TA16: mũi tên hướng về lưới); địa chỉ công tơ đúng nếu có AC coupling (01/02).",
      "Song song: cùng model, cùng firmware, dip switch đúng vị trí (ON đầu/cuối, OFF giữa)."
     ],
     "sau_khi_bat": [
      "Thứ tự bật: pin trước, rồi máy. Tắt theo sách: AC → công tắc DC → pin, chờ 5 phút trước khi chạm máy.",
      "Standard Select đúng; mật khẩu Advanced Settings đã đổi/không để lộ.",
      "Pin nhận BMS, không có Batt_Comm_FAIL; Battery Select đúng loại pin.",
      "Storage Mode = Self Use, Charge from grid đúng yêu cầu; kiểm tra pin sạc/xả.",
      "Thử ngắt lưới: tải backup chuyển nguồn và chạy ổn định, rồi cấp lại lưới.",
      "Dữ liệu lên SolisCloud, công tơ hiển thị đúng chiều công suất."
     ],
     "ban_giao": [
      "Số serial máy, pin, datalogger; ảnh đấu nối.",
      "Chế độ lưu trữ, khung giờ sạc, mức xả thấp nhất đã cài.",
      "Danh sách tải backup và công suất tối đa cho phép.",
      "Tài khoản SolisCloud đã bàn giao.",
      "Hướng dẫn tắt/bật đúng thứ tự pin-máy và cảnh báo pin luôn có điện áp."
     ]
    },
    "src": [
     {
      "t": "Sách S6-EH1P8K-L-PLUS bản EU V1.0 (11/2024)",
      "u": "https://solisinverters.com/uploads/file/Solis_Manual_S6-EH1P8K-L-PLUS_EUR_V1,0(20241104).pdf"
     }
    ]
   },
   "offgrid": {
    "model": "Solis RAI-3K-48ES-5G: máy lưu trữ ghép AC (pin 48V, không có đầu vào PV). Chưa thấy dòng độc lập thuần của Solis",
    "steps": [
     [
      "RAI-3K-48ES-5G không có đầu vào PV và không có cổng máy phát. Máy sạc pin bằng điện dư của hệ PV hòa lưới có sẵn (ghép phía AC), nên không dùng làm máy độc lập có tấm pin nối thẳng.",
      2
     ],
     [
      "Pin 40–60 V, dòng sạc/xả tối đa 60 A, giao tiếp CAN. Battery Select có: Lead Acid, No Battery, Pylon, User-Def, BYD, LG.",
      2
     ],
     [
      "Bắt buộc lắp đồng hồ đo tại điểm nối lưới. Trong cài đặt chọn vị trí CT là Grid hoặc PV Inverter đúng chỗ đã lắp.",
      2
     ],
     [
      "Điện dự phòng đi qua bộ chuyển nguồn lắp ngoài, thời gian chuyển dưới 10 ms. Backup Control mặc định tắt, muốn dùng phải bật.",
      2
     ],
     [
      "Tính tải dự phòng: 3 kW định mức (khi pin trên 55 V), tối đa 4,5 kVA theo datasheet. Cộng dòng khởi động tải cảm.",
      1
     ],
     [
      "Tiếp địa; đấu pin đúng cực bằng dây đủ tiết diện, có cầu dao hoặc cầu chì DC.",
      1
     ],
     [
      "Khởi động theo sách: kiểm tra pin → bật công tắc pin → chờ máy khởi tạo → chọn chuẩn lưới → cài đặt → nghiệm thu.",
      2
     ],
     [
      "Mật khẩu cài đặt 0010 theo sách. Over-discharge SOC chỉnh được 10–40%; chọn theo hãng pin.",
      2
     ],
     [
      "Trước khi chạm vào phần mang điện, ngắt nguồn và chờ 7 phút.",
      2
     ],
     [
      "Kết nối datalogger lên SolisCloud; đổi mật khẩu Wi-Fi mặc định của datalogger.",
      1
     ],
     [
      "Kiểm tra: pin sạc khi hệ PV dư điện, xả khi tải tăng; thử ngắt lưới để xem bộ chuyển nguồn cấp điện dự phòng.",
      1
     ]
    ],
    "tips": [
     "RAI-3K cần hệ PV hòa lưới sẵn có và lưới điện; mất lưới thì chỉ cấp dự phòng qua bộ chuyển nguồn ngoài.",
     "Trước đây mục này ghi kiểm tra Voc chuỗi PV cho RAI-3K; máy không có đầu vào PV nên bước đó đã bỏ."
    ],
    "tables": [
     {
      "t": "RAI-3K-48ES-5G (sách V1.1 và datasheet)",
      "c": [
       "Thông số",
       "Giá trị",
       "Nguồn"
      ],
      "r": [
       [
        "Đầu vào PV",
        "không có",
        "sách"
       ],
       [
        "Điện áp pin / dòng",
        "40–60 V / 60 A",
        "sách"
       ],
       [
        "Giao tiếp pin",
        "CAN",
        "sách"
       ],
       [
        "Thời gian chuyển backup",
        "dưới 10 ms",
        "sách"
       ],
       [
        "Công suất backup",
        "3 kW (pin trên 55 V), tối đa 4,5 kVA",
        "datasheet"
       ],
       [
        "Dung lượng pin",
        "50–2000 Ah",
        "datasheet"
       ],
       [
        "Mật khẩu cài đặt",
        "0010",
        "sách"
       ],
       [
        "Chờ trước khi chạm máy",
        "7 phút",
        "sách"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "Quá tải ngõ backup",
      "m": "Tải vượt công suất, đặc biệt khi pin dưới 55 V (chỉ còn dưới 3 kW).",
      "x": "Giảm tải, khởi động tải lớn từng nhóm; tên mã xem sách.",
      "v": 1
     },
     {
      "c": "Sụt áp pin / pin yếu",
      "m": "Dây pin nhỏ hoặc pin xả sâu làm máy cắt.",
      "x": "Kiểm tra tiết diện dây, đầu cos, dung lượng pin; sạc lại pin.",
      "v": 1
     },
     {
      "c": "Batt_Comm_FAIL / No Battery",
      "m": "Lỗi giao tiếp pin lithium (cùng họ máy 48ES, lỗi này có nguồn cho RHI-48ES).",
      "x": "Kiểm tra cáp CAN, pin đã bật, chọn đúng loại pin; chưa có nguồn riêng cho RAI.",
      "v": 0
     },
     {
      "c": "Initializing kéo dài / OV-BUS",
      "m": "Theo hỗ trợ Solis cho dòng Solis nói chung: thường là lỗi bên trong.",
      "x": "Không tự sửa; liên hệ bảo hành.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Pin 40–60 V đúng cực, cầu dao/cầu chì DC pin đã lắp",
      "Đồng hồ đo đã lắp tại điểm nối lưới",
      "Bộ chuyển nguồn dự phòng đấu đúng (nếu dùng)",
      "Tiếp địa chắc chắn"
     ],
     "sau_khi_bat": [
      "Đã chọn chuẩn lưới, loại pin, vị trí CT",
      "Backup Control đã bật nếu dùng dự phòng",
      "Pin sạc khi hệ PV dư, xả khi tải tăng",
      "Ngắt lưới thử: tải dự phòng vẫn có điện"
     ],
     "ban_giao": [
      "Ghi Over-discharge SOC đã đặt",
      "Đổi mật khẩu Wi-Fi datalogger",
      "Thêm máy lên SolisCloud"
     ]
    },
    "src": [
     {
      "t": "Sách RAI-3K-48ES-5G V1.1",
      "u": "https://www.ginlong.com/uploads/file/Solis_Manual_RAI3K-5G_ENX_V1,1.pdf"
     }
    ]
   }
  },
  "missing": "Đã đối chiếu sách S6-EH1P8K-L-PLUS và RAI-3K-48ES-5G trên trang hãng. RAI-3K là máy ghép AC, không phải máy độc lập. Dòng RHI-48ES và S6-EH3P chưa có sách riêng trong tài liệu này."
 },
 {
  "id": "deye",
  "name": "Deye",
  "color": "#00A0E9",
  "badge": "DY",
  "app": "Màn hình LCD trên máy + SOLARMAN Smart / SOLARMAN Business (qua Stick Logger Wi-Fi) để giám sát; cài đặt thông số sâu theo sách hướng dẫn đúng model",
  "types": {
   "grid": {
    "model": "Deye SUN-xK-G (hòa lưới string). Các số dưới đây theo sách SUN-(18-25)K-G05; dòng G03, G-LV, 60–110K xem sách đúng model",
    "steps": [
     [
      "Tải sách đúng model trên trang deyeinverter.com và đối chiếu tem máy: các dòng G03, G05, G-LV có thông số và menu khác nhau. Các số trong mục này lấy từ sách SUN-(18-25)K-G05.",
      2
     ],
     [
      "Thiết kế chuỗi: Voc lúc lạnh nhất phải dưới <b>1000 V</b> (điện áp DC tối đa của G05). Máy có 2 MPPT; dòng vào tối đa mỗi MPPT tra bảng thông số trong sách theo đúng công suất máy.",
      2
     ],
     [
      "Tỉ lệ DC/AC và dòng Isc mỗi chuỗi lấy theo bảng thông số của model; không dùng số của model khác.",
      1
     ],
     [
      "Chọn chỗ lắp: máy đạt IP65 nhưng vẫn tránh nắng chiếu thẳng và mưa hắt. Lắp đứng, nghiêng không quá 15°, chừa khoảng hở 500 mm quanh máy. Nhiệt độ làm việc −25 đến 65 °C, trên 45 °C máy tự giảm công suất.",
      2
     ],
     [
      "Bắt giá treo vào tường chắc bằng bu-lông nở, rồi treo máy lên giá.",
      2
     ],
     [
      "Trong suốt lúc đấu dây, giữ CB AC và công tắc DC ở OFF.",
      2
     ],
     [
      "Đấu dây tiếp địa PE trước tiên. Không nối cực PV+ hoặc PV− xuống đất.",
      2
     ],
     [
      "Đấu AC qua CB riêng: sách G05 khuyên CB 45 A/400 V và cáp AC 10 mm². Dòng AC định mức lớn nhất 36,2 A (bản 25K).",
      2
     ],
     [
      "Cáp DC 4–6 mm². Đo Voc và cực tính từng chuỗi bằng đồng hồ trước khi cắm MC4 vào cổng MPPT; đấu ngược cực máy báo F01.",
      2
     ],
     [
      "Bật máy đúng thứ tự trong sách: đóng CB AC → đóng CB DC của dàn PV (nếu có) → bật công tắc DC trên máy. Máy tự kiểm tra rồi mới hòa lưới.",
      2
     ],
     [
      "Tắt máy: ngắt CB AC trước, chờ 30 giây rồi mới tắt DC. Muốn mở máy hoặc sửa chữa, chờ ít nhất 5 phút sau khi đã ngắt hết nguồn.",
      2
     ],
     [
      "Chọn chuẩn lưới: Setup → Protect Param → nhập mật khẩu → GridStanderd (máy ghi đúng chữ này). Sách bản Úc ghi mật khẩu 1234. Danh sách không có mục Việt Nam; IEC61727 có trong danh sách. Hỏi điện lực trước khi chọn.",
      2
     ],
     [
      "Đặt thông số điện áp, tần số và thời gian bảo vệ theo yêu cầu đơn vị điện lực.",
      0
     ],
     [
      "Chống phát ngược: dùng đồng hồ Eastron SDM (Modbus) hoặc CHINT DTSU qua RS485 như sách ghi. Vào Setup → Run Param, bật Meter ON và bật giới hạn công suất (Limiter).",
      2
     ],
     [
      "Cắm Stick Logger Wi-Fi, cấu hình mạng qua app SOLARMAN và thêm trạm bằng số serial của logger.",
      2
     ],
     [
      "Kiểm tra vận hành: trạng thái hòa lưới, điện áp và dòng từng MPPT, công suất AC; đối chiếu số trên app với đồng hồ điện.",
      1
     ],
     [
      "Ghi lại mã lỗi nếu có và tra bảng lỗi F01–F64 bên dưới hoặc trong sách.",
      1
     ]
    ],
    "tips": [
     "Điện áp DC của dàn pin có thể rất cao và vẫn còn khi trời sáng: chỉ thao tác khi đã ngắt AC rồi DC, dùng đồ bảo hộ, và chờ ít nhất 5 phút trước khi mở máy (theo sách G05).",
     "Chỉ cài grid code và giới hạn phát theo yêu cầu của điện lực địa phương; không tự ý sửa thông số bảo vệ lưới.",
     "Lỗi hay gặp: Voc vượt giới hạn do lạnh, đảo cực string, lưới ngoài dải điện áp/tần số, tiếp địa không tốt."
    ],
    "tables": [
     {
      "t": "SUN-(18-25)K-G05 (theo sách hãng)",
      "c": [
       "Thông số",
       "Giá trị",
       "Ghi chú"
      ],
      "r": [
       [
        "Điện áp DC tối đa",
        "1000 V",
        ""
       ],
       [
        "Khởi động / dải MPPT",
        "250 V / 200–850 V",
        "bảng trong sách in không rõ nhãn, kiểm tra trên tem máy"
       ],
       [
        "Số MPPT",
        "2",
        ""
       ],
       [
        "CB AC khuyên dùng",
        "45 A / 400 V",
        ""
       ],
       [
        "Cáp AC / cáp DC",
        "10 mm² / 4–6 mm²",
        ""
       ],
       [
        "Dòng AC định mức lớn nhất",
        "36,2 A",
        "bản 25K"
       ],
       [
        "Khoảng hở quanh máy",
        "500 mm",
        ""
       ],
       [
        "Nhiệt độ làm việc",
        "−25 đến 65 °C",
        "giảm công suất trên 45 °C"
       ],
       [
        "Tắt máy",
        "AC trước, chờ 30 s rồi DC",
        "chờ 5 phút trước khi mở máy"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "F01",
      "m": "Ngược cực PV.",
      "x": "Ngắt DC, đo lại và đấu đúng cực.",
      "v": 2
     },
     {
      "c": "F02 / F24",
      "m": "Cách điện DC kém (F02 là lỗi vĩnh viễn theo sách).",
      "x": "Kiểm tra cách điện dây PV, MC4 và dây PE; chuỗi bị ẩm thì chờ khô rồi thử lại.",
      "v": 2
     },
     {
      "c": "F04",
      "m": "Lỗi tiếp địa GFDI (điện trở cách điện dưới 33 kΩ).",
      "x": "Kiểm tra chuỗi PV chạm đất và dây PE.",
      "v": 2
     },
     {
      "c": "F13",
      "m": "Đổi chế độ làm việc hoặc chuẩn lưới.",
      "x": "Thường tự hết; nếu kéo dài, tắt AC và DC 1 phút rồi bật lại.",
      "v": 2
     },
     {
      "c": "F15 / F18",
      "m": "Quá dòng AC.",
      "x": "Kiểm tra lưới và dây AC, khởi động lại; báo lại nhiều lần thì liên hệ hãng.",
      "v": 2
     },
     {
      "c": "F16 / F23",
      "m": "Dòng rò: F16 khi dòng rò trên 300 mA, F23 dòng rò thoáng qua trên 30 mA.",
      "x": "Kiểm tra tiếp địa PE, cách điện cáp PV, chuỗi bị ẩm.",
      "v": 2
     },
     {
      "c": "F20",
      "m": "Quá dòng DC.",
      "x": "Kiểm tra đấu nối và cấu hình chuỗi PV, khởi động lại.",
      "v": 2
     },
     {
      "c": "F26",
      "m": "Mất cân bằng điện áp DC bus.",
      "x": "Khởi động lại; nếu còn báo, liên hệ hãng.",
      "v": 2
     },
     {
      "c": "F35",
      "m": "Không có lưới.",
      "x": "Kiểm tra CB AC, dây AC và điện lưới.",
      "v": 2
     },
     {
      "c": "F41–F46",
      "m": "Điện áp từng pha lưới quá cao hoặc quá thấp.",
      "x": "Đo điện áp lưới, kiểm tra chuẩn lưới đã chọn; không tự nới dải bảo vệ, báo điện lực nếu lưới vượt dải.",
      "v": 2
     },
     {
      "c": "F47 / F48",
      "m": "Tần số lưới quá cao / quá thấp.",
      "x": "Kiểm tra lưới và chuẩn lưới đã chọn.",
      "v": 2
     },
     {
      "c": "F55 / F56",
      "m": "Điện áp DC bus quá cao / quá thấp.",
      "x": "Kiểm tra Voc chuỗi so với 1000 V; khởi động lại, còn báo thì liên hệ hãng.",
      "v": 2
     },
     {
      "c": "F63",
      "m": "Hồ quang DC (ARC).",
      "x": "Kiểm tra đầu MC4 và cáp DC bị lỏng, cháy.",
      "v": 2
     },
     {
      "c": "F64",
      "m": "Quá nhiệt tản nhiệt.",
      "x": "Kiểm tra thông gió, khoảng hở 500 mm và nhiệt độ môi trường.",
      "v": 2
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Đối chiếu nhãn máy với sách hướng dẫn đúng model (G03/G05/G-LV...)",
      "Đo Voc từng string, đúng cực, dưới 1000 V (G05) hoặc giới hạn DC của model",
      "Tiếp địa PE nối chắc, đo thông mạch",
      "Cáp AC đúng pha/trung tính, CB AC đúng cỡ (G05: 45 A) đang OFF",
      "Công tắc DC đang OFF, đầu MC4 siết chặt"
     ],
     "sau_khi_bat": [
      "Đóng CB AC → CB DC của dàn PV → công tắc DC trên máy, chờ máy tự kiểm tra rồi hòa lưới",
      "Kiểm tra trạng thái hòa lưới, không có mã lỗi",
      "Đọc điện áp/dòng từng MPPT trên LCD hoặc app",
      "Đối chiếu công suất AC với đồng hồ điện",
      "Kiểm tra chống phát ngược nếu điện lực yêu cầu"
     ],
     "ban_giao": [
      "Grid Standard/Grid Code đúng yêu cầu điện lực, ghi lại",
      "Stick Logger lên app SOLARMAN, đã thêm trạm bằng số serial",
      "Ghi số serial máy, logger, thông số chuỗi PV",
      "Hướng dẫn khách đọc app và quy trình tắt/mở máy an toàn",
      "Đổi mật khẩu app/thiết bị (nếu có), không để mặc định"
     ]
    },
    "src": [
     {
      "t": "Sách SUN-(18-25)K-G05, bản Úc 2022",
      "u": "https://www.deyeinverter.com/deyeinverter/2022/04/12/manual-sun-(18-25)k-g05-au-deye-1.pdf"
     },
     {
      "t": "Sách SUN-(18-25)K-G05, bản 2026 (mã lỗi F31–F64)",
      "u": "https://www.deyeinverter.com/deyeinverter/2026/07/01/BManualSUN-18-25K-G0520260630en.pdf"
     }
    ]
   },
   "hybrid": {
    "model": "Deye SUN-xK-SG0x (ví dụ SUN-5/8/10/12K-SG04LP3 ba pha pin thấp áp 48V; SUN-7/8/10/12K-SG06LP1 một pha; các dòng SG05LP3 / SG01HP3 pin cao áp tuỳ model)",
    "steps": [
     [
      "Tải <b>sách hướng dẫn đúng model</b> và xác nhận biến thể (pin thấp áp 48V hay cao áp, một pha hay ba pha, hậu tố -EU/-LV...): menu và dải điện áp pin khác nhau.",
      2
     ],
     [
      "Lắp lên tường đứng chịu lực, ngang tầm mắt. Khoảng trống theo sách: khoảng <b>50 cm</b> hai bên, trên và dưới, <b>100 cm</b> phía trước. Tránh nắng trực tiếp, mưa, tuyết; nhiệt độ làm việc −40 đến +60 °C, trên 45 °C máy giảm công suất (datasheet hãng 2023).",
      2
     ],
     [
      "Tính Voc string ở nhiệt độ thấp nhất: sách ghi điện áp PV định mức <b>550 V (dải 160–800 V)</b>, MPPT làm việc <b>200–650 V</b>, khởi động <b>160 V</b>. Sách có chỗ khác ghi 1000 V, nên lấy mức thấp hơn là <b>800 V</b> làm giới hạn. Dòng tối đa mỗi MPPT tuỳ công suất máy, xem bảng thông số in trong sách.",
      2
     ],
     [
      "Pin: axit-chì hoặc lithium, điện áp <b>40–60 V</b>. CB DC pin theo sách: 5K <b>150 A</b>, 6K <b>200 A</b>, 8K <b>250 A</b>, 10K và 12K <b>300 A</b>. Cáp pin: 5K 35 mm², 6K và 8K 40 mm², 10K và 12K 60 mm²; siết đầu cốt <b>24,5 Nm</b>.",
      2
     ],
     [
      "Trước khi đấu PV, tắt nguồn AC và cầu dao (isolator) DC (theo sách). Đấu dây tiếp địa PE chắc chắn trước khi cấp điện.",
      2
     ],
     [
      "Đấu cổng GRID (lưới) và LOAD (tải backup). Theo sách: CB lưới <b>63 A</b>; CB tải 16 A (5K, 6K), 20 A (8K), 32 A (10K, 12K), nhưng phần chữ trong sách ghi hơi khác nên kiểm tra lại trên sách của máy. Dây AC 4–6 mm², siết 1,2 Nm. Sách cảnh báo <b>không đấu nhầm</b> cổng vào và ra giữa GRID, LOAD và GEN.",
      2
     ],
     [
      "Cổng GEN (máy phát hoặc Smart Load, nếu dùng): sách ghi CB 63 A; Smart Load được cài trên cổng GEN. Không đấu tải thường vào GEN khi chưa cài đúng chức năng cổng này.",
      2
     ],
     [
      "Đấu pin đúng cực tính qua CB DC: <b>đấu ngược cực pin sẽ làm hỏng máy</b>. Sau đó đấu PV và kiểm tra cực tính PV (ngược cực PV báo lỗi F01).",
      2
     ],
     [
      "Lắp CT tại điểm đấu lưới, <b>mũi tên trên CT hướng về phía biến tần</b> (theo sách). Có thể thay CT bằng đồng hồ CHNT DTSU666 hoặc Eastron SDM630-Modbus V2, chọn ở mục EX_Meter For CT.",
      2
     ],
     [
      "Nếu công suất tải hiển thị sai, đảo chiều CT (theo sách). Nếu số liệu lưới vẫn dao động hoặc âm, kiểm tra CT có đúng pha L1/L2/L3 không.",
      2
     ],
     [
      "Pin lithium có BMS: nối cáp <b>CAN</b> (hoặc RS485 tuỳ pin) giữa pin và biến tần. Chỉ dùng pin trong danh sách tương thích của Deye.",
      1
     ],
     [
      "Vào Battery Setup chọn chế độ pin: Lithium, Use Batt V, Use Batt % hoặc No Batt (theo sách). Với Lithium chọn Mode đúng giao thức pin; người dùng SG04LP3 báo Mode 00 cho CAN.",
      2
     ],
     [
      "Sai cáp/sai chân gây F58 (BMS comm), cảnh báo W31 hoặc nhiệt độ pin bất thường; có ca khỏi sau khi thay cáp đúng chuẩn CAN.",
      1
     ],
     [
      "Lắp xong và đã đấu pin thì bấm nút <b>On/Off</b> ở hông trái máy để khởi động (theo sách). Sách này không ghi thứ tự tắt máy: khi bảo trì, hỏi đại lý hoặc xem sách đúng model.",
      2
     ],
     [
      "Trong Battery Setup đặt dung lượng và dòng sạc/xả tối đa (Max A Charge/Discharge). Sách gợi ý: chì-axit (AGM, nước) khoảng 20% dung lượng Ah, lithium khoảng 50% dung lượng Ah. Ở chế độ lithium máy còn bị BMS giới hạn.",
      2
     ],
     [
      "Đặt 3 ngưỡng pin <b>Shutdown / Low Batt / Restart</b>; Shutdown phải nhỏ hơn Low Batt.",
      2
     ],
     [
      "Ví dụ ngưỡng trong sách: lithium 10% / 20% / 40%, chì-axit 20% / 35% / 50% (Shutdown / Low Batt / Restart). Chọn số cuối cùng theo khuyến cáo hãng pin.",
      2
     ],
     [
      "Chọn <b>System Work Mode</b>: <b>Selling First</b> (ưu tiên bán điện), <b>Zero Export To Load</b> (chỉ cấp tải backup) hoặc <b>Zero Export To CT</b> (cấp cả tải nhà, không phát lên lưới).",
      2
     ],
     [
      "Nếu không được phép phát lưới: đừng chọn Selling First và đừng tích Solar Sell. Với Zero Export, sách khuyên đặt Zero Export Power 20–100 W để máy không phát ngược khi tải thay đổi.",
      2
     ],
     [
      "Cài Time of Use (sách minh hoạ 6 khung giờ): giờ, công suất, SOC mục tiêu từng khung, có bật Grid Charge hay không. Time of Use chỉ có tác dụng khi đã tích chọn. Muốn xả hoặc bán theo giờ cao điểm thì kiểm tra Grid Peak-shaving.",
      2
     ],
     [
      "Không muốn sạc từ lưới thì bỏ tích Grid Charge. Chọn <b>Grid Standard / Grid Code</b> theo điện lực địa phương.",
      2
     ],
     [
      "Thử chuyển dự phòng: ngắt lưới và xem tải backup có tiếp tục cấp điện; kiểm tra pin sạc/xả, giờ máy và thông tin CT.",
      0
     ],
     [
      "Cắm Stick Logger, cấu hình Wi-Fi qua SOLARMAN (trong app có thể chỉnh System Work Mode/Time of Use).",
      2
     ]
    ],
    "tips": [
     "Pin có dòng ngắn mạch rất lớn: dùng cáp, cầu chì/CB DC đúng cỡ, đúng cực tính; không đấu hoặc ngắt pin khi máy đang tải nặng.",
     "Giao thức BMS (CAN/RS485) sai thường khiến máy bị giới hạn dòng sạc/xả hoặc báo lỗi pin: đối chiếu bảng tương thích pin và phiên bản firmware.",
     "Chiều CT, tải backup quá công suất ngõ ra, và cài sai chế độ làm việc là các lỗi hay gặp. Luôn theo sách hướng dẫn model và quy định điện lực địa phương.",
     "Theo kinh nghiệm người dùng SG04LP3: ở chế độ lithium CAN, máy có thể tự sạc từ lưới khi SOC thấp (khoảng 10% trở xuống) bất kể tuỳ chọn Grid Charge; và Zero Export chỉ điều tiết xả pin tự động chứ không chặn sạc pin từ lưới. Chỉ từ diễn đàn, tuỳ firmware, hãy tự thử.",
     "Chữ 'Zero Export To CT' trong sách có thể gây hiểu nhầm: CT đặt phía lưới (điểm đấu lưới), không phải phía pin (theo một người dùng).",
     "Mật khẩu theo sách: 9999 để khôi phục cài đặt gốc, 7777 để khoá mọi thay đổi. Sau khi cài xong nên đổi hoặc khoá để khách không chỉnh nhầm.",
     "Nguồn đối chiếu: sách hướng dẫn SUN-(5-12)K-SG04LP3 trên deyeinverter.com (bản AU). Các bước ghi 'theo người dùng' vẫn là kinh nghiệm diễn đàn."
    ],
    "tables": [
     {
      "t": "SUN-(5-12)K-SG04LP3 (theo sách hãng)",
      "c": [
       "Thông số",
       "Giá trị",
       "Ghi chú"
      ],
      "r": [
       [
        "Điện áp PV",
        "550 V định mức, 160–800 V",
        "sách có chỗ ghi 1000 V"
       ],
       [
        "MPPT",
        "200–650 V, khởi động 160 V",
        ""
       ],
       [
        "Điện áp pin",
        "40–60 V",
        "axit-chì hoặc lithium"
       ],
       [
        "CB DC pin",
        "150 / 200 / 250 / 300 / 300 A",
        "5K / 6K / 8K / 10K / 12K"
       ],
       [
        "CB lưới, CB GEN",
        "63 A",
        "mọi model"
       ],
       [
        "CB tải",
        "16 / 20 / 32 A",
        "5-6K / 8K / 10-12K, kiểm tra sách"
       ]
      ]
     },
     {
      "t": "Ngưỡng pin trong sách SG04LP3 (Shutdown / Low Batt / Restart)",
      "c": [
       "Loại pin",
       "Shutdown",
       "Low Batt",
       "Restart"
      ],
      "r": [
       [
        "Lithium",
        "10%",
        "20%",
        "40%"
       ],
       [
        "Chì-axit",
        "20%",
        "35%",
        "50%"
       ]
      ]
     },
     {
      "t": "Một pha SUN-(7-10)K-SG05LP1-EU-SM2 (theo sách hãng 2026)",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "PV tối đa / dải MPPT / khởi động",
        "500 V / 150–425 V / 125 V"
       ],
       [
        "Số MPPT",
        "2"
       ],
       [
        "Điện áp pin",
        "40–60 V"
       ],
       [
        "Dòng pin tối đa",
        "175 / 190 / 210 A tuỳ công suất"
       ],
       [
        "CB DC pin",
        "225 A"
       ],
       [
        "Cáp pin",
        "70 hoặc 95 mm²"
       ],
       [
        "CB lưới, tải, GEN",
        "50 A"
       ],
       [
        "Cáp AC",
        "10 mm²"
       ],
       [
        "Khoảng hở",
        "50 cm hai bên, 100 cm phía trước"
       ],
       [
        "Nhiệt độ làm việc",
        "−40 đến 60 °C"
       ],
       [
        "Đồng hồ / CT",
        "CHNT DDSU666 hoặc Eastron SDM230; mũi tên CT hướng về biến tần"
       ],
       [
        "Zero Export Power",
        "20–100 W"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "F01",
      "m": "Ngược cực PV",
      "x": "Kiểm tra lại cực tính dây PV; nếu vẫn báo, liên hệ hãng.",
      "v": 2
     },
     {
      "c": "F13",
      "m": "Đổi chế độ làm việc",
      "x": "Thường tự hết. Nếu kéo dài, tắt DC và AC 1 phút rồi bật lại.",
      "v": 2
     },
     {
      "c": "F18",
      "m": "Quá dòng AC (phần cứng)",
      "x": "Kiểm tra tải trong giới hạn của máy, rồi khởi động lại.",
      "v": 2
     },
     {
      "c": "F20",
      "m": "Quá dòng DC (phần cứng)",
      "x": "Kiểm tra đấu nối PV và pin; giảm tải lớn khởi động khi chạy không lưới; tắt các CB 1 phút rồi bật lại.",
      "v": 2
     },
     {
      "c": "F23",
      "m": "Dòng rò thoáng qua",
      "x": "Kiểm tra tiếp địa phía PV; khởi động lại 2–3 lần.",
      "v": 2
     },
     {
      "c": "F24",
      "m": "Cách điện DC kém (điện trở PV thấp)",
      "x": "Kiểm tra dây PV và dây tiếp địa PE.",
      "v": 2
     },
     {
      "c": "F56",
      "m": "Điện áp DC bus thấp",
      "x": "Pin xuống thấp: sạc pin từ PV hoặc lưới; nếu không hết, liên hệ hãng.",
      "v": 2
     },
     {
      "c": "F58",
      "m": "Lỗi giao tiếp BMS",
      "x": "Báo khi bật BMS_Err-Stop. Kiểm tra cáp CAN/RS485 và Mode pin; nếu không cần dừng máy khi lỗi BMS, tắt BMS_Err-Stop trên màn hình.",
      "v": 2
     },
     {
      "c": "F64",
      "m": "Quá nhiệt tản nhiệt",
      "x": "Kiểm tra nhiệt độ môi trường và thông gió; tắt máy 10 phút rồi bật lại.",
      "v": 2
     },
     {
      "c": "W31",
      "m": "Cảnh báo giao tiếp pin (theo người dùng)",
      "x": "Thay hoặc kiểm tra cáp CAN đúng chuẩn, kiểm tra cài đặt BMS.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Xác nhận đúng biến thể model và sách hướng dẫn",
      "Mọi CB (AC, DC, pin) đang OFF; tiếp địa nối chắc",
      "Cực tính pin đúng, có cầu chì/CB DC đúng cỡ",
      "Cổng GRID, LOAD, GEN đấu đúng chức năng; không đấu tải thường vào GEN",
      "CT đặt tại điểm đấu lưới, mũi tên hướng về phía biến tần",
      "Cáp CAN/RS485 giữa pin và biến tần đúng chân (nếu pin lithium)",
      "Voc string nhỏ hơn giới hạn DC tối đa",
      "Khoảng trống quanh máy: 50 cm hai bên, trên, dưới; 100 cm phía trước"
     ],
     "sau_khi_bat": [
      "Bấm nút On/Off ở hông trái máy sau khi đã đấu pin",
      "Battery Setup: loại pin, Mode, Max A Charge/Discharge, Shutdown/Low Batt/Restart",
      "Chọn System Work Mode và Time of Use đúng mục đích",
      "Kiểm tra không có F58/W31/F13/F23/F64",
      "Thử ngắt lưới: tải backup vẫn cấp điện",
      "Kiểm tra số liệu CT hợp lý (không âm, không dao động)"
     ],
     "ban_giao": [
      "Grid Standard/Grid Code theo điện lực, ghi lại",
      "Nếu cấm phát lưới: xác nhận không bán điện (Selling First/Solar Sell tắt)",
      "Stick Logger lên SOLARMAN, khách có tài khoản",
      "Ghi cấu hình ngưỡng pin, Work Mode, ToU",
      "Mật khẩu menu/app đã đổi khỏi mặc định",
      "Hướng dẫn khách quy trình tắt máy an toàn"
     ]
    },
    "src": [
     {
      "t": "Sách SUN-(5-12)K-SG04LP3, bản Úc 2022",
      "u": "https://www.deyeinverter.com/deyeinverter/2022/04/12/manual-sun-(5-12)k-sg04lp3-au-deye-1.pdf"
     },
     {
      "t": "Sách SUN-(7-10)K-SG05LP1-EU-SM2, 2026",
      "u": "https://www.deyeinverter.com/deyeinverter/2026/12/07/rand/6403/b-manual-sun--7-10-k-sg05lp1-eu-sm2-20261207-en.pdf"
     }
    ]
   },
   "offgrid": {
    "model": "Deye SUN-(7-8.8)K-OG03LP1 (độc lập 1 pha, pin 48V). Máy hybrid SG0x chạy không lưới xem mục Lưu trữ",
    "steps": [
     [
      "Deye có dòng độc lập riêng SUN-(7-8.8)K-OG03LP1. Đối chiếu tem máy với sách: bản 7K, 8K và 8.8K khác nhau về công suất và số MPPT.",
      2
     ],
     [
      "PV: điện áp tối đa 500 V, dải MPPT 150–425 V, 2 MPPT (bản 8.8K có thêm 1 cổng). Tính Voc lúc lạnh nhất dưới 500 V.",
      2
     ],
     [
      "Tính tải: ngõ ra 7–8,8 kW, chịu gấp 2 lần trong 10 giây. Cộng cả dòng khởi động của bơm, máy nén, máy lạnh.",
      2
     ],
     [
      "Chỗ lắp: chừa 50 cm hai bên và 100 cm phía trước; nhiệt độ làm việc −40 đến 60 °C; máy đạt IP65. Tiếp địa là bắt buộc.",
      2
     ],
     [
      "Pin 40–60 V (chì-axit hoặc lithium), dòng sạc/xả 175 hoặc 190 A tuỳ công suất. CB DC pin 225 A, cáp pin 70 mm².",
      2
     ],
     [
      "Pin lithium: nối cáp BMS (RS485 hoặc CAN) giữa pin và máy, chọn đúng loại pin trong Battery Setup.",
      2
     ],
     [
      "AC: cổng GRID/GEN nhận 230 V, tối đa 50 A; CB 63 A; cáp AC 10 mm². Cổng GRID có thể để trống nếu không có lưới.",
      2
     ],
     [
      "Tắt mọi CB trong lúc đấu; đấu tiếp địa trước, sau đó pin (đúng cực, qua CB DC), PV rồi AC.",
      1
     ],
     [
      "Đấu xong, bấm nút On/Off trên máy để khởi động.",
      2
     ],
     [
      "Đóng tải từng nhóm một, không bật mọi tải lớn cùng lúc.",
      1
     ],
     [
      "Trong Battery Setup đặt Shutdown nhỏ hơn Low Batt, Low Batt nhỏ hơn Restart. Sách SG04LP3 cùng hãng ví dụ lithium 10/20/40%, chì-axit 20/35/50%; chọn số cuối theo hãng pin.",
      1
     ],
     [
      "Chế độ làm việc trong sách: Zero Export To Load hoặc Zero Export To CT, ưu tiên Batt First hoặc Load First.",
      2
     ],
     [
      "Máy phát: máy có tiếp điểm khô để tự khởi động máy phát. Máy phát phải đủ công suất cho tải cộng dòng sạc pin.",
      2
     ],
     [
      "Chạy song song tối đa 6 máy theo sách; đấu cáp và cài đặt đúng quy trình song song.",
      2
     ],
     [
      "Kiểm tra vận hành: điện áp và tần số ngõ ra, pin sạc từ PV, tải ổn định khi khởi động tải lớn.",
      1
     ],
     [
      "Giám sát từ xa qua Stick Logger và app SOLARMAN.",
      1
     ]
    ],
    "tips": [
     "Không có lưới nên tổng tải phải nằm trong công suất ngõ ra; động cơ lớn khởi động có thể làm máy ngắt.",
     "Trước đây mục này ghi Deye không có dòng độc lập; thông tin đó sai, đã thay bằng dòng OG03LP1."
    ],
    "tables": [
     {
      "t": "SUN-(7-8.8)K-OG03LP1 (theo sách hãng 2026)",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "PV tối đa / dải MPPT",
        "500 V / 150–425 V"
       ],
       [
        "Số MPPT",
        "2 (bản 8.8K: 2+1)"
       ],
       [
        "Điện áp pin",
        "40–60 V"
       ],
       [
        "Dòng pin",
        "175 / 190 A"
       ],
       [
        "CB pin / cáp pin",
        "225 A / 70 mm²"
       ],
       [
        "Ngõ ra",
        "7–8,8 kW, gấp 2 lần trong 10 s"
       ],
       [
        "Ngõ vào lưới/GEN",
        "230 V, 50 A"
       ],
       [
        "CB AC / cáp AC",
        "63 A / 10 mm²"
       ],
       [
        "Song song",
        "tối đa 6 máy"
       ],
       [
        "Nhiệt độ làm việc",
        "−40 đến 60 °C"
       ]
      ]
     },
     {
      "t": "Ngưỡng pin trong sách SG04LP3 (tham khảo)",
      "c": [
       "Loại pin",
       "Shutdown",
       "Low Batt",
       "Restart"
      ],
      "r": [
       [
        "Lithium",
        "10%",
        "20%",
        "40%"
       ],
       [
        "Chì-axit",
        "20%",
        "35%",
        "50%"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "F18",
      "m": "Quá dòng AC, thường khi nhiều tải cảm khởi động cùng lúc (nghĩa theo bảng mã Deye).",
      "x": "Khởi động tải lần lượt, giảm tải.",
      "v": 1
     },
     {
      "c": "F56",
      "m": "Điện áp DC bus thấp, thường do pin xuống thấp (nghĩa theo bảng mã Deye).",
      "x": "Sạc pin từ PV hoặc máy phát.",
      "v": 1
     },
     {
      "c": "F58",
      "m": "Lỗi giao tiếp BMS (nghĩa theo bảng mã Deye).",
      "x": "Kiểm tra cáp RS485/CAN và loại pin đã chọn.",
      "v": 1
     },
     {
      "c": "F64",
      "m": "Quá nhiệt tản nhiệt (nghĩa theo bảng mã Deye).",
      "x": "Kiểm tra thông gió và khoảng hở quanh máy.",
      "v": 1
     },
     {
      "c": "Mã khác",
      "m": "Sách OG03LP1 có bảng mã F08–F64 riêng.",
      "x": "Tra bảng lỗi trong sách OG03LP1 trước khi xử lý.",
      "v": 1
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Tem máy khớp sách OG03LP1",
      "Voc chuỗi lúc lạnh dưới 500 V",
      "Pin đúng cực, CB DC 225 A, cáp 70 mm²",
      "Tiếp địa đã đấu",
      "Cáp BMS đúng (nếu lithium)",
      "Máy phát và tiếp điểm khô đấu đúng (nếu có)"
     ],
     "sau_khi_bat": [
      "Bấm On/Off, máy khởi động không báo lỗi",
      "Battery Setup: loại pin, Shutdown < Low Batt < Restart",
      "Điện áp và tần số ngõ ra đúng",
      "Pin sạc từ PV ban ngày",
      "Thử khởi động tải lớn, không báo F18",
      "Thử máy phát tự khởi động (nếu có)"
     ],
     "ban_giao": [
      "Ghi công suất tải tối đa cho phép",
      "Ghi ngưỡng pin đã đặt",
      "Hướng dẫn chủ nhà tắt bật đúng thứ tự",
      "Thêm trạm lên SOLARMAN"
     ]
    },
    "src": [
     {
      "t": "Sách SUN-(7-8.8)K-OG03LP1-EU-AM2, 2026",
      "u": "https://www.deyeinverter.com/deyeinverter/2026/11/25/BManualSUN-7-88K-OG03LP1-EU-AM220261125en.pdf"
     }
    ]
   }
  },
  "missing": "Đã đối chiếu sách chính hãng cho dòng hòa lưới G05, hybrid SG04LP3, hybrid một pha SG05LP1 và độc lập OG03LP1. Dòng G03, G-LV, SG06LP1 và hybrid cao áp chưa có sách riêng: xem sách đi kèm máy."
 },
 {
  "id": "luxpower",
  "name": "LuxPower",
  "color": "#1E5AA8",
  "badge": "LX",
  "app": "Màn hình LCD trên biến tần (menu Advanced) và app LuxPowerView hoặc cổng giám sát web LuxPower qua datalogger WiFi/LAN",
  "types": {
   "hybrid": {
    "model": "LXP-LB-EU 8-10K, LXP-LB-EU 12K, GEN-LB-EU 3-6K / 7-10K (hybrid 1 pha, pin 48V)",
    "steps": [
     [
      "Xác định đúng model và mở sách của model đó. Catalogue LuxPower EU 2026 không còn liệt kê LXP-LB-EU 8/10/12K và GEN-LB-EU 7-10K; dòng đang bán là GEN2-LB-EU 3-6K. Máy cũ vẫn dùng sách cũ.",
      2
     ],
     [
      "Đọc trong datasheet: <b>điện áp DC tối đa</b>, dải MPPT, dòng tối đa mỗi MPPT và công suất DC tối đa. LXP-LB-EU 10K có 2 MPPT, công suất DC tối đa 15 kW theo trang bán hàng.",
      1
     ],
     [
      "Tính <b>Voc chuỗi ở nhiệt độ thấp nhất</b> và đảm bảo không vượt điện áp DC tối đa của biến tần.",
      0
     ],
     [
      "Kiểm tra dòng Isc từng chuỗi không vượt dòng cho phép của cổng MPPT, và tỷ lệ DC/AC theo khuyến nghị hãng (tuỳ model, xem sách).",
      0
     ],
     [
      "Pin 48V (dải 40–60 V). LXP-LB-EU 12K: dòng pin tối đa 250 A theo sách. Chọn CB DC và cáp pin theo dòng này; model khác xem sách.",
      2
     ],
     [
      "Tiếp địa vỏ biến tần trước khi đấu các cổng khác.",
      0
     ],
     [
      "Đấu nguồn lưới vào cổng GRID và tải dự phòng vào cổng EPS/Backup (nếu dùng), đúng nhãn cổng trong sách. Kiểm tra cực tính bằng đồng hồ trước khi đóng.",
      0
     ],
     [
      "Bật đúng thứ tự trong sách LXP-LB-EU 12K: pin → CB pin → PV (trên 120 V) → CB lưới/máy phát. Tắt ngược lại: lưới → tải → PV → pin.",
      2
     ],
     [
      "Với pin lithium có giao tiếp, đấu cáp truyền thông vào cổng pin dạng <b>RJ45 hỗ trợ CAN và RS485</b> (ví dụ 8-10K EU: CAN H chân 4, CAN L chân 5; tuỳ model, kiểm tra sơ đồ chân trong sách). Cáp bán kèm pin của hãng khác đôi khi sai sơ đồ chân so với firmware mới (theo diễn đàn), hãy đối chiếu.",
      1
     ],
     [
      "Trên màn hình vào biểu tượng bánh răng → Advanced → Battery type. Sách LXP-LB-EU 12K không nói tới mật khẩu cho mục này.",
      2
     ],
     [
      "Tại mục Battery, chọn <b>Battery Type → Lithium</b>. Pin Luxpower: brand số 6 (Luxpower); pin Hina: brand số 1. Pin Pytes E-Box theo hướng dẫn nhà phân phối: Lithium brand <b>Lithium_0 (Standard)</b>.",
      1
     ],
     [
      "Nếu pin lithium không nằm trong danh sách tương thích hoặc không giao tiếp được, sách cho phép chọn <b>Lead-acid</b> và nhập dung lượng Ah, rồi tự đặt giới hạn sạc/xả theo pin.",
      1
     ],
     [
      "Chạy song song (tối đa 10 máy theo sách 12K): gạt DIP điện trở cuối đường CAN sang ON chỉ ở máy đầu và máy cuối; các máy ở giữa để OFF.",
      2
     ],
     [
      "Cài datalogger WiFi/LAN và tạo tài khoản trên cổng giám sát LuxPower (app LuxPowerView) để cấu hình từ xa.",
      2
     ],
     [
      "Chế độ làm việc trong sách 12K: Self-usage, Charge-first, AC charge, Forced discharge và Feed-in limit (giới hạn xuất lưới). Giới hạn xuất lưới cần CT 1000:1 hoặc 3000:1, hoặc đồng hồ Eastron SDM630.",
      2
     ],
     [
      "Với giới hạn xuất lưới, sách hướng dẫn giám sát của hãng (bản US 12K) có tuỳ chọn <b>Charge Last</b>: PV cấp tải trước, rồi bán lưới, chỉ sạc pin khi công suất xuất lưới đạt giới hạn. Kiểm tra bản EU có tuỳ chọn tương ứng không và quy định điện lực địa phương về chống chảy ngược.",
      1
     ],
     [
      "Chạy thử: biến tần lên lưới, pin sạc/xả đúng, chuyển sang EPS khi cắt lưới, dữ liệu hiện trên web giám sát. Ghi lại mã lỗi (nếu có) và đối chiếu bảng xử lý sự cố trong sách.",
      0
     ]
    ],
    "tips": [
     "Luôn làm theo sách hướng dẫn đúng model, đúng phiên bản firmware và quy định của điện lực địa phương. Giao diện giám sát và tên mục có thể thay đổi giữa các bản.",
     "Pin lithium không giao tiếp được (sai cáp CAN/RS485 hoặc sai brand) là lỗi hay gặp. Kiểm tra cáp và lựa chọn brand trước khi chuyển sang chế độ Lead-acid.",
     "Cắt cả AC, PV và pin và chờ tụ xả điện trước khi mở nắp biến tần."
    ],
    "tables": [
     {
      "t": "Chọn pin trên LCD (Advanced → Battery)",
      "c": [
       "Pin",
       "Battery Type",
       "Brand",
       "Nguồn"
      ],
      "r": [
       [
        "Luxpower",
        "Lithium",
        "6",
        "Sách hãng"
       ],
       [
        "Hina",
        "Lithium",
        "1",
        "Sách hãng"
       ],
       [
        "Pytes E-Box",
        "Lithium",
        "Lithium_0 (Standard)",
        "Nhà phân phối"
       ],
       [
        "Không tương thích/không giao tiếp",
        "Lead-acid",
        "Nhập Ah",
        "Sách hãng"
       ]
      ]
     },
     {
      "t": "Thông số tham khảo",
      "c": [
       "Hạng mục",
       "Giá trị",
       "Ghi chú"
      ],
      "r": [
       [
        "LXP-LB-EU 10K: số MPPT",
        "2",
        "Trang bán hàng"
       ],
       [
        "LXP-LB-EU 10K: DC tối đa",
        "15 kW",
        "Trang bán hàng"
       ],
       [
        "Điện áp pin danh định",
        "48V (51.2V)",
        "Mọi model"
       ],
       [
        "Điện áp DC tối đa, dòng MPPT",
        "Tuỳ model",
        "Xem sách"
       ]
      ]
     },
     {
      "t": "GEN2-LB-EU 3-6K (catalogue EU 2026)",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "PV tối đa",
        "530 V"
       ],
       [
        "Dải MPPT",
        "150–425 V"
       ],
       [
        "Dòng mỗi MPPT",
        "18 A / 18 A"
       ],
       [
        "Điện áp pin",
        "40–60 V"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "W000",
      "m": "Mất giao tiếp với pin (battery communication fault); sách SNA/LXP ghi là cảnh báo",
      "x": "Kiểm tra cáp CAN/RS485 và sơ đồ chân, chọn đúng brand pin, kiểm tra DIP của pin/BMS; nếu pin không tương thích thì dùng Lead-acid.",
      "v": 1
     },
     {
      "c": "E001",
      "m": "Model fault 1; nguồn bên thứ ba liên hệ với cáp CAN song song sai hoặc công tắc điện trở cân bằng sai vị trí",
      "x": "Khi chạy song song kiểm tra cáp CAN và DIP (chỉ đầu và cuối chuỗi để ON); khởi động lại, liên hệ hãng nếu còn.",
      "v": 1
     },
     {
      "c": "E016",
      "m": "Lỗi relay (theo hướng dẫn không chính hãng)",
      "x": "Tắt hoàn toàn, khởi động lại; nếu còn lỗi liên hệ kỹ thuật, không tự mở máy. Tuỳ model/firmware, xem sách.",
      "v": 0
     },
     {
      "c": "E031",
      "m": "Lỗi giao tiếp nội bộ 4 (theo hướng dẫn không chính hãng)",
      "x": "Khởi động lại; nếu còn lỗi liên hệ nhà phân phối. Tuỳ model/firmware, xem sách.",
      "v": 0
     },
     {
      "c": "28",
      "m": "EPS Load High (tải EPS quá cao), báo cáo trên diễn đàn khi mất lưới ban ngày lúc tải vượt công suất PV",
      "x": "Giảm tải EPS, chia nhóm tải; tuỳ model/firmware, xem sách.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Đúng model, sách hướng dẫn và firmware; datasheet DC đã đối chiếu",
      "Voc chuỗi ở nhiệt độ thấp nhất nhỏ hơn điện áp DC tối đa; cực tính PV và pin đã đo",
      "Tiếp địa vỏ biến tần chắc chắn",
      "Cầu dao DC pin, PV và AC đúng dòng, đang ở vị trí OFF",
      "Cáp CAN/RS485 pin đúng sơ đồ chân; DIP CAN đặt đúng (song song)",
      "Đã xác nhận chuẩn lưới/giới hạn xuất lưới theo điện lực địa phương"
     ],
     "sau_khi_bat": [
      "Thứ tự bật theo sách 12K: pin → CB pin → PV → CB lưới/máy phát",
      "LCD không hiện lỗi; không có cảnh báo W000 (giao tiếp pin)",
      "Đã chọn đúng loại pin và brand trong Advanced → Battery type",
      "Điện áp PV, dòng sạc/xả và SOC hiển thị hợp lý",
      "Thử mất lưới: chuyển EPS/backup đúng, tải ổn định",
      "Datalogger lên cổng giám sát LuxPower, dữ liệu cập nhật"
     ],
     "ban_giao": [
      "Ghi model, số serial, firmware và loại/brand pin đã chọn",
      "Chụp màn hình các thông số Advanced đã cài",
      "Bàn giao tài khoản giám sát LuxPower, hướng dẫn đổi mật khẩu",
      "Hướng dẫn khách quy trình tắt/bật an toàn và nhận biết cảnh báo",
      "Lưu bảng mã lỗi và liên hệ nhà phân phối/bảo hành"
     ]
    },
    "src": [
     {
      "t": "Sách LXP-LB-EU-12K (UM-GLXP02002, 2024)",
      "u": "https://luxpowertek.com/wp-content/uploads/2024/12/LXP-LB-EU-12K-User-Manual-24.12.30.pdf"
     },
     {
      "t": "Catalogue LuxPower EU 2026.04.10",
      "u": "https://luxpowertek.com/wp-content/uploads/2026/04/LuxpowerTek-EU-Series-Inverter-Catalogue-2026.04.10.pdf"
     }
    ]
   },
   "offgrid": {
    "model": "LuxPower SNA 3000–6000 (độc lập 1 pha, pin 48V), theo sách SNA 3-6K bản 2025; SNA-EU 12K xem sách riêng",
    "steps": [
     [
      "Đối chiếu tem máy: SNA 3000/5000/6000 dùng sách SNA 3-6K. SNA-EU 12K khác thông số (PV 480 V, MPPT 120–440 V, 35 A mỗi MPPT theo catalogue 2026).",
      2
     ],
     [
      "PV: dải hoạt động 100–480 V, MPPT 120–385 V, 2 MPPT. Catalogue ghi PV tối đa 500 V, nên Voc lúc lạnh nhất phải dưới mức này.",
      2
     ],
     [
      "Chỗ lắp: chừa 200 mm hai bên, 500 mm phía trên và dưới; nhiệt độ làm việc 0–55 °C.",
      2
     ],
     [
      "Pin: lithium 46,4–60 V, chì-axit 38,4–60 V. CB pin: SNA5000 150 A, SNA6000 200 A.",
      2
     ],
     [
      "Tiếp địa vỏ máy; dây PE 4 mm².",
      2
     ],
     [
      "Đấu pin cực + trước rồi cực −. Đấu AC: PE trước, rồi L, rồi N; CB AC 50 A, cáp AC 6 mm².",
      2
     ],
     [
      "Cáp BMS cổng pin: chân 1 RS485-B, chân 2 RS485-A, chân 4 CANH, chân 5 CANL.",
      2
     ],
     [
      "Bật máy: công tắc nguồn chính POWER, rồi công tắc EPS OUTPUT.",
      2
     ],
     [
      "Cài đặt trên màn hình: giữ nút Enter 2 giây để vào menu. Sách không ghi mật khẩu.",
      2
     ],
     [
      "Chọn hãng pin lithium: 0 Standard, 1 Hina, 2 Pylon, 6 Luxpower. Mặc định lithium: cảnh báo SOC 20%, ngắt xả 15%.",
      2
     ],
     [
      "Pin chì-axit, mặc định trong sách: sạc hấp thụ 56,4 V, sạc nổi 54,0 V, ngắt xả 42 V. Chỉnh theo hãng pin.",
      2
     ],
     [
      "Pin lithium không tương thích: nhà phân phối khuyên khai báo như pin chì-axit và tự đặt giới hạn theo hãng pin.",
      1
     ],
     [
      "Ngõ ra 230 V/50 Hz. Dải nhận điện AC: UPS 170–280 V hoặc APL 90–280 V (APL dùng khi máy phát hoặc lưới yếu).",
      2
     ],
     [
      "Sạc từ AC theo giờ, điện áp hoặc SOC. Cổng GEN chọn được máy phát, Smart Load hoặc AC couple; máy phát nên lớn hơn ít nhất 1,5 lần công suất ngõ ra.",
      2
     ],
     [
      "Chạy song song tối đa 16 máy theo sách; làm đúng quy trình đấu cáp và cài đặt song song.",
      2
     ],
     [
      "Đóng tải từng nhóm; kiểm tra điện áp ngõ ra, sạc PV và chuyển sang máy phát. Kết nối datalogger lên cổng giám sát LuxPower ghi trong sách.",
      1
     ]
    ],
    "tips": [
     "Làm theo sách hướng dẫn đúng model SNA và các quy định an toàn điện của địa phương. Tên menu LCD và thông số khác nhau giữa SNA 3-6K và SNA 12K.",
     "Không đấu ngược cực pin, không để tải khởi động lớn (động cơ, máy nén) vượt khả năng quá tải của máy."
    ],
    "tables": [
     {
      "t": "SNA 3-6K (theo sách hãng 2025)",
      "c": [
       "Thông số",
       "Giá trị"
      ],
      "r": [
       [
        "PV hoạt động / MPPT",
        "100–480 V / 120–385 V"
       ],
       [
        "Số MPPT",
        "2"
       ],
       [
        "Pin lithium / chì-axit",
        "46,4–60 V / 38,4–60 V"
       ],
       [
        "CB pin",
        "150 A (5000), 200 A (6000)"
       ],
       [
        "CB AC / cáp AC / PE",
        "50 A / 6 mm² / 4 mm²"
       ],
       [
        "Ngõ ra",
        "230 V / 50 Hz"
       ],
       [
        "Dải nhận AC",
        "UPS 170–280 V, APL 90–280 V"
       ],
       [
        "Chì-axit mặc định",
        "56,4 V / 54,0 V / ngắt 42 V"
       ],
       [
        "Lithium mặc định",
        "cảnh báo 20%, ngắt 15%"
       ],
       [
        "Song song",
        "tối đa 16 máy"
       ],
       [
        "Nhiệt độ làm việc",
        "0–55 °C"
       ]
      ]
     }
    ],
    "errors": [
     {
      "c": "W000",
      "m": "Mất giao tiếp với pin (battery communication fault); sách SNA/LXP ghi là cảnh báo",
      "x": "Kiểm tra cáp CAN/RS485 và sơ đồ chân, chọn đúng brand pin, kiểm tra DIP của pin/BMS; nếu pin không tương thích thì dùng Lead-acid.",
      "v": 1
     },
     {
      "c": "E008",
      "m": "Lỗi giao tiếp CAN khi chạy song song (theo sách SNA).",
      "x": "Kiểm tra cáp song song và DIP điện trở cuối đường CAN.",
      "v": 2
     },
     {
      "c": "E001",
      "m": "Model fault 1; nguồn bên thứ ba liên hệ với cáp CAN song song sai hoặc công tắc điện trở cân bằng sai vị trí",
      "x": "Khi chạy song song kiểm tra cáp CAN và DIP (chỉ đầu và cuối chuỗi để ON); khởi động lại, liên hệ hãng nếu còn.",
      "v": 1
     },
     {
      "c": "E016",
      "m": "Lỗi relay (theo hướng dẫn không chính hãng)",
      "x": "Tắt hoàn toàn, khởi động lại; nếu còn lỗi liên hệ kỹ thuật, không tự mở máy. Tuỳ model/firmware, xem sách.",
      "v": 0
     },
     {
      "c": "E031",
      "m": "Lỗi giao tiếp nội bộ 4 (theo hướng dẫn không chính hãng)",
      "x": "Khởi động lại; nếu còn lỗi liên hệ nhà phân phối. Tuỳ model/firmware, xem sách.",
      "v": 0
     },
     {
      "c": "28",
      "m": "EPS Load High (tải EPS quá cao), báo cáo trên diễn đàn khi mất lưới ban ngày lúc tải vượt công suất PV",
      "x": "Giảm tải EPS, chia nhóm tải; tuỳ model/firmware, xem sách.",
      "v": 0
     }
    ],
    "check": {
     "truoc_khi_bat": [
      "Đúng model, sách hướng dẫn và firmware; datasheet DC đã đối chiếu",
      "Voc chuỗi ở nhiệt độ thấp nhất nhỏ hơn điện áp DC tối đa; cực tính PV và pin đã đo",
      "Tiếp địa vỏ biến tần chắc chắn",
      "Cầu dao DC pin, PV và AC đúng dòng, đang ở vị trí OFF",
      "Cáp CAN/RS485 pin đúng sơ đồ chân; DIP CAN đặt đúng (song song)",
      "Đã kiểm tra cổng và điều khiển máy phát (nếu dùng)"
     ],
     "sau_khi_bat": [
      "Bật công tắc POWER rồi EPS OUTPUT",
      "LCD không hiện lỗi; không có cảnh báo W000 (giao tiếp pin)",
      "Đã chọn đúng loại pin và brand trong Advanced → Battery",
      "Điện áp PV, dòng sạc/xả và SOC hiển thị hợp lý",
      "Thử mất lưới: chuyển EPS/backup đúng, tải ổn định",
      "Datalogger lên cổng giám sát LuxPower, dữ liệu cập nhật"
     ],
     "ban_giao": [
      "Ghi model, số serial, firmware và loại/brand pin đã chọn",
      "Chụp màn hình các thông số Advanced đã cài",
      "Bàn giao tài khoản giám sát LuxPower, hướng dẫn đổi mật khẩu",
      "Hướng dẫn khách quy trình tắt/bật an toàn và nhận biết cảnh báo",
      "Lưu bảng mã lỗi và liên hệ nhà phân phối/bảo hành"
     ]
    },
    "src": [
     {
      "t": "Sách SNA 3-6K (UM-SNA01001E03, 2025)",
      "u": "https://luxpowertek.com/wp-content/uploads/2025/10/SNA-3-6K-User-Manual-25.10.22.pdf"
     },
     {
      "t": "Catalogue LuxPower EU 2026.04.10",
      "u": "https://luxpowertek.com/wp-content/uploads/2026/04/LuxpowerTek-EU-Series-Inverter-Catalogue-2026.04.10.pdf"
     }
    ]
   }
  },
  "missing": "Đã đối chiếu sách LXP-LB-EU 12K, SNA 3-6K và catalogue EU 2026. Sách 12K trên trang hãng có chỗ in lẫn bản 240 V của Mỹ, nên kiểm tra số trên tem máy. LuxPower chưa có dòng hòa lưới thuần. Bảng mã lỗi E/W trong sách chưa ghi rõ nghĩa từng mã (trừ E008)."
 },
 {
  "id": "sernergy",
  "name": "Senergy",
  "color": "#2E7D32",
  "badge": "SE",
  "app": "Hãng: Shenzhen Senergy Technology (www.senergytec.com) · Cài đặt bằng app SE Touch (theo sách dòng TL); dòng hybrid D3P giám sát qua Bluetooth và app, WiFi/LAN tuỳ chọn",
  "types": {
   "grid": {
    "model": "Senergy SE 5K–15K TL (hòa lưới 3 pha, không biến áp)",
    "steps": [
     [
      "Lắp trong nhà hoặc ngoài trời nhưng <b>tránh nắng trực tiếp</b>, mưa, nên có mái che. Nhiệt độ môi trường dưới 50°C, thông gió tốt; gắn <b>thẳng đứng</b>, không để vật đè lên tản nhiệt.",
      1
     ],
     [
      "Không lắp trên vật liệu dễ cháy, gần kho chất dễ cháy nổ hoặc trên tường thạch cao.",
      1
     ],
     [
      "Đấu theo thứ tự các mục trong sách: <b>tiếp địa PE</b>, cáp AC, chuỗi PV, rồi cáp truyền thông.",
      1
     ],
     [
      "Ngõ DC chỉ để nối chuỗi tấm pin, không nối nguồn DC khác; không nối một dàn pin song song vào nhiều biến tần.",
      1
     ],
     [
      "Máy không có biến áp: nếu tấm pin cần nối đất cực dương hoặc cực âm (một số tấm màng mỏng) thì phải thêm biến áp cách ly.",
      1
     ],
     [
      "Đo điện áp từng chuỗi trước khi đấu, bảo đảm nằm trong giới hạn của đúng model (bảng thông số trong sách).",
      1
     ],
     [
      "Cài thông số lưới và vận hành bằng app <b>SE Touch</b> theo sách.",
      1
     ],
     [
      "Thứ tự bật, tắt AC và DC: chưa đọc được trong bản sách tìm thấy, làm theo sách đi kèm máy.",
      0
     ],
     [
      "Sau khi tắt máy, <b>chờ 10 phút</b> cho tụ xả hết rồi mới bảo trì. Khi máy chạy chỉ được chạm vào công tắc DC vì vỏ máy rất nóng.",
      1
     ]
    ],
    "tips": [
     "Nguồn: sách hướng dẫn Senergy SE 5K–15K TL (bản sao trên manuals.online). Bản tìm thấy thiếu phần thông số kỹ thuật và bảng lỗi; cần sách đi kèm máy để bổ sung."
    ]
   },
   "hybrid": {
    "model": "Senergy SE 5/6/8/10KHB-D3P (hybrid 3 pha, pin cao áp)",
    "steps": [
     [
      "Đối chiếu tem máy với datasheet: PV tối đa <b>1000 V</b>, MPPT <b>160–950 V</b>, khởi động 150 V, 2 MPPT.",
      1
     ],
     [
      "Lưới 3 pha 380/400/415 V, đấu 3 dây pha + N + PE.",
      1
     ],
     [
      "Cổng dự phòng (backup/EPS) chỉ bằng khoảng một nửa công suất máy: 2,5 / 3 / 4 / 5 kW cho máy 5 / 6 / 8 / 10 kW; thời gian chuyển dưới 10 ms (điển hình). Chọn tải dự phòng theo con số này.",
      1
     ],
     [
      "Pin: lithium-ion hoặc chì-axit, dòng sạc/xả tối đa 50 A. Dải điện áp pin ghi không rõ trong datasheet (120–600 V hoặc 250–600 V), xem tem máy trước khi chọn pin.",
      0
     ],
     [
      "Các bước đấu pin, cổng backup, thứ tự bật nguồn: chưa có sách chính hãng đọc được, làm theo sách đi kèm máy.",
      0
     ]
    ],
    "tables": [
     {
      "t": "Thông số chính SE 5–10KHB-D3P (datasheet hãng)",
      "c": [
       "Mục",
       "Giá trị"
      ],
      "r": [
       [
        "PV tối đa",
        "1000 V"
       ],
       [
        "Dải MPPT",
        "160–950 V"
       ],
       [
        "Số MPPT",
        "2"
       ],
       [
        "Công suất AC",
        "5 / 6 / 8 / 10 kW"
       ],
       [
        "Công suất backup",
        "2,5 / 3 / 4 / 5 kW"
       ],
       [
        "Chuyển backup",
        "dưới 10 ms"
       ],
       [
        "Cấp bảo vệ",
        "IP65"
       ]
      ]
     }
    ],
    "tips": [
     "Nguồn: datasheet Senergy 3 phase SE 5/6/8/10KHB-D3P (bản lưu trên cdn.enf.com.cn). Datasheet không thay được sách hướng dẫn lắp đặt."
    ]
   }
  },
  "missing": "Trang của hãng Senergy không cho đọc tự động; chỉ tìm thấy bản sao sách trên trang thứ ba nên không dùng để đối chiếu. Gửi ảnh tem máy hoặc sách đi kèm máy để bổ sung."
 },
 {
  "id": "powermaster",
  "name": "PowerMaster",
  "color": "#6A1B9A",
  "badge": "PM",
  "app": "",
  "types": {},
  "missing": "Chưa xác định được hãng sản xuất máy PowerMaster đang dùng (tên PowerMaster được nhiều hãng nhỏ dùng, có thể là máy đổi nhãn). Cần ảnh tem máy ghi model và nhà sản xuất để tìm đúng sách."
 }
];
