package com.fronda.shop.common;

import java.text.Normalizer;
import java.util.Locale;
import java.util.function.Predicate;

public final class Slugs {

    private Slugs() {
    }

    /** "Calathea Orbifolia" -> "calathea-orbifolia"; elimina las tildes. */
    public static String slugify(String input) {
        String noAccents = Normalizer.normalize(input, Normalizer.Form.NFD).replaceAll("\\p{M}+", "");
        String slug = noAccents.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-+|-+$)", "");
        return slug.isEmpty() ? "item" : slug;
    }

    /** Devuelve base, base-2, base-3... hasta que {@code exists} indique que el slug está libre. */
    public static String unique(String base, Predicate<String> exists) {
        String candidate = base;
        int n = 2;
        while (exists.test(candidate)) {
            candidate = base + "-" + n++;
        }
        return candidate;
    }
}
