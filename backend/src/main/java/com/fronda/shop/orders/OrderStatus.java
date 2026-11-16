package com.fronda.shop.orders;

public enum OrderStatus {
    PENDING, PREPARED, SHIPPED, DELIVERED, CANCELLED;

    /** PENDING -> PREPARED -> SHIPPED -> DELIVERED; el pedido se puede cancelar hasta que se envía. */
    public boolean canTransitionTo(OrderStatus next) {
        return switch (this) {
            case PENDING -> next == PREPARED || next == CANCELLED;
            case PREPARED -> next == SHIPPED || next == CANCELLED;
            case SHIPPED -> next == DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
    }
}
