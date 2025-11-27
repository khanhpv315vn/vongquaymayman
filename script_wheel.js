/* --- KHAI BÁO BIẾN --- */
const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinButton = document.getElementById('spinButton');
const mainTitle = document.getElementById('mainTitle');
const mainBody = document.getElementById('mainBody'); /* LẤY BODY */
const CONFIG_KEY = 'maiPhuongWheelConfig_v1'; 

/* === BIẾN MỚI CHO POPUP VÀ HIỆU ỨNG === */
const alertOverlay = document.getElementById('alertOverlay');
const customAlert = document.getElementById('customAlert');
const alertMessage = document.getElementById('alertMessage');
const alertCloseBtn = document.getElementById('alertCloseBtn');
const applauseSound = document.getElementById('applauseSound'); // Âm thanh mặc định

/* === ÂM THANH GIẢI THƯỞNG === */
const them1luotSound = document.getElementById('them1luotSound');
const matluotSound = document.getElementById('matluotSound');
const votaySound = document.getElementById('votaySound');
const voucherSound = document.getElementById('voucherSound');

/* === NHẠC NỀN & NÚT === */
const nhacnenSound = document.getElementById('nhacnenSound');
const playPauseBtn = document.getElementById('playPauseBtn');
const muteBtn = document.getElementById('muteBtn');

/* === ÂM THANH VÒNG QUAY === */
const spinningSound = document.getElementById('spinningSound'); 


let segments = [];
let totalWeight = 0;
let numSegments = 0;
let arcSize = 0;
let isSpinning = false;
let currentRotation = 0;

/* === SỬA LẠI: BIẾN THEO DÕI NHẠC === */
let userWantsMusic = false; // Trạng thái "ý muốn" của người dùng
/* === HẾT SỬA LẠI === */


/* --- CẤU HÌNH MẶC ĐỊNH (*** ĐÂY LÀ BẢN XỊN CỦA ÔNG ***) --- */
const DEFAULT_CONFIG = {"title":"VÒNG QUAY MAY MẮN","wheelStyle":"default","fontStyle":"utm_avo","mainTitleColor":"#ff0000","segments":[{"label":"Thêm 1 lượt","weight":25,"color":"#1c4587","textColor":"#ffffff"},{"label":"1 tràng vỗ tay","weight":25,"color":"#3c78d8","textColor":"#ffffff"},{"label":"Đồng hồ MP","weight":10,"color":"#6d9eeb","textColor":"#ffffff"},{"label":"Chuột không dây","weight":5,"color":"#a4c2f4","textColor":"#ffffff"},{"label":"Chuột có dây","weight":10,"color":"#f4cccc","textColor":"#ffffff"},{"label":"Balo dây rút","weight":5,"color":"#ea9999","textColor":"#ffffff"},{"label":"Áo thun","weight":5,"color":"#e06666","textColor":"#ffffff"},{"label":"Voucher 200K","weight":2,"color":"#cc0000","textColor":"#ffffff"},{"label":"Máy chiếu J2","weight":0,"color":"#ff0000","textColor":"#ffffff"},{"label":"Túi đeo chéo","weight":1,"color":"#f4cccc","textColor":"#ffffff"},{"label":"Voucher 100K","weight":3,"color":"#f4cccc","textColor":"#ffffff"},{"label":"Voucher 50K","weight":10,"color":"#ea9999","textColor":"#ffffff"}]};
/* --- HẾT CẤU HÌNH MẶC ĐỊNH XỊN --- */


