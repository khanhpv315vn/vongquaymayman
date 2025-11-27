/* --- KHAI BÁO CỐ ĐỊNH --- */
const CONFIG_KEY = 'maiPhuongWheelConfig_v1';
const segmentList = document.getElementById('segmentList');
const addPrizeBtn = document.getElementById('addPrizeBtn');
const saveConfigBtn = document.getElementById('saveConfigBtn');
const resetConfigBtn = document.getElementById('resetConfigBtn');
const exportConfigBtn = document.getElementById('exportConfigBtn');
const importConfigBtn = document.getElementById('importConfigBtn'); 

/* === BIẾN MỚI CHO BẢNG CHỌN MÀU === */
const colorSwatchPicker = document.getElementById('colorSwatchPicker');
let currentSegmentColorField = null; // Lưu trữ ô input màu đang được chọn
const defaultTextColor = '#000000'; // Mặc định màu chữ là đen

/* --- CẤU HÌNH MẶC ĐỊNH (DEFAULT CONFIG) --- */
const DEFAULT_CONFIG = {
    "title": "VÒNG QUAY MAY MẮN",
    "wheelStyle": "default",
    "fontStyle": "utm_avo",
    "mainTitleColor": "#c0392b",
    "segments": [
        // THÊM THUỘC TÍNH 'textColor'
        {"label": "Mất Lượt", "color": "#e74c3c", "textColor": "#ffffff", "weight": 5, "sound": "matluotSound", "alert": "Bạn bị mất lượt. Chúc may mắn lần sau!"},
        {"label": "Thêm Lượt", "color": "#2ecc71", "textColor": "#ffffff", "weight": 10, "sound": "them1luotSound", "alert": "Xin chúc mừng! Bạn được thêm 1 lượt quay."},
        {"label": "Voucher 50K", "color": "#f1c40f", "textColor": "#000000", "weight": 15, "sound": "voucherSound", "alert": "Chúc mừng bạn trúng Voucher 50.000 VNĐ."},
        {"label": "1 Tràng Vỗ Tay", "color": "#3498db", "textColor": "#ffffff", "weight": 70, "sound": "votaySound", "alert": "Bạn trúng: Một tràng vỗ tay!"}
    ]
};

/* === 1. HÀM CHUNG & HELPER === */

function loadConfig() {
    const savedConfig = localStorage.getItem(CONFIG_KEY);
    if (savedConfig) {
        try {
            return JSON.parse(savedConfig);
        } catch (e) {
            console.error("Lỗi parse cấu hình từ LocalStorage. Dùng cấu hình mặc định.", e);
            return DEFAULT_CONFIG;
        }
    }
    return DEFAULT_CONFIG;
}

function getConfigFromInputs() {
    const segments = [];
    const segmentDivs = segmentList.querySelectorAll('.segment-item');
    
    segmentDivs.forEach(div => {
        segments.push({
            label: div.querySelector('.segment-label').value, 
            color: div.querySelector('.segment-color-input').value, // Lấy từ input ẩn
            textColor: div.querySelector('.segment-text-color-input').value, // Lấy từ input ẩn màu chữ
            weight: parseInt(div.querySelector('.segment-weight').value) || 0,
            sound: div.querySelector('.segment-sound').value,
            alert: div.querySelector('.segment-alert').value
        });
    });

    return {
        title: document.getElementById('mainTitleInput').value,
        wheelStyle: document.getElementById('wheelStyleSelect').value,
        fontStyle: document.getElementById('fontStyleSelect').value,
        mainTitleColor: document.getElementById('mainTitleColor').value,
        segments: segments
    };
}

/**
 * Cập nhật nội dung JSON vào ô LẤY MÃ CẤU HÌNH
 */
