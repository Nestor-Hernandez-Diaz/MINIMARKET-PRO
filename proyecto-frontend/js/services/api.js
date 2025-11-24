/**
 * MINIMARKET PRO - API Service
 * Archivo: api.js
 * Descripción: Wrapper centralizado para todas las llamadas AJAX al backend
 */

(function() {
    'use strict';
    
    const API_BASE_URL = window.MinimarketApp?.config?.apiBaseUrl || '/api';
    
    /**
     * Configuración base para peticiones
     */
    const defaultConfig = {
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        credentials: 'same-origin'
    };
    
    /**
     * Obtener headers con autenticación
     */
    function getAuthHeaders() {
        const token = localStorage.getItem('minimarket_token');
        const headers = { ...defaultConfig.headers };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        return headers;
    }
    
    /**
     * Manejar respuesta de la API
     */
    async function handleResponse(response) {
        const contentType = response.headers.get('content-type');
        
        // Si es JSON
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            
            if (!response.ok) {
                // Error del servidor
                throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
            }
            
            return data;
        }
        
        // Si no es JSON
        if (!response.ok) {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        return await response.text();
    }
    
    /**
     * Manejar errores
     */
    function handleError(error) {
        console.error('API Error:', error);
        
        // Mostrar notificación si existe
        if (window.MinimarketApp?.ui?.showToast) {
            window.MinimarketApp.ui.showToast(
                error.message || 'Error en la comunicación con el servidor',
                'danger'
            );
        }
        
        // Si es error 401, redirigir a login
        if (error.message.includes('401')) {
            if (window.MinimarketApp?.session?.logout) {
                window.MinimarketApp.session.logout();
            }
        }
        
        throw error;
    }
    
    // ============================================
    // MÉTODOS HTTP
    // ============================================
    
    /**
     * GET request
     */
    async function get(endpoint, params = {}) {
        try {
            // Construir query string
            const queryString = new URLSearchParams(params).toString();
            const url = `${API_BASE_URL}${endpoint}${queryString ? `?${queryString}` : ''}`;
            
            const response = await fetch(url, {
                method: 'GET',
                headers: getAuthHeaders()
            });
            
            return await handleResponse(response);
        } catch (error) {
            return handleError(error);
        }
    }
    
    /**
     * POST request
     */
    async function post(endpoint, data = {}) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(data)
            });
            
            return await handleResponse(response);
        } catch (error) {
            return handleError(error);
        }
    }
    
    /**
     * PUT request
     */
    async function put(endpoint, data = {}) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(data)
            });
            
            return await handleResponse(response);
        } catch (error) {
            return handleError(error);
        }
    }
    
    /**
     * DELETE request
     */
    async function del(endpoint) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
            
            return await handleResponse(response);
        } catch (error) {
            return handleError(error);
        }
    }
    
    /**
     * Upload de archivos (FormData)
     */
    async function upload(endpoint, formData) {
        try {
            const headers = { ...getAuthHeaders() };
            delete headers['Content-Type']; // Dejar que el navegador lo establezca automáticamente
            
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: headers,
                body: formData
            });
            
            return await handleResponse(response);
        } catch (error) {
            return handleError(error);
        }
    }
    
    // ============================================
    // ENDPOINTS ESPECÍFICOS
    // ============================================
    
    const API = {
        // ========== AUTENTICACIÓN ==========
        auth: {
            login: (credentials) => post('/auth/login', credentials),
            logout: () => post('/auth/logout'),
            refresh: () => post('/auth/refresh'),
            me: () => get('/auth/me')
        },
        
        // ========== PRODUCTOS ==========
        products: {
            getAll: (params) => get('/products', params),
            getById: (id) => get(`/products/${id}`),
            create: (data) => post('/products', data),
            update: (id, data) => put(`/products/${id}`, data),
            delete: (id) => del(`/products/${id}`),
            search: (query) => get('/products/search', { q: query }),
            byBarcode: (barcode) => get('/products/barcode', { code: barcode }),
            lowStock: () => get('/products/low-stock')
        },
        
        // ========== CATEGORÍAS ==========
        categories: {
            getAll: () => get('/categories'),
            create: (data) => post('/categories', data),
            update: (id, data) => put(`/categories/${id}`, data),
            delete: (id) => del(`/categories/${id}`)
        },
        
        // ========== VENTAS ==========
        sales: {
            getAll: (params) => get('/sales', params),
            getById: (id) => get(`/sales/${id}`),
            create: (data) => post('/sales', data),
            cancel: (id, reason) => post(`/sales/${id}/cancel`, { reason }),
            pdf: (id) => get(`/sales/${id}/pdf`)
        },
        
        // ========== POS / CAJA ==========
        pos: {
            openSession: (data) => post('/pos/sessions/open', data),
            closeSession: (sessionId, data) => post(`/pos/sessions/${sessionId}/close`, data),
            getCurrentSession: () => get('/pos/sessions/current')
        },
        
        // ========== CLIENTES ==========
        customers: {
            getAll: (params) => get('/customers', params),
            getById: (id) => get(`/customers/${id}`),
            create: (data) => post('/customers', data),
            update: (id, data) => put(`/customers/${id}`, data),
            search: (query) => get('/customers/search', { q: query }),
            byDocument: (docType, docNumber) => get('/customers/document', { type: docType, number: docNumber })
        },
        
        // ========== KARDEX ==========
        kardex: {
            getByProduct: (productId, params) => get(`/kardex/product/${productId}`, params),
            getAll: (params) => get('/kardex', params),
            create: (data) => post('/kardex', data)
        },
        
        // ========== FACTURACIÓN SUNAT ==========
        billing: {
            getAll: (params) => get('/billing', params),
            sendToSunat: (saleId) => post(`/billing/${saleId}/send`),
            downloadXML: (saleId) => get(`/billing/${saleId}/xml`),
            downloadCDR: (saleId) => get(`/billing/${saleId}/cdr`),
            downloadPDF: (saleId) => get(`/billing/${saleId}/pdf`)
        },
        
        // ========== COMPRAS ==========
        purchases: {
            getAll: (params) => get('/purchases', params),
            create: (data) => post('/purchases', data),
            getById: (id) => get(`/purchases/${id}`)
        },
        
        // ========== DASHBOARD ==========
        dashboard: {
            stats: () => get('/dashboard/stats'),
            salesChart: (period) => get('/dashboard/sales-chart', { period }),
            topProducts: (limit = 10) => get('/dashboard/top-products', { limit })
        },
        
        // ========== CONFIGURACIÓN ==========
        config: {
            getCompany: () => get('/config/company'),
            updateCompany: (data) => put('/config/company', data),
            getSeries: () => get('/config/series'),
            uploadCertificate: (formData) => upload('/config/certificate', formData),
            uploadLogo: (formData) => upload('/config/logo', formData)
        }
    };
    
    // ============================================
    // EXPORTAR
    // ============================================
    
    window.API = API;
    
    // También exportar métodos HTTP genéricos
    window.API.http = {
        get,
        post,
        put,
        delete: del,
        upload
    };
    
    console.log('✅ API Service inicializado');
    
})();
