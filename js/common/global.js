/**
 * 河地大校园怪谈社区 - 全局通用脚本
 * 所有页面共享的功能
 */

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', function() {
    console.log('河地大校园怪谈社区 - 页面加载完成');
    
    // 确保工具函数已加载
    if (!window.Utils) {
        console.error('工具函数未加载，请确保utils.js在global.js之前加载');
        return;
    }
    
    const { DOM, Event, Storage, Format } = window.Utils;
    
    // 初始化全局功能
    initMobileMenu();
    initNavigation();
    initToast();
    initModals();
    initForms();
    
    // 页面加载完成的通用操作
    updatePageStats();
    setCurrentYear();
    
    
    // 移动端菜单
    function initMobileMenu() {
        const mobileMenuBtn = DOM.$('.mobile-menu-btn');
        const navMenu = DOM.$('.nav-menu');
        
        if (!mobileMenuBtn || !navMenu) return;
        
        Event.on(mobileMenuBtn, 'click', function() {
            DOM.toggleClass(navMenu, 'active');
        });
        
        // 点击菜单项后关闭菜单
        const navLinks = DOM.$$('.nav-link');
        navLinks.forEach(link => {
            Event.on(link, 'click', function() {
                DOM.removeClass(navMenu, 'active');
            });
        });
        
        // 点击页面其他区域关闭菜单
        Event.on(document, 'click', function(e) {
            if (!navMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                DOM.removeClass(navMenu, 'active');
            }
        });
    }
    
    // 导航栏高亮当前页面
    function initNavigation() {
        const currentPath = window.location.pathname;
        const navLinks = DOM.$$('.nav-link');
        
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPath.split('/').pop() || 
                (currentPath.includes(href) && href !== 'index.html')) {
                DOM.addClass(link, 'active');
            } else {
                DOM.removeClass(link, 'active');
            }
        });
    }
    
    // Toast提示
    function initToast() {
        // 全局显示toast的方法
        window.showToast = function(message, type = 'success', duration = 3000) {
            const toast = DOM.$('#save-success') || createToastElement();
            
            // 更新toast内容
            const icon = toast.querySelector('i');
            const text = toast.querySelector('span');
            
            if (icon) {
                icon.className = type === 'success' ? 'fas fa-check-circle' : 
                               type === 'error' ? 'fas fa-exclamation-circle' :
                               'fas fa-info-circle';
            }
            
            if (text) {
                text.textContent = message;
            }
            
            // 显示toast
            DOM.removeClass(toast, 'hidden');
            
            // 自动隐藏
            setTimeout(() => {
                DOM.addClass(toast, 'hidden');
            }, duration);
            
            return toast;
        };
        
        function createToastElement() {
            const toast = DOM.createElement('div', 'toast hidden', '');
            toast.id = 'save-success';
            
            const toastContent = DOM.createElement('div', 'toast-content', '');
            toastContent.innerHTML = '<i class="fas fa-check-circle"></i><span>操作成功</span>';
            
            toast.appendChild(toastContent);
            document.body.appendChild(toast);
            
            return toast;
        }
    }
    
    // 模态框
    function initModals() {
        const modals = DOM.$$('.modal');
        
        modals.forEach(modal => {
            const closeBtn = modal.querySelector('.close-modal');
            if (closeBtn) {
                Event.on(closeBtn, 'click', () => {
                    DOM.addClass(modal, 'hidden');
                });
            }
            
            // 点击模态框外部关闭
            Event.on(modal, 'click', (e) => {
                if (e.target === modal) {
                    DOM.addClass(modal, 'hidden');
                }
            });
            
            // ESC键关闭
            Event.on(document, 'keydown', (e) => {
                if (e.key === 'Escape' && !DOM.hasClass(modal, 'hidden')) {
                    DOM.addClass(modal, 'hidden');
                }
            });
        });
        
        // 全局打开模态框的方法
        window.openModal = function(modalId) {
            const modal = DOM.$(`#${modalId}`);
            if (modal) {
                DOM.removeClass(modal, 'hidden');
            }
        };
        
        // 全局关闭模态框的方法
        window.closeModal = function(modalId) {
            const modal = DOM.$(`#${modalId}`);
            if (modal) {
                DOM.addClass(modal, 'hidden');
            }
        };
    }
    
    // 通用表单处理
    function initForms() {
        const forms = DOM.$$('form');
        
        forms.forEach(form => {
            Event.on(form, 'submit', function(e) {
                e.preventDefault();
                
                // 获取表单数据
                const formData = new FormData(form);
                const data = Object.fromEntries(formData.entries());
                
                console.log('表单提交数据:', data);
                
                // 模拟提交成功
                setTimeout(() => {
                    if (typeof showToast === 'function') {
                        showToast('保存成功', 'success');
                    }
                    
                    // 如果有保存按钮，恢复按钮状态
                    const submitBtn = form.querySelector('button[type="submit"]');
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = submitBtn.dataset.originalText || '保存';
                    }
                }, 1000);
                
                return false;
            });
            
            // 为提交按钮添加加载状态
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.dataset.originalText = submitBtn.textContent;
                
                Event.on(form, 'submit', function() {
                    submitBtn.disabled = true;
                    submitBtn.textContent = '保存中...';
                });
            }
        });
    }
    
    // 更新页面统计数据
    function updatePageStats() {
        const statNumbers = DOM.$$('.stat-number');
        const updateInterval = 100; // 毫秒
        
        statNumbers.forEach(stat => {
            const target = parseInt(stat.textContent) || 0;
            if (target === 0) return;
            
            let current = 0;
            const increment = target / 20; // 20步完成
            
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    stat.textContent = target;
                    clearInterval(timer);
                } else {
                    stat.textContent = Math.floor(current);
                }
            }, updateInterval);
        });
    }
    
    // 设置当前年份
    function setCurrentYear() {
        const yearElements = DOM.$$('.current-year');
        const currentYear = new Date().getFullYear();
        
        yearElements.forEach(el => {
            el.textContent = currentYear;
        });
    }
    
    // 添加页面加载动画
    function addPageLoadAnimation() {
        const mainContent = DOM.$('.main-content');
        if (mainContent) {
            DOM.addClass(mainContent, 'fade-in');
        }
    }
    
    // 初始化滚动监听
    function initScrollListeners() {
        let lastScrollTop = 0;
        const nav = DOM.$('.main-nav');
        
        if (!nav) return;
        
        window.addEventListener('scroll', Event.throttle(() => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            if (scrollTop > lastScrollTop && scrollTop > 100) {
                // 向下滚动
                DOM.addClass(nav, 'nav-hidden');
            } else {
                // 向上滚动
                DOM.removeClass(nav, 'nav-hidden');
            }
            
            // 添加阴影
            if (scrollTop > 10) {
                DOM.addClass(nav, 'nav-shadow');
            } else {
                DOM.removeClass(nav, 'nav-shadow');
            }
            
            lastScrollTop = scrollTop;
        }, 100));
    }
    
    // 初始化所有功能
    addPageLoadAnimation();
    initScrollListeners();
    
    // 添加CSS动画样式
    const style = document.createElement('style');
    style.textContent = `
        .fade-in {
            animation: fadeIn 0.5s ease-in;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        .nav-hidden {
            transform: translateY(-100%);
        }
        
        .nav-shadow {
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }
        
        .main-nav {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
    `;
    document.head.appendChild(style);
});