/**
 * MINIMARKET PRO - Aplicación Principal
 * Archivo: app.js
 * Descripción: Utilidades globales, inicialización y helpers compartidos
 */

// ============================================
// CONFIGURACIÓN GLOBAL
// ============================================
const APP_CONFIG = {
    name: 'Minimarket Pro',
    version: '1.0.0',
    apiBaseUrl: '/api', // Cambiar en producción
    environment: 'development',
    sessionTimeout: 30 * 60 * 1000, // 30 minutos
    locale: 'es-PE',
    currency: 'PEN',
    currencySymbol: 'S/',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:mm',
    pagination: {
        defaultPageSize: 20,
        pageSizeOptions: [10, 20, 50, 100]
    }
};

// ============================================
// UTILIDADES GLOBALES
// ============================================

/**
 * Formatear moneda según estándar peruano
 */
function formatCurrency(amount, showSymbol = true) {
    const formatted = new Intl.NumberFormat('es-PE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
    
    return showSymbol ? `${APP_CONFIG.currencySymbol} ${formatted}` : formatted;
}

/**
 * Formatear fecha
 */
function formatDate(date, format = APP_CONFIG.dateFormat) {
    if (!date) return '';
    
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    
    return format
        .replace('DD', day)
        .replace('MM', month)
        .replace('YYYY', year);
}

/**
 * Formatear hora
 */
function formatTime(date) {
    if (!date) return '';
    
    const d = new Date(date);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    
    return `${hours}:${minutes}`;
}

/**
 * Validar RUC (11 dígitos)
 */
function validateRUC(ruc) {
    if (!ruc || ruc.length !== 11) return false;
    return /^\d{11}$/.test(ruc);
}

/**
 * Validar DNI (8 dígitos)
 */
function validateDNI(dni) {
    if (!dni || dni.length !== 8) return false;
    return /^\d{8}$/.test(dni);
}

/**
 * Debounce (retrasar ejecución de función)
 */
function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Generar ID único temporal
 */
function generateTempId() {
    return `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Copiar texto al portapapeles
 */
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('Copiado al portapapeles', 'success');
        return true;
    } catch (err) {
        console.error('Error al copiar:', err);
        showToast('Error al copiar', 'danger');
        return false;
    }
}

/**
 * Mostrar notificación toast (requiere SweetAlert2)
 */
function showToast(message, type = 'info', duration = 3000) {
    if (typeof Swal !== 'undefined') {
        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: duration,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.addEventListener('mouseenter', Swal.stopTimer);
                toast.addEventListener('mouseleave', Swal.resumeTimer);
            }
        });
        
        Toast.fire({
            icon: type,
            title: message
        });
    } else {
        // Fallback si no está SweetAlert2
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
}

/**
 * Confirmar acción (requiere SweetAlert2)
 */
async function confirmAction(title, text, confirmButtonText = 'Confirmar') {
    if (typeof Swal !== 'undefined') {
        const result = await Swal.fire({
            title: title,
            text: text,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#4318FF',
            cancelButtonColor: '#EE5D50',
            confirmButtonText: confirmButtonText,
            cancelButtonText: 'Cancelar'
        });
        
        return result.isConfirmed;
    } else {
        return confirm(`${title}\n${text}`);
    }
}

/**
 * Sanitizar input para prevenir XSS
 */
function sanitizeInput(str) {
    if (!str) return '';
    
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/**
 * Validar email
 */
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Calcular IGV (18%)
 */
function calculateIGV(amount, igvType = '10') {
    // 10 = Gravado (con IGV)
    // 20 = Exonerado (sin IGV)
    // 30 = Inafecto (sin IGV)
    
    if (igvType === '10') {
        const igv = amount * 0.18;
        const subtotal = amount - igv;
        return {
            subtotal: parseFloat(subtotal.toFixed(2)),
            igv: parseFloat(igv.toFixed(2)),
            total: parseFloat(amount.toFixed(2))
        };
    }
    
    return {
        subtotal: parseFloat(amount.toFixed(2)),
        igv: 0,
        total: parseFloat(amount.toFixed(2))
    };
}

/**
 * Calcular precio con IGV desde base
 */
function addIGV(baseAmount) {
    const total = baseAmount * 1.18;
    return parseFloat(total.toFixed(2));
}

/**
 * Formatear número de documento SUNAT
 */
function formatDocumentNumber(serie, number) {
    return `${serie}-${String(number).padStart(8, '0')}`;
}

// ============================================
// GESTIÓN DE SESIÓN
// ============================================

/**
 * Obtener datos del usuario actual
 */
function getCurrentUser() {
    const userJson = localStorage.getItem('minimarket_user');
    return userJson ? JSON.parse(userJson) : null;
}

/**
 * Guardar usuario en sesión
 */
function setCurrentUser(userData) {
    localStorage.setItem('minimarket_user', JSON.stringify(userData));
    localStorage.setItem('minimarket_last_activity', Date.now());
}

/**
 * Cerrar sesión
 */
function logout() {
    localStorage.removeItem('minimarket_user');
    localStorage.removeItem('minimarket_token');
    localStorage.removeItem('minimarket_last_activity');
    window.location.href = '/pages/sucursal/auth/login.html';
}

/**
 * Verificar autenticación
 */
function checkAuth() {
    const user = getCurrentUser();
    const lastActivity = localStorage.getItem('minimarket_last_activity');
    
    if (!user) {
        logout();
        return false;
    }
    
    // Verificar timeout de sesión
    if (lastActivity) {
        const elapsed = Date.now() - parseInt(lastActivity);
        if (elapsed > APP_CONFIG.sessionTimeout) {
            showToast('Tu sesión ha expirado', 'warning');
            logout();
            return false;
        }
    }
    
    // Actualizar actividad
    localStorage.setItem('minimarket_last_activity', Date.now());
    return true;
}

/**
 * Obtener token de autenticación
 */
function getAuthToken() {
    return localStorage.getItem('minimarket_token');
}

// ============================================
// HELPERS DE DOM
// ============================================

/**
 * Seleccionar elemento (solo si no es jQuery)
 */
function $(selector) {
    // Si selector es un objeto DOM o documento, devolverlo
    if (selector instanceof Document || selector instanceof Element) {
        return selector;
    }
    // Si es string, hacer querySelector
    if (typeof selector === 'string') {
        return document.querySelector(selector);
    }
    return null;
}

/**
 * Seleccionar múltiples elementos
 */
function $$(selector) {
    return document.querySelectorAll(selector);
}

/**
 * Crear elemento con atributos
 */
function createElement(tag, attributes = {}, children = []) {
    const element = document.createElement(tag);
    
    Object.entries(attributes).forEach(([key, value]) => {
        if (key === 'className') {
            element.className = value;
        } else if (key === 'dataset') {
            Object.entries(value).forEach(([dataKey, dataValue]) => {
                element.dataset[dataKey] = dataValue;
            });
        } else {
            element.setAttribute(key, value);
        }
    });
    
    children.forEach(child => {
        if (typeof child === 'string') {
            element.appendChild(document.createTextNode(child));
        } else {
            element.appendChild(child);
        }
    });
    
    return element;
}

/**
 * Mostrar/ocultar elemento
 */
function toggleElement(selector, show = null) {
    const element = typeof selector === 'string' ? $(selector) : selector;
    if (!element) return;
    
    if (show === null) {
        element.classList.toggle('hidden');
    } else {
        if (show) {
            element.classList.remove('hidden');
        } else {
            element.classList.add('hidden');
        }
    }
}

/**
 * Scroll suave a elemento
 */
function scrollToElement(selector, offset = 0) {
    const element = typeof selector === 'string' ? $(selector) : selector;
    if (!element) return;
    
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;
    
    window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
    });
}

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log(`%c🚀 ${APP_CONFIG.name} v${APP_CONFIG.version}`, 
        'color: #4318FF; font-size: 16px; font-weight: bold;');
    
    // Actualizar año en footer (si existe)
    const footerYear = $('.footer-year');
    if (footerYear) {
        footerYear.textContent = new Date().getFullYear();
    }
    
    // Inicializar tooltips si Bootstrap está presente
    if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
        const tooltipTriggerList = [].slice.call($$('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(el => new bootstrap.Tooltip(el));
    }
    
    // Detectar inactividad y cerrar sesión
    let inactivityTimer;
    function resetInactivityTimer() {
        clearTimeout(inactivityTimer);
        inactivityTimer = setTimeout(() => {
            const user = getCurrentUser();
            if (user) {
                showToast('Sesión cerrada por inactividad', 'warning');
                logout();
            }
        }, APP_CONFIG.sessionTimeout);
    }
    
    // Eventos que reinician el timer
    ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
        document.addEventListener(event, resetInactivityTimer, true);
    });
    
    resetInactivityTimer();
});

// ============================================
// EXPORTAR (para uso modular)
// ============================================
window.MinimarketApp = {
    config: APP_CONFIG,
    utils: {
        formatCurrency,
        formatDate,
        formatTime,
        validateRUC,
        validateDNI,
        validateEmail,
        debounce,
        generateTempId,
        copyToClipboard,
        sanitizeInput,
        calculateIGV,
        addIGV,
        formatDocumentNumber
    },
    ui: {
        showToast,
        confirmAction,
        toggleElement,
        scrollToElement,
        createElement
    },
    session: {
        getCurrentUser,
        setCurrentUser,
        getAuthToken,
        logout,
        checkAuth
    }
};