function updateExportConfigOutput() {
    const currentConfig = getConfigFromInputs();
    // Loại bỏ thuộc tính sound và alert khi export
    const exportSegments = currentConfig.segments.map(({ label, color, textColor, weight }) => ({ label, color, textColor, weight }));
    const configForExport = { ...currentConfig, segments: exportSegments };

    const configString = JSON.stringify(configForExport, null, 4); 
    document.getElementById('configOutput').value = configString;
}

/* === 2. HÀM XUẤT/NHẬP CẤU HÌNH (EXPORT/IMPORT) === */

// Export: Lấy cấu hình hiện tại và in ra textarea
exportConfigBtn.addEventListener('click', () => {
    updateExportConfigOutput(); // Gọi hàm cập nhật
    alert("Đã lấy mã cấu hình thành công! Hãy copy toàn bộ nội dung trong ô.");
});


// Import: Dán cấu hình vào và lưu vào LocalStorage
importConfigBtn.addEventListener('click', () => {
    const configString = document.getElementById('configInput').value.trim();
    if (!configString) {
        alert("Vui lòng dán mã cấu hình (JSON) vào ô trống trước khi bấm Nhập.");
        return;
    }

    try {
        const importedConfig = JSON.parse(configString);
        
        if (!importedConfig.title || !Array.isArray(importedConfig.segments)) {
            throw new Error("Cấu hình không hợp lệ. Vui lòng kiểm tra lại mã JSON.");
        }
        
        const finalConfig = {
             ...importedConfig,
             segments: importedConfig.segments.map(s => ({
                ...s,
                sound: s.sound || 'applauseSound',
                alert: s.alert || `Chúc mừng bạn trúng: ${s.label}`
            }))
        };


        localStorage.setItem(CONFIG_KEY, JSON.stringify(finalConfig));
        
        renderAdmin(finalConfig); 
        updateExportConfigOutput(); // Cập nhật luôn ô Export sau khi Import

        alert("NHẬP CẤU HÌNH THÀNH CÔNG! Đã áp dụng cấu hình này vào LocalStorage của bạn. Quay lại trang Vòng Quay (index.html) và Refresh (F5) để kiểm tra.");
        
    } catch(e) {
        alert(`LỖI NHẬP CẤU HÌNH: Mã bạn dán không phải là định dạng JSON hợp lệ. Chi tiết: ${e.message}`);
        console.error("Lỗi nhập cấu hình:", e);
    }
});


/* === 3. HÀM XỬ LÝ GIAO DIỆN ADMIN (SỬA GIẢI THƯỞNG) === */

/**
 * Cập nhật lại số thứ tự (STT) sau khi thêm, xóa hoặc kéo thả.
 */
function updateSegmentNumbers() {
    const segmentDivs = segmentList.querySelectorAll('.segment-item');
    segmentDivs.forEach((div, index) => {
        div.querySelector('.segment-number').textContent = index + 1;
        // KHÔNG CẦN THÊM draggable TẠI ĐÂY NỮA, vì ta chỉ muốn kéo khi nắm handle
    });
}

