export const LIGHT = { LOW: 'Poca luz', MEDIUM: 'Luz brillante indirecta', HIGH: 'Mucha luz o sol directo' };
export const WATERING = { LOW: 'Riego escaso', MEDIUM: 'Riego moderado', HIGH: 'Riego frecuente' };
export const DIFFICULTY = { EASY: 'Fácil', MEDIUM: 'Dificultad media', HARD: 'Exigente' };
export const PLACEMENT = { INDOOR: 'Interior', OUTDOOR: 'Exterior', BOTH: 'Interior y exterior' };

export const ORDER_STATUS = {
  PENDING: 'Pendiente',
  PREPARED: 'Preparado',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
};

// Las mismas transiciones que en el backend (OrderStatus.canTransitionTo).
export const NEXT_STATUSES = {
  PENDING: ['PREPARED', 'CANCELLED'],
  PREPARED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export const STATUS_COLORS = {
  PENDING: 'bg-amber-100 text-amber-800',
  PREPARED: 'bg-sky-100 text-sky-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-stone-200 text-stone-600',
};
