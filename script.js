// ===== Random String Generator Application =====
// Tạo chuỗi ký tự ngẫu nhiên 12 ký tự (Số + Chữ hoa)

class RandomStringGenerator {
    constructor() {
        // Khởi tạo các thuộc tính
        this.strings = new Set(); // Sử dụng Set để tránh trùng lặp
        this.maxQuantity = 500;
        this.stringLength = 12;
        
        // Định nghĩa bộ ký tự
        this.numbers = '0123456789';
        this.uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        
        // Xóa dữ liệu cũ khi load trang
        this.clearStorageOnLoad();
        
        // Khởi tạo DOM elements
        this.initElements();
        
        // Gắn event listeners
        this.attachEventListeners();
    }

    // Khởi tạo các DOM elements
    initElements() {
        this.generateOneBtn = document.getElementById('generateOne');
        this.generateMultipleBtn = document.getElementById('generateMultiple');
        this.clearAllBtn = document.getElementById('clearAll');
        this.quantityInput = document.getElementById('quantity');
        this.resultsBody = document.getElementById('resultsBody');
        this.totalCount = document.getElementById('totalCount');
        this.emptyState = document.getElementById('emptyState');
        this.tableContainer = document.getElementById('tableContainer');
        this.toast = document.getElementById('toast');
        this.toastMessage = document.getElementById('toastMessage');
    }

