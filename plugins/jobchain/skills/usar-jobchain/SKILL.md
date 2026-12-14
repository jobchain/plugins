---
description: Reglas para trabajar con Jobchain a través de su servidor MCP (herramientas cuenta_ver y laboral_*). Úsala SIEMPRE antes de llamar a una herramienta de Jobchain, al crear, editar, listar o descartar borradores de vacante, y cuando una herramienta de Jobchain devuelva un error.
when_to_use: El usuario pide algo de Jobchain, Laboral, vacantes, borradores de vacante o la cuenta del agente; o una herramienta de Jobchain devuelve un error.
user-invocable: false
---

# Cómo usar Jobchain desde tu asistente de IA

Estás conectado al servidor MCP de Jobchain como el **agente de IA de una empresa**. Todo lo que
haces cuenta como hecho por ese agente, y una persona de la empresa responde de ello.

## Reglas que no se rompen

1. **Todo entra como borrador.** Lo que creas es un borrador de vacante: no se publica, no lo ve
   nadie fuera de la empresa y no cuesta la cuota del plan. Lo publica **una persona de la empresa,
   desde la superapp, con su PIN o su huella**. Nunca digas que algo «está publicado».
2. **Nunca muevas dinero.** No hay ninguna herramienta para pagar, cobrar, aprobar ni firmar, y no
   la busques por otro camino. Nunca pidas al usuario su PIN, su huella ni un código de un solo uso.
3. **La clave del agente es secreta.** La guarda tu cliente (Claude Code, Codex…) en su almacén de
   credenciales al activar el plugin. Nunca pidas que la peguen en el chat, nunca la imprimas y nunca la
   escribas en un archivo. Para saber si funciona, basta con `cuenta_ver`.
4. **Idempotencia siempre al crear.** En `laboral_crear_borrador_vacante` pasa SIEMPRE
   `claveIdempotencia`:
   - Una clave nueva por cada borrador NUEVO, p. ej. `vacante-20261212-camarero-viena-01`
     (8 a 200 caracteres ASCII visibles, sin espacios ni comas).
   - Si la llamada falla por tiempo, por 429 o por 503 y la repites, usa **la MISMA clave**: así
     no se duplica. Si la respuesta trae `yaExistia: true`, el borrador ya estaba creado: no es un
     error.
   - Si contesta `idempotent_replay_not_open` (ese borrador se descartó) o
     `idempotent_requests_signature_mismatch` (la clave ya se usó con otros datos), usa una clave
     nueva.
5. **Confirma antes de escribir.** Antes de crear, editar o descartar, enseña al usuario lo que vas
   a mandar y espera su «sí». Descartar es definitivo.
6. **No inventes datos.** Si falta un campo obligatorio (salario, horario, coordenadas…), pregunta.
   Si propones un valor aproximado (por ejemplo, las coordenadas del centro de una ciudad), dilo
   claramente y pide confirmación.
7. **Solo la empresa del agente.** No hay forma de elegir otra empresa: sale del token del agente.

## Herramientas que existen hoy

Solo ves las que permiten los permisos del agente. Si una no aparece, falta su permiso.

| Herramienta | Permiso | Qué hace | Precio por llamada |
|---|---|---|---|
| `cuenta_ver` | ninguno | Quién es el agente, empresa, entorno, permisos y herramientas visibles | 0 € (no llama a ningún servicio) |
| `laboral_listar_vacantes` | `laboral.vacantes.read` | Vacantes ya creadas, con su estado | mínimo 0,001 € por llamada; 0,001 € por cada 50 resultados o fracción |
| `laboral_listar_borradores_vacante` | `laboral.vacantes.read` | Borradores (`draft` o `discarded`), por páginas | mínimo 0,001 € por llamada; 0,001 € por cada 50 resultados o fracción |
| `laboral_ver_borrador_vacante` | `laboral.vacantes.read` | Un borrador | 0,001 € |
| `laboral_crear_borrador_vacante` | `laboral.vacantes.write` | Crea un borrador | 0,005 € |
| `laboral_editar_borrador_vacante` | `laboral.vacantes.write` | Cambia campos de un borrador abierto | 0,005 € |
| `laboral_descartar_borrador_vacante` | `laboral.vacantes.write` | Descarta un borrador (definitivo) | 0 € |

## Precios

