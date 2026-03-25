/**
 * 河地大校园怪谈社区 - 工具函数库
 * 包含可复用的通用功能函数
 */

// DOM 工具函数
const DOMUtils = {
    // 获取元素
    $(selector) {
        return document.querySelector(selector);
    },
    
    $$(selector) {
        return document.querySelectorAll(selector);
    },
    
    // 创建元素
    createElement(tag, classes = '', text = '') {
        const el = document.createElement(tag);
        if (classes) el.className = classes;
        if (text) el.textContent = text;
        return el;
    },
    
    // 显示/隐藏元素
    show(element) {
        if (element) element.style.display = '';
    },
    
    hide(element) {
        if (element) element.style.display = 'none';
    },
    
    // 添加/移除类名
    addClass(element, className) {
        if (element) element.classList.add(className);
    },
    
    removeClass(element, className) {
        if (element) element.classList.remove(className);
    },
    
    toggleClass(element, className) {
        if (element) element.classList.toggle(className);
    },
    
    // 检查元素是否有类
    hasClass(element, className) {
        return element && element.classList.contains(className);
    },
    
    // 获取/设置数据属性
    getData(element, key) {
        return element?.dataset[key];
    },
    
    setData(element, key, value) {
        if (element) element.dataset[key] = value;
    }
};

// 格式化工具
const FormatUtils = {
    // 格式化日期
    formatDate(date, format = 'YYYY-MM-DD HH:mm') {
        if (!date) return '--';
        
        const d = new Date(date);
        if (isNaN(d.getTime())) return '--';
        
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        
        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    },
    
    // 相对时间（如"3分钟前"）
    timeAgo(date) {
        if (!date) return '--';
        
        const now = new Date();
        const d = new Date(date);
        const diff = now - d;
        
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 1) return '刚刚';
        if (minutes < 60) return `${minutes}分钟前`;
        if (hours < 24) return `${hours}小时前`;
        if (days < 7) return `${days}天前`;
        
        return this.formatDate(d, 'YYYY-MM-DD');
    },
    
    // 格式化数字（如1000 -> 1k）
    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'm';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'k';
        }
        return num.toString();
    },
    
    // 截断文本
    truncateText(text, maxLength = 100) {
        if (!text || text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }
};

// 存储工具
const StorageUtils = {
    // 保存数据
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('保存到localStorage失败:', e);
            return false;
        }
    },
    
    // 获取数据
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error('从localStorage读取失败:', e);
            return defaultValue;
        }
    },
    
    // 移除数据
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('从localStorage移除失败:', e);
            return false;
        }
    },
    
    // 清空数据
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (e) {
            console.error('清空localStorage失败:', e);
            return false;
        }
    },
    
    // 检查是否有数据
    has(key) {
        return localStorage.getItem(key) !== null;
    }
};

// 验证工具
const ValidationUtils = {
    // 验证邮箱
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    
    // 验证密码强度
    isStrongPassword(password) {
        // 至少8个字符，包含字母和数字
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;
        return passwordRegex.test(password);
    },
    
    // 验证用户名
    isValidUsername(username) {
        // 3-20个字符，只能包含字母、数字、下划线和中文
        const usernameRegex = /^[\u4e00-\u9fa5a-zA-Z0-9_]{3,20}$/;
        return usernameRegex.test(username);
    },
    
    // 验证非空
    isNotEmpty(value) {
        return value && value.trim().length > 0;
    },
    
    // 获取验证错误消息
    getValidationMessage(field, value) {
        if (!this.isNotEmpty(value)) {
            return `${field}不能为空`;
        }
        
        switch(field) {
            case 'email':
                if (!this.isValidEmail(value)) return '邮箱格式不正确';
                break;
            case 'password':
                if (!this.isStrongPassword(value)) return '密码至少8位，包含字母和数字';
                break;
            case 'username':
                if (!this.isValidUsername(value)) return '用户名3-20位，可包含中文、字母、数字和下划线';
                break;
        }
        
        return null;
    }
};

// 请求工具
const RequestUtils = {
    // 模拟API请求
    async mockRequest(url, options = {}) {
        console.log('模拟请求:', url, options);
        
        // 模拟延迟
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // 根据URL返回模拟数据
        if (url.includes('/stories')) {
            return {
                success: true,
                data: [],
                message: '获取成功'
            };
        }
        
        if (url.includes('/submit')) {
            return {
                success: true,
                data: { id: Date.now() },
                message: '提交成功'
            };
        }
        
        return {
            success: true,
            data: {},
            message: '操作成功'
        };
    },
    
    // 获取URL参数
    getUrlParams() {
        const params = {};
        const queryString = window.location.search.substring(1);
        const pairs = queryString.split('&');
        
        pairs.forEach(pair => {
            const [key, value] = pair.split('=');
            if (key) {
                params[decodeURIComponent(key)] = decodeURIComponent(value || '');
            }
        });
        
        return params;
    },
    
    // 更新URL参数
    updateUrlParam(key, value) {
        const url = new URL(window.location);
        if (value === null || value === undefined) {
            url.searchParams.delete(key);
        } else {
            url.searchParams.set(key, value);
        }
        window.history.pushState({}, '', url);
    }
};

// 事件工具
const EventUtils = {
    // 防抖
    debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    },
    
    // 节流
    throttle(func, wait) {
        let lastTime = 0;
        return function(...args) {
            const now = Date.now();
            if (now - lastTime >= wait) {
                func.apply(this, args);
                lastTime = now;
            }
        };
    },
    
    // 绑定事件
    on(element, event, handler, options = {}) {
        if (element) {
            element.addEventListener(event, handler, options);
        }
    },
    
    // 解绑事件
    off(element, event, handler, options = {}) {
        if (element) {
            element.removeEventListener(event, handler, options);
        }
    },
    
    // 一次性事件
    once(element, event, handler) {
        const onceHandler = (...args) => {
            handler(...args);
            EventUtils.off(element, event, onceHandler);
        };
        EventUtils.on(element, event, onceHandler);
    }
};

// 导出所有工具
window.Utils = {
    DOM: DOMUtils,
    Format: FormatUtils,
    Storage: StorageUtils,
    Validation: ValidationUtils,
    Request: RequestUtils,
    Event: EventUtils
};