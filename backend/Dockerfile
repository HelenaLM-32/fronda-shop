# ---- Etapa 1: compilar el JAR con Maven ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
# El montaje de caché conserva las bibliotecas descargadas entre compilaciones (requiere BuildKit, activado por defecto en Docker).
RUN --mount=type=cache,target=/root/.m2 mvn -B -q package -DskipTests

# ---- Etapa 2: imagen ligera de ejecución ----
FROM eclipse-temurin:21-jre
WORKDIR /app
# No ejecutar como root.
RUN useradd --system --uid 10001 --create-home fronda && mkdir -p /app/uploads && chown -R 10001:10001 /app
COPY --from=build /app/target/app.jar app.jar
USER 10001
EXPOSE 8080
# Límites ajustados para contenedores pequeños (p. ej., el plan gratuito de 512 MB).
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-XX:+UseSerialGC", "-jar", "app.jar"]
