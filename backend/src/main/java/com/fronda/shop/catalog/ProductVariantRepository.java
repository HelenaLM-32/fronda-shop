package com.fronda.shop.catalog;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

    List<ProductVariant> findByProductIdOrderByIdAsc(Long productId);

    List<ProductVariant> findByProductIdInOrderByIdAsc(Collection<Long> productIds);

    boolean existsBySku(String sku);

    /**
     * Carga las variantes CON un bloqueo de fila en la base de datos (SELECT ... FOR UPDATE) hasta que termine la transacción.
     * Si dos clientes compran a la vez la última unidad, se procesan uno después del otro para que
     * el stock nunca sea negativo. Se ordenan por id para que los pedidos simultáneos bloqueen las filas
     * en el mismo orden y evitar interbloqueos.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from ProductVariant v where v.id in :ids order by v.id")
    List<ProductVariant> findAllByIdForUpdate(@Param("ids") Collection<Long> ids);

    @Query("select v from ProductVariant v join fetch v.product p "
            + "where v.stock <= v.lowStockThreshold and v.active = true and p.active = true "
            + "order by v.stock asc, v.id asc")
    List<ProductVariant> findLowStock();
}
