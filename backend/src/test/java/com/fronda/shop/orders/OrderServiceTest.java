package com.fronda.shop.orders;

import com.fronda.shop.cart.CartItem;
import com.fronda.shop.cart.CartItemRepository;
import com.fronda.shop.catalog.Category;
import com.fronda.shop.catalog.Product;
import com.fronda.shop.catalog.ProductVariant;
import com.fronda.shop.catalog.ProductVariantRepository;
import com.fronda.shop.common.ApiException;
import com.fronda.shop.orders.dto.CreateOrderRequest;
import com.fronda.shop.orders.dto.OrderResponse;
import com.fronda.shop.user.User;
import com.fronda.shop.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    private static final Long USER_ID = 1L;

    @Mock private OrderRepository orderRepository;
    @Mock private CartItemRepository cartItemRepository;
    @Mock private ProductVariantRepository variantRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks private OrderService orderService;

    // ---------- creación de un pedido ----------

    @Test
    void orderIsCreatedFromTheCartAndStockIsDecremented() {
        ProductVariant monstera = variant(1L, "Monstera", "Maceta 12 cm", "14.90", 10);
        ProductVariant pothos = variant(2L, "Pothos", "Maceta 12 cm", "8.90", 5);
        List<CartItem> cart = List.of(cartItem(monstera, 2), cartItem(pothos, 1));
        when(cartItemRepository.findByUserIdWithDetails(USER_ID)).thenReturn(cart);
        when(variantRepository.findAllByIdForUpdate(List.of(1L, 2L))).thenReturn(List.of(monstera, pothos));
        when(userRepository.getReferenceById(USER_ID)).thenReturn(user());
        when(orderRepository.save(any(ShopOrder.class))).thenAnswer(invocation -> {
            ShopOrder o = invocation.getArgument(0);
            o.setId(100L);
            return o;
        });

        OrderResponse response = orderService.createFromCart(USER_ID, shipping());

        assertEquals(new BigDecimal("42.69"), response.total());   // productos + envío fijo de 3,99
        assertEquals(new BigDecimal("3.99"), response.shippingCost());
        assertEquals(OrderStatus.PENDING, response.status());
        assertEquals(2, response.items().size());
        assertEquals("España", response.shippingCountry());
        assertEquals(8, monstera.getStock());
        assertEquals(4, pothos.getStock());
        verify(cartItemRepository).deleteAll(cart);
    }

    @Test
    void orderKeepsASnapshotOfNameLabelAndPrice() {
        ProductVariant monstera = variant(1L, "Monstera", "Maceta 12 cm", "14.90", 10);
        when(cartItemRepository.findByUserIdWithDetails(USER_ID)).thenReturn(List.of(cartItem(monstera, 1)));
        when(variantRepository.findAllByIdForUpdate(List.of(1L))).thenReturn(List.of(monstera));
        when(userRepository.getReferenceById(USER_ID)).thenReturn(user());
        when(orderRepository.save(any(ShopOrder.class))).thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = orderService.createFromCart(USER_ID, shipping());

        // Los precios y nombres pueden cambiar después; el pedido no debe hacerlo.
        monstera.setPrice(new BigDecimal("99.00"));
        monstera.getProduct().setName("Renamed");
        assertEquals("Monstera", response.items().get(0).productName());
        assertEquals(new BigDecimal("14.90"), response.items().get(0).unitPrice());
        assertEquals(new BigDecimal("18.89"), response.total());
        assertEquals(new BigDecimal("3.99"), response.shippingCost());
    }

    @Test
    void notEnoughStockFailsAndSavesNothing() {
        ProductVariant monstera = variant(1L, "Monstera", "Maceta 12 cm", "14.90", 1);
        List<CartItem> cart = List.of(cartItem(monstera, 2));
        when(cartItemRepository.findByUserIdWithDetails(USER_ID)).thenReturn(cart);
        when(variantRepository.findAllByIdForUpdate(List.of(1L))).thenReturn(List.of(monstera));

        ApiException ex = assertThrows(ApiException.class, () -> orderService.createFromCart(USER_ID, shipping()));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals(1, monstera.getStock());
        verify(orderRepository, never()).save(any());
        verify(cartItemRepository, never()).deleteAll(any());
    }

    @Test
    void emptyCartIsRejected() {
        when(cartItemRepository.findByUserIdWithDetails(USER_ID)).thenReturn(List.of());

        ApiException ex = assertThrows(ApiException.class, () -> orderService.createFromCart(USER_ID, shipping()));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        verifyNoInteractions(variantRepository);
    }

    @Test
    void withdrawnProductIsRejected() {
        ProductVariant monstera = variant(1L, "Monstera", "Maceta 12 cm", "14.90", 10);
        monstera.getProduct().setActive(false);
        when(cartItemRepository.findByUserIdWithDetails(USER_ID)).thenReturn(List.of(cartItem(monstera, 1)));
        when(variantRepository.findAllByIdForUpdate(List.of(1L))).thenReturn(List.of(monstera));

        ApiException ex = assertThrows(ApiException.class, () -> orderService.createFromCart(USER_ID, shipping()));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(orderRepository, never()).save(any());
    }

    // ---------- cancelación ----------

    @Test
    void customerCancellingAPendingOrderRestoresTheStock() {
        ProductVariant monstera = variant(1L, "Monstera", "Maceta 12 cm", "14.90", 3);
        ShopOrder order = order(50L, OrderStatus.PENDING, monstera, 2);
        when(orderRepository.findByIdAndUserIdForUpdate(50L, USER_ID)).thenReturn(Optional.of(order));
        when(variantRepository.findAllByIdForUpdate(List.of(1L))).thenReturn(List.of(monstera));

        OrderResponse response = orderService.cancelMine(USER_ID, 50L);

        assertEquals(OrderStatus.CANCELLED, response.status());
        assertEquals(5, monstera.getStock());
    }

    @Test
    void customerCannotCancelAnOrderThatIsAlreadyBeingPrepared() {
        ProductVariant monstera = variant(1L, "Monstera", "Maceta 12 cm", "14.90", 3);
        ShopOrder order = order(50L, OrderStatus.PREPARED, monstera, 2);
        when(orderRepository.findByIdAndUserIdForUpdate(50L, USER_ID)).thenReturn(Optional.of(order));

        ApiException ex = assertThrows(ApiException.class, () -> orderService.cancelMine(USER_ID, 50L));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals(3, monstera.getStock());
        verifyNoInteractions(variantRepository);
    }

    @Test
    void anotherUsersOrderLooksLikeItDoesNotExist() {
        when(orderRepository.findByIdAndUserId(50L, USER_ID)).thenReturn(Optional.empty());

        ApiException ex = assertThrows(ApiException.class, () -> orderService.myOrder(USER_ID, 50L));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    // ---------- cambios de estado de administración ----------

    @Test
    void adminCanMoveAnOrderForward() {
        ProductVariant monstera = variant(1L, "Monstera", "Maceta 12 cm", "14.90", 3);
        ShopOrder order = order(50L, OrderStatus.PENDING, monstera, 2);
        when(orderRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(order));

        OrderResponse response = orderService.adminUpdateStatus(50L, OrderStatus.PREPARED);

        assertEquals(OrderStatus.PREPARED, response.status());
        assertEquals(3, monstera.getStock());
    }

    @Test
    void adminCannotSkipSteps() {
        ProductVariant monstera = variant(1L, "Monstera", "Maceta 12 cm", "14.90", 3);
        ShopOrder order = order(50L, OrderStatus.PENDING, monstera, 2);
        when(orderRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(order));

        ApiException ex = assertThrows(ApiException.class,
                () -> orderService.adminUpdateStatus(50L, OrderStatus.DELIVERED));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals(OrderStatus.PENDING, order.getStatus());
    }

    @Test
    void adminCancellingRestoresTheStock() {
        ProductVariant monstera = variant(1L, "Monstera", "Maceta 12 cm", "14.90", 3);
        ShopOrder order = order(50L, OrderStatus.PREPARED, monstera, 4);
        when(orderRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(order));
        when(variantRepository.findAllByIdForUpdate(List.of(1L))).thenReturn(List.of(monstera));

        OrderResponse response = orderService.adminUpdateStatus(50L, OrderStatus.CANCELLED);

        assertEquals(OrderStatus.CANCELLED, response.status());
        assertEquals(7, monstera.getStock());
    }

    @Test
    void adminCannotReopenACancelledOrder() {
        ProductVariant monstera = variant(1L, "Monstera", "Maceta 12 cm", "14.90", 3);
        ShopOrder order = order(50L, OrderStatus.CANCELLED, monstera, 1);
        when(orderRepository.findByIdForUpdate(50L)).thenReturn(Optional.of(order));

        ApiException ex = assertThrows(ApiException.class,
                () -> orderService.adminUpdateStatus(50L, OrderStatus.PENDING));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    // ---------- utilidades ----------

    private static ProductVariant variant(long id, String productName, String label, String price, int stock) {
        Category category = new Category();
        category.setId(1L);
        category.setName("Plantas de interior");
        category.setSlug("plantas-de-interior");

        Product product = new Product();
        product.setId(id);
        product.setCategory(category);
        product.setName(productName);
        product.setSlug(productName.toLowerCase());
        product.setActive(true);

        ProductVariant variant = new ProductVariant();
        variant.setId(id);
        variant.setProduct(product);
        variant.setSku("SKU-" + id);
        variant.setLabel(label);
        variant.setPrice(new BigDecimal(price));
        variant.setStock(stock);
        variant.setActive(true);
        return variant;
    }

    private static CartItem cartItem(ProductVariant variant, int quantity) {
        CartItem item = new CartItem();
        item.setVariant(variant);
        item.setQuantity(quantity);
        return item;
    }

    private static ShopOrder order(long id, OrderStatus status, ProductVariant variant, int quantity) {
        ShopOrder order = new ShopOrder();
        order.setId(id);
        order.setUser(user());
        order.setStatus(status);
        order.setShippingName("Ana");
        order.setShippingAddress("Calle 1");
        order.setShippingCity("Barcelona");
        order.setShippingZip("08001");
        order.setShippingCountry("España");

        OrderItem item = new OrderItem();
        item.setVariant(variant);
        item.setProductName(variant.getProduct().getName());
        item.setVariantLabel(variant.getLabel());
        item.setQuantity(quantity);
        item.setUnitPrice(variant.getPrice());
        order.addItem(item);
        order.setTotal(variant.getPrice().multiply(BigDecimal.valueOf(quantity)));
        return order;
    }

    private static CreateOrderRequest shipping() {
        return new CreateOrderRequest("Ana", "Calle 1", "Barcelona", "08001", null);
    }

    private static User user() {
        User user = new User();
        user.setId(USER_ID);
        user.setName("Ana");
        user.setEmail("ana@example.com");
        return user;
    }
}
