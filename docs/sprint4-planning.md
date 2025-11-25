# Sprint Planning 4 — Borrador 

## Objetivo del sprint

Cerrar funcionalidades clave de compra y cuentas, y saldar deuda técnica mínima, asegurando documentación entregable.

## Alcance (Historias de Usuario)

### US-01 — Documentación del proyecto (admin)

**Como** admin **quiero** acceder a la documentación técnica y funcional **para** entender arquitectura y decisiones.

**Criterios de aceptación**

* Entregable en Overleaf/LaTeX y PDF compilable sin errores.
* Portada (materia, cuatrimestre, fecha automática, logo, integrantes), índice automático, referencias y apéndices.
* Diagramas: módulos BE/FE y diagrama de clases público por módulo; al menos 2 diagramas de secuencia de flujos clave. Modelo de vistas 4+1.
* Fragmentos de código >3 líneas en apéndice.
* Sección “Conclusiones” con aprendizajes y decisiones de diseño.
* Collection de swagger de los endpoints esenciales del backend.
* Documentación de Scrum Master en un único documento unificado.
* Enlace en README del repositorio.

---

### US-02 — Sistema de pago (cliente/empleado)

**Como** cliente **quiero** pagar mi selección del carrito **para** completar la compra.

**Criterios de aceptación**

* Botón “Pagar” habilitado solo si el carrito tiene ítems.
* Pantalla de métodos: efectivo y comprobantes de transferencia (se acepta “efectivo” y transferencias como MVP completo; tarjeta puede ser stub si el tiempo no alcanza).
* **Efectivo**: generar PIN único de 4 dígitos vinculado a la orden; estado pasa a `PendingPayment` y se bloquea edición del cliente (Carrito se limpia, orden se persiste en BD). El cliente tiene que tener acceso a este PIN único.
* En el listado general de órdenes, se puede observar el PIN asociado a cada orden.
* **Empleado**: Cliente le muestra cuál es el PIN de su orden, lo busca en el listado de general de órdenes, le cobra el precio final de la orden y cambia el estado de `PendingPayment` a `Paid`.
* Errores y validaciones con Problem Details.

---

### US-03 — Recuperación de cuenta (usuario registrado)

**Como** usuario **quiero** recuperar mi cuenta **para** restablecer acceso si olvidé la contraseña.

**Criterios de aceptación**

* Link “Recover account” en Login.
* Formulario solicita email válido; si no existe, Problem Details descriptivo.
* Email con botón de recuperación; token de un solo uso, con expiración (p. ej., 30–60 min).
* Pantalla “Cambiar contraseña” con validaciones y coincidencia de campos.
* Exitoso: snackbar/alerta y redirección a Login. Manejo de errores con Problem Details.

---

### US-04 — Carga de imágenes a Firebase (admin)

**Como** admin **quiero** subir imágenes para productos/combos/promociones **para** no depender de terceros.

**Criterios de aceptación**

* Integración con Firebase Storage (tipos permitidos, límite de tamaño).
* CRUD de productos/combos/promos con “Upload image” (vista previa y persistencia de URL).
* Eliminación/actualización segura; manejo de permisos por rol.
* Fallback cuando no hay imagen.

---

### US-05 — Carrito: precio final con promociones (cliente)

**Como** cliente **quiero** ver subtotal y total con promociones **para** saber cuánto pagaré antes de comprar.

**Criterios de aceptación**

* Mostrar **subtotal** y **total** en el carrito.
* Promotions (BE) ofrece un endpoint que recibe una orden (OrdenResponseDTO) y devuelve un PricingResult. El frontend utiliza este endpoint cada vez que se modifica el carrito para obtener el subtotal y el precio final después de aplicar promociones.
* El total se calcula con `PromotionsPricingServices.applyPromotions(OrderResponseDTO)` y se obtiene de `PricingResult`.
* Al momento de pasar a la pantalla de pago, se persiste el carrito como una orden. Al crear la orden en el backend, se hacen uso de los servicios de Promotions `applyPromotions` para obtener el subtotal y total de la orden.
* El total es el monto que se cobra en el flujo de pago.

---

## Tareas técnicas (deuda y refactors)

* **Persistir carrito en BD.**
  *DoD*: carrito por usuario/sesión anónima; endpoints REST; pruebas básicas y migración.
* **Limpiar `/employee`.**
  *DoD*: remover endpoints obsoletos; tests pasan.
* **Evitar `for` en consultas a BD.**
  *DoD*: reemplazar loops por consultas del repositorio; actualizar tests.
* **No usar Repository en Controller.**
  *DoD*: mover acceso a datos a capa Service; Controllers delegan; tests verdes.
* **Unificar firma de `delete`.**
  *DoD*: servicio devuelve boolean/resultado; Controller mapea a `204 No Content` si elimina y `404` si no existe; documentación actualizada.

---

## Definición de Hecho (DoD)

* Criterios de aceptación cumplidos y demostrables en demo.
* Tests unitarios y de integración relevantes en verde.
* Manejo de errores con Problem Details.
* Documentación actualizada (README y Overleaf).
* Ramas integradas a `master` y pipeline CI/CD en verde.

## Riesgos y dependencias

* Tiempo limitado del sprint → priorizar **US-02 (efectivo y transferencias)** y **US-05**.

---

### Sugerencias

1. **Priorizar por valor**: US-02 (efectivo y transferencias) + US-05 primero.
2. **Cortar en vertical**: cada historia debe terminar “demoable”, incluso con UI básica.
