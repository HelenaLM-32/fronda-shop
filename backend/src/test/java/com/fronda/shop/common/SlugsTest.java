package com.fronda.shop.common;

import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;

class SlugsTest {

    @Test
    void slugifyLowercasesAndReplacesSpaces() {
        assertEquals("calathea-orbifolia", Slugs.slugify("Calathea Orbifolia"));
    }

    @Test
    void slugifyRemovesAccents() {
        assertEquals("jazmin", Slugs.slugify("Jazmín"));
        assertEquals("planta-arana", Slugs.slugify("Planta araña"));
    }

    @Test
    void slugifyTrimsSymbols() {
        assertEquals("hola-mundo", Slugs.slugify("  ¡Hola!  Mundo "));
    }

    @Test
    void slugifyFallsBackWhenNothingIsLeft() {
        assertEquals("item", Slugs.slugify("???"));
    }

    @Test
    void uniqueAddsANumberWhileTheSlugIsTaken() {
        Set<String> taken = Set.of("monstera", "monstera-2");
        assertEquals("monstera-3", Slugs.unique("monstera", taken::contains));
        assertEquals("pothos", Slugs.unique("pothos", taken::contains));
    }
}
