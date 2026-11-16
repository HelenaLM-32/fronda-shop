package com.fronda.shop.orders;

import com.fronda.shop.cart.CartItem;
import com.fronda.shop.cart.CartItemRepository;
import com.fronda.shop.catalog.ProductVariant;
import com.fronda.shop.catalog.ProductVariantRepository;
import com.fronda.shop.common.ApiErrorCode;
import com.fronda.shop.common.ApiException;
import com.fronda.shop.common.PageResponse;
import com.fronda.shop.orders.dto.CreateOrderRequest;
import com.fronda.shop.orders.dto.OrderResponse;
import com.fronda.shop.orders.dto.OrderSummary;
import com.fronda.shop.user.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository variantRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository,
                        CartItemRepository cartItemRepository,
                        ProductVariantRepository variantRepository,
                        UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.cartItemRepository = cartItemRepository;
        this.variantRepository = variantRepository;
        this.userRepository = userRepository;
    }

    /**
     * Convierte el carrito del usuario en un pedido. Todo ocurre en UNA transacción: si falla alguna línea
     * (falta de stock, producto retirado...), no se guarda nada y el stock permanece intacto.
     */
    @Transactional
    public OrderResponse createFromCart(Long userId, CreateOrderRequest request) {
        List<CartItem> cart = cartItemRepository.findByUserIdWithDetails(userId);
        if (cart.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, ApiErrorCode.CART_EMPTY);
        }

        // Bloquea las variantes para que nadie compre el mismo stock mientras lo comprobamos y descontamos.
        List<Long> variantIds = cart.stream().map(c -> c.getVariant().getId()).toList();
        Map<Long, ProductVariant> locked = variantRepository.findAllByIdForUpdate(variantIds).stream()
                .collect(Collectors.toMap(ProductVariant::getId, Function.identity()));

        ShopOrder order = new ShopOrder();
        order.setUser(userRepository.getReferenceById(userId));
        order.setShippingName(request.shippingName().trim());
        order.setShippingAddress(request.shippingAddress().trim());
        order.setShippingCity(request.shippingCity().trim());
        order.setShippingZip(request.shippingZip().trim());
        order.setShippingCountry(request.shippingCountry() == null || request.shippingCountry().isBlank()
                ? "España" : request.shippingCountry().trim());

        BigDecimal total = BigDecimal.ZERO;
        for (CartItem cartItem : cart) {
            ProductVariant variant = locked.get(cartItem.getVariant().getId());
            int quantity = cartItem.getQuantity();
            String name = cartItem.getVariant().getProduct().getName();

            if (variant == null || !variant.isActive() || !variant.getProduct().isActive()) {
                throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.PRODUCT_UNAVAILABLE,
                        Map.of("name", name));
            }
            if (variant.getStock() < quantity) {
                throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.INSUFFICIENT_STOCK,
                        Map.of("name", name, "variantLabel", variant.getLabel(),
                                "requested", quantity, "available", variant.getStock()));
            }

            variant.setStock(variant.getStock() - quantity);

            OrderItem line = new OrderItem();
            line.setVariant(variant);
            line.setProductName(variant.getProduct().getName());
            line.setVariantLabel(variant.getLabel());
            line.setQuantity(quantity);
            line.setUnitPrice(variant.getPrice());   // price SNAPSHOT
            order.addItem(line);

            total = total.add(variant.getPrice().multiply(BigDecimal.valueOf(quantity)));
        }
        order.setTotal(total.add(ShippingPolicy.FLAT_RATE).setScale(2));

        ShopOrder saved = orderRepository.save(order);
        cartItemRepository.deleteAll(cart);
        return OrderResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> myOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(OrderResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse myOrder(Long userId, Long orderId) {
        return OrderResponse.from(findMine(userId, orderId));
    }

    /** Un cliente solo puede cancelar su propio pedido mientras siga PENDING. */
    @Transactional
    public OrderResponse cancelMine(Long userId, Long orderId) {
        ShopOrder order = orderRepository.findByIdAndUserIdForUpdate(orderId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, ApiErrorCode.ORDER_NOT_FOUND));
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.ORDER_NOT_CANCELLABLE);
        }
        cancelAndRestoreStock(order);
        return OrderResponse.from(order);
    }

    // ---------------- administración ----------------

    @Transactional(readOnly = true)
    public PageResponse<OrderSummary> adminList(OrderStatus status, int page, int size) {
        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<ShopOrder> result = status == null
                ? orderRepository.findAllBy(pageable)
                : orderRepository.findByStatus(status, pageable);
        return PageResponse.of(result.map(OrderSummary::from));
    }

    @Transactional(readOnly = true)
    public OrderResponse adminGet(Long orderId) {
        return OrderResponse.from(findAny(orderId));
    }

    @Transactional
    public OrderResponse adminUpdateStatus(Long orderId, OrderStatus next) {
        ShopOrder order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, ApiErrorCode.ORDER_NOT_FOUND));
        if (!order.getStatus().canTransitionTo(next)) {
            throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.INVALID_ORDER_STATUS_TRANSITION,
                    Map.of("from", order.getStatus().name(), "to", next.name()));
        }
        if (next == OrderStatus.CANCELLED) {
            cancelAndRestoreStock(order);
        } else {
            order.setStatus(next);
        }
        return OrderResponse.from(order);
    }

    // ---------------- utilidades ----------------

    private void cancelAndRestoreStock(ShopOrder order) {
        List<Long> variantIds = order.getItems().stream().map(i -> i.getVariant().getId()).toList();
        Map<Long, ProductVariant> locked = variantRepository.findAllByIdForUpdate(variantIds).stream()
                .collect(Collectors.toMap(ProductVariant::getId, Function.identity()));
        for (OrderItem item : order.getItems()) {
            ProductVariant variant = locked.get(item.getVariant().getId());
            if (variant != null) {
                variant.setStock(variant.getStock() + item.getQuantity());
            }
        }
        order.setStatus(OrderStatus.CANCELLED);
    }

    private ShopOrder findMine(Long userId, Long orderId) {
        // Devuelve 404 (no 403) para pedidos ajenos, así no se pueden probar los identificadores.
        return orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, ApiErrorCode.ORDER_NOT_FOUND));
    }

    private ShopOrder findAny(Long orderId) {
        return orderRepository.findWithItemsById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, ApiErrorCode.ORDER_NOT_FOUND));
    }
}