/* === HÀM MỚI: HIỆU ỨNG PHÁO HOA 3 GIÂY === */
function runConfetti() {
    // ... (Code y chang cũ, tui giấu đi cho gọn) ...
    const duration = 3 * 1000; 
    const end = Date.now() + duration;

    (function frame() {
        confetti({
            particleCount: 2,
            angle: 60,
            spread: 55,
            origin: { x: 0 }, 
        });
        confetti({
            particleCount: 2,
            angle: 120,
            spread: 55,
            origin: { x: 1 }, 
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
}

/* === HÀM MỚI: HIỂN THỊ POPUP XỊN (ĐÃ SỬA: XÓA ÂM THANH) === */
function showCustomAlert(message) {
    alertMessage.textContent = message; 
    alertOverlay.style.display = 'block';
    customAlert.style.display = 'block';
    runConfetti();
}

/* === HÀM MỚI: ẨN POPUP (ĐÃ SỬA: LOGIC CHUẨN) === */
function hideCustomAlert() {
    alertOverlay.style.display = 'none';
    customAlert.style.display = 'none';
    
    /* === SỬA LẠI: TRẢ ÂM LƯỢNG VÀ PHÁT TIẾP NHẠC NỀN === */
    // Chỉ chạy nếu người dùng muốn nghe nhạc (userWantsMusic)
    if (nhacnenSound && userWantsMusic) { 
        nhacnenSound.volume = 1.0; // Trả lại 100%
        nhacnenSound.play().catch(e => console.log("Lỗi phát lại nhạc:", e));
    }
    /* === HẾT SỬA LẠI === */
}


/* --- CÁC HÀM CỦA VÒNG QUAY (NÂNG CẤP) --- */

/* 1. Tải cấu hình (Quan trọng) */
function loadConfig() {
    const savedConfig = localStorage.getItem(CONFIG_KEY);
    let config = DEFAULT_CONFIG; 

    if (savedConfig) {
        try {
            config = JSON.parse(savedConfig) || DEFAULT_CONFIG;
        } catch(e) {
            console.error("Lỗi đọc config, dùng mặc định:", e);
            config = DEFAULT_CONFIG;
        }
    }
    
    /* Áp dụng Tiêu đề */
    mainTitle.textContent = config.title;
    mainTitle.style.color = config.mainTitleColor; 

    /* ÁP DỤNG KIỂU VÒNG QUAY */
    mainBody.className = 'wheel-page'; /* Reset về mặc định */
    if (config.wheelStyle && config.wheelStyle !== "default") {
        mainBody.classList.add(`wheel-${config.wheelStyle}`);
    }
    
    /* *** ĐÂY LÀ CHỖ SỬA QUAN TRỌNG *** */
    /* Áp dụng font đã chọn */
    if (config.fontStyle && config.fontStyle === "utm_avo") {
        mainBody.classList.add('font-utm_avo');
    } else if (config.fontStyle && config.fontStyle === "utm_avoltali") {
        mainBody.classList.add('font-utm_avoltali');
    }
    /* *** HẾT CHỖ SỬA *** */


    /* Áp dụng các giải thưởng */
    segments = config.segments || []; // Thêm || [] để phòng trường hợp không có giải
    numSegments = segments.length;
    arcSize = (numSegments > 0) ? (2 * Math.PI) / numSegments : 0; // Check numSegments
    totalWeight = segments.reduce((acc, segment) => acc + (segment.weight || 0), 0);
}

/* 2. Vẽ cái vòng quay (đã fix lỗi 90 độ) */
function drawWheel() {
    if (!ctx) return; 
    ctx.clearRect(0, 0, 500, 500);
    ctx.save();
    ctx.translate(250, 250); 
    ctx.rotate(-Math.PI / 2); 
    
    /* Lấy font từ body (đã được set bởi loadConfig) */
    const currentFont = window.getComputedStyle(mainBody).fontFamily.split(',')[0].trim() || 'Arial';
    const finalFont = `bold 16px ${currentFont}, Arial`;
    
    for (let i = 0; i< numSegments; i++) {
        const segment = segments[i];
        if (!segment) continue; 
        const angle = arcSize * i;
        ctx.beginPath();
        ctx.fillStyle = segment.color;
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 250, angle, angle + arcSize);
        ctx.lineTo(0, 0);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        
        /* === ĐÂY LÀ DÒNG SỬA LỖI: LẤY MÀU CHỮ TỪ CONFIG === */
        ctx.fillStyle = segment.textColor || '#444'; // Lấy màu chữ từ config
        
        ctx.font = finalFont; /* Áp dụng font đã chọn */

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const textAngle = angle + arcSize / 2;
        ctx.translate(
            180 * Math.cos(textAngle), 
            180 * Math.sin(textAngle)
        );
        ctx.rotate(textAngle + Math.PI / 2); 
        
        const label = segment.label;
        const words = label.split(' '); 
        const lineHeight = 18; 
        
        const yOffset = -((words.length - 1) * lineHeight) / 2;

        for (let j = 0; j < words.length; j++) {
            ctx.fillText(words[j], 0, yOffset + (j * lineHeight));
        }

        ctx.restore();
    }
    ctx.restore();
}

/* 3. Chọn giải trúng (có trọng số) */
function getWeightedRandomSegment() {
    // ... (Code y chang cũ, tui giấu đi cho gọn) ...
    if (totalWeight <= 0) {
        if (numSegments === 0) return 0; 
        return Math.floor(Math.random() * numSegments);
    }
    
    const randomWeight = Math.random() * totalWeight;
    let weightSum = 0;
    for (let i = 0; i < numSegments; i++) {
        weightSum += (segments[i].weight || 0);
        if (randomWeight <= weightSum) {
            return i;
        }
    }
    return 0; 
}

/* 4. Hàm bấm nút Quay (ĐÃ SỬA LẠI LOGIC CHUẨN) */
function spin() {
    if (isSpinning) return;
    if (segments.length === 0) {
        alert("Vòng quay chưa được cài đặt. Vui lòng liên hệ Admin!");
        return;
    }
    isSpinning = true;

    /* === LOGIC "DUCKING" & AUTOPLAY MỚI === */
    
    // 1. Check nếu người dùng *MUỐN* nghe nhạc (userWantsMusic)
    if (nhacnenSound && userWantsMusic) {
        // Check xem nó có đang bị dừng không (ví dụ lần đầu click)
        if (nhacnenSound.paused) { 
            var playPromise = nhacnenSound.play();
            if (playPromise !== undefined) {
                playPromise.then(_ => {
                    nhacnenSound.volume = 0.2; // Bật lên rồi "ducking" liền
                }).catch(error => console.error("Lỗi không thể bật nhạc nền:", error));
            }
        } else {
             // Nó đang chạy, chỉ cần "ducking"
            nhacnenSound.volume = 0.2;
        }
    } 
    
    // 2. Chạy nhạc "đang quay"
    if (spinningSound) {
        spinningSound.currentTime = 0;
        var spinPlayPromise = spinningSound.play();
        if (spinPlayPromise !== undefined) {
            spinPlayPromise.catch(error => {
                console.error("Lỗi phát tiếng spinning.mp3:", error); 
            });
        }
    }
    /* === HẾT LOGIC MỚI === */

    // (Code tính toán quay y cũ)
    const winningSegmentIndex = getWeightedRandomSegment(); 
    const randomExtraSpins = Math.floor(Math.random() * 5) + 5; 
    const totalSpins = randomExtraSpins * 360;
    const winningAngle_rad = (arcSize * winningSegmentIndex) + (arcSize / 2);
    const winningAngle_deg = winningAngle_rad * 180 / Math.PI;
    const targetRotation = totalSpins - winningAngle_deg;
    const jitter_deg = (arcSize * 180 / Math.PI / 2) * (Math.random() - 0.5); 
    const finalRotation = targetRotation + jitter_deg;

    canvas.style.transition = 'transform 8s cubic-bezier(0.1, 0.7, 0.1, 1)';
    canvas.style.transform = `rotate(${finalRotation}deg)`;
    currentRotation = finalRotation;

    setTimeout(() => {
        isSpinning = false;
        const winningLabel = (segments[winningSegmentIndex] && segments[winningSegmentIndex].label) || "Lỗi";
        
        const labelCheck = winningLabel.toLowerCase(); 
        
        /* === SỬA LẠI: TẮT NHẠC ĐANG QUAY & TẠM DỪNG NHẠC NỀN === */
        if (spinningSound) {
            spinningSound.pause();
            spinningSound.currentTime = 0; // Reset
        }
        // Chỉ tạm dừng nhạc nền nếu nó đang được phép chạy
        if (nhacnenSound && userWantsMusic) { 
            nhacnenSound.pause(); // TẠM DỪNG nhạc nền
        }
        /* === HẾT SỬA LẠI === */
        
        // 1. Reset tất cả âm thanh giải thưởng
        if (applauseSound) applauseSound.currentTime = 0;
        if (them1luotSound) them1luotSound.currentTime = 0;
        if (matluotSound) matluotSound.currentTime = 0;
        if (votaySound) votaySound.currentTime = 0;
        if (voucherSound) voucherSound.currentTime = 0;

        // 2. Chọn âm thanh để phát (lúc này nhạc nền đã TẮT)
        if (labelCheck.includes('thêm 1 lượt') && them1luotSound) {
            them1luotSound.play();
        } else if (labelCheck.includes('mất lượt') && matluotSound) {
            matluotSound.play();
        } else if (labelCheck.includes('1 tràng vỗ tay') && votaySound) {
            votaySound.play();
        } else if (labelCheck.includes('voucher 200k') && voucherSound) {
            voucherSound.play();
        } else if (applauseSound) {
            applauseSound.play();
        }
        
        setTimeout(() => {
            showCustomAlert(`Bạn đã trúng: ${winningLabel}`);
        }, 100);

        canvas.style.transition = 'none';
        const resetAngle = finalRotation % 360;
        canvas.style.transform = `rotate(${resetAngle}deg)`;
        
    }, 8100); 
}

/* === HÀM KHỞI ĐỘNG (CHẠY KHI MỚI MỞ TRANG) (ĐÃ SỬA) === */
function init() {
    if (spinButton) {
        spinButton.addEventListener('click', spin);
    }
    
    if (alertCloseBtn) {
        alertCloseBtn.addEventListener('click', hideCustomAlert);
    }
    if (alertOverlay) {
        alertOverlay.addEventListener('click', hideCustomAlert); 
    }
    
    /* === SỬA LẠI: LOGIC AUTOPLAY & NÚT NHẠC === */
    if (nhacnenSound) {
        // Cập nhật icon khi nhạc CHẠY
        nhacnenSound.onplay = () => {
            // (Chỉ cập nhật icon)
            if(playPauseBtn) playPauseBtn.textContent = '⏸';
        };
        // Cập nhật icon khi nhạc DỪNG
        nhacnenSound.onpause = () => {
            // (Chỉ cập nhật icon)
            if(playPauseBtn) playPauseBtn.textContent = '▶';
        };

        // THỬ AUTOPLAY KHI MỞ TRANG
        var playPromise = nhacnenSound.play();
        if (playPromise !== undefined) {
            playPromise.then(_ => {
                // Autoplay thành công!
                userWantsMusic = true; // Ghi nhớ ý muốn của người dùng
            }).catch(error => {
                // Autoplay bị chặn (bình thường)
                console.log("Trình duyệt đã chặn tự động phát nhạc, chờ người dùng bấm nút.");
                userWantsMusic = false; // Ghi nhớ ý muốn của người dùng
                if (playPauseBtn) playPauseBtn.textContent = '▶'; // Đảm bảo icon là 'Play'
            });
        }
    }

    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', () => {
            // Dùng userWantsMusic để lưu ý định của người dùng
            if (userWantsMusic) { // Nếu đang muốn nhạc -> giờ muốn tắt
                nhacnenSound.pause();
                userWantsMusic = false; 
            } else { // Nếu đang không muốn nhạc -> giờ muốn bật
                nhacnenSound.volume = 1.0; // Đảm bảo 100%
                nhacnenSound.play().catch(e => console.log("Lỗi phát nhạc:", e));
                userWantsMusic = true;
            }
        });
    }

    if (muteBtn) {
        muteBtn.addEventListener('click', () => {
            if (nhacnenSound.muted) {
                nhacnenSound.muted = false;
                muteBtn.textContent = '🔈';
            } else {
                nhacnenSound.muted = true;
                muteBtn.textContent = '🔇';
            }
        });
    }
    /* === HẾT SỬA LẠI === */
    
    loadConfig();
    drawWheel();
}

/* Chạy! */
init();