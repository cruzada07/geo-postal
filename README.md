# 📍 Localizador de Código Postal (Vanilla JS + Web APIs)

Aplicación web minimalista construida desde cero con **HTML5, CSS3 y JavaScript puro (ES6+)**, sin frameworks ni librerías externas. Su objetivo es obtener las coordenadas geográficas del usuario mediante la API nativa del navegador y traducirlas a un código postal real utilizando geocodificación inversa.

Este proyecto sirve como base arquitectónica para el desarrollo de aplicaciones geoespaciales más complejas, priorizando el entendimiento profundo del flujo asíncrono, el manejo de permisos y la resiliencia ante errores.

---

## Objetivos técnicos

* **Dominio de Web APIs nativas:** Uso directo de `navigator.geolocation` y gestión de permisos del navegador.
* **Asincronía moderna:** Implementación de `Promises`, `async/await` y la API `fetch` para peticiones HTTP.
* **Geocodificación inversa:** Integración con el servicio gratuito **Nominatim (OpenStreetMap)** respetando sus políticas de uso (`User-Agent` y límites de tasa).
* **Manejo robusto de errores:** Captura y gestión de estados críticos (permisos denegados, tiempos de espera agotados, fallos de red y ubicaciones sin código postal asignado).

---

## Stack tecnológico

* **HTML5:** Estructura semántica accesible.
* **CSS3:** Estilos limpios y responsivos (sin preprocesadores).
* **JavaScript (Vanilla):** Lógica de negocio, manipulación del DOM y consumo de APIs.
* **API Externa:** [Nominatim API (OpenStreetMap)](https://nominatim.org) para geocodificación inversa.

---

## Instalación y uso local

**Nota importante sobre seguridad:** La API `navigator.geolocation` requiere un **contexto seguro (HTTPS)** para funcionar. Los navegadores modernos bloquean el acceso a la ubicación si abres el archivo directamente mediante el protocolo `file://`.

Para ejecutarlo correctamente en local:

1. Clona este repositorio:
   ```bash
   git clone https://github.com
   cd nombre-del-repo
   ```
2. Levanta un servidor local (el navegador trata `localhost` como contexto seguro):
   * **Con VS Code:** Usa la extensión *Live Server* y haz clic en *"Go Live"*.
   * **Con Python:**
     ```bash
     python -m http.server 8000
     ```
   * **Con Node.js:**
     ```bash
     npx serve
     ```
3. Abre `http://localhost:8000` (o el puerto indicado) en tu navegador y concede el permiso de ubicación cuando se solicite.

---

## Arquitectura y flujo de datos

1. **Interacción:** El usuario solicita conocer su código postal.
2. **Geolocalización (`Geolocation API`):** El navegador consulta los sensores/red del dispositivo y devuelve un objeto `GeolocationPosition` con `latitude` y `longitude`.
3. **Geocodificación inversa (`Fetch API`):** Se construye una petición `GET` hacia el endpoint `/reverse` de Nominatim enviando las coordenadas y formato `jsonv2`.
4. **Procesamiento y renderizado:** Se extrae el campo `address.postcode` de la respuesta y se actualiza el DOM, o se muestra un mensaje descriptivo si ocurre algún error.

---

## Próximos pasos (Roadmap)

* [ ] Renderizado de un mapa interactivo con **Leaflet.js** centrado en las coordenadas obtenidas.
* [ ] Caché local con `localStorage` para evitar peticiones redundantes si el usuario no se ha desplazado.
* [ ] Soporte para búsqueda manual por dirección (geocodificación directa).