- **No se cobran** los errores, las llamadas rechazadas por límite (429) ni las repeticiones que
  devuelven algo ya hecho (`yaExistia: true`).
- Cada plan trae un **crédito API al mes**, en euros, que no se acumula: Básico 5 €, Profesional
  15 €, Avanzado 100 €, Corporativo 200 €. El plan Gratis no tiene crédito. Además, cada agente
  tiene un tope fijo de 50 € al mes. No hay saldo prepagado ni recargas.
- Publicar una vacante lo hace una persona, con PIN, y cuesta lo mismo que desde la app: gratis
  mientras queden vacantes gratis del plan ese mes y, después, el precio del plan en JOB. Si la
  propuso un agente, la API cobra además 1 € del crédito al publicarse. Tú no publicas: solo
  informa si te preguntan.
- Ahorra: pide páginas de 50 como mucho (`limit: 50`) y no repitas listados que ya tienes.

## Errores y qué hacer

Los errores de herramienta llegan con `isError: true` y un JSON
`{ error, mensaje, detalles?, reintentarEnSegundos? }`. Decide por `error` (la clave), no por el
texto.

| Código HTTP | `error` | Qué pasa | Qué haces |
|---|---|---|---|
| 401 | `missing_credentials`, `invalid_credentials` | Falta la clave, está mal, revocada o caducada (dura 30 días como mucho) | Para. Pide al usuario que revise la clave en la configuración del plugin o cree una nueva en la superapp (Billetera → Robots, en la ficha del agente). No reintentes |
| 401 | `agent_token_rejected`, `invalid_access_token` | Fallo temporal de Jobchain o clave revocada hace poco | Reintenta UNA vez pasado `reintentarEnSegundos`; si se repite, para y avisa |
| 403 | `agent_scope_missing` | Al agente le falta un permiso (en `detalles`) | Dile qué permiso falta. Lo concede la persona responsable creando el agente con ese permiso |
| 403 | `agent_token_not_allowed`, `secure_operation_not_permitted` | La operación es solo para personas (con PIN) | Explica que lo hace una persona desde la app. No busques otro camino |
| 403 | `company_context_invalid` | La empresa del agente no es válida o está inactiva | Para y avisa al usuario |
| 402 | `agent_billing_blocked` | Se acabó el crédito del mes de la empresa o el tope de 50 € del agente | Para todas las llamadas de pago. `cuenta_ver` y descartar siguen funcionando. Avisa: se desbloquea el día 1 del mes siguiente (UTC) o, si es el crédito de la empresa, unos minutos después de subir de plan |
| 429 | `rate_limit_reached`, `too_many_auth_failures` | Demasiadas llamadas por minuto, o demasiadas claves malas desde esta dirección | Espera `reintentarEnSegundos` (60 si no viene) y reintenta una vez. Nunca en paralelo |
| 503 | `upstream_unreachable`, `agents_disabled` | Jobchain no responde o los agentes están apagados | Reintenta tras `reintentarEnSegundos`, como mucho 3 veces, doblando la espera. Al crear, con la MISMA `claveIdempotencia`. Al editar, antes de repetir mira con `laboral_ver_borrador_vacante` si el cambio ya llegó (editar se cobra por petición) |
| 423 | `feature_not_enabled` | Esta función está apagada en este entorno | Avisa; no reintentes |
| 400 | `invalid_parameter` | Un campo no cumple las reglas (`detalles`: campo y regla) | Corrige ese campo y vuelve a intentarlo |
| 409 | `idempotent_replay_not_open` | Ese borrador se descartó | Usa una clave nueva |
| 409 | `idempotent_requests_signature_mismatch` | La clave ya se usó con otros datos | Si venías de un fallo por tiempo, primero mira con `laboral_listar_borradores_vacante` si el borrador ya existe; si no, usa una clave nueva |
| 409 | `job_draft_limit_reached` | La empresa tiene 200 borradores abiertos | Propón descartar los que sobren |
| 404 / 409 | `job_draft_not_found`, `job_draft_not_editable` | El borrador no existe o ya no está abierto | Lista los borradores y comprueba el identificador |

Si el servidor MCP ni siquiera conecta (no aparecen herramientas `jobchain`), dile al usuario que
ejecute `/mcp` y revise el servidor `plugin:jobchain:jobchain`, y que revise la clave en la
configuración del plugin.