// Hàm tạo giao diện cho từng giải thưởng (segment)
function createSegmentInput(segment, index) {
    const div = document.createElement('div');
    div.className = 'segment-item admin-row'; 
    div.dataset.index = index; 
    
    const labelValue = segment.label || '';
    const alertValue = segment.alert || ''; 
    const segColor = segment.color || '#cccccc';
    const segTextColor = segment.textColor || defaultTextColor; 

    // Logic tính màu chữ trên hộp Aa
    const getTextColorForDisplay = (bgColor) => {
        const darkColors = ['#000000', '#980000', '#660000', '#85200c', '#351c75', '#20124d', '#1c4587'];
        return darkColors.includes(bgColor) ? '#ffffff' : '#000000';
    };

    // Tạo các phần tử con theo cấu trúc Grid mới
    div.innerHTML = `
        <span class="drag-handle" draggable="true">☰</span> <span class="segment-number">${index + 1}</span>
        <input type="text" class="segment-label" value="${labelValue}" placeholder="Tên Giải Thưởng">
        
        <div>
            <div class="color-box segment-color-box" style="background-color: ${segColor};"></div>
            <input type="hidden" class="segment-color-input" value="${segColor}">
        </div>
        
        <div>
            <div class="text-color-box segment-text-color-box" style="background-color: ${segTextColor}; color: ${getTextColorForDisplay(segTextColor)};">Aa</div>
            <input type="hidden" class="segment-text-color-input" value="${segTextColor}">
        </div>

        <input type="number" class="segment-weight" value="${segment.weight || 0}" min="0">
        <select class="segment-sound">
            <option value="applauseSound">Vỗ Tay Chung</option>
            <option value="them1luotSound">Thêm Lượt</option>
            <option value="matluotSound">Mất Lượt</option>
            <option value="votaySound">1 Tràng Vỗ Tay</option>
            <option value="voucherSound">Voucher</option>
        </select>
        <textarea class="segment-alert" placeholder="Nội dung popup">${alertValue}</textarea>
        <button class="remove-segment-btn" data-index="${index}">Xóa</button>
    `;

    // Chọn đúng giá trị cho select box (Sound)
    const selectElement = div.querySelector('.segment-sound');
    if (segment.sound) {
        if ([...selectElement.options].some(option => option.value === segment.sound)) {
            selectElement.value = segment.sound;
        }
    }
    
    // Thêm sự kiện cho ô chọn màu (Màu Nền)
    div.querySelector('.segment-color-box').addEventListener('click', (e) => {
        e.stopPropagation();
        currentSegmentColorField = div.querySelector('.segment-color-input');
        showColorPicker(e.target);
    });
    
    // Thêm sự kiện cho ô chọn màu (Màu Chữ)
    div.querySelector('.segment-text-color-box').addEventListener('click', (e) => {
        e.stopPropagation();
        currentSegmentColorField = div.querySelector('.segment-text-color-input');
        showColorPicker(e.target);
    });

    // Thêm sự kiện xóa
    div.querySelector('.remove-segment-btn').addEventListener('click', (e) => {
        e.target.closest('.segment-item').remove();
        updateSegmentNumbers(); 
        updateExportConfigOutput(); // Cập nhật Export
    });

    return div;
}

function renderAdmin(config) {
    // 1. Cài đặt Chung
    document.getElementById('mainTitleInput').value = config.title;
    
    // 2. Cài đặt Giao Diện
    document.getElementById('wheelStyleSelect').value = config.wheelStyle;
    document.getElementById('fontStyleSelect').value = config.fontStyle;
    document.getElementById('mainTitleColor').value = config.mainTitleColor;

    // 3. Cài đặt Giải Thưởng
    segmentList.innerHTML = ''; 
    (config.segments || []).forEach((segment, index) => {
        segmentList.appendChild(createSegmentInput(segment, index));
    });
    
    updateSegmentNumbers();
    // Tự động cập nhật ô Export khi khởi tạo
    updateExportConfigOutput(); 
    document.getElementById('configInput').value = ''; 
    
    // THÊM: Khởi tạo chức năng kéo thả
    initDragAndDrop();
}

/* === 4. HÀM LƯU & RESET CẤU HÌNH === */

saveConfigBtn.addEventListener('click', () => {
    const newConfig = getConfigFromInputs();
    const configString = JSON.stringify(newConfig);
    localStorage.setItem(CONFIG_KEY, configString);
    
    // Cập nhật ô Export sau khi lưu
    updateExportConfigOutput(); 

    alert('Đã LƯU cấu hình mới thành công! Và đã CẬP NHẬT mã cấu hình Export.');
});

resetConfigBtn.addEventListener('click', () => {
    if (confirm("Bạn có chắc chắn muốn RESET về cấu hình mặc định không? Tất cả thay đổi hiện tại sẽ bị mất!")) {
        localStorage.removeItem(CONFIG_KEY); 
        renderAdmin(DEFAULT_CONFIG); 
        alert("Đã RESET về cấu hình mặc định! Refresh (F5) trang Vòng Quay để kiểm tra.");
    }
});

