/**
 * ============================================
 * AGILE TASK BOARD - Sistema de Gestión de Tareas
 * Módulo: board.js
 * Funcionalidad: Gestión del tablero Kanban con Drag & Drop
 * ============================================
 */

// ============================================
// Datos de ejemplo (simulación)
// ============================================
const sampleTasks = [
    {
        id: 1,
        title: "Implementar autenticación de usuarios",
        description: "Crear sistema de login y registro con validación",
        priority: "high",
        status: "todo"
    },
    {
        id: 2,
        title: "Diseñar base de datos",
        description: "Modelar esquema de base de datos para tareas y usuarios",
        priority: "high",
        status: "todo"
    },
    {
        id: 3,
        title: "Configurar entorno de desarrollo",
        description: "Instalar dependencias y configurar Git",
        priority: "medium",
        status: "in-progress"
    },
    {
        id: 4,
        title: "Crear documentación inicial",
        description: "Escribir README y guía de contribución",
        priority: "low",
        status: "done"
    }
];

// ============================================
// Variables globales
// ============================================
let tasks = [];
let draggedElement = null;

// ============================================
// Inicialización
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Agile Task Board inicializado');
    
    // Cargar tareas de ejemplo
    tasks = [...sampleTasks];
    
    // Renderizar tablero
    renderBoard();
    
    // Inicializar event listeners
    initEventListeners();
    
    // Actualizar contadores
    updateCounters();
});

// ============================================
// Renderizar tablero completo
// ============================================
function renderBoard() {
    // Limpiar columnas
    document.getElementById('column-todo').innerHTML = '';
    document.getElementById('column-in-progress').innerHTML = '';
    document.getElementById('column-done').innerHTML = '';
    
    // Renderizar tareas por columna
    tasks.forEach(task => {
        const taskCard = createTaskCard(task);
        const columnId = `column-${task.status}`;
        const column = document.getElementById(columnId);
        
        if (column) {
            column.appendChild(taskCard);
        }
    });
    
    // Si una columna está vacía, mostrar mensaje
    checkEmptyColumns();
}

// ============================================
// Crear tarjeta de tarea
// ============================================
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.draggable = true;
    card.dataset.taskId = task.id;
    
    // Obtener texto de prioridad en español
    const priorityText = {
        high: 'Alta',
        medium: 'Media',
        low: 'Baja'
    };
    
    card.innerHTML = `
        <h3>${task.title}</h3>
        <p>${task.description}</p>
        <div class="task-meta">
            <span class="task-priority priority-${task.priority}">
                ${priorityText[task.priority]}
            </span>
            <span class="task-id">#${task.id}</span>
        </div>
    `;
    
    // Event listeners para drag & drop
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);
    
    return card;
}

// ============================================
// Verificar columnas vacías
// ============================================
function checkEmptyColumns() {
    const columns = ['todo', 'in-progress', 'done'];
    
    columns.forEach(columnStatus => {
        const column = document.getElementById(`column-${columnStatus}`);
        
        if (column.children.length === 0) {
            column.innerHTML = `
                <div class="empty-column">
                    <p>📭 No hay tareas aquí</p>
                </div>
            `;
        }
    });
}

// ============================================
// Inicializar Event Listeners
// ============================================
function initEventListeners() {
    // Botón nueva tarea (por ahora solo alerta)
    const btnNewTask = document.getElementById('btnNewTask');
    if (btnNewTask) {
        btnNewTask.addEventListener('click', () => {
            alert('⚠️ Funcionalidad de crear tareas se implementará en US-002');
        });
    }
    
    // Configurar zonas de drop (columnas)
    const dropZones = document.querySelectorAll('.column-content');
    dropZones.forEach(zone => {
        zone.addEventListener('dragover', handleDragOver);
        zone.addEventListener('drop', handleDrop);
        zone.addEventListener('dragleave', handleDragLeave);
    });
}

// ============================================
// Drag & Drop Handlers
// ============================================

// Al iniciar arrastre
function handleDragStart(e) {
    draggedElement = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
    
    console.log('📦 Arrastrando tarea:', this.dataset.taskId);
}

// Al terminar arrastre
function handleDragEnd(e) {
    this.classList.remove('dragging');
    
    // Remover estilos de todas las zonas
    document.querySelectorAll('.column-content').forEach(zone => {
        zone.classList.remove('drag-over');
    });
}

// Al pasar por encima de zona válida
function handleDragOver(e) {
    if (e.preventDefault) {
        e.preventDefault();
    }
    
    e.dataTransfer.dropEffect = 'move';
    this.classList.add('drag-over');
    
    return false;
}

// Al salir de zona
function handleDragLeave(e) {
    this.classList.remove('drag-over');
}

// Al soltar en zona válida
function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation();
    }
    
    this.classList.remove('drag-over');
    
    // Obtener información
    const taskId = parseInt(draggedElement.dataset.taskId);
    const newStatus = this.dataset.column;
    
    console.log(`✅ Tarea ${taskId} movida a ${newStatus}`);
    
    // Actualizar estado de la tarea
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.status = newStatus;
        
        // Remover tarjeta del origen
        draggedElement.parentNode.removeChild(draggedElement);
        
        // Agregar a nuevo destino
        this.appendChild(draggedElement);
        
        // Verificar columnas vacías
        checkEmptyColumns();
        
        // Actualizar contadores
        updateCounters();
        
        // Feedback visual
        showNotification(`Tarea movida a ${getStatusName(newStatus)}`, 'success');
    }
    
    return false;
}

// ============================================
// Actualizar contadores
// ============================================
function updateCounters() {
    const todoCount = tasks.filter(t => t.status === 'todo').length;
    const inProgressCount = tasks.filter(t => t.status === 'in-progress').length;
    const doneCount = tasks.filter(t => t.status === 'done').length;
    
    document.getElementById('count-todo').textContent = todoCount;
    document.getElementById('count-in-progress').textContent = inProgressCount;
    document.getElementById('count-done').textContent = doneCount;
    
    const totalCount = tasks.length;
    document.getElementById('taskCounter').textContent = 
        `${totalCount} tarea${totalCount !== 1 ? 's' : ''} totales`;
}

// ============================================
// Utilidades
// ============================================

// Obtener nombre legible del estado
function getStatusName(status) {
    const names = {
        'todo': 'To Do',
        'in-progress': 'In Progress',
        'done': 'Done'
    };
    return names[status] || status;
}

// Mostrar notificación temporal
function showNotification(message, type = 'info') {
    console.log(`${type.toUpperCase()}: ${message}`);
    
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#50C878' : '#4A90E2'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Agregar estilos de animación
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ============================================
// Exportar para uso en otros módulos (opcional)
// ============================================
window.TaskBoard = {
    tasks,
    renderBoard,
    updateCounters
};