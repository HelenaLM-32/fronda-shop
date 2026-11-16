package com.fronda.shop.catalog;

import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Construye la cláusula WHERE dinámica del catálogo a partir de los filtros opcionales. */
public final class ProductSpecifications {

    private ProductSpecifications() {
    }

    public static Specification<Product> publicCatalog(ProductFilter f) {
        return (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            ps.add(cb.isTrue(root.get("active")));

            if (hasText(f.category())) {
                ps.add(cb.equal(root.get("category").get("slug"), f.category().trim()));
            }
            if (hasText(f.q())) {
                String like = "%" + f.q().trim().toLowerCase(Locale.ROOT) + "%";
                ps.add(cb.or(
                        cb.like(cb.lower(root.<String>get("name")), like),
                        cb.like(cb.lower(cb.coalesce(root.<String>get("scientificName"), "")), like)));
            }
            if (f.light() != null) {
                ps.add(cb.equal(root.get("light"), f.light()));
            }
            if (f.watering() != null) {
                ps.add(cb.equal(root.get("watering"), f.watering()));
            }
            if (f.difficulty() != null) {
                ps.add(cb.equal(root.get("difficulty"), f.difficulty()));
            }
            if (f.placement() != null) {
                // Una planta con ubicación "BOTH" (interior y exterior) coincide con cualquiera de las opciones.
                ps.add(root.get("placement").in(f.placement(), Placement.BOTH));
            }
            if (Boolean.TRUE.equals(f.petSafe())) {
                ps.add(cb.isTrue(root.get("petSafe")));
            }

            boolean priceOrStock = f.minPrice() != null || f.maxPrice() != null || Boolean.TRUE.equals(f.inStock());
            if (priceOrStock) {
                // Hay al menos una variante activa que cumple los criterios de precio y stock.
                Subquery<Long> sq = query.subquery(Long.class);
                Root<ProductVariant> v = sq.from(ProductVariant.class);
                List<Predicate> vp = new ArrayList<>();
                vp.add(cb.equal(v.get("product"), root));
                vp.add(cb.isTrue(v.get("active")));
                if (f.minPrice() != null) {
                    vp.add(cb.greaterThanOrEqualTo(v.<BigDecimal>get("price"), f.minPrice()));
                }
                if (f.maxPrice() != null) {
                    vp.add(cb.lessThanOrEqualTo(v.<BigDecimal>get("price"), f.maxPrice()));
                }
                if (Boolean.TRUE.equals(f.inStock())) {
                    vp.add(cb.greaterThan(v.<Integer>get("stock"), 0));
                }
                sq.select(v.<Long>get("id")).where(vp.toArray(new Predicate[0]));
                ps.add(cb.exists(sq));
            }
            return cb.and(ps.toArray(new Predicate[0]));
        };
    }

    /** Búsqueda de administración: incluye productos inactivos. */
    public static Specification<Product> adminSearch(String q) {
        return (root, query, cb) -> {
            if (!hasText(q)) {
                return cb.conjunction();
            }
            String like = "%" + q.trim().toLowerCase(Locale.ROOT) + "%";
            return cb.or(
                    cb.like(cb.lower(root.<String>get("name")), like),
                    cb.like(cb.lower(root.<String>get("slug")), like));
        };
    }

    private static boolean hasText(String s) {
        return s != null && !s.isBlank();
    }
}