addPrizeBtn.addEventListener('click', () => {
    const newSegment = {
        label: 'Giải Thưởng Mới', 
        color: '#aaaaaa', 
        textColor: defaultTextColor, 
        weight: 10, 
        sound: 'applauseSound', 
        alert: 'Chúc mừng bạn trúng giải thưởng mới!'
    };
    const index = segmentList.children.length;
    segmentList.appendChild(createSegmentInput(newSegment, index));
    updateSegmentNumbers(); 
    
    // Cập nhật ô Export sau khi thêm giải
    updateExportConfigOutput(); 
});


/* === 5. LOGIC BẢNG CHỌN MÀU (COLOR SWATCH PICKER) === */
const COLOR_PALETTE = [
    '#000000', '#434a54', '#666666', '#999999', '#cccccc', '#d9d9d9', '#eeeeee', '#ffffff', 
    '#980000', '#ff0000', '#ff9900', '#ffff00', '#00ff00', '#00ffff', '#4a86e8', '#9900ff', '#ff00ff', '#f39fbc', 
    '#e6b8af', '#f4cccc', '#fce5cd', '#fff2cc', '#d9ead3', '#d0e0e3', '#c9daf8', '#e8d2eb', '#f6e4eb', '#fae2ce', 
    '#cc0000', '#e06666', '#f6b26b', '#ffd966', '#93c47d', '#76a5af', '#799fdd', '#a64d79', '#c27ba0', '#e3a985', 
    '#a61c00', '#cc3333', '#e69138', '#f1c40f', '#6aa84f', '#45818e', '#3c78d8', '#674ea7', '#9900ff', '#d83a75', 
    '#85200c', '#a61c00', '#b45f06', '#bf9000', '#38761d', '#134f5c', '#1155cc', '#351c75', '#741b47', '#980000', 
    '#660000', '#85200c', '#783f04', '#7f6000', '#274e13', '#0c343d', '#1c4587', '#20124d', '#4c1130', '#6aa84f'  
];

function initColorPicker() {
    colorSwatchPicker.innerHTML = '';
    
    const header = document.createElement('div');
    header.style.cssText = 'width: 100%; font-weight: bold; margin-bottom: 5px; border-bottom: 1px solid #eee; padding-bottom: 5px; color: #434a54;';
    header.textContent = 'CHUẨN';
    colorSwatchPicker.appendChild(header);

    COLOR_PALETTE.forEach(color => {
        const swatch = document.createElement('div');
        swatch.className = 'swatch';
        swatch.style.backgroundColor = color;
        swatch.dataset.color = color;
        
        swatch.addEventListener('click', (e) => {
            e.stopPropagation();
            if (currentSegmentColorField) {
                const newColor = e.target.dataset.color;
                currentSegmentColorField.value = newColor;
                
                const displayBox = currentSegmentColorField.closest('div').querySelector('.color-box, .text-color-box');
                if (displayBox.classList.contains('segment-text-color-box')) {
                    displayBox.style.backgroundColor = newColor;
                    
                    const getTextColorForDisplay = (bgColor) => {
                        const darkColors = ['#000000', '#980000', '#660000', '#85200c', '#351c75', '#20124d', '#1c4587'];
                        return darkColors.includes(bgColor) ? '#ffffff' : '#000000';
                    };
                    displayBox.style.color = getTextColorForDisplay(newColor);
                    
                } else {
                    displayBox.style.backgroundColor = newColor;
                }
            }
            colorSwatchPicker.style.display = 'none';
            
            // Cập nhật lại ô Export sau khi chọn màu
            updateExportConfigOutput(); 
        });
        colorSwatchPicker.appendChild(swatch);
    });
    
    // Thêm sự kiện ẩn bảng màu khi click ra ngoài
    document.addEventListener('click', (e) => {
        if (colorSwatchPicker.style.display === 'flex' && 
            !colorSwatchPicker.contains(e.target) && 
            !e.target.classList.contains('color-box') && 
            !e.target.classList.contains('text-color-box')) 
        {
            colorSwatchPicker.style.display = 'none';
        }
    });
}