    // Gắn event listeners
    attachEventListeners() {
        this.generateOneBtn.addEventListener('click', () => this.generateOne());
        this.generateMultipleBtn.addEventListener('click', () => this.generateMultiple());
        this.clearAllBtn.addEventListener('click', () => this.clearAll());
        
        // Enter key trong input để tạo nhiều chuỗi
        this.quantityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.generateMultiple();
            }
        });
    }

    // Tạo chuỗi random an toàn sử dụng crypto API
    generateRandomString() {
        const maxAttempts = 100; // Giới hạn số lần thử để tránh vòng lặp vô hạn
        let attempts = 0;

        while (attempts < maxAttempts) {
            attempts++;
            
            // Tạo chuỗi random
            let result = '';
            const array = new Uint32Array(this.stringLength);
            
            // Sử dụng crypto.getRandomValues() để tạo số ngẫu nhiên an toàn
            crypto.getRandomValues(array);
            
            // Tạo chuỗi với ưu tiên số nhưng bắt buộc có chữ hoa
            let hasUppercase = false;
            let numberCount = 0;
            
            for (let i = 0; i < this.stringLength; i++) {
                // 70% là số, 30% là chữ hoa để đảm bảo có chữ hoa
                const useNumber = array[i] % 100 < 70;
                
                if (useNumber && numberCount < this.stringLength - 1) {
                    // Thêm số
                    const randomIndex = array[i] % this.numbers.length;
                    result += this.numbers[randomIndex];
                    numberCount++;
                } else {
                    // Thêm chữ hoa
                    const randomIndex = array[i] % this.uppercase.length;
                    result += this.uppercase[randomIndex];
                    hasUppercase = true;
                }
            }
            
            // Đảm bảo có ít nhất 1 chữ hoa
            if (!hasUppercase) {
                const randomPos = array[0] % this.stringLength;
                const randomChar = this.uppercase[array[1] % this.uppercase.length];
                result = result.substring(0, randomPos) + randomChar + result.substring(randomPos + 1);
            }
            
            // Kiểm tra pattern đơn giản (không được toàn số hoặc toàn chữ)
            if (this.isValidPattern(result) && !this.strings.has(result)) {
                return result;
            }
        }
        
        // Nếu không tạo được sau maxAttempts lần thử, throw error
        throw new Error('Không thể tạo chuỗi unique sau nhiều lần thử');
    }

    // Kiểm tra pattern hợp lệ
    isValidPattern(str) {
        // Không được toàn số
        if (/^\d+$/.test(str)) return false;
        
        // Không được toàn chữ
        if (/^[A-Z]+$/.test(str)) return false;
        
        // Không được có pattern lặp đơn giản (3 ký tự giống nhau liên tiếp)
        if (/(.)\1{2,}/.test(str)) return false;
        
        // Không được là dãy số tăng dần đơn giản
        if (/012|123|234|345|456|567|678|789/.test(str)) return false;
        
        return true;
    }

    // Tạo 1 chuỗi
    generateOne() {
        try {
            const newString = this.generateRandomString();
            this.strings.add(newString);
            this.updateUI();
            this.saveToStorage();
            this.showToast('✓ Đã tạo 1 chuỗi mới');
        } catch (error) {
            this.showToast('✗ Lỗi: ' + error.message, 'error');
        }
    }

    // Tạo nhiều chuỗi
    generateMultiple() {
        const quantity = parseInt(this.quantityInput.value);
        
        // Validate input
        if (!this.validateQuantity(quantity)) {
            return;
        }

        try {
            let successCount = 0;
            
            for (let i = 0; i < quantity; i++) {
                const newString = this.generateRandomString();
                this.strings.add(newString);
                successCount++;
            }
            
            this.updateUI();
            this.saveToStorage();
            this.showToast(`✓ Đã tạo ${successCount} chuỗi mới`);
        } catch (error) {
            this.showToast('✗ Lỗi: ' + error.message, 'error');
        }
    }

    // Validate số lượng nhập vào
    validateQuantity(quantity) {
        if (isNaN(quantity) || quantity < 1) {
            this.showToast('✗ Vui lòng nhập số lượng hợp lệ (≥ 1)', 'error');
            this.quantityInput.focus();
            return false;
        }
        
        if (quantity > this.maxQuantity) {
            this.showToast(`✗ Số lượng tối đa là ${this.maxQuantity}`, 'error');
            this.quantityInput.focus();
            return false;
        }
        
        if (!Number.isInteger(quantity)) {
            this.showToast('✗ Vui lòng nhập số nguyên', 'error');
            this.quantityInput.focus();
            return false;
        }
        
        return true;
    }

    // Xóa toàn bộ danh sách
    clearAll() {
        if (this.strings.size === 0) {
            this.showToast('⚠ Danh sách đã trống', 'warning');
            return;
        }

        // Xác nhận trước khi xóa
        if (confirm(`Bạn có chắc muốn xóa ${this.strings.size} chuỗi?`)) {
            this.strings.clear();
            this.updateUI();
            this.saveToStorage();
            this.showToast('✓ Đã xóa toàn bộ danh sách');
        }
    }

    // Copy chuỗi vào clipboard
    async copyToClipboard(text, button) {
        try {
            await navigator.clipboard.writeText(text);
            
            // Hiển thị trạng thái copied
            const originalText = button.innerHTML;
            button.classList.add('copied');
            button.innerHTML = `
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M5 13l4 4L19 7"/>
                </svg>
                Đã copy
            `;
            
            // Reset sau 2 giây
            setTimeout(() => {
                button.classList.remove('copied');
                button.innerHTML = originalText;
            }, 2000);
            
            this.showToast('✓ Đã copy vào clipboard');
        } catch (error) {
            this.showToast('✗ Không thể copy', 'error');
        }
    }

    // Cập nhật giao diện
    updateUI() {
        // Cập nhật số lượng
        this.totalCount.textContent = this.strings.size;
        
        // Hiển thị empty state hoặc table
        if (this.strings.size === 0) {
            this.emptyState.style.display = 'flex';
            this.tableContainer.style.display = 'none';
        } else {
            this.emptyState.style.display = 'none';
            this.tableContainer.style.display = 'block';
            this.renderTable();
        }
    }

    // Render bảng kết quả
    renderTable() {
        // Chuyển Set thành Array - giữ nguyên thứ tự (1, 2, 3...)
        const stringsArray = Array.from(this.strings);
        
        // Xóa nội dung cũ
        this.resultsBody.innerHTML = '';
        
        // Tạo các dòng mới
        stringsArray.forEach((str, index) => {
            const row = document.createElement('tr');
            
            row.innerHTML = `
                <td class="index-cell">${index + 1}</td>
                <td class="col-string" onclick="generator.copyToClipboard('${str}', event.target)" title="Click để copy">
                    ${str}
                </td>
                <td class="col-action">
                    <button class="btn btn-copy" onclick="generator.copyToClipboard('${str}', this)">
                        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                        </svg>
                        Copy
                    </button>
                </td>
            `;
            
            this.resultsBody.appendChild(row);
        });
    }

    // Hiển thị toast notification
    showToast(message, type = 'success') {
        this.toastMessage.textContent = message;
        
        // Thay đổi màu theo loại
        if (type === 'error') {
            this.toast.style.background = '#ef4444';
        } else if (type === 'warning') {
            this.toast.style.background = '#f59e0b';
        } else {
            this.toast.style.background = '#10b981';
        }
        
        // Hiển thị toast
        this.toast.classList.add('show');
        
        // Ẩn sau 3 giây
        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
    }

    // Lưu vào localStorage
    saveToStorage() {
        try {
            const data = Array.from(this.strings);
            localStorage.setItem('randomStrings', JSON.stringify(data));
        } catch (error) {
            console.error('Không thể lưu vào localStorage:', error);
        }
    }

    // Xóa dữ liệu cũ khi load trang
    clearStorageOnLoad() {
        try {
            localStorage.removeItem('randomStrings');
            console.log('Đã xóa dữ liệu cũ khi load trang');
        } catch (error) {
            console.error('Không thể xóa localStorage:', error);
        }
    }
}

// Khởi tạo ứng dụng khi DOM đã load
let generator;

document.addEventListener('DOMContentLoaded', () => {
    generator = new RandomStringGenerator();
    console.log('Random String Generator initialized');
});