function showColorPicker(targetElement) {
    if (colorSwatchPicker.style.display === 'flex') {
        colorSwatchPicker.style.display = 'none';
        return;
    }

    const rect = targetElement.getBoundingClientRect();
    colorSwatchPicker.style.top = `${rect.bottom + window.scrollY}px`;
    colorSwatchPicker.style.right = `${window.innerWidth - rect.right}px`; 
    colorSwatchPicker.style.left = 'auto'; 
    
    colorSwatchPicker.style.display = 'flex';
}


/* === 6. LOGIC KÉO THẢ (DRAG AND DROP) MỚI: CHỈ KÉO KHI NẮM HANDLE === */
let draggedItem = null; // Item đang được kéo

function initDragAndDrop() {
    // Lắng nghe sự kiện kéo thả trên chính segmentList
    segmentList.addEventListener('dragstart', (e) => {
        // Chỉ cho phép kéo khi bắt đầu từ .drag-handle
        if (!e.target.classList.contains('drag-handle')) {
            e.preventDefault();
            return;
        }

        // Tìm phần tử cha là .segment-item
        const item = e.target.closest('.segment-item');
        if (item) {
            draggedItem = item;
            e.dataTransfer.effectAllowed = 'move';
            // Dùng setTimeout để đảm bảo class được thêm sau khi kéo bắt đầu
            setTimeout(() => {
                item.classList.add('dragging');
            }, 0); 
        }
    });

    // Sự kiện kết thúc kéo (trên segmentList)
    segmentList.addEventListener('dragend', () => {
        const items = segmentList.querySelectorAll('.segment-item');
        items.forEach(item => {
            item.classList.remove('dragging', 'drag-above', 'drag-below');
        });
        draggedItem = null;
        updateSegmentNumbers();
        updateExportConfigOutput();
    });

    // Lắng nghe các sự kiện thả trên segmentList
    segmentList.addEventListener('dragover', (e) => {
        e.preventDefault(); // Cho phép thả
        if (!draggedItem) return;

        const target = e.target.closest('.segment-item');
        if (target && target !== draggedItem) {
            // Xóa hiệu ứng trên tất cả các mục khác
            segmentList.querySelectorAll('.segment-item').forEach(item => {
                item.classList.remove('drag-above', 'drag-below');
            });
            
            const bounding = target.getBoundingClientRect();
            // Xác định thả trên hay thả dưới
            const offset = bounding.y + (bounding.height / 2);
            
            if (e.clientY < offset) {
                target.classList.add('drag-above');
            } else {
                target.classList.add('drag-below');
            }
        }
    });

    // Sự kiện thả (Drop)
    segmentList.addEventListener('drop', (e) => {
        e.preventDefault();
        if (!draggedItem) return;

        const dropTarget = e.target.closest('.segment-item');
        if (dropTarget && dropTarget !== draggedItem) {
            if (dropTarget.classList.contains('drag-above')) {
                // Thả trước dropTarget
                segmentList.insertBefore(draggedItem, dropTarget);
            } else if (dropTarget.classList.contains('drag-below')) {
                // Thả sau dropTarget
                segmentList.insertBefore(draggedItem, dropTarget.nextSibling);
            }
        }
        // Các lớp dragging/drag-above/drag-below sẽ được dọn dẹp trong sự kiện dragend
    });
}
/* === KẾT THÚC LOGIC KÉO THẢ MỚI === */


/* === 7. KHỞI CHẠY LẦN ĐẦU === */
document.addEventListener('DOMContentLoaded', () => {
    initColorPicker(); 
    const initialConfig = loadConfig();
    renderAdmin(initialConfig);
});